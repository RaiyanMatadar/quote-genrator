import type { CountryProfile, SubRegionOption } from '../types';
import { baseCommercialChecklist, isInvoiceFamily } from '../checklistHelpers';

const US_STATE_BASE_RATES: Array<[string, string, number, string?]> = [
  ['AL', 'Alabama', 4, 'Local city/county sales tax (avg ~5.46%) must be added manually.'],
  ['AK', 'Alaska', 0, 'No statewide sales tax; local borough/city tax may apply (manual).'],
  ['AZ', 'Arizona', 5.6, 'Local TPT/city sales tax must be added manually.'],
  ['AR', 'Arkansas', 6.5, 'Local city/county sales tax must be added manually.'],
  ['CA', 'California', 7.25, '7.25% statewide base (incl. 1.25% local); district taxes stay manual.'],
  ['CO', 'Colorado', 2.9, 'Local municipal/special district tax must be added manually.'],
  ['CT', 'Connecticut', 6.35],
  ['DE', 'Delaware', 0, 'No general sales tax (gross receipts tax is separate).'],
  ['DC', 'District of Columbia', 6],
  ['FL', 'Florida', 6, 'County discretionary sales surtax stays manual.'],
  ['GA', 'Georgia', 4, 'Local county SPLOST/LOST rates stay manual.'],
  ['HI', 'Hawaii', 4, 'Hawaii GET (4% base + 0.5% county surcharge where applicable).'],
  ['ID', 'Idaho', 6],
  ['IL', 'Illinois', 6.25, 'Local home-rule / regional sales tax stays manual.'],
  ['IN', 'Indiana', 7],
  ['IA', 'Iowa', 6, 'Local option 1% tax stays manual.'],
  ['KS', 'Kansas', 6.5, 'Local city/county tax stays manual.'],
  ['KY', 'Kentucky', 6],
  ['LA', 'Louisiana', 5, 'Parish/local sales tax stays manual.'],
  ['ME', 'Maine', 5.5],
  ['MD', 'Maryland', 6],
  ['MA', 'Massachusetts', 6.25],
  ['MI', 'Michigan', 6],
  ['MN', 'Minnesota', 6.875, 'Local metro/city sales tax stays manual.'],
  ['MS', 'Mississippi', 7],
  ['MO', 'Missouri', 4.225, 'Local city/county/TDD tax stays manual.'],
  ['MT', 'Montana', 0, 'No statewide general sales tax.'],
  ['NE', 'Nebraska', 5.5, 'Local city tax stays manual.'],
  ['NV', 'Nevada', 6.85, 'County option rates stay manual.'],
  ['NH', 'New Hampshire', 0, 'No general sales tax.'],
  ['NJ', 'New Jersey', 6.625],
  ['NM', 'New Mexico', 4.875, 'New Mexico Gross Receipts Tax; local municipal tax stays manual.'],
  ['NY', 'New York', 4, 'NYC / county sales tax (4%–4.875%) stays manual.'],
  ['NC', 'North Carolina', 4.75, 'County add-on (2%–2.75%) stays manual.'],
  ['ND', 'North Dakota', 5, 'Local city/county tax stays manual.'],
  ['OH', 'Ohio', 5.75, 'County permissive/transit tax stays manual.'],
  ['OK', 'Oklahoma', 4.5, 'Local city/county tax stays manual.'],
  ['OR', 'Oregon', 0, 'No statewide general sales tax (NOMAD state).'],
  ['PA', 'Pennsylvania', 6, 'Philadelphia (2%) / Allegheny County (1%) local add-on stays manual.'],
  ['RI', 'Rhode Island', 7],
  ['SC', 'South Carolina', 6, 'Local option county tax stays manual.'],
  ['SD', 'South Dakota', 4.5, 'Municipal sales tax stays manual.'],
  ['TN', 'Tennessee', 7, 'Local city/county rate (up to 2.75%) stays manual.'],
  ['TX', 'Texas', 6.25, 'Local city/transit/county tax (up to 2%) stays manual.'],
  ['UT', 'Utah', 4.85, 'Mandatory statewide local add-ons bring base higher — verify locally.'],
  ['VT', 'Vermont', 6, 'Local option 1% tax stays manual.'],
  ['VA', 'Virginia', 4.3, 'Combined 5.3%+ with statewide 1% local / regional rates — verify locally.'],
  ['WA', 'Washington', 6.5, 'Local destination B&O/sales tax stays manual.'],
  ['WV', 'West Virginia', 6, 'Municipal sales tax stays manual.'],
  ['WI', 'Wisconsin', 5, 'County/stadium tax stays manual.'],
  ['WY', 'Wyoming', 4, 'Local county optional tax stays manual.'],
];

