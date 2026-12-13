export type DocumentType =
  | 'quotation'
  | 'quote'
  | 'estimate'
  | 'invoice'
  | 'tax-invoice'
  | 'proforma-invoice'
  | 'commercial-invoice'
  | 'receipt'
  | 'purchase-order'
  | 'credit-note'
  | 'payment-reminder';

export type DocumentCategory =
  | 'quotes'
  | 'invoices'
  | 'receipts'
  | 'buying'
  | 'corrections';

export type TaxMode = 'exclusive' | 'inclusive';
export type RoundingMode = 'per-invoice' | 'per-line';
export type SupplyScope = 'intra' | 'inter';
export type PaperSize = 'a4' | 'letter';
export type DateFormatStyle = 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD/MM/YYYY';
export type VerificationStatus = 'verified' | 'secondary' | 'unverified';
export type TaxTreatment =
  | 'domestic'
  | 'intra-eu-reverse-charge'
  | 'cross-border-export-zero-rated'
  | 'cross-border-reverse-charge'
  | 'cross-border-seller-tax'
  | 'needs-user-choice';

export interface TaxRulesSnapshot {
  snapshotVersion: number;
  capturedAt: string;
  sellerCountryCode: string;
  sellerSubRegionCode?: string;
  clientCountryCode?: string;
  placeOfSupplyCode?: string;
  taxTreatment: TaxTreatment;
  countryStatus: VerificationStatus;
  taxSystemName: string;
  sourceName?: string;
  sourceUrl?: string;
  lastVerified?: string;
  effectiveFrom?: string;
  eInvoicingMandatory?: boolean;
  eInvoicingNote?: string;
  taxMode: TaxMode;
  roundingMode: RoundingMode;
  reverseCharge: boolean;
  taxesApplied: Array<{
    name: string;
    rate: number;
    isCompound?: boolean;
  }>;
}
export type PaymentTermsPreset =
  | 'due_on_receipt'
  | 'net_7'
  | 'net_15'
  | 'net_30'
  | 'net_60'
  | 'custom';

export interface LineItem {
  id: string;
  description: string;
  details?: string;
  quantity: number;
  unit?: string;
  rate: number;
  amount: number;
  isTaxable: boolean;
  /** Optional per-line tax rate override (%), used when line overrides document tax rate */
  taxRate?: number;
  /** Optional explicit zero-rated / exempt flag */
  taxExempt?: boolean;
  /** Optional HSN / SAC code (e.g. India GST) */
  hsnSac?: string;
  /** Optional HS tariff code (Commercial Invoice) */
  hsCode?: string;
  /** Optional country of origin (Commercial Invoice) */
  countryOfOrigin?: string;
}

export interface BusinessDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  cityStateZip: string;
  taxId: string; // e.g. VAT, GSTIN, ABN, EIN, TRN
}

export interface ClientDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  cityStateZip: string;
  taxId: string;
  shipToAddress?: string;
  hasShippingAddress: boolean;
}

export interface TaxItem {
  id: string;
  name: string; // e.g., VAT, GST, CGST, SGST, IGST, Sales Tax, QST, PST
  rate: number; // percentage
  amount: number;
  /** When true, tax is computed on subtotal + prior non-compound taxes */
  isCompound?: boolean;
}

export interface Financials {
  subtotal: number;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  discountAmount: number;
  taxes: TaxItem[];
  shipping: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
  taxMode?: TaxMode;
  roundingMode?: RoundingMode;
  reverseCharge?: boolean;
  withholdingRate?: number;
  withholdingAmount?: number;
  lateFee?: number;
  taxableSubtotal?: number;
  taxTotal?: number;
}

export interface DocumentMeta {
  title: string; // e.g. "QUOTATION", "INVOICE", "TAX INVOICE", "PURCHASE ORDER"
  quoteNumber: string;
  issueDate: string;
  validUntil: string;
  poNumber: string;
}

export interface Branding {
  logoUrl?: string;
  logoWidth: number; // in pixels (e.g. 60 - 220)
  logoAlignment: 'left' | 'center' | 'right';
  templateId: 'minimalist' | 'corporate' | 'creative' | 'nordic' | 'compact';
  accentColor: string; // hex code
}

export interface SignatureData {
  enabled: boolean;
  type: 'drawn' | 'typed';
  dataUrl?: string; // canvas drawing data URL
  typedName?: string;
  signedDate?: string;
  signerTitle?: string;
  declarationText?: string;
}

export interface PaymentDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  ibanSwift: string;
  /** Local bank routing code (IFSC, Sort Code, ACH Routing, BSB) */
  routingCode?: string;
  /** Instant payment handle (UPI ID, PayNow, Interac) */
  instantPayId?: string;
  paymentLink: string;
  notes: string;
  terms: string;
}

export interface DocumentTypeDetails {
  /** Credit Note / Payment Reminder reference to original invoice */
  originalInvoiceNumber?: string;
  /** Credit Note reason or Payment Reminder overdue note */
  adjustmentReason?: string;
  /** Receipt payment method */
  paymentMethod?: string;
  /** Receipt payment date */
  paymentDate?: string;
  /** Purchase Order expected delivery date */
  deliveryDate?: string;
  /** Purchase Order buyer reference */
  requisitionNumber?: string;
  /** Commercial Invoice Incoterms (EXW, FOB, CIF, DDP, DAP, etc.) */
  incoterms?: string;
  /** Commercial Invoice default country of origin */
  originCountry?: string;
  /** Commercial Invoice gross/net weight */
  shipmentWeight?: string;
  /** Estimate optional low-high range toggle */
  showEstimateRange?: boolean;
  estimateLow?: number;
  estimateHigh?: number;
  /** Payment Reminder days overdue */
  daysOverdue?: number;
}

export interface QuoteData {
  id: string;
  documentType?: DocumentType;
  lastUpdated: string;
  currency: string; // e.g. "USD", "EUR"
  language: string; // e.g. "en", "es"
  countryCode?: string; // Seller ISO 3166-1 alpha-2 country code (e.g. "US", "DE", "IN", "JP") or "GENERIC"
  subRegionCode?: string; // Seller state/province/UT sub-region (e.g. "US-CA", "CA-QC", "IN-29")
  clientCountryCode?: string; // Client / buyer ISO 3166-1 alpha-2 country code
  clientSubRegionCode?: string; // Client state/province/UT when applicable
  placeOfSupplyCode?: string; // Place of supply country or sub-region code (e.g. "IN-27")
  taxTreatment?: TaxTreatment; // Domestic vs cross-border / export / reverse-charge
  supplyScope?: SupplyScope; // India intra-state (CGST+SGST) vs inter-state (IGST)
  taxRulesSnapshot?: TaxRulesSnapshot; // Frozen snapshot of rules & rates used when saved
  paperSize?: PaperSize;
  dateFormat?: DateFormatStyle;
  paymentTermsPreset?: PaymentTermsPreset;
  meta: DocumentMeta;
  branding: Branding;
  from: BusinessDetails;
  to: ClientDetails;
  items: LineItem[];
  financials: Financials;
  payment: PaymentDetails;
  signature: SignatureData;
  typeDetails?: DocumentTypeDetails;
}
