import type { DateFormatStyle, DocumentType, PaperSize, QuoteData, TaxMode, VerificationStatus } from '../../types/quote';
import type { ChecklistItemResult, CountryProfile, CountryTaxPreset, SubRegionOption } from './types';
import {
  getCountryDisplayName,
  getCurrencyForIsoCountry,
  getRegionalLayoutDefaults,
} from './iso3166';
import { baseCommercialChecklist, isTaxableDocument } from './checklistHelpers';

export interface CompactCountrySpec {
  code: string;
  status: Exclude<VerificationStatus, 'unverified'>;
  taxSystemName: string;
  standardRate: number;
  taxLabel?: string;
  presets?: Array<{ label: string; rate: number; taxName: string; isExemptOrZero?: boolean }>;
  taxIdLabel?: string;
  taxIdPlaceholder?: string;
  taxIdPattern?: string;
  taxIdFormatHint?: string;
  defaultTaxMode?: TaxMode;
  paperSize?: PaperSize;
  dateFormat?: DateFormatStyle;
  isEuMember?: boolean;
  supportsReverseCharge?: boolean;
  reverseChargeWording?: string;
  supportsWithholding?: boolean;
  withholdingLabel?: string;
  formalTaxInvoiceTitle?: string;
  hasNoGeneralSalesTax?: boolean;
  subRegionLabel?: string;
  subRegions?: SubRegionOption[];
  eInvoicingMandatory?: boolean;
  eInvoicingNote?: string;
  effectiveFrom: string;
  sourceName: string;
  sourceUrl: string;
  lastVerified: string;
  verifyLocallyNotes: string[];
  routingLabel?: string;
  routingPlaceholder?: string;
  showIban?: boolean;
}

export function buildCompactCountryProfile(spec: CompactCountrySpec): CountryProfile {
  const layout = getRegionalLayoutDefaults(spec.code);
  const name = getCountryDisplayName(spec.code);
  const defaultCurrency = getCurrencyForIsoCountry(spec.code);
  const effectiveTaxLabel = spec.taxLabel || (spec.taxSystemName.includes('GST') ? 'GST' : 'VAT');
  const defaultTaxes = spec.hasNoGeneralSalesTax
    ? []
    : [{ name: effectiveTaxLabel, rate: spec.standardRate }];

  const presets: CountryTaxPreset[] = spec.presets
    ? spec.presets.map((p, idx) => ({
        id: `${spec.code.toLowerCase()}-p${idx + 1}`,
        label: p.label,
        rate: p.rate,
        taxName: p.taxName,
        isExemptOrZero: p.isExemptOrZero,
        effectiveFrom: spec.effectiveFrom,
      }))
    : spec.hasNoGeneralSalesTax
      ? [
          {
            id: `${spec.code.toLowerCase()}-zero`,
            label: 'No General VAT / GST (0%)',
            rate: 0,
            taxName: 'Tax (0%)',
            isExemptOrZero: true,
            effectiveFrom: spec.effectiveFrom,
          },
        ]
      : [
          {
            id: `${spec.code.toLowerCase()}-std`,
            label: `Standard (${spec.standardRate}%)`,
            rate: spec.standardRate,
            taxName: effectiveTaxLabel,
            effectiveFrom: spec.effectiveFrom,
          },
          {
            id: `${spec.code.toLowerCase()}-zero`,
            label: 'Zero-rated / Exempt (0%)',
            rate: 0,
            taxName: `${effectiveTaxLabel} (0%)`,
            isExemptOrZero: true,
            effectiveFrom: spec.effectiveFrom,
          },
        ];

  return {
    code: spec.code,
    name,
    status: spec.status,
    effectiveFrom: spec.effectiveFrom,
    hasNoGeneralSalesTax: spec.hasNoGeneralSalesTax,
    eInvoicingMandatory: spec.eInvoicingMandatory,
    eInvoicingNote: spec.eInvoicingNote,
    isEuMember: spec.isEuMember,
    defaultCurrency,
    defaultLanguage: 'en',
    dateFormat: spec.dateFormat ?? layout.dateFormat,
    paperSize: spec.paperSize ?? layout.paperSize,
    addressHint: layout.addressHint,
    taxSystemName: spec.taxSystemName,
    taxIdLabel: spec.taxIdLabel || (spec.isEuMember ? 'EU VAT ID' : 'Tax ID / Registration #'),
    taxIdPlaceholder: spec.taxIdPlaceholder || (spec.isEuMember ? `${spec.code}123456789` : 'Tax Reg #'),
    taxIdPattern: spec.taxIdPattern || (spec.isEuMember ? String.raw`^[A-Z]{2}[A-Z0-9]{2,13}$` : ''),
    taxIdFormatHint:
      spec.taxIdFormatHint ||
      (spec.isEuMember
        ? '2-letter EU country prefix + VAT registration number'
        : 'Enter your local tax registration number if registered'),
    defaultTaxMode: spec.defaultTaxMode ?? 'exclusive',
    defaultRoundingMode: 'per-invoice',
    defaultTaxes,
    taxRatePresets: presets,
    subRegionLabel: spec.subRegionLabel,
    subRegions: spec.subRegions,
    supportsReverseCharge: spec.supportsReverseCharge ?? Boolean(spec.isEuMember),
    reverseChargeWording:
      spec.reverseChargeWording ||
      (spec.isEuMember
        ? 'Reverse charge — recipient accounts for VAT (EU VAT Directive Art. 196 / 138).'
        : 'Reverse charge — recipient accounts for tax locally.'),
    supportsWithholding: Boolean(spec.supportsWithholding),
    withholdingLabel: spec.withholdingLabel,
    formalTaxInvoiceTitle: spec.formalTaxInvoiceTitle,
    localPaymentFields: {
      routingLabel: spec.routingLabel || (spec.isEuMember ? 'BIC / SWIFT' : 'Bank / Branch Code'),
      routingPlaceholder: spec.routingPlaceholder || 'Bank / Branch code',
      showIban: spec.showIban ?? Boolean(spec.isEuMember),
    },
    defaultTermsNote: spec.hasNoGeneralSalesTax
      ? `${name} levies no general VAT/GST. Confirm local municipal or sector duties if applicable.`
      : `${spec.taxSystemName} rules applied (${spec.status === 'secondary' ? 'secondary source — verify locally' : 'official source'}).`,
    sourceName: spec.sourceName,
    sourceUrl: spec.sourceUrl,
    lastVerified: spec.lastVerified,
    verifyLocallyNotes: spec.verifyLocallyNotes,
    evaluateChecklist: (quote: QuoteData, docType: DocumentType): ChecklistItemResult[] => {
      const list = baseCommercialChecklist(quote, docType);
      if (isTaxableDocument(docType) && !spec.hasNoGeneralSalesTax) {
        list.push({
          id: `${spec.code.toLowerCase()}-seller-taxid`,
          label: `Supplier ${spec.taxIdLabel || 'Tax ID'}`,
          met: Boolean(quote.from.taxId.trim()),
          severity: spec.status === 'verified' ? 'required' : 'recommended',
          verifyLocally: spec.status === 'secondary',
        });
      }
      if (spec.eInvoicingMandatory && isTaxableDocument(docType)) {
        list.push({
          id: `${spec.code.toLowerCase()}-einvoice`,
          label: `National e-invoicing clearance / structured XML required legally`,
          met: false,
          severity: 'recommended',
          verifyLocally: true,
          hint: spec.eInvoicingNote || 'A standalone PDF is typically not a legally compliant domestic e-invoice.',
        });
      }
      return list;
    },
  };
}

