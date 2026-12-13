import type { VerificationStatus } from '../../types/quote';
import type { CountryProfile, CountrySummary } from './types';
import {
  ALL_SUPPORTED_REGION_CODES,
  EU_MEMBER_CODES,
  getCountryDisplayName,
  getCurrencyForIsoCountry,
  getRegionalLayoutDefaults,
} from './iso3166';
import { buildUnverifiedCountryProfile } from './profileBuilder';
import { LANGUAGE_TO_COUNTRY, TIMEZONE_TO_COUNTRY } from '../countryCurrencies';
import {
  applyTaxRateOverrideToProfile,
  getTodayIsoDate,
  isValidIsoDate,
  loadTaxRatesFromSite,
  resetTaxRatesCache,
} from './taxRatesLoader';
import type { TaxRatesFile } from './taxRatesLoader';

interface SummaryMeta {
  status: VerificationStatus;
  taxSystemName: string;
}

const KNOWN_SUMMARY_META: Record<string, SummaryMeta> = {
  // Standalone verified / all-state profiles
  US: { status: 'secondary', taxSystemName: 'State & Local Sales Tax' },
  CA: { status: 'verified', taxSystemName: 'GST / HST / PST / QST' },
  GB: { status: 'verified', taxSystemName: 'UK VAT (HMRC)' },
  IN: { status: 'verified', taxSystemName: 'GST (CGST+SGST / IGST)' },
  AU: { status: 'verified', taxSystemName: 'GST (ATO)' },
  NZ: { status: 'verified', taxSystemName: 'GST (IRD)' },
  SG: { status: 'verified', taxSystemName: 'GST (IRAS — 9%)' },
  AE: { status: 'verified', taxSystemName: 'UAE VAT (FTA — 5%)' },
  SA: { status: 'verified', taxSystemName: 'VAT (ZATCA — 15%)' },
  ZA: { status: 'verified', taxSystemName: 'VAT (SARS — 15%)' },

  // EU 27 Member States (all verified via European Commission Your Europe / TEDB)
  AT: { status: 'verified', taxSystemName: 'Austrian VAT (20%)' },
  BE: { status: 'verified', taxSystemName: 'Belgian VAT (21%)' },
  BG: { status: 'verified', taxSystemName: 'Bulgarian VAT (20%)' },
  HR: { status: 'verified', taxSystemName: 'Croatian VAT (25%)' },
  CY: { status: 'verified', taxSystemName: 'Cyprus VAT (19%)' },
  CZ: { status: 'verified', taxSystemName: 'Czech VAT (21%)' },
  DK: { status: 'verified', taxSystemName: 'Danish VAT (25%)' },
  EE: { status: 'verified', taxSystemName: 'Estonian VAT (24%)' },
  FI: { status: 'verified', taxSystemName: 'Finnish VAT (25.5%)' },
  FR: { status: 'verified', taxSystemName: 'French VAT (20%)' },
  DE: { status: 'verified', taxSystemName: 'German VAT (19%)' },
  GR: { status: 'verified', taxSystemName: 'Greek VAT (24%)' },
  HU: { status: 'verified', taxSystemName: 'Hungarian VAT (27%)' },
  IE: { status: 'verified', taxSystemName: 'Irish VAT (23%)' },
  IT: { status: 'verified', taxSystemName: 'Italian VAT (22%)' },
  LV: { status: 'verified', taxSystemName: 'Latvian VAT (21%)' },
  LT: { status: 'verified', taxSystemName: 'Lithuanian VAT (21%)' },
  LU: { status: 'verified', taxSystemName: 'Luxembourg VAT (17%)' },
  MT: { status: 'verified', taxSystemName: 'Maltese VAT (18%)' },
  NL: { status: 'verified', taxSystemName: 'Dutch VAT (21%)' },
  PL: { status: 'verified', taxSystemName: 'Polish VAT (23%)' },
  PT: { status: 'verified', taxSystemName: 'Portuguese VAT (23%)' },
  RO: { status: 'verified', taxSystemName: 'Romanian VAT (21%)' },
  SK: { status: 'verified', taxSystemName: 'Slovak VAT (23%)' },
  SI: { status: 'verified', taxSystemName: 'Slovenian VAT (22%)' },
  ES: { status: 'verified', taxSystemName: 'Spanish VAT (21%)' },
  SE: { status: 'verified', taxSystemName: 'Swedish VAT (25%)' },

  // Non-EU Europe
  CH: { status: 'verified', taxSystemName: 'Swiss VAT (8.1%)' },
  LI: { status: 'verified', taxSystemName: 'Liechtenstein VAT (8.1%)' },
  NO: { status: 'verified', taxSystemName: 'Norwegian VAT (25%)' },
  IS: { status: 'verified', taxSystemName: 'Icelandic VAT (24%)' },
  MC: { status: 'verified', taxSystemName: 'Monaco VAT (20%)' },
  IM: { status: 'verified', taxSystemName: 'Isle of Man VAT (20%)' },
  GG: { status: 'secondary', taxSystemName: 'No General VAT / Sales Tax' },
  JE: { status: 'secondary', taxSystemName: 'Jersey GST (5%)' },
  GI: { status: 'secondary', taxSystemName: 'No VAT / Sales Tax' },
  AD: { status: 'secondary', taxSystemName: 'Andorra IGI (4.5%)' },
  SM: { status: 'secondary', taxSystemName: 'San Marino Monofase (Manual)' },
  TR: { status: 'secondary', taxSystemName: 'Turkish VAT (20%)' },
  RS: { status: 'secondary', taxSystemName: 'Serbian VAT (20%)' },
  UA: { status: 'secondary', taxSystemName: 'Ukrainian VAT (20%)' },
  MD: { status: 'secondary', taxSystemName: 'Moldovan VAT (20%)' },
  AL: { status: 'secondary', taxSystemName: 'Albanian VAT (20%)' },
  BA: { status: 'secondary', taxSystemName: 'Bosnia & Herzegovina VAT (17%)' },
  MK: { status: 'secondary', taxSystemName: 'North Macedonia VAT (18%)' },

  // Asia-Pacific & Eurasia
  HK: { status: 'verified', taxSystemName: 'No VAT / GST' },
  MO: { status: 'secondary', taxSystemName: 'No VAT / GST' },
  JP: { status: 'secondary', taxSystemName: 'Consumption Tax (10%)' },
  CN: { status: 'secondary', taxSystemName: 'Chinese VAT (13% / 9% / 6%)' },
  KR: { status: 'secondary', taxSystemName: 'South Korea VAT (10%)' },
  TW: { status: 'secondary', taxSystemName: 'Taiwan VAT (5%)' },
  MY: { status: 'secondary', taxSystemName: 'Malaysia SST (8% / 10%)' },
  TH: { status: 'secondary', taxSystemName: 'Thailand VAT (7%)' },
  ID: { status: 'secondary', taxSystemName: 'Indonesia PPN (11% eff. / 12%)' },
  VN: { status: 'secondary', taxSystemName: 'Vietnam VAT (8% temp / 10%)' },
  PH: { status: 'secondary', taxSystemName: 'Philippines VAT (12%)' },
  PK: { status: 'secondary', taxSystemName: 'Pakistan Sales Tax (18%)' },
  BD: { status: 'secondary', taxSystemName: 'Bangladesh VAT (15%)' },
  LK: { status: 'secondary', taxSystemName: 'Sri Lanka VAT (18%)' },
  NP: { status: 'secondary', taxSystemName: 'Nepal VAT (13%)' },
  KZ: { status: 'secondary', taxSystemName: 'Kazakhstan VAT (16%)' },
  UZ: { status: 'secondary', taxSystemName: 'Uzbekistan VAT (12%)' },
  MN: { status: 'secondary', taxSystemName: 'Mongolia VAT (10%)' },
  KH: { status: 'secondary', taxSystemName: 'Cambodia VAT (10%)' },
  FJ: { status: 'secondary', taxSystemName: 'Fiji VAT (12.5%)' },
  PG: { status: 'secondary', taxSystemName: 'PNG GST (10%)' },
  GE: { status: 'secondary', taxSystemName: 'Georgia VAT (18%)' },
  AM: { status: 'secondary', taxSystemName: 'Armenia VAT (20%)' },
  AZ: { status: 'secondary', taxSystemName: 'Azerbaijan VAT (18%)' },

  // Middle East & Africa
  ZW: { status: 'verified', taxSystemName: 'Zimbabwe VAT (15%)' },
  BH: { status: 'secondary', taxSystemName: 'Bahrain VAT (10%)' },
  OM: { status: 'secondary', taxSystemName: 'Oman VAT (5%)' },
  QA: { status: 'secondary', taxSystemName: 'No VAT Currently Implemented' },
  KW: { status: 'secondary', taxSystemName: 'No VAT Currently Implemented' },
  JO: { status: 'secondary', taxSystemName: 'Jordan GST (16%)' },
  EG: { status: 'secondary', taxSystemName: 'Egypt VAT (14%)' },
  MA: { status: 'secondary', taxSystemName: 'Morocco VAT (20%)' },
  TN: { status: 'secondary', taxSystemName: 'Tunisia VAT (19%)' },
  LB: { status: 'secondary', taxSystemName: 'Lebanon VAT (11%)' },
  IL: { status: 'secondary', taxSystemName: 'Israel VAT (18%)' },
  NG: { status: 'secondary', taxSystemName: 'Nigeria VAT (7.5%)' },
  KE: { status: 'secondary', taxSystemName: 'Kenya VAT (16%)' },
  GH: { status: 'secondary', taxSystemName: 'Ghana VAT (15% + levies)' },
  TZ: { status: 'secondary', taxSystemName: 'Tanzania VAT (18% / 15%)' },
  UG: { status: 'secondary', taxSystemName: 'Uganda VAT (18%)' },
  RW: { status: 'secondary', taxSystemName: 'Rwanda VAT (18%)' },
  MU: { status: 'secondary', taxSystemName: 'Mauritius VAT (15%)' },
  ET: { status: 'secondary', taxSystemName: 'Ethiopia VAT (15%)' },
  BW: { status: 'secondary', taxSystemName: 'Botswana VAT (14%)' },
  NA: { status: 'secondary', taxSystemName: 'Namibia VAT (15%)' },
  ZM: { status: 'secondary', taxSystemName: 'Zambia VAT (16%)' },
  AO: { status: 'secondary', taxSystemName: 'Angola VAT (14%)' },
  CI: { status: 'secondary', taxSystemName: 'Côte d’Ivoire VAT (18%)' },
  SN: { status: 'secondary', taxSystemName: 'Senegal VAT (18%)' },

  // Americas & Caribbean
  BR: { status: 'secondary', taxSystemName: 'Brazil Multi-Tax (Manual)' },
  MX: { status: 'secondary', taxSystemName: 'Mexico VAT / IVA (16%)' },
  AR: { status: 'secondary', taxSystemName: 'Argentina VAT / IVA (21%)' },
  CL: { status: 'secondary', taxSystemName: 'Chile VAT / IVA (19%)' },
  CO: { status: 'secondary', taxSystemName: 'Colombia VAT / IVA (19%)' },
  PE: { status: 'secondary', taxSystemName: 'Peru IGV (18%)' },
  EC: { status: 'secondary', taxSystemName: 'Ecuador VAT / IVA (15%)' },
  UY: { status: 'secondary', taxSystemName: 'Uruguay VAT / IVA (22%)' },
  PY: { status: 'secondary', taxSystemName: 'Paraguay VAT / IVA (10%)' },
  BO: { status: 'secondary', taxSystemName: 'Bolivia VAT / IVA (13%)' },
  PA: { status: 'secondary', taxSystemName: 'Panama ITBMS (7%)' },
  CR: { status: 'secondary', taxSystemName: 'Costa Rica VAT / IVA (13%)' },
  DO: { status: 'secondary', taxSystemName: 'Dominican Rep. ITBIS (18%)' },
  JM: { status: 'secondary', taxSystemName: 'Jamaica GCT (15%)' },
  TT: { status: 'secondary', taxSystemName: 'Trinidad & Tobago VAT (12.5%)' },
  BB: { status: 'secondary', taxSystemName: 'Barbados VAT (17.5%)' },
  BS: { status: 'secondary', taxSystemName: 'Bahamas VAT (10%)' },
  BM: { status: 'secondary', taxSystemName: 'No VAT / General Sales Tax' },
  KY: { status: 'secondary', taxSystemName: 'No VAT / General Sales Tax' },
};

