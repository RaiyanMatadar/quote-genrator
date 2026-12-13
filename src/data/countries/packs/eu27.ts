import type { CompactCountrySpec } from '../profileBuilder';
import { buildCompactCountryProfile } from '../profileBuilder';
import type { CountryProfile } from '../types';

const EU_SOURCE_URL = 'https://europa.eu/youreurope/business/taxation/vat/vat-rules-rates/index_en.htm';
const EU_SOURCE_NAME = 'European Commission — Your Europe / TEDB';
const EU_VERIFIED_DATE = '2026-12-13';

function euPresets(standard: number, reduced: number[]) {
  const presets = [
    { label: `Standard VAT (${standard}%)`, rate: standard, taxName: 'VAT' },
    ...reduced.map((r) => ({ label: `Reduced VAT (${r}%)`, rate: r, taxName: 'VAT (Reduced)' })),
    { label: 'Zero-rated / Intra-EU (0%)', rate: 0, taxName: 'VAT (0%)', isExemptOrZero: true },
  ];
  return presets;
}

export const EU27_SPECS: Record<string, CompactCountrySpec> = {
  AT: {
    code: 'AT', status: 'verified', taxSystemName: 'Austrian VAT (USt)', standardRate: 20,
    presets: euPresets(20, [13, 10]), taxIdPlaceholder: 'ATU12345678', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced 10% and 13% rates apply to eligible goods/services; verify reduced eligibility via TEDB.'],
  },
  BE: {
    code: 'BE', status: 'verified', taxSystemName: 'Belgian VAT (BTW/TVA)', standardRate: 21,
    presets: euPresets(21, [12, 6]), taxIdPlaceholder: 'BE0123456789', isEuMember: true,
    eInvoicingMandatory: true, eInvoicingNote: 'Belgian B2B domestic invoices must use structured Peppol BIS 3.0 XML from January 1, 2026; a PDF alone does not qualify.',
    effectiveFrom: '2026-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Mandatory domestic B2B Peppol e-invoicing in effect Jan 1, 2026.', 'Parking rate 12% applies to specific supplies.'],
  },
  BG: {
    code: 'BG', status: 'verified', taxSystemName: 'Bulgarian VAT (ДДС)', standardRate: 20,
    presets: euPresets(20, [9]), taxIdPlaceholder: 'BG123456789', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Standard rate 20%; reduced 9% applies to specific tourism/hospitality supplies.'],
  },
  HR: {
    code: 'HR', status: 'verified', taxSystemName: 'Croatian VAT (PDV)', standardRate: 25,
    presets: euPresets(25, [13, 5]), taxIdPlaceholder: 'HR12345678901', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced rates 13% and 5% apply to eligible categories.'],
  },
  CY: {
    code: 'CY', status: 'verified', taxSystemName: 'Cyprus VAT', standardRate: 19,
    presets: euPresets(19, [9, 5]), taxIdPlaceholder: 'CY12345678L', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced rates 9% and 5% apply to qualifying sectors.'],
  },
  CZ: {
    code: 'CZ', status: 'verified', taxSystemName: 'Czech VAT (DPH)', standardRate: 21,
    presets: euPresets(21, [12]), taxIdPlaceholder: 'CZ12345678', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Consolidated reduced rate of 12% applies to qualifying items.'],
  },
  DK: {
    code: 'DK', status: 'verified', taxSystemName: 'Danish VAT (Moms)', standardRate: 25,
    presets: euPresets(25, []), taxIdPlaceholder: 'DK12345678', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Denmark applies a flat 25% standard VAT rate without general reduced rates.'],
  },
  EE: {
    code: 'EE', status: 'verified', taxSystemName: 'Estonian VAT (Käibemaks)', standardRate: 24,
    presets: euPresets(24, [9, 5]), taxIdPlaceholder: 'EE123456789', isEuMember: true,
    effectiveFrom: '2025-07-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Estonian standard VAT rate increased to 24% alongside 9% and 5% reduced tiers.'],
  },
  FI: {
    code: 'FI', status: 'verified', taxSystemName: 'Finnish VAT (ALV)', standardRate: 25.5,
    presets: euPresets(25.5, [13.5, 10]), taxIdPlaceholder: 'FI12345678', isEuMember: true,
    effectiveFrom: '2025-09-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Finland standard rate is 25.5%, with reduced brackets 13.5% and 10%.'],
  },
  FR: {
    code: 'FR', status: 'verified', taxSystemName: 'French VAT (TVA)', standardRate: 20,
    presets: euPresets(20, [10, 5.5, 2.1]), taxIdPlaceholder: 'FRXX123456789', isEuMember: true,
    eInvoicingMandatory: true, eInvoicingNote: 'France B2B e-invoicing rollout (PPF/PDP Factur-X/UBL/CII): all businesses must receive from Sept 2026; SME issuing mandates follow Sept 2027.',
    effectiveFrom: '2026-09-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Corsica and overseas territories (DOM) have distinct VAT/octroi rules — verify locally.'],
  },
  DE: {
    code: 'DE', status: 'verified', taxSystemName: 'German VAT (USt / MwSt)', standardRate: 19,
    presets: euPresets(19, [7]), taxIdPlaceholder: 'DE123456789', isEuMember: true,
    eInvoicingMandatory: true, eInvoicingNote: 'German B2B businesses must be able to receive EN 16931 e-invoices (XRechnung / ZUGFeRD); phased B2B issuing mandates run through Jan 2028.',
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Small business (Kleinunternehmer) exemptions apply without VAT charged; check § 14 UStG invoicing details.'],
  },
  GR: {
    code: 'GR', status: 'verified', taxSystemName: 'Greek VAT (ΦΠΑ)', standardRate: 24,
    presets: euPresets(24, [13, 6]), taxIdPlaceholder: 'EL123456789', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced rates apply on certain Aegean islands; Greek myDATA e-bookkeeping reporting applies locally.'],
  },
  HU: {
    code: 'HU', status: 'verified', taxSystemName: 'Hungarian VAT (ÁFA)', standardRate: 27,
    presets: euPresets(27, [18, 5]), taxIdPlaceholder: 'HU12345678', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['NAV Online Számla real-time reporting applies to domestic Hungarian VAT taxpayers — verify locally.'],
  },
  IE: {
    code: 'IE', status: 'verified', taxSystemName: 'Irish VAT', standardRate: 23,
    presets: euPresets(23, [13.5, 9]), taxIdPlaceholder: 'IE1234567T', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced 13.5%, 9%, and specialized 0% categories apply per Revenue Ireland schedules.'],
  },
  IT: {
    code: 'IT', status: 'verified', taxSystemName: 'Italian VAT (IVA)', standardRate: 22,
    presets: euPresets(22, [10, 5]), taxIdPlaceholder: 'IT12345678901', isEuMember: true,
    eInvoicingMandatory: true, eInvoicingNote: 'Italy requires domestic invoices to be transmitted electronically via Sistema di Interscambio (SdI) in FatturaPA XML format; PDF alone is not legal for domestic B2B/B2C.',
    effectiveFrom: '2024-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Domestic invoices must clear SdI (FatturaPA XML).', 'Marca da bollo rules may apply on exempt invoices.'],
  },
  LV: {
    code: 'LV', status: 'verified', taxSystemName: 'Latvian VAT (PVN)', standardRate: 21,
    presets: euPresets(21, [12, 5]), taxIdPlaceholder: 'LV12345678901', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced 12% and 5% rates apply to eligible goods/services.'],
  },
  LT: {
    code: 'LT', status: 'verified', taxSystemName: 'Lithuanian VAT (PVM)', standardRate: 21,
    presets: euPresets(21, [12, 5]), taxIdPlaceholder: 'LT123456789', isEuMember: true,
    effectiveFrom: '2026-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced 12% and 5% brackets apply to designated categories.'],
  },
  LU: {
    code: 'LU', status: 'verified', taxSystemName: 'Luxembourg VAT (TVA)', standardRate: 17,
    presets: euPresets(17, [14, 8, 3]), taxIdPlaceholder: 'LU12345678', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Super-reduced 3%, reduced 8%, and intermediate 14% brackets apply per statutory schedule.'],
  },
  MT: {
    code: 'MT', status: 'verified', taxSystemName: 'Maltese VAT', standardRate: 18,
    presets: euPresets(18, [7, 5]), taxIdPlaceholder: 'MT12345678', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced 7% and 5% rates apply to specific supplies.'],
  },
  NL: {
    code: 'NL', status: 'verified', taxSystemName: 'Dutch VAT (BTW)', standardRate: 21,
    presets: euPresets(21, [9]), taxIdPlaceholder: 'NL123456789B01', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Verify KVK/Btw-id and small-business KOR scheme eligibility locally.'],
  },
  PL: {
    code: 'PL', status: 'verified', taxSystemName: 'Polish VAT (PTU)', standardRate: 23,
    presets: euPresets(23, [8, 5]), taxIdPlaceholder: 'PL1234567890', isEuMember: true,
    eInvoicingMandatory: true, eInvoicingNote: 'Poland KSeF (FA(3) XML) phased e-invoicing applies starting Feb/Apr 2026; verify taxpayer phase obligations locally.',
    effectiveFrom: '2026-02-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Verify KSeF mandatory issuer start date and NIP validation rules locally.'],
  },
  PT: {
    code: 'PT', status: 'verified', taxSystemName: 'Portuguese VAT (IVA)', standardRate: 23,
    presets: euPresets(23, [13, 6]), taxIdPlaceholder: 'PT123456789', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Azores and Madeira apply lower autonomous regional VAT rates.', 'AT certified billing software & ATCUD/QR rules apply domestically.'],
  },
  RO: {
    code: 'RO', status: 'verified', taxSystemName: 'Romanian VAT (TVA)', standardRate: 21,
    presets: euPresets(21, [11, 9, 5]), taxIdPlaceholder: 'RO1234567890', isEuMember: true,
    eInvoicingMandatory: true, eInvoicingNote: 'Romania mandates RO e-Factura (ANAF SPV UBL XML) for domestic B2B invoices; a PDF alone is not legally recognized for domestic B2B.',
    effectiveFrom: '2025-08-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['RO e-Factura submission required for domestic B2B transactions.'],
  },
  SK: {
    code: 'SK', status: 'verified', taxSystemName: 'Slovak VAT (DPH)', standardRate: 23,
    presets: euPresets(23, [19, 5]), taxIdPlaceholder: 'SK1234567890', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Standard 23% with reduced 19% and 5% brackets.'],
  },
  SI: {
    code: 'SI', status: 'verified', taxSystemName: 'Slovenian VAT (DDV)', standardRate: 22,
    presets: euPresets(22, [9.5, 5]), taxIdPlaceholder: 'SI12345678', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced 9.5% and 5% brackets apply to designated essentials.'],
  },
  ES: {
    code: 'ES', status: 'verified', taxSystemName: 'Spanish VAT (IVA)', standardRate: 21,
    presets: euPresets(21, [10, 4]), taxIdPlaceholder: 'ESA12345678', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Canary Islands (IGIC), Ceuta, and Melilla (IPSI) are outside the EU IVA zone.', 'Spain Veri*factu / Ley Crea y Crece e-invoicing rules verify locally.'],
  },
  SE: {
    code: 'SE', status: 'verified', taxSystemName: 'Swedish VAT (Moms)', standardRate: 25,
    presets: euPresets(25, [12, 6]), taxIdPlaceholder: 'SE123456789001', isEuMember: true,
    effectiveFrom: '2025-01-01', sourceName: EU_SOURCE_NAME, sourceUrl: EU_SOURCE_URL, lastVerified: EU_VERIFIED_DATE,
    verifyLocallyNotes: ['Reduced 12% (food/hospitality) and 6% (books/culture/transport) rates apply where eligible.'],
  },
};

export function loadEu27Profile(code: string): CountryProfile | null {
  const spec = EU27_SPECS[code.toUpperCase()];
  return spec ? buildCompactCountryProfile(spec) : null;
}
