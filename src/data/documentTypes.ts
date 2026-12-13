import type {
  Branding,
  DocumentCategory,
  DocumentType,
  DocumentTypeDetails,
} from '../types/quote';

export type DocumentPreviewVariant =
  | 'quote'
  | 'estimate'
  | 'invoice'
  | 'tax-invoice'
  | 'proforma'
  | 'commercial'
  | 'receipt'
  | 'purchase-order'
  | 'credit-note'
  | 'reminder';

export interface DocumentTotalsRowsConfig {
  showSubtotal: boolean;
  showDiscount: boolean;
  showTaxes: boolean;
  showShipping: boolean;
  showLateFee: boolean;
  showWithholding: boolean;
  showAmountPaid: boolean;
  showBalanceDue: boolean;
  showEstimateRange: boolean;
}

export interface DocumentRelationsConfig {
  kind: 'none' | 'references-invoice' | 'confirms-payment' | 'fulfills-requisition';
  referenceField?: keyof DocumentTypeDetails;
  referenceLabel?: string;
}

export interface DocumentTypeConfig {
  id: DocumentType;
  /** Matching catalog card ID in src/data/catalog.ts */
  catalogId: string;
  /** Matching QuickStart bucket for landing badges & tints */
  quickStartType:
    | 'invoice'
    | 'quote'
    | 'estimate'
    | 'receipt'
    | 'purchase-order'
    | 'credit-note';
  label: string;
  shortLabel: string;
  category: DocumentCategory;
  categoryLabel: string;
  description: string;
  defaultTitle: string;
  numberPrefix: string;
  numberLabel: string;
  secondaryRefLabel: string;
  editorHeading: string;
  tabEditLabel: string;
  previewVariant: DocumentPreviewVariant;
  partyLabels: {
    fromLabel: string;
    fromPlaceholder: string;
    toLabel: string;
    toPlaceholder: string;
  };
  dateFields: {
    issueLabel: string;
    secondaryLabel: string;
    showSecondaryDate: boolean;
  };
  features: {
    showPaymentInstructions: boolean;
    showAmountPaid: boolean;
    showBalanceDue: boolean;
    showPaymentStatus: boolean;
    showPaymentMethod: boolean;
    showDeliveryDate: boolean;
    showInvoiceReference: boolean;
    showEstimateRange: boolean;
    showCustomsFields: boolean;
    showLateFee: boolean;
    defaultShipToOpen: boolean;
    isCreditAdjustment: boolean;
  };
  lineItemColumns: {
    showUnit: boolean;
    showTaxToggle: boolean;
    showHsCode: boolean;
    showOriginCountry: boolean;
    descriptionHeader?: string;
    quantityHeader?: string;
    rateHeader?: string;
    amountHeader?: string;
  };
  totalsRows: DocumentTotalsRowsConfig;
  relations: DocumentRelationsConfig;
  totalsLabels: {
    totalLabel: string;
    amountPaidLabel: string;
    balanceDueLabel: string;
  };
  stamp?: string;
  disclaimer?: string;
  defaultNotes: string;
  defaultTerms: string;
  defaultDeclaration: string;
  preferredTemplateId?: Branding['templateId'];
  /** Type-specific keys in DocumentTypeDetails owned by this document type */
  specificDetailKeys: Array<keyof DocumentTypeDetails>;
  filenamePrefix: string;
  /** Primary selector pills shown at top of editor */
  isPrimaryRadio?: boolean;
}

type RawDocumentTypeConfig = Omit<
  DocumentTypeConfig,
  'previewVariant' | 'totalsRows' | 'relations'
> & {
  previewVariant?: DocumentPreviewVariant;
  totalsRows?: Partial<DocumentTotalsRowsConfig>;
  relations?: DocumentRelationsConfig;
};

const PREVIEW_VARIANT_MAP: Record<DocumentType, DocumentPreviewVariant> = {
  quotation: 'quote',
  quote: 'quote',
  estimate: 'estimate',
  invoice: 'invoice',
  'tax-invoice': 'tax-invoice',
  'proforma-invoice': 'proforma',
  'commercial-invoice': 'commercial',
  receipt: 'receipt',
  'purchase-order': 'purchase-order',
  'credit-note': 'credit-note',
  'payment-reminder': 'reminder',
};

