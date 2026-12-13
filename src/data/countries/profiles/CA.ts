import type { CountryProfile } from '../types';
import {
  baseCommercialChecklist,
  isTaxableDocument,
} from '../checklistHelpers';

const CA_PROFILE: CountryProfile = {
  code: 'CA',
  name: 'Canada',
  status: 'verified',
  effectiveFrom: '2025-04-01',
  defaultCurrency: 'CAD',
  defaultLanguage: 'en',
  dateFormat: 'YYYY-MM-DD',
  paperSize: 'letter',
  addressHint: 'Street, City, Province, Postal Code (e.g. Toronto, ON M5V 2T6)',
  taxSystemName: 'GST / HST / PST / QST',
  taxIdLabel: 'GST/HST Business Number (BN)',
  taxIdPlaceholder: '123456789RT0001',
  taxIdPattern: String.raw`^\d{9}RT\d{4}$`,
  taxIdFormatHint: '9 digits + RT + 4 digits (e.g. 123456789RT0001)',
  defaultTaxMode: 'exclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [{ name: 'GST', rate: 5 }],
  taxRatePresets: [
    { id: 'ca-gst', label: 'Federal GST (5%)', rate: 5, taxName: 'GST' },
    { id: 'ca-hst-on', label: 'Ontario HST (13%)', rate: 13, taxName: 'HST' },
    { id: 'ca-hst-ns', label: 'Nova Scotia HST (14%)', rate: 14, taxName: 'HST' },
    { id: 'ca-hst-15', label: 'Atlantic HST (15%)', rate: 15, taxName: 'HST' },
    { id: 'ca-zero', label: 'Zero-rated / Exempt (0%)', rate: 0, taxName: 'GST/HST (0%)', isExemptOrZero: true },
  ],
  subRegionLabel: 'Province / Territory',
  defaultSubRegionCode: undefined,
  subRegions: [
    { code: 'CA-ON', name: 'Ontario — 13% HST', taxes: [{ name: 'HST', rate: 13 }] },
    {
      code: 'CA-NS',
      name: 'Nova Scotia — 14% HST (eff. Apr 2025)',
      taxes: [{ name: 'HST', rate: 14 }],
      note: 'Nova Scotia reduced HST from 15% to 14% effective April 1, 2025.',
    },
    { code: 'CA-NB', name: 'New Brunswick — 15% HST', taxes: [{ name: 'HST', rate: 15 }] },
    { code: 'CA-NL', name: 'Newfoundland & Labrador — 15% HST', taxes: [{ name: 'HST', rate: 15 }] },
    { code: 'CA-PE', name: 'Prince Edward Island — 15% HST', taxes: [{ name: 'HST', rate: 15 }] },
    {
      code: 'CA-QC',
      name: 'Quebec — 5% GST + 9.975% QST',
      taxes: [
        { name: 'GST', rate: 5 },
        { name: 'QST', rate: 9.975, isCompound: false },
      ],
      note: 'QST is calculated on the pre-GST price (14.975% combined).',
    },
    {
      code: 'CA-BC',
      name: 'British Columbia — 5% GST + 7% PST',
      taxes: [
        { name: 'GST', rate: 5 },
        { name: 'PST', rate: 7 },
      ],
    },
    {
      code: 'CA-MB',
      name: 'Manitoba — 5% GST + 7% RST',
      taxes: [
        { name: 'GST', rate: 5 },
        { name: 'RST', rate: 7 },
      ],
    },
    {
      code: 'CA-SK',
      name: 'Saskatchewan — 5% GST + 6% PST',
      taxes: [
        { name: 'GST', rate: 5 },
        { name: 'PST', rate: 6 },
      ],
    },
    { code: 'CA-AB', name: 'Alberta — 5% GST', taxes: [{ name: 'GST', rate: 5 }] },
    { code: 'CA-NT', name: 'Northwest Territories — 5% GST', taxes: [{ name: 'GST', rate: 5 }] },
    { code: 'CA-NU', name: 'Nunavut — 5% GST', taxes: [{ name: 'GST', rate: 5 }] },
    { code: 'CA-YT', name: 'Yukon — 5% GST', taxes: [{ name: 'GST', rate: 5 }] },
  ],
  supportsReverseCharge: false,
  supportsWithholding: false,
  localPaymentFields: {
    routingLabel: 'Transit / Institution #',
    routingPlaceholder: 'e.g. 003-01234',
    instantPayLabel: 'Interac e-Transfer Email',
    instantPayPlaceholder: 'payments@company.ca',
    showIban: false,
  },
  defaultTermsNote: 'GST/HST charged per Canadian place-of-supply rules.',
  sourceName: 'Government of Canada (CRA)',
  sourceUrl: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate.html',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'PST/QST exemptions differ for services vs physical goods — verify provincial PST/QST rules locally.',
    'CRA requires supplier GST/HST registration number for sales >= CAD $30 and buyer name for >= CAD $150.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
    if (isTaxableDocument(docType)) {
      list.push(
        {
          id: 'ca-bn',
          label: 'Supplier GST/HST Business Number (required >= $30)',
          met: Boolean(quote.from.taxId.trim()),
          severity: quote.financials.total >= 30 ? 'required' : 'recommended',
        },
        {
          id: 'ca-tax-amount',
          label: 'GST/HST/PST/QST rate and amount shown separately',
          met: quote.financials.taxes.length > 0,
          severity: 'required',
        }
      );
    }
    return list;
  },
};

export default CA_PROFILE;