export function buildUnverifiedCountryProfile(code: string): CountryProfile {
  const upper = code.trim().toUpperCase();
  const layout = getRegionalLayoutDefaults(upper);
  const name = getCountryDisplayName(upper);
  const defaultCurrency = getCurrencyForIsoCountry(upper);

  return {
    code: upper,
    name,
    status: 'unverified',
    effectiveFrom: '2026-12-13',
    defaultCurrency,
    defaultLanguage: 'en',
    dateFormat: layout.dateFormat,
    paperSize: layout.paperSize,
    addressHint: layout.addressHint,
    taxSystemName: 'Manual / Custom Tax (Unverified)',
    taxIdLabel: 'Tax ID / Registration #',
    taxIdPlaceholder: 'Local Tax / Business ID',
    taxIdPattern: '',
    taxIdFormatHint: 'Tax ID rules for this jurisdiction are not yet verified — check local rules',
    defaultTaxMode: 'exclusive',
    defaultRoundingMode: 'per-invoice',
    defaultTaxes: [],
    taxRatePresets: [],
    supportsReverseCharge: true,
    reverseChargeWording: 'Reverse charge — recipient accounts for applicable local tax.',
    supportsWithholding: true,
    withholdingLabel: 'Withholding Tax (%)',
    localPaymentFields: {
      routingLabel: 'Bank Routing / Sort / BIC',
      routingPlaceholder: 'Bank routing code',
      showIban: true,
    },
    defaultTermsNote: `Tax rules for ${name} (${upper}) are not yet verified in this app. Enter your local tax rows manually and verify with local tax authorities.`,
    sourceName: 'No verified tax rate preset (Manual Entry)',
    sourceUrl: 'https://www.oecd.org/en/topics/sub-issues/value-added-tax-gst.html',
    lastVerified: '2026-12-13',
    verifyLocallyNotes: [
      `This territory profile (${upper}) keeps its local ISO 4217 currency (${defaultCurrency}) and regional paper/date layout without borrowing tax rates from another country.`,
      'Enter your exact local VAT/GST/sales tax rates manually and verify mandatory wording with your local tax authority.',
    ],
    evaluateChecklist: (quote: QuoteData, docType: DocumentType): ChecklistItemResult[] => {
      const list = baseCommercialChecklist(quote, docType);
      list.push({
        id: `${upper.toLowerCase()}-unverified`,
        label: `Tax rules for ${name} are unverified — enter local rates & verify locally`,
        met: false,
        severity: 'recommended',
        verifyLocally: true,
      });
      return list;
    },
  };
}
