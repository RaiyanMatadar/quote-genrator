// Shared sample data used across HeroStageDemo, the 30-second video script,
// and the "How it works" screenshot script.

const NORTHWIND_LOGO_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="168" height="44" viewBox="0 0 168 44" fill="none">',
  '<rect x="0.5" y="0.5" width="167" height="43" rx="9.5" fill="#FFFFFF" stroke="#E2E8F0"/>',
  '<rect x="6" y="6" width="32" height="32" rx="8" fill="#047857"/>',
  '<path d="M14 27.5V16.5L22 24.5L30 16.5V27.5" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  '<text x="46" y="21" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0F172A">NORTHWIND</text>',
  '<text x="46" y="33" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="600" letter-spacing="1.4" fill="#475569">STUDIO</text>',
  '</svg>',
].join('');

export const DEMO_LOGO_DATA_URL = `data:image/svg+xml;base64,${
  typeof Buffer !== 'undefined'
    ? Buffer.from(NORTHWIND_LOGO_SVG, 'utf8').toString('base64')
    : btoa(NORTHWIND_LOGO_SVG)
}`;

export const DEMO_SAMPLE = {
  countryCode: 'US',
  currency: 'USD',
  currencySymbol: '$',
  paperSize: 'letter',
  dateFormat: 'MM/DD/YYYY',
  templateId: 'minimalist',
  accentColor: '#171717',
  issueDate: '2026-12-01',
  validUntil: '2026-12-31',
  poNumber: 'PO-4821',
  numbers: {
    invoice: 'INV-2026-01',
    quotation: 'QUO-2026-01',
    estimate: 'EST-2026-01',
    receipt: 'REC-2026-01',
  },
  from: {
    name: 'Northwind Studio',
    email: 'billing@northwind.example',
    phone: '+1 (555) 234-8910',
    address: '420 Pinecrest Ave, Suite 4B',
    cityStateZip: 'Portland, OR 97205',
    taxId: '94-0001824',
  },
  to: {
    name: 'Harborline Co.',
    email: 'ap@harborline.example',
    phone: '+1 (555) 890-4412',
    address: '88 Dockside Way, Floor 3',
    cityStateZip: 'Seattle, WA 98104',
    taxId: '82-4419201',
  },
  items: [
    {
      id: 'demo-item-1',
      description: 'Brand Identity System',
      details: 'Logo lockups, typography scale, and color tokens.',
      quantity: 1,
      unit: 'proj',
      rate: 1200,
      amount: 1200,
      isTaxable: true,
    },
    {
      id: 'demo-item-2',
      description: 'Web App Development',
      details: 'Responsive React front-end and accessibility QA.',
      quantity: 10,
      unit: 'hrs',
      rate: 85,
      amount: 850,
      isTaxable: true,
    },
  ],
  payment: {
    bankName: 'Pacific First Bank',
    accountName: 'Northwind Studio LLC',
    accountNumber: '•••• •••• 9821',
    ibanSwift: 'PFBKUS33XXX',
    routingCode: '121000358',
    instantPayId: '',
    paymentLink: 'https://pay.northwind.example/inv-01',
    notes: 'Thank you for your business!',
    terms: 'Payment is due by the due date shown above. Please include the invoice number on your transfer.',
  },
  signature: {
    enabled: true,
    type: 'typed',
    typedName: 'Clara Vance',
    signedDate: '2026-12-01',
    signerTitle: 'Managing Partner',
    declarationText: 'Payment is due by the due date specified on this invoice. Thank you for your business.',
  },
};

