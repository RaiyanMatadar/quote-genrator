import type { CountryProfile } from '../types';
import {
  baseCommercialChecklist,
  isTaxableDocument,
  titleIncludesTaxInvoice,
} from '../checklistHelpers';

const AU_PROFILE: CountryProfile = {
  code: 'AU',
  name: 'Australia',
  status: 'verified',
  effectiveFrom: '2025-01-01',
  defaultCurrency: 'AUD',
  defaultLanguage: 'en',
  dateFormat: 'DD/MM/YYYY',
  paperSize: 'a4',
  addressHint: 'Street, Suburb, State Postcode (e.g. Sydney NSW 2000)',
  taxSystemName: 'GST (ATO)',
  taxIdLabel: 'ABN (11 digits)',
  taxIdPlaceholder: '51 824 753 556',
  taxIdPattern: String.raw`^(\d{2}\s?\d{3}\s?\d{3}\s?\d{3})$`,
  taxIdFormatHint: '11-digit Australian Business Number (e.g. 51 824 753 556)',
  defaultTaxMode: 'inclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [{ name: 'GST', rate: 10 }],
  taxRatePresets: [
    { id: 'au-gst', label: 'Standard GST (10%)', rate: 10, taxName: 'GST' },
    { id: 'au-free', label: 'GST-free / Input-taxed (0%)', rate: 0, taxName: 'GST-free (0%)', isExemptOrZero: true },
  ],
  supportsReverseCharge: false,
  supportsWithholding: true,
  withholdingLabel: 'No-ABN Withholding (%)',
  formalTaxInvoiceTitle: 'TAX INVOICE',
  localPaymentFields: {
    routingLabel: 'BSB Number',
    routingPlaceholder: 'e.g. 062-000',
    instantPayLabel: 'PayID',
    instantPayPlaceholder: 'abn@payid.com.au',
    showIban: false,
  },
  defaultTermsNote: 'Prices include 10% GST where applicable per ATO Tax Invoice guidelines.',
  sourceName: 'Australian Taxation Office (ATO)',
  sourceUrl: 'https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/tax-invoices',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'Sales >= A$82.50 (incl. GST) require a Tax Invoice within 28 days of request.',
    'Sales >= A$1,000 (incl. GST) require the buyer identity or ABN.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
    if (isTaxableDocument(docType)) {
      const needsTaxInv = quote.financials.total >= 82.5;
      list.push(
        {
          id: 'au-title',
          label: 'Includes words "Tax Invoice" (required >= A$82.50 incl. GST)',
          met: !needsTaxInv || titleIncludesTaxInvoice(quote),
          severity: needsTaxInv ? 'required' : 'recommended',
        },
        {
          id: 'au-abn',
          label: 'Supplier 11-digit ABN displayed',
          met: Boolean(quote.from.taxId.trim()),
          severity: 'required',
        }
      );
      if (quote.financials.total >= 1000) {
        list.push({
          id: 'au-buyer-1000',
          label: 'Buyer identity or ABN (required >= A$1,000 incl. GST)',
          met: Boolean(quote.to.name.trim()),
          severity: 'required',
        });
      }
    }
    return list;
  },
};

export default AU_PROFILE;