export const POPULAR_COUNTRY_CODES: readonly string[] = [
  'US', 'CA', 'GB', 'IN', 'AU', 'DE', 'FR', 'SG', 'AE', 'SA', 'JP', 'ZA',
];

const POPULAR_PRIORITY = new Set(POPULAR_COUNTRY_CODES);

function buildCountrySummaries(): CountrySummary[] {
  const summaries: CountrySummary[] = ALL_SUPPORTED_REGION_CODES.map((code) => {
    const meta = KNOWN_SUMMARY_META[code];
    const layout = getRegionalLayoutDefaults(code);
    return {
      code,
      name: getCountryDisplayName(code),
      defaultCurrency: getCurrencyForIsoCountry(code),
      taxSystemName: meta?.taxSystemName || 'Manual / Custom Tax (Unverified)',
      paperSize: layout.paperSize,
      status: meta?.status || 'unverified',
      isEuMember: EU_MEMBER_CODES.has(code),
    };
  });

  summaries.sort((a, b) => {
    const aPop = POPULAR_PRIORITY.has(a.code) ? 0 : 1;
    const bPop = POPULAR_PRIORITY.has(b.code) ? 0 : 1;
    if (aPop !== bPop) return aPop - bPop;
    return a.name.localeCompare(b.name);
  });

  summaries.push({
    code: 'GENERIC',
    name: 'Generic / Other (Manual Tax)',
    defaultCurrency: 'USD',
    taxSystemName: 'Manual / Custom Tax',
    paperSize: 'a4',
    status: 'unverified',
  });

  return summaries;
}