const RELATIONS_MAP: Record<DocumentType, DocumentRelationsConfig> = {
  quotation: { kind: 'none' },
  quote: { kind: 'none' },
  estimate: { kind: 'none' },
  invoice: { kind: 'none' },
  'tax-invoice': { kind: 'none' },
  'proforma-invoice': { kind: 'none' },
  'commercial-invoice': { kind: 'none' },
  receipt: {
    kind: 'confirms-payment',
    referenceField: 'originalInvoiceNumber',
    referenceLabel: 'Settled Invoice #',
  },
  'purchase-order': {
    kind: 'fulfills-requisition',
    referenceField: 'requisitionNumber',
    referenceLabel: 'Requisition #',
  },
  'credit-note': {
    kind: 'references-invoice',
    referenceField: 'originalInvoiceNumber',
    referenceLabel: 'Original Invoice #',
  },
  'payment-reminder': {
    kind: 'references-invoice',
    referenceField: 'originalInvoiceNumber',
    referenceLabel: 'Overdue Invoice #',
  },
};

function buildConfig(raw: RawDocumentTypeConfig): DocumentTypeConfig {
  return {
    ...raw,
    previewVariant: raw.previewVariant ?? PREVIEW_VARIANT_MAP[raw.id],
    totalsRows: {
      showSubtotal: true,
      showDiscount: true,
      showTaxes: true,
      showShipping: true,
      showLateFee: raw.features.showLateFee,
      showWithholding: true,
      showAmountPaid: raw.features.showAmountPaid,
      showBalanceDue: raw.features.showBalanceDue,
      showEstimateRange: raw.features.showEstimateRange,
      ...(raw.totalsRows ?? {}),
    },
    relations: raw.relations ?? RELATIONS_MAP[raw.id],
  };
}

