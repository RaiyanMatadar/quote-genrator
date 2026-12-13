import type { CompactCountrySpec } from '../profileBuilder';
import { buildCompactCountryProfile } from '../profileBuilder';
import type { CountryProfile } from '../types';

const VERIFIED_DATE = '2026-12-13';
const PWC_BASE = 'https://taxsummaries.pwc.com/';

const BRAZIL_STATES = [
  ['AC', 'Acre'], ['AL', 'Alagoas'], ['AP', 'Amapá'], ['AM', 'Amazonas'], ['BA', 'Bahia'],
  ['CE', 'Ceará'], ['DF', 'Distrito Federal'], ['ES', 'Espírito Santo'], ['GO', 'Goiás'],
  ['MA', 'Maranhão'], ['MT', 'Mato Grosso'], ['MS', 'Mato Grosso do Sul'], ['MG', 'Minas Gerais'],
  ['PA', 'Pará'], ['PB', 'Paraíba'], ['PR', 'Paraná'], ['PE', 'Pernambuco'], ['PI', 'Piauí'],
  ['RJ', 'Rio de Janeiro'], ['RN', 'Rio Grande do Norte'], ['RS', 'Rio Grande do Sul'],
  ['RO', 'Rondônia'], ['RR', 'Roraima'], ['SC', 'Santa Catarina'], ['SP', 'São Paulo'],
  ['SE', 'Sergipe'], ['TO', 'Tocantins'],
].map(([code, name]) => ({
  code: `BR-${code}`,
  name: `${name} (${code})`,
  taxes: [],
}));