function createBaseDraft({ id, documentType, title, quoteNumber, toName, items, amountPaid = 0, logoUrl = '' }) {
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const total = subtotal;
  const balanceDue = Math.max(0, total - amountPaid);

  return {
    id,
    documentType,
    lastUpdated: '2026-12-10T14:20:00.000Z',
    currency: DEMO_SAMPLE.currency,
    language: 'en',
    countryCode: DEMO_SAMPLE.countryCode,
    paperSize: DEMO_SAMPLE.paperSize,
    dateFormat: DEMO_SAMPLE.dateFormat,
    paymentTermsPreset: 'net_30',
    meta: {
      title,
      quoteNumber,
      issueDate: DEMO_SAMPLE.issueDate,
      validUntil: DEMO_SAMPLE.validUntil,
      poNumber: DEMO_SAMPLE.poNumber,
    },
    branding: {
      logoUrl,
      logoWidth: 150,
      logoAlignment: 'left',
      templateId: DEMO_SAMPLE.templateId,
      accentColor: DEMO_SAMPLE.accentColor,
    },
    from: { ...DEMO_SAMPLE.from },
    to: {
      ...DEMO_SAMPLE.to,
      name: toName,
      hasShippingAddress: false,
      shipToAddress: '',
    },
    items: items.map((item) => ({ ...item })),
    financials: {
      subtotal,
      discountType: 'percentage',
      discountValue: 0,
      discountAmount: 0,
      taxes: [],
      shipping: 0,
      total,
      amountPaid,
      balanceDue,
      taxMode: 'exclusive',
      roundingMode: 'per-invoice',
    },
    payment: { ...DEMO_SAMPLE.payment },
    signature: {
      ...DEMO_SAMPLE.signature,
      declarationText:
        documentType === 'invoice'
          ? 'Payment is due by the due date specified on this invoice. Thank you for your business.'
          : 'By signing above, the client accepts the pricing, scope, and terms outlined in this quotation.',
    },
  };
}

/**
 * Initial clean quote state for the 30-second video recording:
 * Quotation selected, Northwind Studio pre-filled, client name blank, 1 blank item.
 */
export function buildVideoInitialDraft() {
  return createBaseDraft({
    id: 'demo-video-active',
    documentType: 'quotation',
    title: 'QUOTATION',
    quoteNumber: DEMO_SAMPLE.numbers.quotation,
    toName: '',
    items: [
      {
        id: 'demo-item-1',
        description: '',
        details: '',
        quantity: 1,
        unit: '',
        rate: 0,
        amount: 0,
        isTaxable: true,
      },
    ],
  });
}

/**
 * Populated drafts used for "How it works" screenshots and history modal.
 */
export function buildHowItWorksDrafts() {
  const activeId = 'demo-inv-2026-01';
  const quoteId = 'demo-quo-2026-01';
  const receiptId = 'demo-rec-2026-01';

  const activeInvoice = createBaseDraft({
    id: activeId,
    documentType: 'invoice',
    title: 'INVOICE',
    quoteNumber: DEMO_SAMPLE.numbers.invoice,
    toName: DEMO_SAMPLE.to.name,
    items: DEMO_SAMPLE.items,
    logoUrl: DEMO_LOGO_DATA_URL,
  });

  const savedQuote = createBaseDraft({
    id: quoteId,
    documentType: 'quotation',
    title: 'QUOTATION',
    quoteNumber: DEMO_SAMPLE.numbers.quotation,
    toName: DEMO_SAMPLE.to.name,
    items: [DEMO_SAMPLE.items[0]],
    logoUrl: DEMO_LOGO_DATA_URL,
  });
  savedQuote.lastUpdated = '2026-12-06T10:15:00.000Z';

  const savedReceipt = createBaseDraft({
    id: receiptId,
    documentType: 'receipt',
    title: 'PAYMENT RECEIPT',
    quoteNumber: DEMO_SAMPLE.numbers.receipt,
    toName: DEMO_SAMPLE.to.name,
    items: DEMO_SAMPLE.items,
    amountPaid: 2050,
    logoUrl: DEMO_LOGO_DATA_URL,
  });
  savedReceipt.lastUpdated = '2026-11-28T16:45:00.000Z';

  const historyList = [
    {
      id: activeId,
      documentType: 'invoice',
      quoteNumber: activeInvoice.meta.quoteNumber,
      clientName: activeInvoice.to.name,
      total: activeInvoice.financials.total,
      currency: DEMO_SAMPLE.currency,
      lastUpdated: activeInvoice.lastUpdated,
    },
    {
      id: quoteId,
      documentType: 'quotation',
      quoteNumber: savedQuote.meta.quoteNumber,
      clientName: savedQuote.to.name,
      total: savedQuote.financials.total,
      currency: DEMO_SAMPLE.currency,
      lastUpdated: savedQuote.lastUpdated,
    },
    {
      id: receiptId,
      documentType: 'receipt',
      quoteNumber: savedReceipt.meta.quoteNumber,
      clientName: savedReceipt.to.name,
      total: savedReceipt.financials.total,
      currency: DEMO_SAMPLE.currency,
      lastUpdated: savedReceipt.lastUpdated,
    },
  ];

  return {
    activeInvoice,
    savedQuote,
    savedReceipt,
    historyList,
  };
}
