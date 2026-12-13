import type { CompactCountrySpec } from '../profileBuilder';
import { buildCompactCountryProfile } from '../profileBuilder';
import type { CountryProfile } from '../types';

const VERIFIED_DATE = '2026-12-13';
const PWC_BASE = 'https://taxsummaries.pwc.com/';

export const EUROPE_NON_EU_SPECS: Record<string, CompactCountrySpec> = {
  CH: {
    code: 'CH', status: 'verified', taxSystemName: 'Swiss VAT (MWST / TVA / IVA)', standardRate: 8.1,
    taxLabel: 'MWST',
    presets: [
      { label: 'Standard VAT (8.1%)', rate: 8.1, taxName: 'MWST' },
      { label: 'Lodging Special Rate (3.8%)', rate: 3.8, taxName: 'MWST (Lodging)' },
      { label: 'Reduced Rate (2.6%)', rate: 2.6, taxName: 'MWST (Reduced)' },
      { label: 'Zero-rated / Exempt (0%)', rate: 0, taxName: 'MWST (0%)', isExemptOrZero: true },
    ],
    taxIdLabel: 'UID / MWST-Nr.', taxIdPlaceholder: 'CHE-123.456.789 MWST',
    taxIdPattern: String.raw`^CHE-?\d{3}\.?\d{3}\.?\d{3}(\s?(MWST|TVA|IVA))?$`,
    effectiveFrom: '2024-01-01', sourceName: 'Swiss Federal Tax Administration (ESTV)',
    sourceUrl: 'https://www.estv.admin.ch/estv/en/home/value-added-tax/vat-rates-switzerland.html', lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Mandatory VAT registration applies above CHF 100,000 global taxable turnover.', 'Swiss QR-bill payment slips are standard domestically.'],
  },
  LI: {
    code: 'LI', status: 'verified', taxSystemName: 'Liechtenstein VAT (MWST — 8.1%)', standardRate: 8.1,
    taxLabel: 'MWST',
    presets: [
      { label: 'Standard VAT (8.1%)', rate: 8.1, taxName: 'MWST' },
      { label: 'Reduced (2.6%)', rate: 2.6, taxName: 'MWST (Reduced)' },
      { label: 'Exempt / Zero (0%)', rate: 0, taxName: 'MWST (0%)', isExemptOrZero: true },
    ],
    taxIdLabel: 'MWST-Nr.', taxIdPlaceholder: '50123',
    effectiveFrom: '2024-01-01', sourceName: 'Swiss/Liechtenstein Customs & Tax Administration',
    sourceUrl: 'https://www.estv.admin.ch/estv/en/home/value-added-tax.html', lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Liechtenstein applies Swiss VAT rates (8.1% standard) via customs treaty, administered locally.'],
  },
  NO: {
    code: 'NO', status: 'verified', taxSystemName: 'Norwegian VAT (MVA)', standardRate: 25,
    taxLabel: 'MVA',
    presets: [
      { label: 'Standard MVA (25%)', rate: 25, taxName: 'MVA' },
      { label: 'Food & Drink (15%)', rate: 15, taxName: 'MVA (15%)' },
      { label: 'Transport / Lodging (12%)', rate: 12, taxName: 'MVA (12%)' },
      { label: 'Zero-rated / Exempt (0%)', rate: 0, taxName: 'MVA (0%)', isExemptOrZero: true },
    ],
    taxIdLabel: 'Org.nr + MVA', taxIdPlaceholder: 'NO123456789MVA',
    effectiveFrom: '2025-01-01', sourceName: 'Skatteetaten (Norwegian Tax Administration)',
    sourceUrl: 'https://www.skatteetaten.no/en/business-and-organisation/vat-and-duties/vat/rates/', lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['VOEC scheme applies for low-value B2C imports.', 'Invoice must state "MVA" after 9-digit Org.nr when VAT registered.'],
  },
  IS: {
    code: 'IS', status: 'verified', taxSystemName: 'Icelandic VAT (VSK)', standardRate: 24,
    taxLabel: 'VSK',
    presets: [
      { label: 'Standard VSK (24%)', rate: 24, taxName: 'VSK' },
      { label: 'Reduced VSK (11%)', rate: 11, taxName: 'VSK (11%)' },
      { label: 'Zero-rated / Exempt (0%)', rate: 0, taxName: 'VSK (0%)', isExemptOrZero: true },
    ],
    taxIdLabel: 'VSK Registration #', taxIdPlaceholder: '12345',
    effectiveFrom: '2025-01-01', sourceName: 'Skatturinn (Icelandic Revenue & Customs)',
    sourceUrl: 'https://www.skatturinn.is/english/companies/value-added-tax/', lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced 11% applies to groceries, books, accommodation, and passenger transport.'],
  },
  MC: {
    code: 'MC', status: 'verified', taxSystemName: 'Monaco VAT (TVA — French VAT Zone)', standardRate: 20,
    taxLabel: 'TVA',
    presets: [
      { label: 'Standard TVA (20%)', rate: 20, taxName: 'TVA' },
      { label: 'Reduced TVA (10% / 5.5%)', rate: 10, taxName: 'TVA (10%)' },
      { label: 'Exempt / Intra-EU (0%)', rate: 0, taxName: 'TVA (0%)', isExemptOrZero: true },
    ],
    taxIdLabel: 'TVA Intracommunautaire', taxIdPlaceholder: 'FR12345678901',
    effectiveFrom: '2025-01-01', sourceName: 'Gouvernement Princier de Monaco',
    sourceUrl: 'https://en.service-public-entreprises.gouv.mc/Tax/VAT', lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Monaco forms part of the French VAT territory and uses FR-prefixed VAT numbers.'],
  },
  IM: {
    code: 'IM', status: 'verified', taxSystemName: 'Isle of Man VAT (UK VAT Zone)', standardRate: 20,
    taxLabel: 'VAT',
    presets: [
      { label: 'Standard VAT (20%)', rate: 20, taxName: 'VAT' },
      { label: 'Reduced VAT (5%)', rate: 5, taxName: 'VAT (5%)' },
      { label: 'Zero-rated (0%)', rate: 0, taxName: 'VAT (0%)', isExemptOrZero: true },
    ],
    taxIdLabel: 'VAT Registration Number', taxIdPlaceholder: 'GB123456789',
    effectiveFrom: '2025-01-01', sourceName: 'Isle of Man Government / UK VAT Agreement',
    sourceUrl: 'https://www.gov.uk/vat-rates', lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Isle of Man shares the UK VAT rate structure (20% standard).'],
  },
  GG: {
    code: 'GG', status: 'secondary', taxSystemName: 'No General VAT / Sales Tax', standardRate: 0,
    hasNoGeneralSalesTax: true,
    effectiveFrom: '2025-01-01', sourceName: 'Guernsey Tax Guides (Secondary)',
    sourceUrl: `${PWC_BASE}united-kingdom/overview`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Guernsey currently levies no VAT or general GST; verify local duty rules separately.'],
  },
  JE: {
    code: 'JE', status: 'secondary', taxSystemName: 'Jersey GST (5%)', standardRate: 5,
    taxLabel: 'GST',
    effectiveFrom: '2025-01-01', sourceName: 'Jersey GST Reference (Secondary)',
    sourceUrl: `${PWC_BASE}united-kingdom/overview`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Jersey applies a 5% Goods & Services Tax (GST) above registration thresholds.'],
  },
  GI: {
    code: 'GI', status: 'secondary', taxSystemName: 'No VAT / Sales Tax', standardRate: 0,
    hasNoGeneralSalesTax: true,
    effectiveFrom: '2025-01-01', sourceName: 'Gibraltar Indirect Tax Summary (Secondary)',
    sourceUrl: `${PWC_BASE}gibraltar/overview`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Gibraltar has no VAT; import duties or stamp duties may apply to specific goods.'],
  },
  AD: {
    code: 'AD', status: 'secondary', taxSystemName: 'Andorra IGI (4.5%)', standardRate: 4.5,
    taxLabel: 'IGI',
    presets: [
      { label: 'Standard IGI (4.5%)', rate: 4.5, taxName: 'IGI' },
      { label: 'Reduced IGI (1%)', rate: 1, taxName: 'IGI (Reduced)' },
      { label: 'Exempt / Zero (0%)', rate: 0, taxName: 'IGI (0%)', isExemptOrZero: true },
    ],
    effectiveFrom: '2025-01-01', sourceName: 'Andorra Tax Guide (Secondary)',
    sourceUrl: `${PWC_BASE}andorra/overview`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Andorra levies Impost General Indirecte (IGI) at 4.5% standard rate.'],
  },
  SM: {
    code: 'SM', status: 'secondary', taxSystemName: 'San Marino Monofase (Import Tax — Manual)', standardRate: 0,
    hasNoGeneralSalesTax: true,
    effectiveFrom: '2025-01-01', sourceName: 'San Marino Tax Summary (Secondary)',
    sourceUrl: 'https://www.oecd.org/en/topics/sub-issues/value-added-tax-gst.html', lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['San Marino does not operate a classical multi-stage EU VAT; verify single-stage Monofase tax locally.'],
  },
  TR: {
    code: 'TR', status: 'secondary', taxSystemName: 'Turkish VAT (KDV)', standardRate: 20,
    taxLabel: 'KDV',
    presets: [
      { label: 'Standard KDV (20%)', rate: 20, taxName: 'KDV' },
      { label: 'Reduced KDV (10%)', rate: 10, taxName: 'KDV (10%)' },
      { label: 'Super-reduced KDV (1%)', rate: 1, taxName: 'KDV (1%)' },
      { label: 'Zero-rated (0%)', rate: 0, taxName: 'KDV (0%)', isExemptOrZero: true },
    ],
    eInvoicingMandatory: true,
    eInvoicingNote: 'Turkey enforces e-Fatura / e-Arşiv electronic invoicing via GİB for in-scope domestic businesses.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Türkiye',
    sourceUrl: `${PWC_BASE}turkey/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify KDV rate tier and GİB e-Fatura/e-Arşiv threshold locally.'],
  },
  RS: {
    code: 'RS', status: 'secondary', taxSystemName: 'Serbian VAT (PDV)', standardRate: 20,
    taxLabel: 'PDV',
    presets: [
      { label: 'Standard PDV (20%)', rate: 20, taxName: 'PDV' },
      { label: 'Reduced PDV (10%)', rate: 10, taxName: 'PDV (10%)' },
      { label: 'Exempt / Zero (0%)', rate: 0, taxName: 'PDV (0%)', isExemptOrZero: true },
    ],
    eInvoicingMandatory: true,
    eInvoicingNote: 'Serbia requires B2B/B2G invoices through the SEF (Sistem e-Faktura) platform.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Serbia',
    sourceUrl: `${PWC_BASE}serbia/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify SEF e-invoicing and 10% reduced rate applicability locally.'],
  },
  UA: {
    code: 'UA', status: 'secondary', taxSystemName: 'Ukrainian VAT (ПДВ)', standardRate: 20,
    taxLabel: 'VAT',
    presets: [
      { label: 'Standard VAT (20%)', rate: 20, taxName: 'VAT' },
      { label: 'Reduced VAT (7% / 14%)', rate: 7, taxName: 'VAT (7%)' },
      { label: 'Zero-rated (0%)', rate: 0, taxName: 'VAT (0%)', isExemptOrZero: true },
    ],
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Ukraine',
    sourceUrl: `${PWC_BASE}ukraine/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Ukrainian VAT invoices are registered via ERPN locally — verify tax registration & simplified regimes.'],
  },
  MD: {
    code: 'MD', status: 'secondary', taxSystemName: 'Moldovan VAT (TVA)', standardRate: 20,
    taxLabel: 'TVA',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Moldova',
    sourceUrl: `${PWC_BASE}moldova/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Standard VAT 20%; verify reduced rate brackets locally.'],
  },
  AL: {
    code: 'AL', status: 'secondary', taxSystemName: 'Albanian VAT (TVSH)', standardRate: 20,
    taxLabel: 'TVSH',
    presets: [
      { label: 'Standard TVSH (20%)', rate: 20, taxName: 'TVSH' },
      { label: 'Reduced (10% / 6%)', rate: 10, taxName: 'TVSH (10%)' },
      { label: 'Exempt / Zero (0%)', rate: 0, taxName: 'TVSH (0%)', isExemptOrZero: true },
    ],
    eInvoicingMandatory: true,
    eInvoicingNote: 'Albania fiscalization rules require real-time e-invoice reporting for registered domestic taxpayers.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Albania',
    sourceUrl: `${PWC_BASE}albania/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify fiscalization clearance requirements locally.'],
  },
  BA: {
    code: 'BA', status: 'secondary', taxSystemName: 'Bosnia & Herzegovina VAT (PDV)', standardRate: 17,
    taxLabel: 'PDV',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Bosnia & Herzegovina',
    sourceUrl: `${PWC_BASE}bosnia-and-herzegovina/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Single state-level 17% standard VAT rate without reduced brackets.'],
  },
  MK: {
    code: 'MK', status: 'secondary', taxSystemName: 'North Macedonia VAT (ДДВ)', standardRate: 18,
    taxLabel: 'VAT',
    presets: [
      { label: 'Standard VAT (18%)', rate: 18, taxName: 'VAT' },
      { label: 'Reduced (10% / 5%)', rate: 10, taxName: 'VAT (Reduced)' },
      { label: 'Zero-rated (0%)', rate: 0, taxName: 'VAT (0%)', isExemptOrZero: true },
    ],
    effectiveFrom: '2025-01-01', sourceName: 'North Macedonia Tax Guide (Secondary)',
    sourceUrl: `${PWC_BASE}north-macedonia/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify reduced 5% and 10% categories with the Public Revenue Office (UJP).'],
  },
};

export function loadEuropeNonEuProfile(code: string): CountryProfile | null {
  const spec = EUROPE_NON_EU_SPECS[code.toUpperCase()];
  return spec ? buildCompactCountryProfile(spec) : null;
}
