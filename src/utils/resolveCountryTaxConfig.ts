import type { CountryProfile, SubRegionOption } from '../data/countries/types';
import { EU_MEMBER_CODES, getCountryDisplayName } from '../data/countries/iso3166';
import type { QuoteData } from '../types/quote';

export type UniversalTaxEngine =
  | 'split-subnational'
  | 'eu-vat-bloc'
  | 'standard-national'
  | 'universal-fallback';

export type TaxBadgeTone = 'positive' | 'info' | 'neutral';

export type ClientLocationSelection =
  | 'SAME_SUBREGION'
  | 'DOMESTIC'
  | 'EU_B2B'
  | 'INTERNATIONAL'
  | string;

export interface ResolvedCountryTaxConfig {
  countryCode: string;
  countryName: string;
  engine: UniversalTaxEngine;
  isUnverified?: boolean;
  taxSystemName: string;
  behaviorPill: string;
  taxIdLabel: string;
  taxIdPlaceholder: string;
  subRegionLabel: string;
  subRegionUnitNoun: string;
  standardRate: number;
  taxRateName: string;
  subRegions: SubRegionOption[];
}

export interface TaxRuleStatusBadge {
  text: string;
  tone: TaxBadgeTone;
}

const SPLIT_SUBNATIONAL_CODES = new Set(['IN', 'US', 'CA', 'BR']);

const SPLIT_TAX_ID_LABELS: Record<string, string> = {
  IN: 'GSTIN',
  US: 'EIN / Tax ID',
  CA: 'BN / GST/HST #',
  BR: 'CNPJ',
};

const STANDARD_TAX_ID_LABELS: Record<string, string> = {
  GB: 'VAT Number',
  AU: 'ABN',
  NZ: 'GST / NZBN',
  SG: 'GST Reg. No.',
  AE: 'TRN',
  SA: 'VAT Number',
  ZA: 'VAT Number',
  CH: 'VAT Number (UID)',
  NO: 'VAT Number (MVA)',
  JP: 'Invoice Reg. No.',
  KR: 'BRN',
  MX: 'RFC',
  MY: 'SST No.',
  TH: 'Tax ID (TIN)',
  ID: 'NPWP',
  PH: 'TIN',
  VN: 'MST (Tax ID)',
};

const BRAZIL_FALLBACK_STATES: SubRegionOption[] = [
  ['AC', 'Acre'],
  ['AL', 'Alagoas'],
  ['AP', 'Amapá'],
  ['AM', 'Amazonas'],
  ['BA', 'Bahia'],
  ['CE', 'Ceará'],
  ['DF', 'Distrito Federal'],
  ['ES', 'Espírito Santo'],
  ['GO', 'Goiás'],
  ['MA', 'Maranhão'],
  ['MT', 'Mato Grosso'],
  ['MS', 'Mato Grosso do Sul'],
  ['MG', 'Minas Gerais'],
  ['PA', 'Pará'],
  ['PB', 'Paraíba'],
  ['PR', 'Paraná'],
  ['PE', 'Pernambuco'],
  ['PI', 'Piauí'],
  ['RJ', 'Rio de Janeiro'],
  ['RN', 'Rio Grande do Norte'],
  ['RS', 'Rio Grande do Sul'],
  ['RO', 'Rondônia'],
  ['RR', 'Roraima'],
  ['SC', 'Santa Catarina'],
  ['SP', 'São Paulo'],
  ['SE', 'Sergipe'],
  ['TO', 'Tocantins'],
].map(([uf, name]) => ({
  code: `BR-${uf}`,
  name: `${name} (${uf})`,
  taxes: [],
}));

function getShortTaxRateName(profile: CountryProfile | null | undefined, standardRate: number): string {
  const firstTaxName = profile?.defaultTaxes?.[0]?.name?.trim();
  if (firstTaxName) {
    return firstTaxName.replace(/\s*\(Standard\)$/i, '').trim();
  }
  const sys = (profile?.taxSystemName || '').toLowerCase();
  if (sys.includes('gst')) return 'GST';
  if (sys.includes('vat')) return 'VAT';
  return standardRate > 0 ? 'Tax' : 'Tax / VAT';
}

