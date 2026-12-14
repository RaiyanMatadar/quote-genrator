import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { DEMO_SAMPLE, buildVideoInitialDraft } from '../src/data/demoSample.mjs';

const BASE_URL = (process.env.DEV_SERVER_URL || 'http://localhost:4321').replace(/\/$/, '');
const OUTPUT_DIR = path.join(process.cwd(), 'public', 'videos');
const VIEWPORT = { width: 1280, height: 720 };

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
        'Start it first with "npm run dev" (or "astro dev --background") and then re-run "npm run generate:video".\n'
    );
    process.exit(1);
  }
}

async function findPlaywrightFfmpeg() {
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const roots = [
    path.join(localAppData, 'ms-playwright'),
    path.join(os.homedir(), '.cache', 'ms-playwright'),
    path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'),
  ];

  for (const root of roots) {
    if (!existsSync(root)) continue;
    const entries = await fs.readdir(root, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory() || !entry.name.startsWith('ffmpeg')) continue;
      const dir = path.join(root, entry.name);
      const candidates = ['ffmpeg-win64.exe', 'ffmpeg-linux', 'ffmpeg-mac', 'ffmpeg'];
      for (const bin of candidates) {
        const full = path.join(dir, bin);
        if (existsSync(full)) return full;
      }
    }
  }
  return null;
}

function findSystemFfmpeg() {
  const res = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  return res.status === 0 ? 'ffmpeg' : null;
}

async function installVisibleCursor(page) {
  await page.evaluate(() => {
    if (document.getElementById('__pw_cursor_root')) return;

    const style = document.createElement('style');
    style.id = '__pw_cursor_style';
    style.textContent = `
      html { scroll-behavior: auto !important; }
      astro-dev-toolbar,
      [id*="cookie"],
      [class*="cookie-banner"] { display: none !important; }
      #site-header { position: relative !important; }
      #__pw_cursor_root {
        position: fixed;
        top: 0;
        left: 0;
        width: 0;
        height: 0;
        z-index: 2147483647;
        pointer-events: none;
      }
      #__pw_cursor_pointer {
        position: fixed;
        top: 0;
        left: 0;
        width: 24px;
        height: 24px;
        transform: translate3d(-100px, -100px, 0);
        transform-origin: 4px 3px;
        transition: transform 70ms cubic-bezier(0.22, 1, 0.36, 1);
        filter: drop-shadow(0 2px 5px rgba(15, 23, 42, 0.35));
      }
      #__pw_cursor_pointer[data-pressed="true"] {
        transform: translate3d(var(--cx, 0px), var(--cy, 0px), 0) scale(0.86);
      }
      #__pw_cursor_ripple {
        position: fixed;
        top: 0;
        left: 0;
        width: 28px;
        height: 28px;
        margin-left: -14px;
        margin-top: -14px;
        border-radius: 9999px;
        border: 2px solid #047857;
        background: rgba(4, 120, 87, 0.14);
        opacity: 0;
        pointer-events: none;
      }
      #__pw_cursor_ripple[data-ring="true"] {
        animation: __pw_ripple 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes __pw_ripple {
        0% { opacity: 0.9; transform: translate3d(var(--rx, 0px), var(--ry, 0px), 0) scale(0.35); }
        100% { opacity: 0; transform: translate3d(var(--rx, 0px), var(--ry, 0px), 0) scale(1.45); }
      }
    `;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = '__pw_cursor_root';

    const ripple = document.createElement('div');
    ripple.id = '__pw_cursor_ripple';

    const pointer = document.createElement('div');
    pointer.id = '__pw_cursor_pointer';
    pointer.innerHTML = [
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">',
      '<path d="M4.5 3.2L18.4 13.3L11.9 14.3L14.7 20.1L12.3 21.2L9.5 15.4L4.9 19.3V3.2Z" fill="#0F172A" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/>',
      '</svg>',
    ].join('');

    root.appendChild(ripple);
    root.appendChild(pointer);
    document.body.appendChild(root);

    window.__pwCursorState = { x: 640, y: 120 };
    window.__setPwCursor = (x, y) => {
      window.__pwCursorState = { x, y };
      pointer.style.setProperty('--cx', `${x}px`);
      pointer.style.setProperty('--cy', `${y}px`);
      pointer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    window.__pulsePwCursor = (x, y) => {
      pointer.setAttribute('data-pressed', 'true');
      ripple.style.setProperty('--rx', `${x}px`);
      ripple.style.setProperty('--ry', `${y}px`);
      ripple.removeAttribute('data-ring');
      void ripple.offsetWidth;
      ripple.setAttribute('data-ring', 'true');
      window.setTimeout(() => {
        pointer.removeAttribute('data-pressed');
      }, 110);
    };
  });
}

async function moveCursorTo(page, cursor, targetX, targetY, durationMs = 620) {
  const startX = cursor.x;
  const startY = cursor.y;
  await page.evaluate(
    ([sx, sy, tx, ty, dur]) =>
      new Promise((resolve) => {
        const start = performance.now();
        const dist = Math.hypot(tx - sx, ty - sy);
        const liftMax = Math.min(18, dist * 0.06);
        function step(now) {
          const t = Math.min(1, (now - start) / dur);
          const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          const arcLift = Math.sin(Math.PI * ease) * liftMax;
          const x = sx + (tx - sx) * ease;
          const y = sy + (ty - sy) * ease - arcLift;
          window.__setPwCursor?.(x, y);
          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        }
        requestAnimationFrame(step);
      }),
    [startX, startY, targetX, targetY, durationMs]
  );
  await page.mouse.move(targetX, targetY);
  cursor.x = targetX;
  cursor.y = targetY;
}

async function smoothScrollTo(page, targetScrollY, durationMs = 550) {
  await page.evaluate(
    ([targetY, dur]) =>
      new Promise((resolve) => {
        const startY = window.scrollY;
        const start = performance.now();
        function step(now) {
          const t = Math.min(1, (now - start) / dur);
          const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          window.scrollTo(0, Math.round(startY + (targetY - startY) * ease));
          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        }
        requestAnimationFrame(step);
      }),
    [targetScrollY, durationMs]
  );
}

async function clickLocator(page, cursor, locator, offset = { xRatio: 0.72, yRatio: 0.54 }, moveMs = 620) {
  const box = await locator.boundingBox();
  if (!box) {
    throw new Error('Target element boundingBox was null');
  }
  const tx = box.x + box.width * offset.xRatio;
  const ty = box.y + box.height * offset.yRatio;
  await moveCursorTo(page, cursor, tx, ty, moveMs);
  await page.waitForTimeout(140);
  await page.evaluate(([cx, cy]) => window.__pulsePwCursor?.(cx, cy), [tx, ty]);
  await page.mouse.click(tx, ty);
  await page.waitForTimeout(140);
}

async function typeHuman(page, text, baseDelayMs = 42) {
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const jitter = ((i * 37) % 5) * 6 - 12;
    const delay = Math.max(15, baseDelayMs + jitter);
    await page.keyboard.type(ch);
    await page.waitForTimeout(delay);
  }
}