const US_SUBREGIONS: SubRegionOption[] = US_STATE_BASE_RATES.map(([abbr, name, rate, note]) => ({
  code: `US-${abbr}`,
  name: `${name} (${rate}% state base)`,
  taxes: [{ name: rate === 0 ? 'Sales Tax (No state tax)' : `${abbr} State Sales Tax`, rate }],
  note: note || 'State base rate shown; add or adjust any local city/county/district sales tax manually.',
}));

const US_PROFILE: CountryProfile = {
  code: 'US',
  name: 'United States',
  status: 'secondary',
  effectiveFrom: '2026-01-01',
  defaultCurrency: 'USD',
  defaultLanguage: 'en',
  dateFormat: 'MM/DD/YYYY',
  paperSize: 'letter',
  addressHint: 'Street, City, State ZIP (e.g. Austin, TX 78701)',
  taxSystemName: 'State & Local Sales Tax',
  taxIdLabel: 'EIN / Sales Tax Permit ID',
  taxIdPlaceholder: '12-3456789',
  taxIdPattern: String.raw`^(\d{2}-\d{7}|[A-Z0-9-]{6,18})$`,
  taxIdFormatHint: 'Federal EIN format: XX-XXXXXXX (optional on commercial invoices)',
  defaultTaxMode: 'exclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [],
  taxRatePresets: [
    { id: 'us-ca', label: 'California state base (7.25%)', rate: 7.25, taxName: 'CA Sales Tax', effectiveFrom: '2026-01-01' },
    { id: 'us-tx', label: 'Texas state base (6.25%)', rate: 6.25, taxName: 'TX Sales Tax', effectiveFrom: '2026-01-01' },
    { id: 'us-ny', label: 'New York state base (4%)', rate: 4, taxName: 'NY Sales Tax', effectiveFrom: '2026-01-01' },
    { id: 'us-zero', label: 'Exempt / Resale / 0%', rate: 0, taxName: 'Sales Tax (Exempt)', isExemptOrZero: true, effectiveFrom: '2026-01-01' },
  ],
  subRegionLabel: 'State (Base Rate Only — Local Tax Manual)',
  defaultSubRegionCode: undefined,
  subRegions: US_SUBREGIONS,
  supportsReverseCharge: false,
  supportsWithholding: false,
  documentTypeGuidance: {
    'tax-invoice': 'US law does not require a "Tax Invoice" header; sales tax is shown as a separate line on standard invoices.',
  },
  localPaymentFields: {
    routingLabel: 'ACH / Routing Number',
    routingPlaceholder: 'e.g. 121000358',
    instantPayLabel: 'Zelle / Payment Handle',
    instantPayPlaceholder: 'billing@company.com',
    showIban: false,
  },
  defaultTermsNote: 'Separately stated state & local sales tax applies where nexus and product taxability exist.',
  sourceName: 'Tax Foundation State Sales Tax Rates + California CDTFA',
  sourceUrl: 'https://www.cdtfa.ca.gov/taxes-and-fees/rates.aspx',
  lastVerified: '2026-12-13',
  verifyLocallyNotes: [
    'Select your state to apply the state base rate only; local city, county, and special-district taxes stay manual and vary by ZIP/street address.',
    'Five states (AK, DE, MT, NH, OR) have 0% statewide sales tax (Alaska permits local borough taxes).',
    'Service taxability and economic nexus thresholds vary by state — verify locally.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
    list.push({
      id: 'us-state-selected',
      label: 'State selected (local city/county tax added manually if applicable)',
      met: Boolean(quote.subRegionCode && quote.subRegionCode.startsWith('US-')),
      severity: 'recommended',
      verifyLocally: true,
    });
    if (isInvoiceFamily(docType)) {
      list.push(
        {
          id: 'us-separate-tax',
          label: 'Sales tax stated separately (when taxable)',
          met: quote.financials.taxes.length > 0,
          severity: 'recommended',
          verifyLocally: true,
          hint: 'Most US states require sales tax to appear as a distinct line item.',
        },
        {
          id: 'us-due-terms',
          label: 'Payment due date & terms specified',
          met: Boolean(quote.meta.validUntil.trim() || quote.payment.terms.trim()),
          severity: 'recommended',
        }
      );
    }
    return list;
  },
};

export default US_PROFILE;
