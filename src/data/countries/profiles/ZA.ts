import type { CountryProfile } from '../types';
import {
  baseCommercialChecklist,
  isTaxableDocument,
  titleIncludesTaxInvoice,
} from '../checklistHelpers';

const ZA_PROFILE: CountryProfile = {
  code: 'ZA',
  name: 'South Africa',
  status: 'verified',
  effectiveFrom: '2025-01-01',
  defaultCurrency: 'ZAR',
  defaultLanguage: 'en',
  dateFormat: 'YYYY-MM-DD',
  paperSize: 'a4',
  addressHint: 'Street, Suburb, City, Postal Code (e.g. Cape Town 8001)',
  taxSystemName: 'VAT (SARS — 15%)',
  taxIdLabel: 'VAT Registration Number',
  taxIdPlaceholder: '4123456789',
  taxIdPattern: String.raw`^4\d{9}$`,
  taxIdFormatHint: '10 digits starting with 4 (e.g. 4123456789)',
  defaultTaxMode: 'exclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [{ name: 'VAT', rate: 15 }],
  taxRatePresets: [
    { id: 'za-vat', label: 'Standard VAT (15%)', rate: 15, taxName: 'VAT' },
    { id: 'za-zero', label: 'Zero-rated / Exempt (0%)', rate: 0, taxName: 'VAT (0%)', isExemptOrZero: true },
  ],
  supportsReverseCharge: false,
  supportsWithholding: false,
  formalTaxInvoiceTitle: 'TAX INVOICE',
  localPaymentFields: {
    routingLabel: 'Universal Branch Code',
    routingPlaceholder: 'e.g. 250655 (FNB)',
    showIban: false,
  },
  defaultTermsNote: '15% VAT per SARS Tax Invoice rules. Must be issued within 21 days of supply.',
  sourceName: 'South African Revenue Service (SARS)',
  sourceUrl: 'https://www.sars.gov.za/types-of-tax/value-added-tax/tax-invoices/',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'Supplies > R5,000 (incl. VAT) require a Full Tax Invoice with recipient name, address, and VAT number (if registered).',
    'Supplies between R50 and R5,000 may use an Abridged Tax Invoice.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
    if (isTaxableDocument(docType)) {
      list.push(
        {
          id: 'za-title',
          label: 'Contains "Tax Invoice", "VAT Invoice", or "Invoice"',
          met:
            titleIncludesTaxInvoice(quote) ||
            (quote.meta.title || '').toUpperCase().includes('INVOICE'),
          severity: 'required',
        },
        {
          id: 'za-seller-vat',
          label: 'Supplier 10-digit SARS VAT number',
          met: Boolean(quote.from.taxId.trim()),
          severity: 'required',
        }
      );
      if (quote.financials.total > 5000) {
        list.push({
          id: 'za-full-5000',
          label: 'Recipient name, address & VAT # if registered (required > R5,000)',
          met: Boolean(
            quote.to.name.trim() && (quote.to.address.trim() || quote.to.cityStateZip.trim())
          ),
          severity: 'required',
        });
      }
    }
    return list;
  },
};

export default ZA_PROFILE;
