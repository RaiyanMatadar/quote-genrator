import type { CountryProfile } from '../types';
import {
  baseCommercialChecklist,
  isInvoiceFamily,
} from '../checklistHelpers';

const US_PROFILE: CountryProfile = {
  code: 'US',
  name: 'United States',
  defaultCurrency: 'USD',
  defaultLanguage: 'en',
  dateFormat: 'MM/DD/YYYY',
  paperSize: 'letter',
  addressHint: 'Street, City, State ZIP (e.g. San Francisco, CA 94107)',
  taxSystemName: 'State & Local Sales Tax',
  taxIdLabel: 'EIN / Sales Tax Permit ID',
  taxIdPlaceholder: '12-3456789',
  taxIdPattern: String.raw`^(\d{2}-\d{7}|[A-Z0-9-]{6,18})$`,
  taxIdFormatHint: 'Federal EIN format: XX-XXXXXXX (optional on commercial invoices)',
  defaultTaxMode: 'exclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [{ name: 'CA State Sales Tax', rate: 7.25 }],
  taxRatePresets: [
    { id: 'us-ca', label: 'California base (7.25%)', rate: 7.25, taxName: 'CA Sales Tax' },
    { id: 'us-tx', label: 'Texas state (6.25%)', rate: 6.25, taxName: 'TX Sales Tax' },
    { id: 'us-ny', label: 'New York state (4%)', rate: 4, taxName: 'NY Sales Tax' },
    { id: 'us-zero', label: 'Exempt / Resale / 0%', rate: 0, taxName: 'Sales Tax (Exempt)', isExemptOrZero: true },
  ],
  subRegionLabel: 'State (Base Rate)',
  defaultSubRegionCode: 'US-CA',
  subRegions: [
    { code: 'US-CA', name: 'California (7.25% base + local district)', taxes: [{ name: 'CA State Sales Tax', rate: 7.25 }], note: 'Local city/county district taxes (0.10%–2.00%+) may apply — verify locally.' },
    { code: 'US-TX', name: 'Texas (6.25% base + local)', taxes: [{ name: 'TX Sales Tax', rate: 6.25 }], note: 'Local jurisdictions add up to 2% (max 8.25%).' },
    { code: 'US-NY', name: 'New York (4% base + local)', taxes: [{ name: 'NY Sales Tax', rate: 4 }], note: 'NYC & local counties add 4%–4.875%.' },
    { code: 'US-FL', name: 'Florida (6% base + county surtax)', taxes: [{ name: 'FL Sales Tax', rate: 6 }] },
    { code: 'US-WA', name: 'Washington (6.5% base + local)', taxes: [{ name: 'WA Sales Tax', rate: 6.5 }] },
    { code: 'US-IL', name: 'Illinois (6.25% base + local)', taxes: [{ name: 'IL Sales Tax', rate: 6.25 }] },
    { code: 'US-PA', name: 'Pennsylvania (6% base)', taxes: [{ name: 'PA Sales Tax', rate: 6 }] },
    { code: 'US-CO', name: 'Colorado (2.9% base + local)', taxes: [{ name: 'CO Sales Tax', rate: 2.9 }] },
    { code: 'US-OR', name: 'Oregon (0% statewide)', taxes: [{ name: 'Sales Tax', rate: 0 }], note: 'No statewide general sales tax (NOMAD state).' },
    { code: 'US-DE', name: 'Delaware (0% sales tax)', taxes: [{ name: 'Sales Tax', rate: 0 }], note: 'No general sales tax (gross receipts tax applies separately).' },
    { code: 'US-NH', name: 'New Hampshire (0% sales tax)', taxes: [{ name: 'Sales Tax', rate: 0 }], note: 'No general sales tax.' },
    { code: 'US-MT', name: 'Montana (0% statewide)', taxes: [{ name: 'Sales Tax', rate: 0 }], note: 'No statewide sales tax (resort jurisdictions may vary).' },
    { code: 'US-AK', name: 'Alaska (0% statewide)', taxes: [{ name: 'Local Sales Tax', rate: 0 }], note: 'No state sales tax; local borough/city tax may apply (verify locally).' },
  ],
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
  defaultTermsNote: 'Separately stated state/local sales tax applies where nexus exists.',
  sourceName: 'California CDTFA & US State Revenue Guides',
  sourceUrl: 'https://www.cdtfa.ca.gov/taxes-and-fees/rates.aspx',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'Local city, county, and special-district sales taxes vary by street/ZIP code — verify locally.',
    'Out-of-state remote sellers may owe tax only after crossing state economic nexus thresholds.',
    'Service taxability varies widely by state.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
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