export const DOCUMENT_TYPE_REGISTRY: Record<DocumentType, DocumentTypeConfig> = {
  quotation: buildConfig({
    id: 'quotation',
    catalogId: 'cat-quotation',
    quickStartType: 'quote',
    label: 'Quotation',
    shortLabel: 'Quotation',
    category: 'quotes',
    categoryLabel: 'Quotes and estimates',
    description: 'A formal price list for the exact goods or work needed.',
    defaultTitle: 'QUOTATION',
    numberPrefix: 'QUO-',
    numberLabel: 'Quote #',
    secondaryRefLabel: 'P.O. / Ref #',
    editorHeading: 'QUOTATION FORM EDITOR',
    tabEditLabel: 'Edit Quotation',
    partyLabels: {
      fromLabel: 'From (Your Business)',
      fromPlaceholder: 'Your Company / Name',
      toLabel: 'Quote To (Client)',
      toPlaceholder: 'Client or Company Name',
    },
    dateFields: {
      issueLabel: 'Date',
      secondaryLabel: 'Valid Until',
      showSecondaryDate: true,
    },
    features: {
      showPaymentInstructions: false,
      showAmountPaid: false,
      showBalanceDue: false,
      showPaymentStatus: false,
      showPaymentMethod: false,
      showDeliveryDate: false,
      showInvoiceReference: false,
      showEstimateRange: false,
      showCustomsFields: false,
      showLateFee: false,
      defaultShipToOpen: false,
      isCreditAdjustment: false,
    },
    lineItemColumns: {
      showUnit: true,
      showTaxToggle: true,
      showHsCode: false,
      showOriginCountry: false,
      descriptionHeader: 'Item / SKU Requested',
      rateHeader: 'Agreed Unit Price',
      amountHeader: 'Line Total',
    },
    totalsLabels: {
      totalLabel: 'Quoted Total',
      amountPaidLabel: 'Deposit',
      balanceDueLabel: 'Balance Due',
    },
    stamp: 'VALID OFFER',
    defaultNotes:
      'Thank you for considering us. Please review the scope, pricing, and timeline below.',
    defaultTerms:
      'Quote valid for 30 calendar days from issue date. Pricing excludes scope changes.',
    defaultDeclaration:
      'By signing above, the client accepts the pricing, scope, and terms outlined in this quotation.',
    specificDetailKeys: [],
    filenamePrefix: 'Quotation',
    isPrimaryRadio: true,
  }),
  quote: buildConfig({
    id: 'quote',
    catalogId: 'cat-quote',
    quickStartType: 'quote',
    label: 'Quote',
    shortLabel: 'Quote',
    category: 'quotes',
    categoryLabel: 'Quotes and estimates',
    description: 'A firm price you send before a job so clients can agree.',
    defaultTitle: 'QUOTE',
    numberPrefix: 'QUO-',
    numberLabel: 'Quote #',
    secondaryRefLabel: 'Project Ref #',
    editorHeading: 'QUOTE FORM EDITOR',
    tabEditLabel: 'Edit Quote',
    partyLabels: {
      fromLabel: 'From (Your Business)',
      fromPlaceholder: 'Your Company / Name',
      toLabel: 'Prepared For',
      toPlaceholder: 'Client or Company Name',
    },
    dateFields: {
      issueLabel: 'Quote Date',
      secondaryLabel: 'Valid Until',
      showSecondaryDate: true,
    },
    features: {
      showPaymentInstructions: false,
      showAmountPaid: false,
      showBalanceDue: false,
      showPaymentStatus: false,
      showPaymentMethod: false,
      showDeliveryDate: false,
      showInvoiceReference: false,
      showEstimateRange: false,
      showCustomsFields: false,
      showLateFee: false,
      defaultShipToOpen: false,
      isCreditAdjustment: false,
    },
    lineItemColumns: {
      showUnit: true,
      showTaxToggle: true,
      showHsCode: false,
      showOriginCountry: false,
      descriptionHeader: 'Item / SKU Requested',
      rateHeader: 'Agreed Unit Price',
      amountHeader: 'Line Total',
    },
    totalsLabels: {
      totalLabel: 'Quoted Price',
      amountPaidLabel: 'Deposit',
      balanceDueLabel: 'Balance Due',
    },
    stamp: 'FIRM QUOTE',
    defaultNotes:
      'Fixed-price quote covering the deliverables listed above. Reply or sign to approve.',
    defaultTerms:
      'Valid for 30 days. Work begins upon written approval and initial deposit if applicable.',
    defaultDeclaration:
      'By signing above, the client approves this quote and authorizes work to begin.',
    specificDetailKeys: [],
    filenamePrefix: 'Quote',
  }),
  estimate: buildConfig({
    id: 'estimate',
    catalogId: 'cat-estimate',
    quickStartType: 'estimate',
    label: 'Estimate',
    shortLabel: 'Estimate',
    category: 'quotes',
    categoryLabel: 'Quotes and estimates',
    description: 'A rough cost guess you share before knowing exact hours.',
    defaultTitle: 'ESTIMATE',
    numberPrefix: 'EST-',
    numberLabel: 'Estimate #',
    secondaryRefLabel: 'Job / Site Ref',
    editorHeading: 'ESTIMATE FORM EDITOR',
    tabEditLabel: 'Edit Estimate',
    partyLabels: {
      fromLabel: 'From (Your Business)',
      fromPlaceholder: 'Your Company / Name',
      toLabel: 'Estimated For',
      toPlaceholder: 'Client or Company Name',
    },
    dateFields: {
      issueLabel: 'Estimate Date',
      secondaryLabel: 'Valid Until',
      showSecondaryDate: true,
    },
    features: {
      showPaymentInstructions: false,
      showAmountPaid: false,
      showBalanceDue: false,
      showPaymentStatus: false,
      showPaymentMethod: false,
      showDeliveryDate: false,
      showInvoiceReference: false,
      showEstimateRange: true,
      showCustomsFields: false,
      showLateFee: false,
      defaultShipToOpen: false,
      isCreditAdjustment: false,
    },
    lineItemColumns: {
      showUnit: true,
      showTaxToggle: true,
      showHsCode: false,
      showOriginCountry: false,
      descriptionHeader: 'Item / SKU Requested',
      rateHeader: 'Agreed Unit Price',
      amountHeader: 'Line Total',
    },
    totalsLabels: {
      totalLabel: 'Estimated Total',
      amountPaidLabel: 'Deposit',
      balanceDueLabel: 'Estimated Balance',
    },
    stamp: 'APPROXIMATE',
    disclaimer:
      'Non-binding cost estimate. Final billing reflects actual hours, materials, and approved changes.',
    defaultNotes:
      'Preliminary estimate based on initial project scope. Final quantities may vary.',
    defaultTerms:
      'This estimate is approximate and not a fixed-price contract. A formal quote or invoice follows inspection.',
    defaultDeclaration:
      'Client acknowledges this is a non-binding cost estimate subject to final measurement.',
    specificDetailKeys: ['showEstimateRange', 'estimateLow', 'estimateHigh'],
    filenamePrefix: 'Estimate',
  }),
  invoice: buildConfig({
    id: 'invoice',
    catalogId: 'cat-invoice',
    quickStartType: 'invoice',
    label: 'Invoice',
    shortLabel: 'Invoice',
    category: 'invoices',
    categoryLabel: 'Invoices',
    description: 'A bill you send after work is done, asking to be paid.',
    defaultTitle: 'INVOICE',
    numberPrefix: 'INV-',
    numberLabel: 'Invoice #',
    secondaryRefLabel: 'P.O. Number',
    editorHeading: 'INVOICE FORM EDITOR',
    tabEditLabel: 'Edit Invoice',
    partyLabels: {
      fromLabel: 'From (Seller)',
      fromPlaceholder: 'Your Company / Name',
      toLabel: 'Bill To (Client)',
      toPlaceholder: 'Client or Company Name',
    },
    dateFields: {
      issueLabel: 'Invoice Date',
      secondaryLabel: 'Due Date',
      showSecondaryDate: true,
    },
    features: {
      showPaymentInstructions: true,
      showAmountPaid: true,
      showBalanceDue: true,
      showPaymentStatus: true,
      showPaymentMethod: false,
      showDeliveryDate: false,
      showInvoiceReference: false,
      showEstimateRange: false,
      showCustomsFields: false,
      showLateFee: true,
      defaultShipToOpen: false,
      isCreditAdjustment: false,
    },
    lineItemColumns: {
      showUnit: true,
      showTaxToggle: true,
      showHsCode: false,
      showOriginCountry: false,
      descriptionHeader: 'Item / SKU Requested',
      rateHeader: 'Agreed Unit Price',
      amountHeader: 'Line Total',
    },
    totalsLabels: {
      totalLabel: 'Total',
      amountPaidLabel: 'Amount Paid',
      balanceDueLabel: 'Balance Due',
    },
    defaultNotes: 'Thank you for your business!',
    defaultTerms: 'Payment is due by the due date shown above. Please include the invoice number on your transfer.',
    defaultDeclaration:
      'Payment is due by the due date specified on this invoice. Thank you for your business.',
    specificDetailKeys: [],
    filenamePrefix: 'Invoice',
    isPrimaryRadio: true,
  }),
  'tax-invoice': buildConfig({
    id: 'tax-invoice',
    catalogId: 'cat-tax-invoice',
    quickStartType: 'invoice',
    label: 'Tax Invoice',
    shortLabel: 'Tax Invoice',
    category: 'invoices',
    categoryLabel: 'Invoices',
    description: 'A formal invoice showing VAT, GST, or sales tax lines clearly.',
    defaultTitle: 'TAX INVOICE',
    numberPrefix: 'TAX-',
    numberLabel: 'Tax Invoice #',
    secondaryRefLabel: 'P.O. Number',
    editorHeading: 'TAX INVOICE EDITOR',
    tabEditLabel: 'Edit Tax Invoice',
    partyLabels: {
      fromLabel: 'Supplier (Tax Registered)',
      fromPlaceholder: 'Registered Business Legal Name',
      toLabel: 'Bill To (Recipient)',
      toPlaceholder: 'Recipient Legal Name',
    },
    dateFields: {
      issueLabel: 'Tax Point / Issue Date',
      secondaryLabel: 'Due Date',
      showSecondaryDate: true,
    },
    features: {
      showPaymentInstructions: true,
      showAmountPaid: true,
      showBalanceDue: true,
      showPaymentStatus: true,
      showPaymentMethod: false,
      showDeliveryDate: false,
      showInvoiceReference: false,
      showEstimateRange: false,
      showCustomsFields: false,
      showLateFee: true,
      defaultShipToOpen: false,
      isCreditAdjustment: false,
    },
    lineItemColumns: {
      showUnit: true,
      showTaxToggle: true,
      showHsCode: false,
      showOriginCountry: false,
      descriptionHeader: 'Item / SKU Requested',
      rateHeader: 'Agreed Unit Price',
      amountHeader: 'Line Total',
    },
    totalsLabels: {
      totalLabel: 'Total Incl. Tax',
      amountPaidLabel: 'Amount Paid',
      balanceDueLabel: 'Balance Due',
    },
    stamp: 'TAX INVOICE',
    defaultNotes: 'Tax invoice issued in accordance with applicable tax regulations.',
    defaultTerms:
      'Payment due on or before the due date. Retain this tax invoice for input tax credit records.',
    defaultDeclaration:
      'Certified true and correct tax invoice issued by the named supplier.',
    specificDetailKeys: [],
    filenamePrefix: 'Tax-Invoice',
  }),
  'proforma-invoice': buildConfig({
    id: 'proforma-invoice',
    catalogId: 'cat-proforma-invoice',
    quickStartType: 'invoice',
    label: 'Proforma Invoice',
    shortLabel: 'Proforma',
    category: 'invoices',
    categoryLabel: 'Invoices',
    description: 'A preliminary bill sent before work or shipment begins.',
    defaultTitle: 'PROFORMA INVOICE',
    numberPrefix: 'PRO-',
    numberLabel: 'Proforma #',
    secondaryRefLabel: 'P.O. / Contract #',
    editorHeading: 'PROFORMA INVOICE EDITOR',
    tabEditLabel: 'Edit Proforma',
    partyLabels: {
      fromLabel: 'Seller / Exporter',
      fromPlaceholder: 'Your Company / Name',
      toLabel: 'Prepared For (Buyer)',
      toPlaceholder: 'Buyer / Company Name',
    },
    dateFields: {
      issueLabel: 'Issue Date',
      secondaryLabel: 'Valid Until',
      showSecondaryDate: true,
    },
    features: {
      showPaymentInstructions: true,
      showAmountPaid: true,
      showBalanceDue: true,
      showPaymentStatus: false,
      showPaymentMethod: false,
      showDeliveryDate: false,
      showInvoiceReference: false,
      showEstimateRange: false,
      showCustomsFields: false,
      showLateFee: false,
      defaultShipToOpen: false,
      isCreditAdjustment: false,
    },
    lineItemColumns: {
      showUnit: true,
      showTaxToggle: true,
      showHsCode: false,
      showOriginCountry: false,
      descriptionHeader: 'Item / SKU Requested',
      rateHeader: 'Agreed Unit Price',
      amountHeader: 'Line Total',
    },
    totalsLabels: {
      totalLabel: 'Proforma Total',
      amountPaidLabel: 'Advance Deposit',
      balanceDueLabel: 'Balance on Delivery',
    },
    stamp: 'PROFORMA',
    disclaimer: 'Proforma invoice — NOT a tax invoice or formal demand for payment.',
    defaultNotes:
      'Advance proforma breakdown for buyer approval and pre-shipment or deposit arrangement.',
    defaultTerms:
      'Not a VAT/GST tax invoice. A final tax invoice will be issued upon supply or dispatch.',
    defaultDeclaration:
      'Issued as a preliminary proforma statement prior to supply or final invoicing.',
    specificDetailKeys: [],
    filenamePrefix: 'Proforma-Invoice',
  }),
  'commercial-invoice': buildConfig({
    id: 'commercial-invoice',
    catalogId: 'cat-commercial-invoice',
    quickStartType: 'invoice',
    label: 'Commercial Invoice',
    shortLabel: 'Commercial',
    category: 'invoices',
    categoryLabel: 'Invoices',
    description: 'A customs and international shipping invoice with HS codes & Incoterms.',
    defaultTitle: 'COMMERCIAL INVOICE',
    numberPrefix: 'EXP-',
    numberLabel: 'Commercial Inv #',
    secondaryRefLabel: 'Waybill / Export Ref',
    editorHeading: 'COMMERCIAL INVOICE EDITOR',
    tabEditLabel: 'Edit Commercial',
    partyLabels: {
      fromLabel: 'Exporter / Shipper',
      fromPlaceholder: 'Exporter Legal Name',
      toLabel: 'Consignee / Importer',
      toPlaceholder: 'Consignee / Importer Name',
    },
    dateFields: {
      issueLabel: 'Export Date',
      secondaryLabel: 'Payment Due Date',
      showSecondaryDate: true,
    },
    features: {
      showPaymentInstructions: true,
      showAmountPaid: false,
      showBalanceDue: false,
      showPaymentStatus: false,
      showPaymentMethod: false,
      showDeliveryDate: false,
      showInvoiceReference: false,
      showEstimateRange: false,
      showCustomsFields: true,
      showLateFee: false,
      defaultShipToOpen: true,
      isCreditAdjustment: false,
    },
    lineItemColumns: {
      showUnit: true,
      showTaxToggle: true,
      showHsCode: true,
      showOriginCountry: true,
      descriptionHeader: 'Goods / HS Tariff Description',
      rateHeader: 'Unit Value',
      amountHeader: 'Customs Value',
    },
    totalsLabels: {
      totalLabel: 'Declared Customs Value',
      amountPaidLabel: 'Prepaid',
      balanceDueLabel: 'Balance Due',
    },
    stamp: 'EXPORT / CUSTOMS',
    defaultNotes:
      'Goods declared above are true and accurate for international customs clearance.',
    defaultTerms:
      'Subject to agreed Incoterms. Duties and import taxes payable per destination rules.',
    defaultDeclaration:
      'I declare that the information contained in this commercial invoice is true and correct.',
    specificDetailKeys: ['incoterms', 'originCountry', 'shipmentWeight'],
    filenamePrefix: 'Commercial-Invoice',
  }),
  receipt: buildConfig({
    id: 'receipt',
    catalogId: 'cat-receipt',
    quickStartType: 'receipt',
    label: 'Receipt',
    shortLabel: 'Receipt',
    category: 'receipts',
    categoryLabel: 'Money received',
    description: 'Proof of payment showing the client has already paid.',
    defaultTitle: 'PAYMENT RECEIPT',
    numberPrefix: 'REC-',
    numberLabel: 'Receipt #',
    secondaryRefLabel: 'Invoice Ref #',
    editorHeading: 'PAYMENT RECEIPT EDITOR',
    tabEditLabel: 'Edit Receipt',
    partyLabels: {
      fromLabel: 'Issued By (Payee)',
      fromPlaceholder: 'Your Company / Name',
      toLabel: 'Received From (Payer)',
      toPlaceholder: 'Customer / Payer Name',
    },
    dateFields: {
      issueLabel: 'Receipt Date',
      secondaryLabel: 'Payment Date',
      showSecondaryDate: true,
    },
    features: {
      showPaymentInstructions: false,
      showAmountPaid: true,
      showBalanceDue: true,
      showPaymentStatus: true,
      showPaymentMethod: true,
      showDeliveryDate: false,
      showInvoiceReference: true,
      showEstimateRange: false,
      showCustomsFields: false,
      showLateFee: false,
      defaultShipToOpen: false,
      isCreditAdjustment: false,
    },
    lineItemColumns: {
      showUnit: true,
      showTaxToggle: true,
      showHsCode: false,
      showOriginCountry: false,
      descriptionHeader: 'Item / SKU Requested',
      rateHeader: 'Agreed Unit Price',
      amountHeader: 'Line Total',
    },
    totalsLabels: {
      totalLabel: 'Total Billed',
      amountPaidLabel: 'Amount Received',
      balanceDueLabel: 'Remaining Balance',
    },
    stamp: 'PAID',
    defaultNotes: 'Thank you. Payment has been received and recorded.',
    defaultTerms: 'Retain this receipt for your accounting and tax records.',
    defaultDeclaration:
      'Received with thanks. This document confirms payment for the items listed above.',
    specificDetailKeys: ['paymentMethod', 'paymentDate', 'originalInvoiceNumber'],
    filenamePrefix: 'Receipt',
  }),
  'purchase-order': buildConfig({
    id: 'purchase-order',
    catalogId: 'cat-purchase-order',
    quickStartType: 'purchase-order',
    label: 'Purchase Order',
    shortLabel: 'Purchase Order',
    category: 'buying',
    categoryLabel: 'Buying',
    description: 'A written order sent to a supplier to buy goods or services.',
    defaultTitle: 'PURCHASE ORDER',
    numberPrefix: 'PO-',
    numberLabel: 'P.O. Number',
    secondaryRefLabel: 'Requisition #',
    editorHeading: 'PURCHASE ORDER EDITOR',
    tabEditLabel: 'Edit P.O.',
    partyLabels: {
      fromLabel: 'Buyer (Issuing Company)',
      fromPlaceholder: 'Your Company Name',
      toLabel: 'Vendor / Supplier',
      toPlaceholder: 'Supplier / Vendor Name',
    },
    dateFields: {
      issueLabel: 'Order Date',
      secondaryLabel: 'Expected Delivery',
      showSecondaryDate: true,
    },
    features: {
      showPaymentInstructions: false,
      showAmountPaid: false,
      showBalanceDue: false,
      showPaymentStatus: false,
      showPaymentMethod: false,
      showDeliveryDate: true,
      showInvoiceReference: false,
      showEstimateRange: false,
      showCustomsFields: false,
      showLateFee: false,
      defaultShipToOpen: true,
      isCreditAdjustment: false,
    },
    lineItemColumns: {
      showUnit: true,
      showTaxToggle: true,
      showHsCode: false,
      showOriginCountry: false,
      descriptionHeader: 'Item / SKU Requested',
      rateHeader: 'Agreed Unit Price',
      amountHeader: 'Line Total',
    },
    totalsLabels: {
      totalLabel: 'Order Total',
      amountPaidLabel: 'Deposit',
      balanceDueLabel: 'Balance on Delivery',
    },
    stamp: 'APPROVED ORDER',
    defaultNotes:
      'Please confirm receipt of this purchase order and notify us immediately of any delays.',
    defaultTerms:
      'Quote the Purchase Order number above on all packing slips, shipping labels, and invoices.',
    defaultDeclaration:
      'Authorized purchase order issued by the buyer under agreed supplier terms.',
    specificDetailKeys: ['deliveryDate', 'requisitionNumber'],
    filenamePrefix: 'Purchase-Order',
  }),
  'credit-note': buildConfig({
    id: 'credit-note',
    catalogId: 'cat-credit-note',
    quickStartType: 'credit-note',
    label: 'Credit Note',
    shortLabel: 'Credit Note',
    category: 'corrections',
    categoryLabel: 'Corrections',
    description: 'An adjustment note reducing or crediting part of an earlier invoice.',
    defaultTitle: 'CREDIT NOTE',
    numberPrefix: 'CN-',
    numberLabel: 'Credit Note #',
    secondaryRefLabel: 'Original Invoice #',
    editorHeading: 'CREDIT NOTE EDITOR',
    tabEditLabel: 'Edit Credit Note',
    partyLabels: {
      fromLabel: 'From (Issuer)',
      fromPlaceholder: 'Your Company / Name',
      toLabel: 'Credit For (Client)',
      toPlaceholder: 'Client or Company Name',
    },
    dateFields: {
      issueLabel: 'Credit Date',
      secondaryLabel: 'Apply / Valid Until',
      showSecondaryDate: true,
    },
    features: {
      showPaymentInstructions: false,
      showAmountPaid: false,
      showBalanceDue: false,
      showPaymentStatus: false,
      showPaymentMethod: false,
      showDeliveryDate: false,
      showInvoiceReference: true,
      showEstimateRange: false,
      showCustomsFields: false,
      showLateFee: false,
      defaultShipToOpen: false,
      isCreditAdjustment: true,
    },
    lineItemColumns: {
      showUnit: true,
      showTaxToggle: true,
      showHsCode: false,
      showOriginCountry: false,
      descriptionHeader: 'Item / SKU Requested',
      rateHeader: 'Agreed Unit Price',
      amountHeader: 'Line Total',
    },
    totalsLabels: {
      totalLabel: 'Total Credit Issued',
      amountPaidLabel: 'Refunded',
      balanceDueLabel: 'Credit Remaining',
    },
    stamp: 'CREDIT ADJUSTMENT',
    defaultNotes:
      'Credit adjustment issued against the referenced invoice. Apply toward balance or future billing.',
    defaultTerms:
      'This credit note reduces the amount payable on the original invoice referenced above.',
    defaultDeclaration:
      'Authorized credit adjustment issued for returned goods or billing correction.',
    specificDetailKeys: ['originalInvoiceNumber', 'adjustmentReason'],
    filenamePrefix: 'Credit-Note',
  }),
  'payment-reminder': buildConfig({
    id: 'payment-reminder',
    catalogId: 'cat-payment-reminder',
    quickStartType: 'credit-note',
    label: 'Payment Reminder',
    shortLabel: 'Reminder',
    category: 'corrections',
    categoryLabel: 'Corrections',
    description: 'A polite follow-up note reminding a client about an overdue invoice.',
    defaultTitle: 'PAYMENT REMINDER',
    numberPrefix: 'REM-',
    numberLabel: 'Reminder #',
    secondaryRefLabel: 'Overdue Invoice #',
    editorHeading: 'PAYMENT REMINDER EDITOR',
    tabEditLabel: 'Edit Reminder',
    partyLabels: {
      fromLabel: 'From (Your Business)',
      fromPlaceholder: 'Your Company / Name',
      toLabel: 'Reminder For (Client)',
      toPlaceholder: 'Client or Company Name',
    },
    dateFields: {
      issueLabel: 'Reminder Date',
      secondaryLabel: 'Original Due Date',
      showSecondaryDate: true,
    },
    features: {
      showPaymentInstructions: true,
      showAmountPaid: true,
      showBalanceDue: true,
      showPaymentStatus: true,
      showPaymentMethod: false,
      showDeliveryDate: false,
      showInvoiceReference: true,
      showEstimateRange: false,
      showCustomsFields: false,
      showLateFee: true,
      defaultShipToOpen: false,
      isCreditAdjustment: false,
    },
    lineItemColumns: {
      showUnit: true,
      showTaxToggle: true,
      showHsCode: false,
      showOriginCountry: false,
      descriptionHeader: 'Item / SKU Requested',
      rateHeader: 'Agreed Unit Price',
      amountHeader: 'Line Total',
    },
    totalsLabels: {
      totalLabel: 'Invoice Total',
      amountPaidLabel: 'Paid So Far',
      balanceDueLabel: 'Amount Overdue',
    },
    stamp: 'GENTLE REMINDER',
    defaultNotes:
      'Friendly reminder regarding the open balance on the invoice referenced above. Disregard if already paid.',
    defaultTerms:
      'Please settle the remaining balance using the payment instructions below at your earliest convenience.',
    defaultDeclaration:
      'Statement of open balance due. Please contact us if you need a copy of the original invoice.',
    specificDetailKeys: ['originalInvoiceNumber', 'adjustmentReason', 'daysOverdue'],
    filenamePrefix: 'Payment-Reminder',
  }),
};

