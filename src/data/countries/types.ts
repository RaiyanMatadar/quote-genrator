import type {
  DateFormatStyle,
  DocumentType,
  PaperSize,
  QuoteData,
  RoundingMode,
  TaxMode,
  VerificationStatus,
} from '../../types/quote';

export interface CountryTaxPreset {
  id: string;
  label: string;
  rate: number;
  taxName: string;
  isExemptOrZero?: boolean;
  effectiveFrom?: string;
}

export interface SubRegionOption {
  code: string;
  name: string;
  /** Default tax rows applied when this sub-region is chosen */
  taxes: Array<{
    name: string;
    rate: number;
    isCompound?: boolean;
  }>;
  note?: string;
}

export interface ChecklistItemResult {
  id: string;
  label: string;
  met: boolean;
  severity: 'required' | 'recommended';
  verifyLocally?: boolean;
  hint?: string;
}

export interface CountryProfile {
  code: string;
  name: string;
  status: VerificationStatus;
  effectiveFrom: string;
  effectiveTo?: string;
  hasNoGeneralSalesTax?: boolean;
  eInvoicingMandatory?: boolean;
  eInvoicingNote?: string;
  isEuMember?: boolean;
  defaultCurrency: string;
  defaultLanguage: string;
  dateFormat: DateFormatStyle;
  paperSize: PaperSize;
  addressHint: string;
  taxSystemName: string;
  taxIdLabel: string;
  taxIdPlaceholder: string;
  taxIdPattern: string;
  taxIdFormatHint: string;
  defaultTaxMode: TaxMode;
  defaultRoundingMode: RoundingMode;
  defaultTaxes: Array<{
    name: string;
    rate: number;
    isCompound?: boolean;
  }>;
  taxRatePresets: CountryTaxPreset[];
  subRegionLabel?: string;
  defaultSubRegionCode?: string;
  subRegions?: SubRegionOption[];
  supportsReverseCharge: boolean;
  reverseChargeWording?: string;
  supportsWithholding: boolean;
  withholdingLabel?: string;
  supportsSupplyScope?: boolean;
  supportsHsnSac?: boolean;
  /** Mandatory title override for formal taxable invoices in this jurisdiction (optional) */
  formalTaxInvoiceTitle?: string;
  /** Which document types are uncommon or renamed locally (guidance notes only) */
  documentTypeGuidance?: Partial<Record<DocumentType, string>>;
  localPaymentFields: {
    routingLabel: string;
    routingPlaceholder: string;
    instantPayLabel?: string;
    instantPayPlaceholder?: string;
    showIban: boolean;
  };
  defaultTermsNote: string;
  sourceName: string;
  sourceUrl: string;
  lastVerified: string;
  verifyLocallyNotes: string[];
  evaluateChecklist: (quote: QuoteData, docType: DocumentType) => ChecklistItemResult[];
}

export interface CountrySummary {
  code: string;
  name: string;
  defaultCurrency: string;
  taxSystemName: string;
  paperSize: PaperSize;
  status: VerificationStatus;
  isEuMember?: boolean;
}

export function validateSoftTaxId(value: string, pattern: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || !pattern) return true;
  try {
    return new RegExp(pattern, 'i').test(trimmed);
  } catch {
    return true;
  }
}