export const AMERICAS_CARIBBEAN_SPECS: Record<string, CompactCountrySpec> = {
  BR: {
    code: 'BR', status: 'secondary', taxSystemName: 'Brazil Multi-Tax (ICMS/ISS/PIS/COFINS — Manual)', standardRate: 0,
    hasNoGeneralSalesTax: false,
    subRegionLabel: 'State',
    subRegions: BRAZIL_STATES,
    presets: [
      { label: 'Enter local rate manually (0% default)', rate: 0, taxName: 'ICMS / ISS' },
      { label: 'Example ISS Services (5%)', rate: 5, taxName: 'ISS' },
      { label: 'Example ICMS State (18%)', rate: 18, taxName: 'ICMS' },
    ],
    taxIdLabel: 'CNPJ / CPF', taxIdPlaceholder: '12.345.678/0001-95',
    eInvoicingMandatory: true,
    eInvoicingNote: 'Brazil mandates government-cleared NF-e (goods) and municipal NFS-e (services), transitioning to dual-VAT IBS/CBS; a standalone PDF is not a legal Brazilian fiscal invoice.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Brazil',
    sourceUrl: `${PWC_BASE}brazil/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Brazil combines state ICMS (often 17%–20%), municipal ISS (2%–5%), IPI, and PIS/COFINS — enter exact applicable local tax rows manually and verify IBS/CBS transition locally.'],
  },
  MX: {
    code: 'MX', status: 'secondary', taxSystemName: 'Mexico VAT (IVA — 16%)', standardRate: 16,
    taxLabel: 'IVA', paperSize: 'letter',
    presets: [
      { label: 'Standard IVA (16%)', rate: 16, taxName: 'IVA' },
      { label: 'Border Zone IVA (8%)', rate: 8, taxName: 'IVA (Border)' },
      { label: 'Zero-rated / Exempt (0%)', rate: 0, taxName: 'IVA (0%)', isExemptOrZero: true },
    ],
    taxIdLabel: 'RFC', taxIdPlaceholder: 'XAXX010101000',
    eInvoicingMandatory: true,
    eInvoicingNote: 'Mexico mandates SAT-stamped CFDI 4.0 XML e-invoices for domestic tax compliance; a standalone PDF is informational only.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Mexico',
    sourceUrl: `${PWC_BASE}mexico/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Domestic tax deduction requires PAC-certified CFDI 4.0 XML with matching RFC and UsoCFDI.'],
  },
  AR: {
    code: 'AR', status: 'secondary', taxSystemName: 'Argentina VAT (IVA — 21%)', standardRate: 21,
    taxLabel: 'IVA',
    presets: [
      { label: 'Standard IVA (21%)', rate: 21, taxName: 'IVA' },
      { label: 'Reduced IVA (10.5%)', rate: 10.5, taxName: 'IVA (10.5%)' },
      { label: 'Exempt / Zero (0%)', rate: 0, taxName: 'IVA (0%)', isExemptOrZero: true },
    ],
    taxIdLabel: 'CUIT', taxIdPlaceholder: '30-12345678-9',
    eInvoicingMandatory: true,
    eInvoicingNote: 'Argentina mandates ARCA (AFIP) CAE electronic authorization on domestic Factura A/B/C/E invoices.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Argentina',
    sourceUrl: `${PWC_BASE}argentina/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Factura A/B/C/E classification and Monotributo exemptions verify locally.'],
  },
  CL: {
    code: 'CL', status: 'secondary', taxSystemName: 'Chile VAT (IVA — 19%)', standardRate: 19,
    taxLabel: 'IVA', paperSize: 'letter',
    taxIdLabel: 'RUT', taxIdPlaceholder: '12.345.678-5',
    eInvoicingMandatory: true,
    eInvoicingNote: 'Chile requires SII-authorized DTE (Documento Tributario Electrónico) XML invoicing domestically.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Chile',
    sourceUrl: `${PWC_BASE}chile/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Domestic tax invoices must be issued as SII-validated DTE.'],
  },
  CO: {
    code: 'CO', status: 'secondary', taxSystemName: 'Colombia VAT (IVA — 19%)', standardRate: 19,
    taxLabel: 'IVA', paperSize: 'letter',
    presets: [
      { label: 'Standard IVA (19%)', rate: 19, taxName: 'IVA' },
      { label: 'Reduced IVA (5%)', rate: 5, taxName: 'IVA (5%)' },
      { label: 'Exempt / Excluded (0%)', rate: 0, taxName: 'IVA (0%)', isExemptOrZero: true },
    ],
    taxIdLabel: 'NIT', taxIdPlaceholder: '900123456-7',
    eInvoicingMandatory: true,
    eInvoicingNote: 'Colombia mandates real-time DIAN Facturación Electrónica (CUFE XML validation) for domestic taxpayers.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Colombia',
    sourceUrl: `${PWC_BASE}colombia/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify DIAN CUFE clearance and ICA municipal withholdings locally.'],
  },
  PE: {
    code: 'PE', status: 'secondary', taxSystemName: 'Peru IGV (18%)', standardRate: 18,
    taxLabel: 'IGV', taxIdLabel: 'RUC (11 digits)', taxIdPlaceholder: '20123456789',
    eInvoicingMandatory: true,
    eInvoicingNote: 'Peru mandates SUNAT-validated electronic comprobantes de pago (UBL XML via OSE/SUNAT).',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Peru',
    sourceUrl: `${PWC_BASE}peru/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify detracciones/retenciones rules alongside SUNAT e-invoicing locally.'],
  },
  EC: {
    code: 'EC', status: 'secondary', taxSystemName: 'Ecuador VAT (IVA — 15%)', standardRate: 15,
    taxLabel: 'IVA', taxIdLabel: 'RUC (13 digits)', taxIdPlaceholder: '1790012345001',
    eInvoicingMandatory: true,
    eInvoicingNote: 'Ecuador mandates SRI authorized electronic invoicing (Comprobantes Electrónicos).',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Ecuador',
    sourceUrl: `${PWC_BASE}ecuador/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Standard IVA is 15%; verify SRI XML authorization locally.'],
  },
  UY: {
    code: 'UY', status: 'secondary', taxSystemName: 'Uruguay VAT (IVA — 22%)', standardRate: 22,
    taxLabel: 'IVA',
    presets: [
      { label: 'Basic IVA (22%)', rate: 22, taxName: 'IVA' },
      { label: 'Minimum IVA (10%)', rate: 10, taxName: 'IVA (10%)' },
      { label: 'Zero-rated (0%)', rate: 0, taxName: 'IVA (0%)', isExemptOrZero: true },
    ],
    taxIdLabel: 'RUT', taxIdPlaceholder: '211234560019',
    eInvoicingMandatory: true,
    eInvoicingNote: 'Uruguay DGI CFE e-invoicing applies broadly to registered taxpayers.',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Uruguay',
    sourceUrl: `${PWC_BASE}uruguay/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify DGI CFE status locally.'],
  },
  PY: {
    code: 'PY', status: 'secondary', taxSystemName: 'Paraguay VAT (IVA — 10%)', standardRate: 10,
    taxLabel: 'IVA',
    presets: [
      { label: 'Standard IVA (10%)', rate: 10, taxName: 'IVA' },
      { label: 'Reduced IVA (5%)', rate: 5, taxName: 'IVA (5%)' },
      { label: 'Exempt (0%)', rate: 0, taxName: 'IVA (0%)', isExemptOrZero: true },
    ],
    taxIdLabel: 'RUC', taxIdPlaceholder: '80012345-6',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Paraguay',
    sourceUrl: `${PWC_BASE}paraguay/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify SIFEN e-Kuatia electronic invoicing phase locally.'],
  },
  BO: {
    code: 'BO', status: 'secondary', taxSystemName: 'Bolivia VAT (IVA — 13%)', standardRate: 13,
    taxLabel: 'IVA', taxIdLabel: 'NIT', taxIdPlaceholder: '1234567890',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Bolivia',
    sourceUrl: `${PWC_BASE}bolivia/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Bolivia statutory IVA is 13% tax-included (14.94% effective markup) — verify SIN e-billing rules locally.'],
  },
  PA: {
    code: 'PA', status: 'secondary', taxSystemName: 'Panama ITBMS (7%)', standardRate: 7,
    taxLabel: 'ITBMS', paperSize: 'letter', dateFormat: 'MM/DD/YYYY',
    taxIdLabel: 'RUC + DV', taxIdPlaceholder: '123456-1-123456 DV 12',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Panama',
    sourceUrl: `${PWC_BASE}panama/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['DGI electronic invoicing / fiscal equipment rules apply locally.'],
  },
  CR: {
    code: 'CR', status: 'secondary', taxSystemName: 'Costa Rica VAT (IVA — 13%)', standardRate: 13,
    taxLabel: 'IVA', paperSize: 'letter',
    eInvoicingMandatory: true,
    eInvoicingNote: 'Costa Rica requires Hacienda-validated electronic invoices (Factura Electrónica XML).',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Costa Rica',
    sourceUrl: `${PWC_BASE}costa-rica/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify reduced IVA (1%/2%/4%) eligibility and Hacienda v4.4 XML compliance locally.'],
  },
  DO: {
    code: 'DO', status: 'secondary', taxSystemName: 'Dominican Republic ITBIS (18%)', standardRate: 18,
    taxLabel: 'ITBIS', paperSize: 'letter', taxIdLabel: 'RNC', taxIdPlaceholder: '101234567',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Dominican Republic',
    sourceUrl: `${PWC_BASE}dominican-republic/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Include valid DGII NCF / e-CF fiscal sequence number on domestic tax invoices.'],
  },
  JM: {
    code: 'JM', status: 'secondary', taxSystemName: 'Jamaica GCT (15%)', standardRate: 15,
    taxLabel: 'GCT', taxIdLabel: 'TRN', taxIdPlaceholder: '123-456-789',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Jamaica',
    sourceUrl: `${PWC_BASE}jamaica/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Verify TAJ GCT registration and telecom/higher rate categories locally.'],
  },
  TT: {
    code: 'TT', status: 'secondary', taxSystemName: 'Trinidad & Tobago VAT (12.5%)', standardRate: 12.5,
    taxLabel: 'VAT',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Trinidad & Tobago',
    sourceUrl: `${PWC_BASE}trinidad-and-tobago/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Standard VAT 12.5%; check Board of Inland Revenue registration threshold locally.'],
  },
  BB: {
    code: 'BB', status: 'secondary', taxSystemName: 'Barbados VAT (17.5%)', standardRate: 17.5,
    taxLabel: 'VAT',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Barbados',
    sourceUrl: `${PWC_BASE}barbados/corporate/other-taxes`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Standard VAT 17.5%; hotel/tourism rates may differ — verify locally.'],
  },
  BS: {
    code: 'BS', status: 'secondary', taxSystemName: 'Bahamas VAT (10%)', standardRate: 10,
    taxLabel: 'VAT', formalTaxInvoiceTitle: 'VAT INVOICE',
    effectiveFrom: '2025-01-01', sourceName: 'PwC Indirect Tax Summaries — Bahamas',
    sourceUrl: `${PWC_BASE}bahamas/overview`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Display Bahamas TIN & VAT registration clearly on taxable supplies.'],
  },
  BM: {
    code: 'BM', status: 'secondary', taxSystemName: 'No VAT / General Sales Tax', standardRate: 0,
    hasNoGeneralSalesTax: true,
    effectiveFrom: '2025-01-01', sourceName: 'PwC Worldwide Tax Summaries — Bermuda',
    sourceUrl: `${PWC_BASE}bermuda/overview`, lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Bermuda does not levy a general VAT or sales tax.'],
  },
  KY: {
    code: 'KY', status: 'secondary', taxSystemName: 'No VAT / General Sales Tax', standardRate: 0,
    hasNoGeneralSalesTax: true,
    effectiveFrom: '2025-01-01', sourceName: 'Cayman Islands Tax Summary (Secondary)',
    sourceUrl: 'https://www.oecd.org/en/topics/sub-issues/value-added-tax-gst.html', lastVerified: VERIFIED_DATE,
    verifyLocallyNotes: ['Cayman Islands does not levy a general VAT or sales tax.'],
  },
};

export function loadAmericasCaribbeanProfile(code: string): CountryProfile | null {
  const spec = AMERICAS_CARIBBEAN_SPECS[code.toUpperCase()];
  return spec ? buildCompactCountryProfile(spec) : null;
}
