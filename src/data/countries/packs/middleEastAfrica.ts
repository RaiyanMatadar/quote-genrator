import type { CompactCountrySpec } from '../profileBuilder';
import { buildCompactCountryProfile } from '../profileBuilder';
import type { CountryProfile } from '../types';

const VERIFIED_DATE = '2026-12-13';
const PWC_BASE = 'https://taxsummaries.pwc.com/';

export const MIDDLE_EAST_AFRICA_SPECS: Record<string, CompactCountrySpec> = {
  ZW: {
    code: 'ZW', status: 'verified', taxSystemName: 'Zimbabwe VAT (ZIMRA — 15%)', standardRate: 15,
    taxLabel: 'VAT', formalTaxInvoiceTitle: 'FISCAL TAX INVOICE',
    effectiveFrom: '2025-01-01', sourceName: 'Zimbabwe Revenue Authority (ZIMRA)',
    sourceUrl: 'https://www.zimra.co.zw/taxes/value-added-tax', lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['ZIMRA fiscalization and Finance Act rate adjustments (15%–15.5% periods) should be confirmed locally.'],
  },
  BH: {
    code: 'BH', status: 'secondary', taxSystemName: 'Bahrain VAT (NBR — 10%)', standardRate: 10,
    taxLabel: 'VAT', taxIdLabel: 'VAT Account Number', taxIdPlaceholder: '200000000000002',
    formalTaxInvoiceTitle: 'TAX INVOICE',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Bahrain',
    sourceUrl: `${PWC_BASE}bahrain/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Full Tax Invoice wording and supplier VAT Account Number required on standard-rated supplies.'],
  },
  OM: {
    code: 'OM', status: 'secondary', taxSystemName: 'Oman VAT (5%)', standardRate: 5,
    taxLabel: 'VAT', taxIdLabel: 'VATIN', taxIdPlaceholder: 'OM1100000000',
    formalTaxInvoiceTitle: 'TAX INVOICE',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Oman',
    sourceUrl: `${PWC_BASE}oman/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['5% standard VAT; Arabic or bilingual English/Arabic invoices often required locally.'],
  },
  QA: {
    code: 'QA', status: 'secondary', taxSystemName: 'No VAT Currently Implemented', standardRate: 0,
    hasNoGeneralSalesTax: true,
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Qatar',
    sourceUrl: `${PWC_BASE}qatar/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Qatar has not yet enacted a domestic VAT law; excise taxes apply only to specified goods.'],
  },
  KW: {
    code: 'KW', status: 'secondary', taxSystemName: 'No VAT Currently Implemented', standardRate: 0,
    hasNoGeneralSalesTax: true,
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Kuwait',
    sourceUrl: `${PWC_BASE}kuwait/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Kuwait does not currently levy a general VAT or sales tax.'],
  },
  JO: {
    code: 'JO', status: 'secondary', taxSystemName: 'Jordan General Sales Tax (GST — 16%)', standardRate: 16,
    taxLabel: 'GST', eInvoicingMandatory: true,
    eInvoicingNote: 'Jordan JoFotara national e-invoicing system (ISTD) clearance/reporting applies for domestic registered businesses.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Jordan',
    sourceUrl: `${PWC_BASE}jordan/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['General rate 16%; JoFotara QR clearance required domestically.'],
  },
  EG: {
    code: 'EG', status: 'secondary', taxSystemName: 'Egypt VAT (14%)', standardRate: 14,
    taxLabel: 'VAT',
    presets: [
      { label: 'Standard VAT (14%)', rate: 14, taxName: 'VAT' },
      { label: 'Machinery / Equipment (5%)', rate: 5, taxName: 'VAT (5%)' },
      { label: 'Export / Exempt (0%)', rate: 0, taxName: 'VAT (0%)', isExemptOrZero: true },
    ],
    eInvoicingMandatory: true,
    eInvoicingNote: 'Egypt Tax Authority (ETA) mandates electronic B2B/B2C invoicing & e-receipts for registered entities.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Egypt',
    sourceUrl: `${PWC_BASE}egypt/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Schedule tax applies on top of or instead of VAT for specific professions/goods — verify locally.'],
  },
  MA: {
    code: 'MA', status: 'secondary', taxSystemName: 'Morocco VAT (TVA — 20%)', standardRate: 20,
    taxLabel: 'TVA',
    presets: [
      { label: 'Standard TVA (20%)', rate: 20, taxName: 'TVA' },
      { label: 'Reduced TVA (10%)', rate: 10, taxName: 'TVA (10%)' },
      { label: 'Zero-rated (0%)', rate: 0, taxName: 'TVA (0%)', isExemptOrZero: true },
    ],
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Morocco',
    sourceUrl: `${PWC_BASE}morocco/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Include ICE (Identifiant Commun de l’Entreprise) and IF identifiers on Moroccan invoices.'],
  },
  TN: {
    code: 'TN', status: 'secondary', taxSystemName: 'Tunisia VAT (TVA — 19%)', standardRate: 19,
    taxLabel: 'TVA',
    presets: [
      { label: 'Standard TVA (19%)', rate: 19, taxName: 'TVA' },
      { label: 'Reduced TVA (13% / 7%)', rate: 13, taxName: 'TVA (13%)' },
      { label: 'Zero-rated (0%)', rate: 0, taxName: 'TVA (0%)', isExemptOrZero: true },
    ],
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Tunisia',
    sourceUrl: `${PWC_BASE}tunisia/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Tunisian fiscal stamp (Timbre fiscal) often applies separately per invoice — verify locally.'],
  },
  LB: {
    code: 'LB', status: 'secondary', taxSystemName: 'Lebanon VAT (11%)', standardRate: 11,
    taxLabel: 'VAT',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Lebanon',
    sourceUrl: `${PWC_BASE}lebanon/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Standard VAT is 11%; verify LBP conversion requirements locally.'],
  },
  IL: {
    code: 'IL', status: 'secondary', taxSystemName: 'Israel VAT (Ma’am — 18% eff. 2025)', standardRate: 18,
    taxLabel: 'VAT', eInvoicingMandatory: true,
    eInvoicingNote: 'Israel Tax Authority requires real-time Allocation Numbers on B2B tax invoices exceeding statutory thresholds.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Israel',
    sourceUrl: `${PWC_BASE}israel/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['VAT increased from 17% to 18% on January 1, 2025; Tax Invoice (Heshbonit Mas) must display ITA allocation number above threshold.'],
  },
  NG: {
    code: 'NG', status: 'secondary', taxSystemName: 'Nigeria VAT (FIRS — 7.5%)', standardRate: 7.5,
    taxLabel: 'VAT', supportsWithholding: true, withholdingLabel: 'WHT Deduction (%)',
    effectiveFrom: '2025-01-01', sourceName: 'Nigeria VAT Reference (Secondary)',
    sourceUrl: `${PWC_BASE}nigeria/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Standard VAT 7.5%; check FIRS TIN and applicable Withholding Tax (WHT) rates locally.'],
  },
  KE: {
    code: 'KE', status: 'secondary', taxSystemName: 'Kenya VAT (KRA — 16%)', standardRate: 16,
    taxLabel: 'VAT', eInvoicingMandatory: true,
    eInvoicingNote: 'KRA eTIMS validation/QR code is required for valid Kenyan tax invoices and deductible business expenses.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Kenya',
    sourceUrl: `${PWC_BASE}kenya/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Domestic tax invoices must be transmitted via KRA eTIMS.'],
  },
  GH: {
    code: 'GH', status: 'secondary', taxSystemName: 'Ghana VAT (15% base + 5% Levies — verify Act)', standardRate: 15,
    taxLabel: 'VAT',
    presets: [
      { label: 'Base VAT (15%)', rate: 15, taxName: 'VAT' },
      { label: 'Combined Effective w/ Levies (20%)', rate: 20, taxName: 'VAT & Levies' },
      { label: 'Zero-rated (0%)', rate: 0, taxName: 'VAT (0%)', isExemptOrZero: true },
    ],
    effectiveFrom: '2026-01-01', sourceName: 'PwC Worldwide Tax Summaries — Ghana',
    sourceUrl: `${PWC_BASE}ghana/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Ghana combines base VAT (15%) with NHIL/GETFund levies — verify exact flat-rate vs standard scheme treatment with GRA locally.'],
  },
  TZ: {
    code: 'TZ', status: 'secondary', taxSystemName: 'Tanzania VAT (18% Mainland / 15% Zanzibar)', standardRate: 18,
    taxLabel: 'VAT',
    presets: [
      { label: 'Mainland VAT (18%)', rate: 18, taxName: 'VAT (Mainland)' },
      { label: 'Zanzibar VAT (15%)', rate: 15, taxName: 'VAT (Zanzibar)' },
      { label: 'Zero-rated (0%)', rate: 0, taxName: 'VAT (0%)', isExemptOrZero: true },
    ],
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Tanzania',
    sourceUrl: `${PWC_BASE}tanzania/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['TRA Electronic Fiscal Device (EFD) receipts are required for domestic VAT compliance.'],
  },
  UG: {
    code: 'UG', status: 'secondary', taxSystemName: 'Uganda VAT (18%)', standardRate: 18,
    taxLabel: 'VAT', eInvoicingMandatory: true,
    eInvoicingNote: 'Uganda URA mandates EFRIS (Electronic Fiscal Receipting and Invoicing Solution) for VAT-registered suppliers.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Uganda',
    sourceUrl: `${PWC_BASE}uganda/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['URA EFRIS QR validation applies locally.'],
  },
  RW: {
    code: 'RW', status: 'secondary', taxSystemName: 'Rwanda VAT (18%)', standardRate: 18,
    taxLabel: 'VAT', eInvoicingMandatory: true,
    eInvoicingNote: 'RRA mandates Electronic Billing Machine (EBM v2) invoices for VAT-registered businesses.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Rwanda',
    sourceUrl: `${PWC_BASE}rwanda/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['RRA EBM invoice certification required domestically.'],
  },
  MU: {
    code: 'MU', status: 'secondary', taxSystemName: 'Mauritius VAT (MRA — 15%)', standardRate: 15,
    taxLabel: 'VAT',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Mauritius',
    sourceUrl: `${PWC_BASE}mauritius/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Display BRN & VAT Reg. No. clearly on Mauritius VAT invoices.'],
  },
  ET: {
    code: 'ET', status: 'secondary', taxSystemName: 'Ethiopia VAT (15%)', standardRate: 15,
    taxLabel: 'VAT',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Ethiopia',
    sourceUrl: `${PWC_BASE}ethiopia/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify Ministry of Revenues cash register / fiscal invoice authorization locally.'],
  },
  BW: {
    code: 'BW', status: 'secondary', taxSystemName: 'Botswana VAT (BURS — 14%)', standardRate: 14,
    taxLabel: 'VAT', formalTaxInvoiceTitle: 'TAX INVOICE',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Botswana',
    sourceUrl: `${PWC_BASE}botswana/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Include BURS TIN and "Tax Invoice" heading when VAT registered.'],
  },
  NA: {
    code: 'NA', status: 'secondary', taxSystemName: 'Namibia VAT (15%)', standardRate: 15,
    taxLabel: 'VAT', formalTaxInvoiceTitle: 'TAX INVOICE',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Namibia',
    sourceUrl: `${PWC_BASE}namibia/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['NamRA requires "Tax Invoice" header and VAT registration number on registered supplies.'],
  },
  ZM: {
    code: 'ZM', status: 'secondary', taxSystemName: 'Zambia VAT (ZRA — 16%)', standardRate: 16,
    taxLabel: 'VAT', eInvoicingMandatory: true,
    eInvoicingNote: 'Zambia ZRA enforces Smart Invoice electronic fiscalization for registered VAT taxpayers.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Zambia',
    sourceUrl: `${PWC_BASE}zambia/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify ZRA Smart Invoice & TPIN compliance locally.'],
  },
  AO: {
    code: 'AO', status: 'secondary', taxSystemName: 'Angola VAT (IVA — 14%)', standardRate: 14,
    taxLabel: 'IVA',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Angola',
    sourceUrl: `${PWC_BASE}angola/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['AGT certified invoicing software rules apply domestically in Angola.'],
  },
  CI: {
    code: 'CI', status: 'secondary', taxSystemName: 'Côte d’Ivoire VAT (TVA — 18%)', standardRate: 18,
    taxLabel: 'TVA',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Ivory Coast',
    sourceUrl: `${PWC_BASE}ivory-coast/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Standardised DGI invoice numbering & FNE verification apply locally.'],
  },
  SN: {
    code: 'SN', status: 'secondary', taxSystemName: 'Senegal VAT (TVA — 18%)', standardRate: 18,
    taxLabel: 'TVA',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Senegal',
    sourceUrl: `${PWC_BASE}senegal/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced 10% rate applies to tourism; NINEA identifier required on Senegal invoices.'],
  },
};

export function loadMiddleEastAfricaProfile(code: string): CountryProfile | null {
  const spec = MIDDLE_EAST_AFRICA_SPECS[code.toUpperCase()];
  return spec ? buildCompactCountryProfile(spec) : null;
}