/**
 * Classifies any ISO 3166-1 country into one of four universal tax engines:
 * 1. split-subnational (IN, US, CA, BR)
 * 2. eu-vat-bloc (all 27 EU member states)
 * 3. standard-national (verified/secondary national VAT or GST regimes)
 * 4. universal-fallback (remaining ~140+ countries & territories + GENERIC)
 */
export function getCountryTaxConfig(
  rawCountryCode: string | undefined,
  profile?: CountryProfile | null
): ResolvedCountryTaxConfig {
  const code = (rawCountryCode || profile?.code || 'GENERIC').trim().toUpperCase();
  const matchedProfile = profile && profile.code.toUpperCase() === code ? profile : null;
  const countryName =
    matchedProfile?.name ||
    (code === 'GENERIC' ? 'Other / Custom' : getCountryDisplayName(code));

  // Engine 1: Split / Sub-National (IN, US, CA, BR)
  if (SPLIT_SUBNATIONAL_CODES.has(code)) {
    const subRegions =
      matchedProfile?.subRegions && matchedProfile.subRegions.length > 0
        ? matchedProfile.subRegions
        : code === 'BR'
          ? BRAZIL_FALLBACK_STATES
          : [];
    const subRegionUnitNoun = code === 'CA' ? 'province' : 'state';
    const subRegionLabel =
      code === 'IN'
        ? 'State / UT'
        : code === 'CA'
          ? 'Province / Territory'
          : 'State';
    const standardRate = matchedProfile?.defaultTaxes?.reduce((sum, t) => sum + (t.rate || 0), 0) ?? 0;

    return {
      countryCode: code,
      countryName,
      engine: 'split-subnational',
      taxSystemName:
        matchedProfile?.taxSystemName ||
        (code === 'IN'
          ? 'GST'
          : code === 'US'
            ? 'US Sales Tax'
            : code === 'CA'
              ? 'GST / HST / PST'
              : 'ICMS / ISS'),
      behaviorPill:
        code === 'IN'
          ? 'Auto-calculates CGST+SGST vs. IGST'
          : code === 'US'
            ? 'In-state vs. out-of-state / export'
            : code === 'CA'
              ? 'Applies federal GST + provincial PST/HST'
              : 'State / local rate & export',
      taxIdLabel: SPLIT_TAX_ID_LABELS[code] || 'Tax ID',
      taxIdPlaceholder: matchedProfile?.taxIdPlaceholder || 'Enter tax registration',
      subRegionLabel,
      subRegionUnitNoun,
      standardRate,
      taxRateName: getShortTaxRateName(matchedProfile, standardRate),
      subRegions,
    };
  }

  // Engine 2: EU Regional Bloc (All 27 EU Member States)
  if (EU_MEMBER_CODES.has(code)) {
    const standardRate = matchedProfile?.defaultTaxes?.[0]?.rate ?? 0;
    return {
      countryCode: code,
      countryName,
      engine: 'eu-vat-bloc',
      taxSystemName: matchedProfile?.taxSystemName || `${countryName} VAT`,
      behaviorPill: 'Auto-calculates local VAT, EU reverse charge & export',
      taxIdLabel: 'VAT Number',
      taxIdPlaceholder: matchedProfile?.taxIdPlaceholder || `${code}123456789`,
      subRegionLabel: 'Region',
      subRegionUnitNoun: 'region',
      standardRate,
      taxRateName: matchedProfile?.defaultTaxes?.[0]?.name || 'VAT',
      subRegions: [],
    };
  }

  // Engine 3: Standard National VAT / GST (verified/secondary with positive statutory standard rate)
  const standardRate =
    matchedProfile?.defaultTaxes?.reduce((sum, t) => sum + (t.rate || 0), 0) ?? 0;
  const isNationalTax =
    Boolean(matchedProfile) &&
    matchedProfile?.status !== 'unverified' &&
    !matchedProfile?.hasNoGeneralSalesTax &&
    standardRate > 0;

  if (isNationalTax && matchedProfile) {
    const taxRateName = getShortTaxRateName(matchedProfile, standardRate);
    return {
      countryCode: code,
      countryName,
      engine: 'standard-national',
      taxSystemName: matchedProfile.taxSystemName,
      behaviorPill: 'Auto-calculates local vs. export tax',
      taxIdLabel: STANDARD_TAX_ID_LABELS[code] || 'Tax ID',
      taxIdPlaceholder: matchedProfile.taxIdPlaceholder || 'Registration number',
      subRegionLabel: 'Region',
      subRegionUnitNoun: 'region',
      standardRate,
      taxRateName,
      subRegions: [],
    };
  }

  // Engine 4: Universal Fallback (~140+ remaining countries, no-VAT jurisdictions & GENERIC)
  const isUnverified = matchedProfile?.status === 'unverified';
  return {
    countryCode: code,
    countryName,
    engine: 'universal-fallback',
    isUnverified,
    taxSystemName: matchedProfile?.taxSystemName || 'Custom Tax / VAT',
    behaviorPill: isUnverified ? 'Manual tax entry' : 'Editable tax name, rate & export',
    taxIdLabel: 'Tax ID / Registration No.',
    taxIdPlaceholder: matchedProfile?.taxIdPlaceholder || 'Tax / VAT registration #',
    subRegionLabel: 'Region',
    subRegionUnitNoun: 'region',
    standardRate: 0,
    taxRateName: 'Tax / VAT',
    subRegions: [],
  };
}

