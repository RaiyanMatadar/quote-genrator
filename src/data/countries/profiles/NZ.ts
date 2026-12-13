import type { CountryProfile } from '../types';
import {
  baseCommercialChecklist,
  isTaxableDocument,
} from '../checklistHelpers';

const NZ_PROFILE: CountryProfile = {
  code: 'NZ',
  name: 'New Zealand',
  status: 'verified',
  effectiveFrom: '2025-01-01',
  defaultCurrency: 'NZD',
  defaultLanguage: 'en',
  dateFormat: 'DD/MM/YYYY',
  paperSize: 'a4',
  addressHint: 'Street, Suburb, City Postcode (e.g. Auckland 1010)',
  taxSystemName: 'GST (IRD)',
  taxIdLabel: 'GST Number',
  taxIdPlaceholder: '123-456-789',
  taxIdPattern: String.raw`^(\d{2,3}-?\d{3}-?\d{3})$`,
  taxIdFormatHint: '8 or 9 digits (e.g. 123-456-789)',
  defaultTaxMode: 'inclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [{ name: 'GST', rate: 15 }],
  taxRatePresets: [
    { id: 'nz-gst', label: 'Standard GST (15%)', rate: 15, taxName: 'GST' },
    { id: 'nz-zero', label: 'Zero-rated / Exempt (0%)', rate: 0, taxName: 'GST (0%)', isExemptOrZero: true },
  ],
  supportsReverseCharge: false,
  supportsWithholding: false,
  formalTaxInvoiceTitle: 'TAX INVOICE',
  localPaymentFields: {
    routingLabel: 'NZ Bank Branch / Suffix',
    routingPlaceholder: 'e.g. 01-0123',
    instantPayLabel: 'NZBN (Optional)',
    instantPayPlaceholder: '9429000000000',
    showIban: false,
  },
  defaultTermsNote:
    'Issued as Taxable Supply Information (TSI) under Inland Revenue (IRD) 15% GST rules.',
  sourceName: 'Inland Revenue (IRD New Zealand)',
  sourceUrl: 'https://www.ird.govt.nz/gst/tax-invoices-for-gst/how-taxable-supply-information-for-gst-works',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'IRD replaced strict "Tax Invoice" labeling with Taxable Supply Information (TSI) rules; traditional Tax Invoice wording remains compliant.',
    'Supplies > NZ$1,000 (incl. GST) require buyer name and at least one buyer contact/identifier.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
    if (isTaxableDocument(docType)) {
      const over200 = quote.financials.total > 200;
      list.push({
        id: 'nz-gst-num',
        label: 'Supplier GST number (required > NZ$200)',
        met: !over200 || Boolean(quote.from.taxId.trim()),
        severity: over200 ? 'required' : 'recommended',
      });
      if (quote.financials.total > 1000) {
        list.push({
          id: 'nz-buyer-1000',
          label: 'Buyer name & contact/address/NZBN (required > NZ$1,000)',
          met: Boolean(
            quote.to.name.trim() &&
              (quote.to.address.trim() || quote.to.email.trim() || quote.to.phone.trim())
          ),
          severity: 'required',
        });
      }
    }
    return list;
  },
};

export default NZ_PROFILE;