export const COUNTRY_SUMMARIES: CountrySummary[] = buildCountrySummaries();

const SUPPORTED_SET = new Set<string>(COUNTRY_SUMMARIES.map((c) => c.code));

const STANDALONE_LOADERS: Record<string, () => Promise<{ default: CountryProfile }>> = {
  US: () => import('./profiles/US'),
  CA: () => import('./profiles/CA'),
  GB: () => import('./profiles/GB'),
  IN: () => import('./profiles/IN'),
  AU: () => import('./profiles/AU'),
  NZ: () => import('./profiles/NZ'),
  SG: () => import('./profiles/SG'),
  AE: () => import('./profiles/AE'),
  SA: () => import('./profiles/SA'),
  ZA: () => import('./profiles/ZA'),
  GENERIC: () => import('./profiles/GENERIC'),
};

const EUROPE_NON_EU_CODES = new Set([
  'CH', 'LI', 'NO', 'IS', 'MC', 'IM', 'GG', 'JE', 'GI', 'AD', 'SM', 'TR', 'RS', 'UA', 'MD', 'AL', 'BA', 'MK',
]);

const ASIA_PACIFIC_CODES = new Set([
  'HK', 'MO', 'JP', 'CN', 'KR', 'TW', 'MY', 'TH', 'ID', 'VN', 'PH', 'PK', 'BD', 'LK', 'NP', 'KZ', 'UZ', 'MN', 'KH', 'FJ', 'PG', 'GE', 'AM', 'AZ',
]);

