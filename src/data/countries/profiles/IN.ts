import type { CountryProfile } from '../types';
import {
  baseCommercialChecklist,
  isTaxableDocument,
  titleIncludesTaxInvoice,
} from '../checklistHelpers';

const IN_PROFILE: CountryProfile = {
  code: 'IN',
  name: 'India',
  defaultCurrency: 'INR',
  defaultLanguage: 'en',
  dateFormat: 'DD/MM/YYYY',
  paperSize: 'a4',
  addressHint: 'Address, City, State & PIN Code (e.g. Bengaluru, Karnataka 560001)',
  taxSystemName: 'GST (CGST+SGST / IGST)',
  taxIdLabel: 'GSTIN (15-char)',
  taxIdPlaceholder: '29ABCDE1234F1Z5',
  taxIdPattern: String.raw`^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$`,
  taxIdFormatHint: '15-character GSTIN (2-digit state code + PAN + entity + Z + checksum)',
  defaultTaxMode: 'exclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [
    { name: 'CGST', rate: 9 },
    { name: 'SGST', rate: 9 },
  ],
  taxRatePresets: [
    { id: 'in-18', label: 'Standard Services/Goods (18% GST)', rate: 18, taxName: 'GST' },
    { id: 'in-5', label: 'Essentials Slab (5% GST)', rate: 5, taxName: 'GST' },
    { id: 'in-40', label: 'Luxury / Sin Slab (40% GST)', rate: 40, taxName: 'GST' },
    { id: 'in-3', label: 'Precious Metals (3% GST)', rate: 3, taxName: 'GST' },
    { id: 'in-0', label: 'Exempt / Nil Rated (0%)', rate: 0, taxName: 'GST (Nil)', isExemptOrZero: true },
  ],
  subRegionLabel: 'Place of Supply (State/UT)',
  defaultSubRegionCode: 'IN-KA',
  subRegions: [
    { code: 'IN-KA', name: 'Karnataka (29)', taxes: [{ name: 'CGST', rate: 9 }, { name: 'SGST', rate: 9 }] },
    { code: 'IN-MH', name: 'Maharashtra (27)', taxes: [{ name: 'CGST', rate: 9 }, { name: 'SGST', rate: 9 }] },
    { code: 'IN-DL', name: 'Delhi (07)', taxes: [{ name: 'CGST', rate: 9 }, { name: 'SGST', rate: 9 }] },
    { code: 'IN-TN', name: 'Tamil Nadu (33)', taxes: [{ name: 'CGST', rate: 9 }, { name: 'SGST', rate: 9 }] },
    { code: 'IN-GJ', name: 'Gujarat (24)', taxes: [{ name: 'CGST', rate: 9 }, { name: 'SGST', rate: 9 }] },
    { code: 'IN-TS', name: 'Telangana (36)', taxes: [{ name: 'CGST', rate: 9 }, { name: 'SGST', rate: 9 }] },
    { code: 'IN-WB', name: 'West Bengal (19)', taxes: [{ name: 'CGST', rate: 9 }, { name: 'SGST', rate: 9 }] },
    { code: 'IN-UP', name: 'Uttar Pradesh (09)', taxes: [{ name: 'CGST', rate: 9 }, { name: 'SGST', rate: 9 }] },
    { code: 'IN-OTHER', name: 'Other State / UT', taxes: [{ name: 'CGST', rate: 9 }, { name: 'SGST', rate: 9 }] },
  ],
  supportsReverseCharge: true,
  reverseChargeWording: 'Tax payable on Reverse Charge basis (Section 9(3)/9(4) CGST Act).',
  supportsWithholding: true,
  withholdingLabel: 'TDS Deduction (%)',
  supportsSupplyScope: true,
  supportsHsnSac: true,
  formalTaxInvoiceTitle: 'TAX INVOICE',
  localPaymentFields: {
    routingLabel: 'IFSC Code',
    routingPlaceholder: 'e.g. HDFC0001234',
    instantPayLabel: 'UPI ID',
    instantPayPlaceholder: 'business@okhdfcbank',
    showIban: false,
  },
  defaultTermsNote: 'Subject to Indian GST rules. Quote Place of Supply & HSN/SAC where applicable.',
  sourceName: 'CBIC / GST Portal (India)',
  sourceUrl: 'https://www.cbic.gov.in/entities/cbic-content-mst/Mzc0',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'GST 2.0 rate rationalization slabs (0%, 5%, 18%, 40% + 3% special) apply by HSN/SAC — verify exact item rate on CBIC.',
    'E-Invoicing (IRN/QR via IRP) is mandatory above prescribed annual turnover thresholds — verify locally.',
    'Invoice serial number must be <= 16 characters and unique per financial year.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
    if (isTaxableDocument(docType)) {
      list.push(
        {
          id: 'in-title',
          label: 'Document titled "TAX INVOICE" (for GST-registered supply)',
          met: docType !== 'tax-invoice' && docType !== 'invoice' ? true : titleIncludesTaxInvoice(quote),
          severity: docType === 'tax-invoice' ? 'required' : 'recommended',
        },
        {
          id: 'in-gstin',
          label: 'Supplier 15-digit GSTIN',
          met: Boolean(quote.from.taxId.trim()),
          severity: 'required',
        },
        {
          id: 'in-seq-16',
          label: 'Invoice number <= 16 characters',
          met: quote.meta.quoteNumber.trim().length > 0 && quote.meta.quoteNumber.trim().length <= 16,
          severity: 'required',
        },
        {
          id: 'in-hsn',
          label: 'HSN / SAC code on line items',
          met: quote.items.some((i) => Boolean(i.hsnSac && i.hsnSac.trim())),
          severity: 'recommended',
          verifyLocally: true,
          hint: '4–6 digit HSN/SAC required depending on annual turnover.',
        },
        {
          id: 'in-pos',
          label: 'Place of Supply & CGST+SGST / IGST split',
          met: Boolean(quote.subRegionCode) && quote.financials.taxes.length > 0,
          severity: 'required',
        }
      );
    }
    return list;
  },
};

export default IN_PROFILE;
