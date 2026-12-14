import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { DEMO_SAMPLE, buildHowItWorksDrafts } from '../src/data/demoSample.mjs';

const BASE_URL = (process.env.DEV_SERVER_URL || 'http://localhost:4321').replace(/\/$/, '');
const OUTPUT_DIR = path.join(process.cwd(), 'public', 'how-it-works');
const VIEWPORT = { width: 1440, height: 900 };
const OUTPUT_WIDTH = 1280;
const OUTPUT_HEIGHT = 720;
const MAX_BYTES = 160 * 1024;

async function ensureServerReachable(url) {
  try {
    const res = await fetch(url, { method: 'GET' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    console.error(
      `\nError: Dev server is not reachable at ${url} (${reason}).\n` +
        'Start it first with "npm run dev" (or "astro dev --background") and then re-run "npm run generate:howitworks".\n'
    );
    process.exit(1);
  }
}

async function applyPolishPass(page) {
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation-duration: 0s !important;
        animation-delay: 0s !important;
        transition-duration: 0s !important;
        transition-delay: 0s !important;
        scroll-behavior: auto !important;
        cursor: none !important;
        caret-color: transparent !important;
      }
      * {
        scrollbar-width: none !important;
      }
      *::-webkit-scrollbar {
        display: none !important;
      }
      #site-header {
        position: relative !important;
      }
      body > canvas {
        display: none !important;
      }
      astro-dev-toolbar,
      [id*="cookie"],
      [class*="cookie-banner"] {
        display: none !important;
      }
    `,
  });

  await page.evaluate(async () => {
    await document.fonts?.ready;
  });
}

async function waitForAppReady(page) {
  await page.waitForLoadState('networkidle');
  await page.locator('#editor #quotation-print-target').waitFor({ state: 'visible', timeout: 15_000 });
  await page.locator('#tool-catalog').waitFor({ state: 'visible', timeout: 15_000 });
  await applyPolishPass(page);
  await page.waitForTimeout(150);
}

async function saveOptimizedWebp(pngBuffer, outPath, { fit = 'cover', background } = {}) {
  const qualities = [86, 80, 74, 68, 60];
  let bestBuffer = null;

  for (const quality of qualities) {
    const candidate = await sharp(pngBuffer)
      .resize(OUTPUT_WIDTH, OUTPUT_HEIGHT, {
        fit,
        position: 'center',
        background,
        kernel: sharp.kernel.lanczos3,
      })
      .webp({ quality, effort: 5 })
      .toBuffer();

    bestBuffer = candidate;
    if (candidate.byteLength <= MAX_BYTES) {
      break;
    }
  }

  await fs.writeFile(outPath, bestBuffer);
  return bestBuffer.byteLength;
}

function clampClip(box) {
  const width = Math.max(1, Math.min(VIEWPORT.width, Math.round(box.width)));
  const height = Math.max(1, Math.min(VIEWPORT.height, Math.round(box.height)));
  const x = Math.max(0, Math.min(VIEWPORT.width - width, Math.round(box.x)));
  const y = Math.max(0, Math.min(VIEWPORT.height - height, Math.round(box.y)));
  return { x, y, width, height };
}

async function captureClip(page, clip, filename, resizeOptions) {
  const pngBuffer = await page.screenshot({
    clip,
    type: 'png',
    animations: 'disabled',
  });
  const outPath = path.join(OUTPUT_DIR, filename);
  const bytes = await saveOptimizedWebp(pngBuffer, outPath, resizeOptions);
  const kb = (bytes / 1024).toFixed(1);
  process.stdout.write(`  saved ${filename} (${kb} KB)\n`);
}

async function seedPageState(page, theme, demoData) {
  await page.addInitScript(
    ({ themeMode, data, sample }) => {
      try {
        localStorage.setItem('theme', themeMode);
        localStorage.setItem('site_language', 'en');
        localStorage.setItem('quote_preferred_country', sample.countryCode);
        localStorage.setItem('quote_preferred_currency', sample.currency);
        localStorage.setItem('quote_preferred_document_type', 'invoice');
        localStorage.setItem('quote_current_draft', JSON.stringify(data.activeInvoice));
        localStorage.setItem('quote_history_list', JSON.stringify(data.historyList));
        localStorage.setItem(`quote_draft_${data.activeInvoice.id}`, JSON.stringify(data.activeInvoice));
        localStorage.setItem(`quote_draft_${data.savedQuote.id}`, JSON.stringify(data.savedQuote));
        localStorage.setItem(`quote_draft_${data.savedReceipt.id}`, JSON.stringify(data.savedReceipt));
      } catch {
        // Ignore storage errors
      }
    },
    { themeMode: theme, data: demoData, sample: DEMO_SAMPLE }
  );
}

async function captureThemeSet(browser, theme, demoData) {
  const suffix = theme === 'dark' ? '-dark' : '';
  const deskBg = theme === 'dark' ? '#0B0F17' : '#F6F7F4';
  const shelfBg = theme === 'dark' ? '#0B0F17' : '#FFFFFF';
  process.stdout.write(`\nCapturing ${theme} theme screenshots...\n`);

  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    locale: 'en-US',
    timezoneId: 'America/New_York',
    reducedMotion: 'reduce',
    acceptDownloads: true,
    colorScheme: theme,
  });

  const page = await context.newPage();
  await seedPageState(page, theme, demoData);
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  await page.evaluate((t) => {
    document.documentElement.classList.toggle('dark', t === 'dark');
  }, theme);

  // STEP 1: Choose a document & style (#tool-catalog)
  const catalogSteps = [
    { id: 'cat-quote', file: `step-1-quote${suffix}.webp` },
    { id: 'cat-invoice', file: `step-1-invoice${suffix}.webp` },
    { id: 'cat-estimate', file: `step-1-estimate${suffix}.webp` },
    { id: 'cat-receipt', file: `step-1-receipt${suffix}.webp` },
  ];

  for (const step of catalogSteps) {
    await page.mouse.move(4, 4);
    const link = page.locator(`#tool-catalog a[data-picker-link][data-item-id="${step.id}"]`);
    await link.scrollIntoViewIfNeeded();
    // Focus triggers ToolCatalog desktop selection without triggering hash navigation
    await link.focus();
    await page.locator(`#tool-catalog li[data-item-id="${step.id}"][data-active="true"]`).waitFor({
      state: 'attached',
      timeout: 5000,
    });
    await page.evaluate(() => {
      const el = document.activeElement;
      if (el && 'blur' in el && typeof el.blur === 'function') el.blur();
      const cat = document.querySelector('#tool-catalog');
      if (cat) {
        const rect = cat.getBoundingClientRect();
        window.scrollTo(0, Math.max(0, Math.round(window.scrollY + rect.top - 32)));
      }
    });
    await page.waitForTimeout(80);

    const catalogClip = await page.evaluate(() => {
      const cat = document.querySelector('#tool-catalog');
      if (!cat) return null;
      const r = cat.getBoundingClientRect();
      return {
        x: Math.max(0, Math.round(r.left - 24)),
        y: Math.max(0, Math.round(r.top - 16)),
        width: Math.min(1440, Math.round(r.width + 48)),
        height: Math.min(900 - Math.max(0, Math.round(r.top - 16)), Math.round(r.height + 28)),
      };
    });
    if (!catalogClip) throw new Error('Missing #tool-catalog');
    await captureClip(page, clampClip(catalogClip), step.file, {
      fit: 'contain',
      background: shelfBg,
    });
  }

  // STEP 2: Fill the live form (#editor)
  // 2a: Logo & branding (top of #editor: Toolbar + Doc Type + Tax & Location + Logo + Live Preview)
  const brandingClip = await page.evaluate(() => {
    const editorRoot = document.querySelector('#editor .max-w-7xl');
    if (!editorRoot) return null;
    const rect = editorRoot.getBoundingClientRect();
    window.scrollTo(0, Math.max(0, Math.round(window.scrollY + rect.top - 12)));
    const updated = editorRoot.getBoundingClientRect();
    const cropW = 1280;
    const cropH = 720;
    return {
      x: Math.max(0, Math.min(1440 - cropW, Math.round(updated.left + updated.width / 2 - cropW / 2))),
      y: Math.max(0, Math.round(updated.top)),
      width: cropW,
      height: cropH,
    };
  });
  if (!brandingClip) throw new Error('Missing #editor .max-w-7xl');
  await page.waitForTimeout(100);
  await captureClip(page, clampClip(brandingClip), `step-2-branding${suffix}.webp`);

  // 2b: Line items (LineItemsEditor + sticky Live Preview)
  const lineItemsClip = await page.evaluate(() => {
    const editorRoot = document.querySelector('#editor .max-w-7xl');
    const itemsCard = document.querySelector('#editor [aria-label="Item 1 description"]')?.closest('section');
    if (!editorRoot || !itemsCard) return null;
    const itemRect = itemsCard.getBoundingClientRect();
    window.scrollTo(0, Math.max(0, Math.round(window.scrollY + itemRect.top - 52)));
    const updatedRoot = editorRoot.getBoundingClientRect();
    const cropW = 1280;
    const cropH = 720;
    return {
      x: Math.max(0, Math.min(1440 - cropW, Math.round(updatedRoot.left + updatedRoot.width / 2 - cropW / 2))),
      y: 28,
      width: cropW,
      height: cropH,
    };
  });
  if (!lineItemsClip) throw new Error('Missing LineItemsEditor');
  await page.waitForTimeout(100);
  await captureClip(page, clampClip(lineItemsClip), `step-2-line-items${suffix}.webp`);

  // 2c: Tax & totals (FinancialSummaryCard + sticky Live Preview)
  const totalsClip = await page.evaluate(() => {
    const editorRoot = document.querySelector('#editor .max-w-7xl');
    const summaryCard = document.querySelector('#shipping-fee')?.closest('section');
    if (!editorRoot || !summaryCard) return null;
    const rect = summaryCard.getBoundingClientRect();
    window.scrollTo(0, Math.max(0, Math.round(window.scrollY + rect.top - 64)));
    const updatedRoot = editorRoot.getBoundingClientRect();
    const cropW = 1280;
    const cropH = 720;
    return {
      x: Math.max(0, Math.min(1440 - cropW, Math.round(updatedRoot.left + updatedRoot.width / 2 - cropW / 2))),
      y: 28,
      width: cropW,
      height: cropH,
    };
  });
  if (!totalsClip) throw new Error('Missing FinancialSummaryCard');
  await page.waitForTimeout(100);
  await captureClip(page, clampClip(totalsClip), `step-2-totals${suffix}.webp`);

  // STEP 3: Download, preview & manage
  // 3a: Full-Screen PDF Viewer & Print (captured before download so modal stays clean)
  await page.evaluate(() => {
    const editorRoot = document.querySelector('#editor .max-w-7xl');
    if (editorRoot) {
      const r = editorRoot.getBoundingClientRect();
      window.scrollTo(0, Math.max(0, Math.round(window.scrollY + r.top - 12)));
    }
  });
  await page.waitForTimeout(80);
  await page.locator('button[aria-label="Open Dedicated Full-Screen PDF Viewer"]').first().click();
  await page.locator('[role="dialog"][aria-label="Full-Page PDF Viewer"]').waitFor({
    state: 'visible',
    timeout: 10_000,
  });
  await page.waitForTimeout(150);
  await captureClip(
    page,
    { x: 0, y: 0, width: 1440, height: 810 },
    `step-3-viewer${suffix}.webp`
  );
  await page.keyboard.press('Escape');
  await page.locator('[role="dialog"][aria-label="Full-Page PDF Viewer"]').waitFor({
    state: 'hidden',
    timeout: 5000,
  });

  // 3b: Download PDF (trigger real PDF download so PostDownloadBar appears cleanly)
  const downloadPromise = page.waitForEvent('download', { timeout: 25_000 }).catch(() => null);
  await page.locator('#editor button[aria-label="Download PDF"]').first().click();
  await downloadPromise;
  await page.locator('[role="region"][aria-label="PDF Downloaded!"]').first().waitFor({
    state: 'visible',
    timeout: 20_000,
  });

  // Dismiss toast so only the clean PostDownloadBar shows
  const toastClose = page.locator('[aria-label="Dismiss notification"]');
  const toastCount = await toastClose.count();
  for (let i = 0; i < toastCount; i++) {
    await toastClose.nth(i).click().catch(() => {});
  }
  await page.waitForTimeout(120);

  const downloadClip = await page.evaluate(() => {
    const editorRoot = document.querySelector('#editor .max-w-7xl');
    if (!editorRoot) return null;
    const editorRect = editorRoot.getBoundingClientRect();
    const editorBottomAbs = window.scrollY + editorRect.bottom;
    window.scrollTo(0, Math.max(0, Math.round(editorBottomAbs - 880)));
    const updatedRect = editorRoot.getBoundingClientRect();
    const cropW = 1280;
    const cropH = 720;
    return {
      x: Math.max(0, Math.min(1440 - cropW, Math.round(updatedRect.left + updatedRect.width / 2 - cropW / 2))),
      y: Math.max(0, Math.min(900 - cropH, Math.round(updatedRect.bottom - cropH + 16))),
      width: cropW,
      height: cropH,
    };
  });
  if (!downloadClip) throw new Error('Could not compute clip for Download PDF view');
  await page.waitForTimeout(100);
  await captureClip(page, clampClip(downloadClip), `step-3-download${suffix}.webp`);

  // 3c: Saved documents (HistoryModal), cropped cleanly around the modal
  await page.evaluate(() => {
    const editorRoot = document.querySelector('#editor .max-w-7xl');
    if (editorRoot) {
      const r = editorRoot.getBoundingClientRect();
      window.scrollTo(0, Math.max(0, Math.round(window.scrollY + r.top - 12)));
    }
  });
  await page.waitForTimeout(80);
  await page.locator('button[aria-label="History"]').first().click();
  const historyDialog = page.locator('[role="dialog"]:not(#mobile-menu)');
  await historyDialog.waitFor({ state: 'visible', timeout: 10_000 });
  await page.waitForTimeout(150);

  const dialogBox = await historyDialog.boundingBox();
  if (!dialogBox) throw new Error('Missing HistoryModal boundingBox');
  const padY = 44;
  const targetH = Math.min(900, Math.round(dialogBox.height + padY * 2));
  const targetW = Math.round((targetH * 16) / 9);
  const historyClip = clampClip({
    x: dialogBox.x + dialogBox.width / 2 - targetW / 2,
    y: dialogBox.y + dialogBox.height / 2 - targetH / 2,
    width: targetW,
    height: targetH,
  });

  await captureClip(page, historyClip, `step-3-saved${suffix}.webp`, {
    fit: 'cover',
    background: deskBg,
  });

  await context.close();
}

async function main() {
  await ensureServerReachable(BASE_URL);
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  const demoData = buildHowItWorksDrafts();
  const browser = await chromium.launch({ headless: true });

  try {
    await captureThemeSet(browser, 'light', demoData);
    await captureThemeSet(browser, 'dark', demoData);
    process.stdout.write(`\nDone! Generated screenshots in ${OUTPUT_DIR}\n`);
  } finally {
    await browser.close();
  }
}

try {
  await main();
} catch (err) {
  console.error(err);
  process.exit(1);
}