export const ALL_DOCUMENT_TYPES: DocumentTypeConfig[] = [
  DOCUMENT_TYPE_REGISTRY.invoice,
  DOCUMENT_TYPE_REGISTRY.quotation,
  DOCUMENT_TYPE_REGISTRY.quote,
  DOCUMENT_TYPE_REGISTRY.estimate,
  DOCUMENT_TYPE_REGISTRY['tax-invoice'],
  DOCUMENT_TYPE_REGISTRY['proforma-invoice'],
  DOCUMENT_TYPE_REGISTRY['commercial-invoice'],
  DOCUMENT_TYPE_REGISTRY.receipt,
  DOCUMENT_TYPE_REGISTRY['purchase-order'],
  DOCUMENT_TYPE_REGISTRY['credit-note'],
  DOCUMENT_TYPE_REGISTRY['payment-reminder'],
];

const ALL_DEFAULT_TITLES = new Set(
  ALL_DOCUMENT_TYPES.map((d) => d.defaultTitle.toUpperCase()).concat([
    'QUOTE',
    'QUOTATION',
    'INVOICE',
    'ESTIMATE',
    'PROPOSAL',
    'PROFORMA',
    'RECEIPT',
    'PURCHASE ORDER',
    'CREDIT NOTE',
    'PAYMENT REMINDER',
  ])
);