async function recordThemeVideo(browser, theme) {
  const suffix = theme === 'dark' ? '-dark' : '';
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `qgf-video-${theme}-`));
  const initialDraft = buildVideoInitialDraft();

  process.stdout.write(`\nRecording ${theme} mode 30s video at 1280x720...\n`);

  const context = await browser.newContext({
    viewport: VIEWPORT,
    locale: 'en-US',
    timezoneId: 'America/New_York',
    colorScheme: theme,
    acceptDownloads: true,
    recordVideo: {
      dir: tmpDir,
      size: VIEWPORT,
    },
  });

  const page = await context.newPage();
  const contextCreatedAt = Date.now();

  await page.addInitScript(
    ({ themeMode, draft }) => {
      try {
        localStorage.setItem('theme', themeMode);
        localStorage.setItem('site_language', 'en');
        localStorage.setItem('quote_preferred_country', 'US');
        localStorage.setItem('quote_preferred_currency', 'USD');
        localStorage.setItem('quote_preferred_document_type', 'quotation');
        localStorage.setItem('quote_current_draft', JSON.stringify(draft));
        localStorage.removeItem('quote_history_list');
      } catch {
        // Ignore storage errors
      }
    },
    { themeMode: theme, draft: initialDraft }
  );

  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle');
  await page.locator('#editor #quotation-print-target').waitFor({ state: 'visible', timeout: 15_000 });
  await page.evaluate(async (t) => {
    document.documentElement.classList.toggle('dark', t === 'dark');
    await document.fonts?.ready;
  }, theme);

  // Position cleanly on the real workspace (#editor) before starting the visible action
  const editorTop = await page.evaluate(() => {
    const el = document.querySelector('#editor .max-w-7xl');
    return el ? Math.max(0, Math.round(window.scrollY + el.getBoundingClientRect().top - 12)) : 0;
  });
  await page.evaluate((y) => window.scrollTo(0, y), editorTop);
  await installVisibleCursor(page);

  const cursor = { x: 640, y: 140 };
  await page.evaluate(([cx, cy]) => window.__setPwCursor?.(cx, cy), [cursor.x, cursor.y]);
  await page.waitForTimeout(250);

  // Mark clean start timestamp so initial load frames can be trimmed cleanly
  const actionStartOffsetSec = Math.max(0, (Date.now() - contextCreatedAt) / 1000);
  const startMs = Date.now();

  // Pause briefly on opening state (Quotation -> switch to Invoice)
  await page.waitForTimeout(450);

  // 1. Choose Invoice
  const invoiceRadio = page.locator('#editor [role="radio"]', { hasText: 'Invoice' }).first();
  await clickLocator(page, cursor, invoiceRadio, { xRatio: 0.78, yRatio: 0.54 }, 480);
  await page.waitForTimeout(550);

  // 2. Scroll down to Bill To (Client) & fill client name at human speed
  const partyScrollY = await page.evaluate(() => {
    const input = document.getElementById('party-to-name');
    if (!input) return window.scrollY;
    return Math.max(0, Math.round(window.scrollY + input.getBoundingClientRect().top - 220));
  });
  await smoothScrollTo(page, partyScrollY, 400);
  await page.waitForTimeout(150);

  const clientInput = page.locator('#party-to-name');
  await clickLocator(page, cursor, clientInput, { xRatio: 0.7, yRatio: 0.55 }, 460);
  await typeHuman(page, DEMO_SAMPLE.to.name, 48);
  await page.waitForTimeout(550);

  // 3. Scroll to Line Items & fill Item 1
  const itemsScrollY = await page.evaluate(() => {
    const desc = document.querySelector('#editor input[aria-label="Item 1 description"]');
    if (!desc) return window.scrollY;
    return Math.max(0, Math.round(window.scrollY + desc.getBoundingClientRect().top - 200));
  });
  await smoothScrollTo(page, itemsScrollY, 400);
  await page.waitForTimeout(150);

  const item1Desc = page.locator('#editor input[aria-label="Item 1 description"]');
  await clickLocator(page, cursor, item1Desc, { xRatio: 0.72, yRatio: 0.52 }, 440);
  await typeHuman(page, DEMO_SAMPLE.items[0].description, 42);
  await page.waitForTimeout(180);

  const item1Rate = page.locator('#editor input[aria-label="Item 1 Rate"]');
  await clickLocator(page, cursor, item1Rate, { xRatio: 0.75, yRatio: 0.52 }, 380);
  await page.keyboard.press('Control+A');
  await typeHuman(page, String(DEMO_SAMPLE.items[0].rate), 50);
  await page.waitForTimeout(550);

  // 4. Click "Add Item" & fill Item 2
  const addItemBtn = page.locator('#editor button', { hasText: 'Add Item' }).first();
  await clickLocator(page, cursor, addItemBtn, { xRatio: 0.82, yRatio: 0.54 }, 440);
  await page.waitForTimeout(280);

  const item2ScrollY = await page.evaluate(() => {
    const desc2 = document.querySelector('#editor input[aria-label="Item 2 description"]');
    if (!desc2) return window.scrollY;
    return Math.max(0, Math.round(window.scrollY + desc2.getBoundingClientRect().top - 230));
  });
  await smoothScrollTo(page, item2ScrollY, 360);

  const item2Desc = page.locator('#editor input[aria-label="Item 2 description"]');
  await clickLocator(page, cursor, item2Desc, { xRatio: 0.72, yRatio: 0.52 }, 420);
  await typeHuman(page, DEMO_SAMPLE.items[1].description, 42);
  await page.waitForTimeout(160);

  const item2Qty = page.locator('#editor input[aria-label="Item 2 Qty"]');
  await clickLocator(page, cursor, item2Qty, { xRatio: 0.75, yRatio: 0.52 }, 360);
  await page.keyboard.press('Control+A');
  await typeHuman(page, String(DEMO_SAMPLE.items[1].quantity), 50);
  await page.waitForTimeout(140);

  const item2Rate = page.locator('#editor input[aria-label="Item 2 Rate"]');
  await clickLocator(page, cursor, item2Rate, { xRatio: 0.75, yRatio: 0.52 }, 360);
  await page.keyboard.press('Control+A');
  await typeHuman(page, String(DEMO_SAMPLE.items[1].rate), 50);

  // Let viewer watch live preview total update to $2,050.00
  await page.waitForTimeout(850);

  // Capture crisp 1280x720 poster frame showing the live populated invoice & Download PDF button
  const posterPng = await page.screenshot({ type: 'png' });
  const posterPath = path.join(OUTPUT_DIR, `demo-poster${suffix}.webp`);
  const posterBytes = await sharp(posterPng)
    .resize(VIEWPORT.width, VIEWPORT.height, { fit: 'cover' })
    .webp({ quality: 84, effort: 5 })
    .toBuffer();
  await fs.writeFile(posterPath, posterBytes);
  process.stdout.write(`  saved ${path.basename(posterPath)} (${(posterBytes.byteLength / 1024).toFixed(1)} KB)\n`);

  // 5. Click Download PDF in sticky Live Preview footer (right column)
  const downloadBtn = page.locator(String.raw`#editor .lg\:col-span-5 button[aria-label="Download PDF"]`).first();
  const downloadPromise = page.waitForEvent('download', { timeout: 25_000 }).catch(() => null);
  await clickLocator(page, cursor, downloadBtn, { xRatio: 0.84, yRatio: 0.54 }, 550);
  await downloadPromise;

  await page.locator('[role="region"][aria-label="PDF Downloaded!"]').first().waitFor({
    state: 'visible',
    timeout: 20_000,
  });

  // Park cursor cleanly off the PostDownloadBar
  await moveCursorTo(page, cursor, 1180, 220, 380);

  // Pad end hold so total action duration lands around ~30 seconds
  const elapsedMs = Date.now() - startMs;
  const remainingHoldMs = Math.max(1800, 29_500 - elapsedMs);
  await page.waitForTimeout(remainingHoldMs);

  const totalActionSec = ((Date.now() - startMs) / 1000).toFixed(1);
  process.stdout.write(`  recorded action duration: ${totalActionSec}s\n`);

  const videoHandle = page.video();
  await context.close();
  const rawVideoPath = await videoHandle.path();

  const pwFfmpeg = await findPlaywrightFfmpeg();
  const sysFfmpeg = findSystemFfmpeg();
  const webmOutPath = path.join(OUTPUT_DIR, `demo${suffix}.webm`);

  if (pwFfmpeg) {
    execFileSync(
      pwFfmpeg,
      [
        '-y',
        '-ss',
        actionStartOffsetSec.toFixed(2),
        '-i',
        rawVideoPath,
        '-c:v',
        'libvpx-vp9',
        '-crf',
        '31',
        '-b:v',
        '0',
        '-deadline',
        'good',
        '-cpu-used',
        '6',
        '-an',
        webmOutPath,
      ],
      { stdio: 'ignore' }
    );
  } else {
    await fs.copyFile(rawVideoPath, webmOutPath);
  }

  const webmStats = await fs.stat(webmOutPath);
  process.stdout.write(`  saved ${path.basename(webmOutPath)} (${(webmStats.size / 1024).toFixed(1)} KB)\n`);

  if (sysFfmpeg) {
    const mp4OutPath = path.join(OUTPUT_DIR, `demo${suffix}.mp4`);
    execFileSync(
      sysFfmpeg,
      [
        '-y',
        '-ss',
        actionStartOffsetSec.toFixed(2),
        '-i',
        rawVideoPath,
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-crf',
        '22',
        '-an',
        mp4OutPath,
      ],
      { stdio: 'ignore' }
    );
    const mp4Stats = await fs.stat(mp4OutPath);
    process.stdout.write(`  saved ${path.basename(mp4OutPath)} (${(mp4Stats.size / 1024).toFixed(1)} KB)\n`);
  }

  await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
}

async function main() {
  await ensureServerReachable(BASE_URL);
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  // Remove old stale demo.mp4 if no system ffmpeg can regenerate it cleanly
  if (!findSystemFfmpeg()) {
    await fs.rm(path.join(OUTPUT_DIR, 'demo.mp4'), { force: true }).catch(() => {});
    await fs.rm(path.join(OUTPUT_DIR, 'demo-dark.mp4'), { force: true }).catch(() => {});
  }

  const browser = await chromium.launch({ headless: true });
  try {
    await recordThemeVideo(browser, 'light');
    await recordThemeVideo(browser, 'dark');
    process.stdout.write(`\nDone! Generated 30s walkthrough videos & posters in ${OUTPUT_DIR}\n`);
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
