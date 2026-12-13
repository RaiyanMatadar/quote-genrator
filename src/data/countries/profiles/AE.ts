import type { CountryProfile } from '../types';
import {
  baseCommercialChecklist,
  isTaxableDocument,
  titleIncludesTaxInvoice,
} from '../checklistHelpers';

const AE_PROFILE: CountryProfile = {
  code: 'AE',
  name: 'United Arab Emirates',
  status: 'verified',
  effectiveFrom: '2025-01-01',
  defaultCurrency: 'AED',
  defaultLanguage: 'en',
  dateFormat: 'DD/MM/YYYY',
  paperSize: 'a4',
  addressHint: 'Office/Building, Street, Emirate (e.g. Dubai, UAE)',
  taxSystemName: 'UAE VAT (FTA — 5%)',
  taxIdLabel: 'TRN (15-digit)',
  taxIdPlaceholder: '100123456789003',
  taxIdPattern: String.raw`^\d{15}$`,
  taxIdFormatHint: '15-digit Tax Registration Number (TRN)',
  defaultTaxMode: 'exclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [{ name: 'VAT', rate: 5 }],
  taxRatePresets: [
    { id: 'ae-vat', label: 'Standard VAT (5%)', rate: 5, taxName: 'VAT' },
    { id: 'ae-zero', label: 'Zero-rated / Exempt (0%)', rate: 0, taxName: 'VAT (0%)', isExemptOrZero: true },
  ],
  supportsReverseCharge: true,
  reverseChargeWording: 'Reverse charge applies — recipient to account for UAE VAT.',
  supportsWithholding: false,
  formalTaxInvoiceTitle: 'TAX INVOICE',
  localPaymentFields: {
    routingLabel: 'Bank Branch / Routing',
    routingPlaceholder: 'e.g. Emirates NBD Dubai',
    showIban: true,
  },
  defaultTermsNote: 'VAT invoice issued within 14 days of supply date per UAE FTA regulations.',
  sourceName: 'UAE Federal Tax Authority (FTA)',
  sourceUrl: 'https://tax.gov.ae/en/taxes/Vat/vat.topics/tax.invoices.aspx',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'Full Tax Invoice is mandatory for B2B supplies > AED 10,000; Simplified Tax Invoice is permitted <= AED 10,000 or B2C.',
    'If invoiced in a foreign currency, UAE VAT law requires showing the VAT amount converted to AED at the UAE Central Bank rate.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
    if (isTaxableDocument(docType)) {
      list.push(
        {
          id: 'ae-title',
          label: 'Displays "TAX INVOICE" clearly',
          met: docType !== 'tax-invoice' ? true : titleIncludesTaxInvoice(quote),
          severity: docType === 'tax-invoice' ? 'required' : 'recommended',
        },
        {
          id: 'ae-supplier-trn',
          label: 'Supplier 15-digit TRN',
          met: Boolean(quote.from.taxId.trim()),
          severity: 'required',
        }
      );
      if (quote.financials.total > 10_000) {
        list.push({
          id: 'ae-buyer-trn-10k',
          label: 'Recipient TRN (Full Tax Invoice > AED 10,000)',
          met: Boolean(quote.to.taxId.trim()),
          severity: 'recommended',
        });
      }
    }
    return list;
  },
};

export default AE_PROFILE;