const ALL_KNOWN_PREFIXES_RE = /^(QUO|Q|INV|TAX|PRO|EXP|EST|REC|PO|CN|REM)-/i;

export function isValidDocumentType(value: unknown): value is DocumentType {
  return typeof value === 'string' && value in DOCUMENT_TYPE_REGISTRY;
}

export function normalizeDocumentType(value: unknown): DocumentType {
  if (isValidDocumentType(value)) return value;
  return 'quotation';
}

export function getDocumentTypeConfig(type: unknown): DocumentTypeConfig {
  return DOCUMENT_TYPE_REGISTRY[normalizeDocumentType(type)];
}

export function isDefaultDocumentTitle(title: string | undefined): boolean {
  if (!title) return true;
  return ALL_DEFAULT_TITLES.has(title.trim().toUpperCase());
}

export function rewriteDocumentNumberPrefix(
  currentNumber: string,
  nextType: DocumentType
): string {
  const cfg = getDocumentTypeConfig(nextType);
  const trimmed = (currentNumber || '').trim();
  if (!trimmed) return `${cfg.numberPrefix}2026-01`;
  if (ALL_KNOWN_PREFIXES_RE.test(trimmed)) {
    return trimmed.replace(ALL_KNOWN_PREFIXES_RE, cfg.numberPrefix);
  }
  return trimmed;
}
