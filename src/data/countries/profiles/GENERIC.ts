import type { CountryProfile } from '../types';
import { baseCommercialChecklist } from '../checklistHelpers';

const GENERIC_PROFILE: CountryProfile = {
  code: 'GENERIC',
  name: 'Generic / Other',
  status: 'unverified',
  effectiveFrom: '2026-12-13',
  defaultCurrency: 'USD',
  defaultLanguage: 'en',
  dateFormat: 'YYYY-MM-DD',
  paperSize: 'a4',
  addressHint: 'Street, City, Region, Postal Code, Country',
  taxSystemName: 'Manual / Custom Tax',
  taxIdLabel: 'Tax ID / Registration #',
  taxIdPlaceholder: 'Tax ID / Reg #',
  taxIdPattern: '',
  taxIdFormatHint: 'Enter your local business or tax registration number if applicable',
  defaultTaxMode: 'exclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [],
  taxRatePresets: [
    { id: 'gen-10', label: 'Standard 10%', rate: 10, taxName: 'Tax' },
    { id: 'gen-15', label: 'Standard 15%', rate: 15, taxName: 'VAT / GST' },
    { id: 'gen-20', label: 'Standard 20%', rate: 20, taxName: 'VAT' },
    { id: 'gen-0', label: 'No Tax / Exempt (0%)', rate: 0, taxName: 'Tax (0%)', isExemptOrZero: true },
  ],
  supportsReverseCharge: true,
  reverseChargeWording: 'Reverse charge — recipient accounts for tax locally.',
  supportsWithholding: true,
  withholdingLabel: 'Withholding Tax (%)',
  localPaymentFields: {
    routingLabel: 'Bank Routing / Sort / IFSC',
    routingPlaceholder: 'Routing / Branch code',
    instantPayLabel: 'Instant Pay / Handle',
    instantPayPlaceholder: 'Optional handle',
    showIban: true,
  },
  defaultTermsNote: 'Verify tax rates, mandatory labels, and retention rules with your local tax authority.',
  sourceName: 'General International Commercial Standards',
  sourceUrl: 'https://www.oecd.org/en/topics/sub-issues/value-added-tax-gst.html',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'Generic profile uses manual tax rows — verify your jurisdiction rate, mandatory wording, and invoice threshold rules locally.',
  ],
  evaluateChecklist: (quote, docType) => baseCommercialChecklist(quote, docType),
};

export default GENERIC_PROFILE;
