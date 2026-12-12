import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const BASE_URL = (process.env.DEV_SERVER_URL || 'http://localhost:4321').replace(/\/$/, '');
const OUTPUT_DIR = path.join(process.cwd(), 'public', 'how-it-works');
const VIEWPORT = { width: 1440, height: 900 };
const OUTPUT_WIDTH = 1280;
const OUTPUT_HEIGHT = 720;
const MAX_BYTES = 150 * 1024;

// Crisp geometric brand mark SVG data URL for demo company (no personal data)
const DEMO_LOGO_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="168" height="44" viewBox="0 0 168 44" fill="none">',
  '<rect x="0.5" y="0.5" width="167" height="43" rx="9.5" fill="#FFFDF9" stroke="#DDD6C8"/>',
  '<rect x="6" y="6" width="32" height="32" rx="8" fill="#B84A27"/>',
  '<path d="M14 27.5V16.5L22 24.5L30 16.5V27.5" stroke="#FFFDF9" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  '<text x="46" y="21" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#181614">NORTHWIND</text>',
  '<text x="46" y="33" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="600" letter-spacing="1.4" fill="#534D46">DESIGN CO.</text>',
  '</svg>',
].join('');
const DEMO_LOGO_DATA_URL = `data:image/svg+xml;base64,${Buffer.from(DEMO_LOGO_SVG, 'utf8').toString('base64')}`;

function buildDemoDrafts() {
  const activeId = 'demo-inv-2026-014';
  const quoteId = 'demo-quo-2026-031';
  const prevInvId = 'demo-inv-2026-009';

  const activeItems = [
    {
      id: 'demo-item-1',
      description: 'Brand Identity & Design System',
      details: 'Logo lockups, typography scale, color tokens, and usage guidelines.',
      quantity: 1,
      unit: 'proj',
      rate: 1850,
      amount: 1850,
      isTaxable: true,
    },
    {
      id: 'demo-item-2',
      description: 'Marketing Site & Product Pages',
      details: 'Responsive Astro + React build with accessible navigation.',
      quantity: 32,
      unit: 'hrs',
      rate: 95,
      amount: 3040,
      isTaxable: true,
    },
    {
      id: 'demo-item-3',
      description: 'Interactive Quote Calculator',
      details: 'Client-side tax, discount, and multi-currency math engine.',
      quantity: 12,
      unit: 'hrs',
      rate: 110,
      amount: 1320,
      isTaxable: true,
    },
    {
      id: 'demo-item-4',
      description: 'Print-Ready PDF Template Suite',
      details: 'A4 pagination, vector typography, and logo alignment presets.',
      quantity: 1,
      unit: 'set',
      rate: 650,
      amount: 650,
      isTaxable: true,
    },
    {
      id: 'demo-item-5',
      description: 'Cross-Browser QA & Accessibility Audit',
      details: 'Keyboard navigation, screen reader labels, and mobile checks.',
      quantity: 6,
      unit: 'hrs',
      rate: 90,
      amount: 540,
      isTaxable: false,
    },
    {
      id: 'demo-item-6',
      description: 'Cloudflare Edge Deployment & Handoff',
      details: 'Static build pipeline, caching headers, and team walkthrough.',
      quantity: 1,
      unit: 'setup',
      rate: 420,
      amount: 420,
      isTaxable: false,
    },
  ];

  const activeInvoice = {
    id: activeId,
    documentType: 'invoice',
    lastUpdated: '2026-12-10T14:20:00.000Z',
    currency: 'USD',
    language: 'en',
    meta: {
      title: 'INVOICE',
      quoteNumber: 'INV-2026-014',
      issueDate: '2026-12-01',
      validUntil: '2026-12-31',
      poNumber: 'PO-4821',
    },
    branding: {
      logoUrl: DEMO_LOGO_DATA_URL,
      logoWidth: 155,
      logoAlignment: 'left',
      templateId: 'minimalist',
      accentColor: '#171717',
    },
    from: {
      name: 'Northwind Design Co.',
      email: 'billing@northwind.example',
      phone: '+1 (555) 234-8910',
      address: '420 Pinecrest Ave, Suite 4B',
      cityStateZip: 'Portland, OR 97205',
      taxId: 'EIN 94-0001824',
    },
    to: {
      name: 'Harborline Logistics Ltd.',
      email: 'ap@harborline.example',
      phone: '+1 (555) 890-4412',
      address: '88 Dockside Way, Floor 3',
      cityStateZip: 'Seattle, WA 98104',
      taxId: 'TAX 82-4419201',
      shipToAddress: '',
      hasShippingAddress: false,
    },
    items: activeItems,
    financials: {
      subtotal: 7820,
      discountType: 'percentage',
      discountValue: 5,
      discountAmount: 391,
      taxes: [
        { id: 'demo-tax-1', name: 'Sales Tax / VAT', rate: 10, amount: 651.7 },
      ],
      shipping: 120,
      total: 8200.7,
      amountPaid: 2500,
      balanceDue: 5700.7,
    },
    payment: {
      bankName: 'Pacific First Bank',
      accountName: 'Northwind Design Co. LLC',
      accountNumber: '0048192044',
      ibanSwift: 'PFBKUS33XXX',
      paymentLink: 'https://pay.northwind.example/inv-014',
      notes: 'Thank you for partnering with Northwind Design Co. on your Q4 launch.',
      terms: 'Net 30 days from invoice date. Wire or ACH preferred.',
    },
    signature: {
      enabled: true,
      type: 'typed',
      typedName: 'Clara Vance',
      signedDate: '2026-12-01',
      signerTitle: 'Managing Partner',
      declarationText: 'Authorized invoice issued by Northwind Design Co.',
    },
  };

  const savedQuote = {
    ...activeInvoice,
    id: quoteId,
    documentType: 'quotation',
    lastUpdated: '2026-12-06T10:15:00.000Z',
    meta: {
      title: 'QUOTATION',
      quoteNumber: 'QUO-2026-031',
      issueDate: '2026-11-28',
      validUntil: '2026-12-28',
      poNumber: 'RFP-119',
    },
    to: {
      ...activeInvoice.to,
      name: 'Oakridge Dental Clinic',
      email: 'office@oakridgedental.example',
    },
    financials: {
      ...activeInvoice.financials,
      total: 3480,
      amountPaid: 0,
      balanceDue: 3480,
    },
  };

  const savedPrevInvoice = {
    ...activeInvoice,
    id: prevInvId,
    documentType: 'invoice',
    lastUpdated: '2026-11-20T16:45:00.000Z',
    meta: {
      title: 'INVOICE',
      quoteNumber: 'INV-2026-009',
      issueDate: '2026-11-10',
      validUntil: '2026-12-10',
      poNumber: 'PO-4702',
    },
    to: {
      ...activeInvoice.to,
      name: 'Cedar & Pine Builders',
      email: 'accounts@cedarpine.example',
    },
    financials: {
      ...activeInvoice.financials,
      total: 4920,
      amountPaid: 4920,
      balanceDue: 0,
    },
  };

  const historyList = [
    {
      id: activeId,
      documentType: 'invoice',
      quoteNumber: activeInvoice.meta.quoteNumber,
      clientName: activeInvoice.to.name,
      total: activeInvoice.financials.total,
      currency: 'USD',
      lastUpdated: activeInvoice.lastUpdated,
    },
    {
      id: quoteId,
      documentType: 'quotation',
      quoteNumber: savedQuote.meta.quoteNumber,
      clientName: savedQuote.to.name,
      total: savedQuote.financials.total,
      currency: 'USD',
      lastUpdated: savedQuote.lastUpdated,
    },
    {
      id: prevInvId,
      documentType: 'invoice',
      quoteNumber: savedPrevInvoice.meta.quoteNumber,
      clientName: savedPrevInvoice.to.name,
      total: savedPrevInvoice.financials.total,
      currency: 'USD',
      lastUpdated: savedPrevInvoice.lastUpdated,
    },
  ];

  return {
    activeInvoice,
    savedQuote,
    savedPrevInvoice,
    historyList,
  };
}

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
  const width = Math.min(VIEWPORT.width, Math.round(box.width));
  const height = Math.min(VIEWPORT.height, Math.round(box.height));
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
    ({ themeMode, data }) => {
      try {
        localStorage.setItem('theme', themeMode);
        localStorage.setItem('site_language', 'en');
        localStorage.setItem('quote_preferred_currency', 'USD');
        localStorage.setItem('quote_preferred_document_type', 'invoice');
        localStorage.setItem('quote_current_draft', JSON.stringify(data.activeInvoice));
        localStorage.setItem('quote_history_list', JSON.stringify(data.historyList));
        localStorage.setItem(`quote_draft_${data.activeInvoice.id}`, JSON.stringify(data.activeInvoice));
        localStorage.setItem(`quote_draft_${data.savedQuote.id}`, JSON.stringify(data.savedQuote));
        localStorage.setItem(`quote_draft_${data.savedPrevInvoice.id}`, JSON.stringify(data.savedPrevInvoice));
      } catch {
        // Ignore storage errors
      }
    },
    { themeMode: theme, data: demoData }
  );
}