const MIDDLE_EAST_AFRICA_CODES = new Set([
  'ZW', 'BH', 'OM', 'QA', 'KW', 'JO', 'EG', 'MA', 'TN', 'LB', 'IL', 'NG', 'KE', 'GH', 'TZ', 'UG', 'RW', 'MU', 'ET', 'BW', 'NA', 'ZM', 'AO', 'CI', 'SN',
]);

const AMERICAS_CARIBBEAN_CODES = new Set([
  'BR', 'MX', 'AR', 'CL', 'CO', 'PE', 'EC', 'UY', 'PY', 'BO', 'PA', 'CR', 'DO', 'JM', 'TT', 'BB', 'BS', 'BM', 'KY',
]);

// Canadian city-level timezones that uniquely identify a single province/territory
// (Shared zones like America/Halifax [NS/PE] are intentionally left unsettled so we ask once.)
const CA_TZ_SUBREGION: Record<string, string> = {
  'America/Toronto': 'CA-ON',
  'America/Vancouver': 'CA-BC',
  'America/Creston': 'CA-BC',
  'America/Dawson_Creek': 'CA-BC',
  'America/Fort_Nelson': 'CA-BC',
  'America/Montreal': 'CA-QC',
  'America/Edmonton': 'CA-AB',
  'America/Winnipeg': 'CA-MB',
  'America/St_Johns': 'CA-NL',
  'America/Regina': 'CA-SK',
  'America/Swift_Current': 'CA-SK',
  'America/Moncton': 'CA-NB',
  'America/Glace_Bay': 'CA-NS',
  'America/Whitehorse': 'CA-YT',
  'America/Dawson': 'CA-YT',
  'America/Yellowknife': 'CA-NT',
  'America/Inuvik': 'CA-NT',
  'America/Iqaluit': 'CA-NU',
  'America/Rankin_Inlet': 'CA-NU',
  'America/Resolute': 'CA-NU',
  'America/Cambridge_Bay': 'CA-NU',
};