/**
 * Derives the active client selection value and live rule badge from QuoteData.
 */
export function resolveTaxLocationUiState(
  config: ResolvedCountryTaxConfig,
  quote: QuoteData
): {
  clientLocationValue: ClientLocationSelection;
  badge: TaxRuleStatusBadge;
  isExport: boolean;
  isEuReverseCharge: boolean;
} {
  const seller = config.countryCode;
  const clientCountry = (quote.clientCountryCode || '').toUpperCase();
  const isExport =
    quote.taxTreatment === 'cross-border-export-zero-rated' ||
    (Boolean(clientCountry) &&
      clientCountry !== seller &&
      clientCountry !== 'GENERIC' &&
      quote.taxTreatment !== 'intra-eu-reverse-charge' &&
      clientCountry !== 'EU_B2B');

  if (config.engine === 'split-subnational') {
    if (isExport) {
      return {
        clientLocationValue: 'INTERNATIONAL',
        badge: { text: '0% Export', tone: 'neutral' },
        isExport: true,
        isEuReverseCharge: false,
      };
    }

    const pos = quote.placeOfSupplyCode || '';
    const clientLocationValue = pos || 'SAME_SUBREGION';

    if (seller === 'IN') {
      const isInter =
        quote.supplyScope === 'inter' ||
        (Boolean(pos) && Boolean(quote.subRegionCode) && pos !== quote.subRegionCode);
      return {
        clientLocationValue,
        badge: isInter
          ? { text: 'IGST applies', tone: 'info' }
          : { text: 'CGST + SGST applies', tone: 'positive' },
        isExport: false,
        isEuReverseCharge: false,
      };
    }

    if (seller === 'US') {
      const isOutOfState =
        Boolean(pos) &&
        ((Boolean(quote.subRegionCode) && pos !== quote.subRegionCode) || !quote.subRegionCode);
      return {
        clientLocationValue,
        badge: isOutOfState
          ? { text: 'Out-of-state (Check Nexus / 0%)', tone: 'neutral' }
          : { text: 'In-state Sales Tax applies', tone: 'positive' },
        isExport: false,
        isEuReverseCharge: false,
      };
    }

    if (seller === 'CA') {
      const targetCode = pos || quote.subRegionCode;
      const targetProv = config.subRegions.find((sr) => sr.code === targetCode);
      if (targetProv && targetProv.taxes.length > 0) {
        const desc = targetProv.taxes.map((t) => `${t.rate}% ${t.name}`).join(' + ');
        return {
          clientLocationValue,
          badge: { text: `${desc} applies`, tone: 'positive' },
          isExport: false,
          isEuReverseCharge: false,
        };
      }
      return {
        clientLocationValue,
        badge: { text: '5% Federal GST applies', tone: 'positive' },
        isExport: false,
        isEuReverseCharge: false,
      };
    }

    // Brazil (BR)
    const activeRate = quote.financials.taxes.reduce((s, t) => s + (t.rate || 0), 0);
    return {
      clientLocationValue,
      badge: {
        text: activeRate > 0 ? `Local tax (${activeRate}%) applies` : 'Local ICMS / ISS applies (Enter rate)',
        tone: 'neutral',
      },
      isExport: false,
      isEuReverseCharge: false,
    };
  }

  if (config.engine === 'eu-vat-bloc') {
    const isRc =
      quote.taxTreatment === 'intra-eu-reverse-charge' ||
      clientCountry === 'EU_B2B' ||
      Boolean(quote.financials.reverseCharge);
    if (isRc) {
      return {
        clientLocationValue: 'EU_B2B',
        badge: { text: '0% EU Reverse Charge', tone: 'info' },
        isExport: false,
        isEuReverseCharge: true,
      };
    }
    if (isExport) {
      return {
        clientLocationValue: 'INTERNATIONAL',
        badge: { text: '0% Export', tone: 'neutral' },
        isExport: true,
        isEuReverseCharge: false,
      };
    }
    return {
      clientLocationValue: 'DOMESTIC',
      badge: { text: 'Local VAT applies', tone: 'positive' },
      isExport: false,
      isEuReverseCharge: false,
    };
  }

  if (config.engine === 'standard-national') {
    if (isExport) {
      return {
        clientLocationValue: 'INTERNATIONAL',
        badge: { text: '0% Zero-rated Export', tone: 'neutral' },
        isExport: true,
        isEuReverseCharge: false,
      };
    }
    const snapshotDomesticRate =
      quote.taxRulesSnapshot?.sellerCountryCode === seller &&
      quote.taxRulesSnapshot.taxTreatment === 'domestic' &&
      quote.taxRulesSnapshot.taxesApplied.length > 0
        ? quote.taxRulesSnapshot.taxesApplied.reduce((sum, t) => sum + (t.rate || 0), 0)
        : config.standardRate;
    return {
      clientLocationValue: 'DOMESTIC',
      badge: {
        text: `Standard ${config.taxRateName} (${snapshotDomesticRate}%) applies`,
        tone: 'positive',
      },
      isExport: false,
      isEuReverseCharge: false,
    };
  }

  // Engine 4: Universal Fallback
  if (isExport) {
    return {
      clientLocationValue: 'INTERNATIONAL',
      badge: { text: '0% Export', tone: 'neutral' },
      isExport: true,
      isEuReverseCharge: false,
    };
  }
  const activeTax = quote.financials.taxes[0];
  if (config.isUnverified && !activeTax) {
    return {
      clientLocationValue: 'DOMESTIC',
      badge: { text: 'Manual tax entry', tone: 'neutral' },
      isExport: false,
      isEuReverseCharge: false,
    };
  }
  const label = activeTax ? `${activeTax.name || 'Tax / VAT'} (${activeTax.rate}%)` : 'No tax (0%)';
  return {
    clientLocationValue: 'DOMESTIC',
    badge: { text: `${label} applies`, tone: activeTax && activeTax.rate > 0 ? 'positive' : 'neutral' },
    isExport: false,
    isEuReverseCharge: false,
  };
}
