import type { CountryProfile, SubRegionOption } from '../types';
import {
  baseCommercialChecklist,
  isTaxableDocument,
  titleIncludesTaxInvoice,
} from '../checklistHelpers';

const INDIA_CBIC_STATES: Array<[string, string]> = [
  ['01', 'Jammu & Kashmir'],
  ['02', 'Himachal Pradesh'],
  ['03', 'Punjab'],
  ['04', 'Chandigarh'],
  ['05', 'Uttarakhand'],
  ['06', 'Haryana'],
  ['07', 'Delhi'],
  ['08', 'Rajasthan'],
  ['09', 'Uttar Pradesh'],
  ['10', 'Bihar'],
  ['11', 'Sikkim'],
  ['12', 'Arunachal Pradesh'],
  ['13', 'Nagaland'],
  ['14', 'Manipur'],
  ['15', 'Mizoram'],
  ['16', 'Tripura'],
  ['17', 'Meghalaya'],
  ['18', 'Assam'],
  ['19', 'West Bengal'],
  ['20', 'Jharkhand'],
  ['21', 'Odisha'],
  ['22', 'Chhattisgarh'],
  ['23', 'Madhya Pradesh'],
  ['24', 'Gujarat'],
  ['26', 'Dadra & Nagar Haveli and Daman & Diu'],
  ['27', 'Maharashtra'],
  ['29', 'Karnataka'],
  ['30', 'Goa'],
  ['31', 'Lakshadweep'],
  ['32', 'Kerala'],
  ['33', 'Tamil Nadu'],
  ['34', 'Puducherry'],
  ['35', 'Andaman & Nicobar Islands'],
  ['36', 'Telangana'],
  ['37', 'Andhra Pradesh'],
  ['38', 'Ladakh'],
  ['97', 'Other Territory'],
];

const INDIA_SUBREGIONS: SubRegionOption[] = INDIA_CBIC_STATES.map(([numCode, name]) => ({
  code: `IN-${numCode}`,
  name: `${name} (${numCode})`,
  taxes: [
    { name: 'CGST', rate: 9 },
    { name: 'SGST', rate: 9 },
  ],
}));

export { resolveIndiaSubRegionFromGstin } from '../../../utils/taxTreatment';

const IN_PROFILE: CountryProfile = {
  code: 'IN',
  name: 'India',
  status: 'verified',
  effectiveFrom: '2025-09-22',
  eInvoicingMandatory: true,
  eInvoicingNote:
    'E-Invoicing (IRN & QR via IRP) is mandatory for registered businesses exceeding the prescribed CBIC annual turnover threshold.',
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
    { id: 'in-18', label: 'Standard Services/Goods (18% GST)', rate: 18, taxName: 'GST', effectiveFrom: '2025-09-22' },
    { id: 'in-5', label: 'Essentials Slab (5% GST)', rate: 5, taxName: 'GST', effectiveFrom: '2025-09-22' },
    { id: 'in-40', label: 'Luxury / Sin Slab (40% GST)', rate: 40, taxName: 'GST', effectiveFrom: '2025-09-22' },
    { id: 'in-3', label: 'Precious Metals (3% GST)', rate: 3, taxName: 'GST', effectiveFrom: '2025-09-22' },
    { id: 'in-0', label: 'Exempt / Nil / LUT Export (0%)', rate: 0, taxName: 'GST (Nil)', isExemptOrZero: true, effectiveFrom: '2025-09-22' },
  ],
  subRegionLabel: 'State / Place of Supply (CBIC Code)',
  defaultSubRegionCode: undefined,
  subRegions: INDIA_SUBREGIONS,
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
  lastVerified: '2026-12-13',
  verifyLocallyNotes: [
    'GST 2.0 rate slabs (0%, 3%, 5%, 18%, 40%) depend on HSN/SAC code — verify exact item rate on CBIC.',
    'Entering the first 2 digits of a valid GSTIN automatically identifies your CBIC State / UT code.',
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
          met: Boolean(quote.subRegionCode || quote.placeOfSupplyCode) && quote.financials.taxes.length > 0,
          severity: 'required',
        }
      );
    }
    return list;
  },
};

export default IN_PROFILE;