const profileCache = new Map<string, CountryProfile>();
const OFFLINE_CACHE_KEY_PREFIX = 'quote_country_profile_v2_';

export interface LoadCountryProfileOptions {
  referenceDate?: string;
  taxRates?: TaxRatesFile | null;
}

export function resetCountryProfileCache(): void {
  profileCache.clear();
  resetTaxRatesCache();
}

function readCachedOfflineProfileSummary(code: string): Partial<CountryProfile> | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(`${OFFLINE_CACHE_KEY_PREFIX}${code}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const summary: Partial<CountryProfile> = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (typeof val !== 'string') continue;
      if (key === 'code') summary.code = val;
      else if (key === 'name') summary.name = val;
      else if (key === 'defaultCurrency') summary.defaultCurrency = val;
      else if (key === 'taxSystemName') summary.taxSystemName = val;
      else if (key === 'sourceName') summary.sourceName = val;
      else if (key === 'sourceUrl') summary.sourceUrl = val;
      else if (key === 'lastVerified') summary.lastVerified = val;
      else if (key === 'effectiveFrom') summary.effectiveFrom = val;
    }
    return summary;
  } catch {
    return null;
  }
}

function saveOfflineProfileSummary(profile: CountryProfile): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const serializable = {
      code: profile.code,
      name: profile.name,
      status: profile.status,
      effectiveFrom: profile.effectiveFrom,
      defaultCurrency: profile.defaultCurrency,
      dateFormat: profile.dateFormat,
      paperSize: profile.paperSize,
      taxSystemName: profile.taxSystemName,
      defaultTaxes: profile.defaultTaxes,
      sourceUrl: profile.sourceUrl,
      lastVerified: profile.lastVerified,
    };
    window.localStorage.setItem(
      `${OFFLINE_CACHE_KEY_PREFIX}${profile.code}`,
      JSON.stringify(serializable)
    );
  } catch {
    // Ignore quota errors
  }
}

export function normalizeCountryCode(code: string | null | undefined): string {
  const upper = (code || '').trim().toUpperCase();
  if (!upper) return 'GENERIC';
  if (upper === 'UK') return 'GB';
  if (upper === 'EU') return 'GENERIC';
  if (SUPPORTED_SET.has(upper)) return upper;
  return 'GENERIC';
}

/**
 * Lazy-loads any ISO 3166-1 country profile module, keeping initial JS small
 * and caching metadata locally for subsequent offline reloads.
 * Applies validated same-origin `/tax-rates.json` overrides when effective as of `referenceDate`.
 */
export async function loadCountryProfile(
  code: string,
  options?: LoadCountryProfileOptions
): Promise<CountryProfile> {
  const normalized = normalizeCountryCode(code);
  const effectiveRefDate =
    options?.referenceDate && isValidIsoDate(options.referenceDate)
      ? options.referenceDate
      : getTodayIsoDate();
  const useCache = options?.taxRates === undefined;
  const cacheKey = `${normalized}|${effectiveRefDate}`;

  if (useCache) {
    const cached = profileCache.get(cacheKey);
    if (cached) return cached;
  }

  let loaded: CountryProfile | null = null;

  try {
    if (normalized in STANDALONE_LOADERS) {
      const mod = await STANDALONE_LOADERS[normalized]();
      loaded = mod.default;
    } else if (EU_MEMBER_CODES.has(normalized)) {
      const mod = await import('./packs/eu27');
      loaded = mod.loadEu27Profile(normalized);
    } else if (EUROPE_NON_EU_CODES.has(normalized)) {
      const mod = await import('./packs/europeNonEu');
      loaded = mod.loadEuropeNonEuProfile(normalized);
    } else if (ASIA_PACIFIC_CODES.has(normalized)) {
      const mod = await import('./packs/asiaPacific');
      loaded = mod.loadAsiaPacificProfile(normalized);
    } else if (MIDDLE_EAST_AFRICA_CODES.has(normalized)) {
      const mod = await import('./packs/middleEastAfrica');
      loaded = mod.loadMiddleEastAfricaProfile(normalized);
    } else if (AMERICAS_CARIBBEAN_CODES.has(normalized)) {
      const mod = await import('./packs/americasCaribbean');
      loaded = mod.loadAmericasCaribbeanProfile(normalized);
    }
  } catch {
    const offlineCached = readCachedOfflineProfileSummary(normalized);
    if (offlineCached) {
      const base = buildUnverifiedCountryProfile(normalized);
      loaded = { ...base, ...offlineCached };
    }
  }

  const baseProfile = loaded ?? buildUnverifiedCountryProfile(normalized);
  const ratesFile =
    options?.taxRates !== undefined ? options.taxRates : await loadTaxRatesFromSite();
  const overrideEntry = ratesFile?.countries[normalized];
  const finalProfile = overrideEntry
    ? applyTaxRateOverrideToProfile(baseProfile, overrideEntry, effectiveRefDate)
    : baseProfile;

  if (useCache) {
    profileCache.set(cacheKey, finalProfile);
    saveOfflineProfileSummary(finalProfile);
  }
  return finalProfile;
}

export function getCountrySummary(code: string | undefined): CountrySummary {
  const normalized = normalizeCountryCode(code);
  return (
    COUNTRY_SUMMARIES.find((c) => c.code === normalized) ??
    COUNTRY_SUMMARIES[COUNTRY_SUMMARIES.length - 1]
  );
}

/**
 * Detects initial country purely from:
 * 1) Time zone (`Intl.DateTimeFormat().resolvedOptions().timeZone`) via IANA table incl. legacy aliases
 * 2) `navigator.languages` / `navigator.language`
 * 3) `"GENERIC"` when uncertain.
 * Never guesses state/province unless timezone uniquely settles it (e.g. CA cities).
 */
export function detectCountryFromLocaleAndTimezone(options?: {
  timeZone?: string;
  languages?: readonly string[];
}): {
  countryCode: string;
  subRegionCode?: string;
  method: 'timezone' | 'language' | 'generic';
} {
  let tz = options?.timeZone;
  if (tz === undefined && typeof Intl !== 'undefined') {
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
      tz = '';
    }
  }

  if (tz && (TIMEZONE_TO_COUNTRY[tz] || tz.startsWith('Antarctica/'))) {
    const mapped = tz.startsWith('Antarctica/') ? 'AQ' : normalizeCountryCode(TIMEZONE_TO_COUNTRY[tz]);
    const settledSubRegion = mapped === 'CA' ? CA_TZ_SUBREGION[tz] : undefined;
    return {
      countryCode: mapped,
      subRegionCode: settledSubRegion,
      method: 'timezone',
    };
  }

  const tags: string[] = [];
  if (options?.languages) {
    tags.push(...options.languages);
  } else if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) {
      for (const langTag of navigator.languages) {
        if (typeof langTag === 'string') tags.push(langTag);
      }
    }
    if (navigator.language) tags.push(navigator.language);
  }

  for (const tag of tags) {
    const parts = tag.replace(/_/g, '-').split('-');
    const lang = (parts[0] || '').toLowerCase();
    const region = parts.slice(1).find((p) => /^[a-zA-Z]{2}$/.test(p))?.toUpperCase();

    if (region) {
      const mapped = normalizeCountryCode(region);
      if (mapped !== 'GENERIC') {
        return { countryCode: mapped, method: 'language' };
      }
    }

    if (lang && LANGUAGE_TO_COUNTRY[lang]) {
      const mapped = normalizeCountryCode(LANGUAGE_TO_COUNTRY[lang]);
      if (mapped !== 'GENERIC') {
        return { countryCode: mapped, method: 'language' };
      }
    }
  }

  return { countryCode: 'GENERIC', method: 'generic' };
}