async function captureThemeSet(browser, theme, demoData) {
  const suffix = theme === 'dark' ? '-dark' : '';
  const deskBg = theme === 'dark' ? '#121110' : '#F5F1E8';
  process.stdout.write(`\nCapturing ${theme} theme screenshots...\n`);

  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
    acceptDownloads: true,
    colorScheme: theme,
  });

  const page = await context.newPage();
  await seedPageState(page, theme, demoData);
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page);

  await page.evaluate((t) => {
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, theme);

  // STEP 1: Choose a template / document type (#tool-catalog)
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
        window.scrollTo(0, Math.max(0, Math.round(window.scrollY + rect.top - 40)));
      }
    });
    await page.waitForTimeout(80);

    const catalogClip = await page.evaluate(() => {
      const cat = document.querySelector('#tool-catalog');
      if (!cat) return null;
      const r = cat.getBoundingClientRect();
      return {
        x: Math.max(0, Math.round(r.left - 24)),
        y: Math.max(0, Math.round(r.top - 20)),
        width: Math.min(1440, Math.round(r.width + 48)),
        height: Math.min(900 - Math.max(0, Math.round(r.top - 20)), Math.round(r.height + 36)),
      };
    });
    if (!catalogClip) throw new Error('Missing #tool-catalog');
    await captureClip(page, clampClip(catalogClip), step.file, {
      fit: 'contain',
      background: deskBg,
    });
  }

  // STEP 2: Fill the live form (#editor)
  // 2a: Logo & branding (top of #editor: Toolbar + Doc Type + LogoUploader + Live Preview)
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
    const itemsCard = document.querySelector('#editor [aria-label="Item 1 description"]')?.closest('.rounded-2xl');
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
    const summaryCard = document.querySelector('#shipping-fee')?.closest('.rounded-2xl');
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
    // Align bottom of #editor .max-w-7xl cleanly near bottom of 900px viewport so #features doesn't peek in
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

  // 3c: Saved documents (HistoryModal)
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
  await captureClip(
    page,
    { x: 0, y: 45, width: 1440, height: 810 },
    `step-3-saved${suffix}.webp`
  );

  await context.close();
}

async function main() {
  await ensureServerReachable(BASE_URL);
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  const demoData = buildDemoDrafts();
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
