import type { CountryProfile } from '../types';
import {
  baseCommercialChecklist,
  isTaxableDocument,
  titleIncludesTaxInvoice,
} from '../checklistHelpers';

const SG_PROFILE: CountryProfile = {
  code: 'SG',
  name: 'Singapore',
  status: 'verified',
  effectiveFrom: '2024-01-01',
  defaultCurrency: 'SGD',
  defaultLanguage: 'en',
  dateFormat: 'DD/MM/YYYY',
  paperSize: 'a4',
  addressHint: 'Block/Street, Building, Singapore Postal Code (e.g. Singapore 018956)',
  taxSystemName: 'GST (IRAS — 9%)',
  taxIdLabel: 'GST Reg. No. / UEN',
  taxIdPlaceholder: 'M90123456X',
  taxIdPattern: String.raw`^([A-Z]\d{8}[A-Z]|\d{8,9}[A-Z]|T\d{2}[A-Z]{2}\d{4}[A-Z])$`,
  taxIdFormatHint: 'IRAS GST Reg No. (e.g. M90123456X) or UEN (9–10 chars)',
  defaultTaxMode: 'exclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [{ name: 'GST', rate: 9 }],
  taxRatePresets: [
    { id: 'sg-gst', label: 'Standard GST (9%)', rate: 9, taxName: 'GST' },
    { id: 'sg-zero', label: 'Zero-rated / Exempt (0%)', rate: 0, taxName: 'GST (0%)', isExemptOrZero: true },
  ],
  supportsReverseCharge: false,
  supportsWithholding: false,
  formalTaxInvoiceTitle: 'TAX INVOICE',
  localPaymentFields: {
    routingLabel: 'Bank / Branch Code',
    routingPlaceholder: 'e.g. 7171-001 (DBS)',
    instantPayLabel: 'PayNow UEN / Mobile',
    instantPayPlaceholder: 'UEN 202012345A',
    showIban: false,
  },
  defaultTermsNote: '9% Singapore GST applied per IRAS Tax Invoice guidelines.',
  sourceName: 'Inland Revenue Authority of Singapore (IRAS)',
  sourceUrl: 'https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/basics-of-gst/invoicing-price-display-and-record-keeping/invoicing-customers',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'Full Tax Invoice (including customer name & address) is required for standard-rated B2B supplies > S$1,000.',
    'Simplified Tax Invoices are allowed for supplies <= S$1,000 with "Price payable includes GST".',
    'InvoiceNow (Peppol) structured e-invoicing rollout applies progressively — verify locally.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
    if (isTaxableDocument(docType)) {
      list.push(
        {
          id: 'sg-title',
          label: 'Prominently titled "TAX INVOICE"',
          met: docType !== 'tax-invoice' ? true : titleIncludesTaxInvoice(quote),
          severity: docType === 'tax-invoice' ? 'required' : 'recommended',
        },
        {
          id: 'sg-gst-reg',
          label: 'Supplier GST Registration Number',
          met: Boolean(quote.from.taxId.trim()),
          severity: 'required',
        }
      );
      if (quote.financials.total > 1000) {
        list.push({
          id: 'sg-buyer-1000',
          label: 'Customer name & address (mandatory > S$1,000)',
          met: Boolean(quote.to.name.trim() && (quote.to.address.trim() || quote.to.cityStateZip.trim())),
          severity: 'required',
        });
      }
    }
    return list;
  },
};

export default SG_PROFILE;
