import type { CountryProfile, CountrySummary } from './types';

export const COUNTRY_SUMMARIES: CountrySummary[] = [
  { code: 'US', name: 'United States', defaultCurrency: 'USD', taxSystemName: 'State Sales Tax', paperSize: 'letter' },
  { code: 'CA', name: 'Canada', defaultCurrency: 'CAD', taxSystemName: 'GST / HST / PST / QST', paperSize: 'letter' },
  { code: 'GB', name: 'United Kingdom', defaultCurrency: 'GBP', taxSystemName: 'UK VAT', paperSize: 'a4' },
  { code: 'EU', name: 'European Union', defaultCurrency: 'EUR', taxSystemName: 'EU VAT', paperSize: 'a4' },
  { code: 'IN', name: 'India', defaultCurrency: 'INR', taxSystemName: 'GST (CGST+SGST / IGST)', paperSize: 'a4' },
  { code: 'AU', name: 'Australia', defaultCurrency: 'AUD', taxSystemName: 'GST (10%)', paperSize: 'a4' },
  { code: 'NZ', name: 'New Zealand', defaultCurrency: 'NZD', taxSystemName: 'GST (15%)', paperSize: 'a4' },
  { code: 'SG', name: 'Singapore', defaultCurrency: 'SGD', taxSystemName: 'GST (9%)', paperSize: 'a4' },
  { code: 'AE', name: 'United Arab Emirates', defaultCurrency: 'AED', taxSystemName: 'VAT (5%)', paperSize: 'a4' },
  { code: 'SA', name: 'Saudi Arabia', defaultCurrency: 'SAR', taxSystemName: 'VAT (15%)', paperSize: 'a4' },
  { code: 'ZA', name: 'South Africa', defaultCurrency: 'ZAR', taxSystemName: 'VAT (15%)', paperSize: 'a4' },
  { code: 'GENERIC', name: 'Generic / Other', defaultCurrency: 'USD', taxSystemName: 'Manual Tax', paperSize: 'a4' },
];

const EU_MEMBER_CODES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
  'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
  'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
]);

const EU_SUBREGION_MAP: Record<string, string> = {
  DE: 'EU-DE',
  FR: 'EU-FR',
  NL: 'EU-NL',
  ES: 'EU-ES',
  IT: 'EU-IT',
  PL: 'EU-PL',
  IE: 'EU-IE',
  AT: 'EU-AT',
  BE: 'EU-BE',
  SE: 'EU-SE',
  PT: 'EU-PT',
};

const TZ_PREFIX_TO_COUNTRY: Array<[string, string]> = [
  ['Asia/Kolkata', 'IN'],
  ['Asia/Calcutta', 'IN'],
  ['Asia/Singapore', 'SG'],
  ['Asia/Dubai', 'AE'],
  ['Asia/Riyadh', 'SA'],
  ['Africa/Johannesburg', 'ZA'],
  ['Pacific/Auckland', 'NZ'],
  ['Australia/', 'AU'],
  ['Europe/London', 'GB'],
  ['Europe/Belfast', 'GB'],
  ['America/Toronto', 'CA'],
  ['America/Vancouver', 'CA'],
  ['America/Montreal', 'CA'],
  ['America/Edmonton', 'CA'],
  ['America/Winnipeg', 'CA'],
  ['America/Halifax', 'CA'],
  ['America/St_Johns', 'CA'],
  ['America/Regina', 'CA'],
  ['America/New_York', 'US'],
  ['America/Chicago', 'US'],
  ['America/Denver', 'US'],
  ['America/Los_Angeles', 'US'],
  ['America/Phoenix', 'US'],
  ['America/Anchorage', 'US'],
  ['Pacific/Honolulu', 'US'],
  ['Europe/Berlin', 'DE'],
  ['Europe/Paris', 'FR'],
  ['Europe/Amsterdam', 'NL'],
  ['Europe/Madrid', 'ES'],
  ['Europe/Rome', 'IT'],
  ['Europe/Warsaw', 'PL'],
  ['Europe/Dublin', 'IE'],
  ['Europe/Vienna', 'AT'],
  ['Europe/Brussels', 'BE'],
  ['Europe/Stockholm', 'SE'],
  ['Europe/Lisbon', 'PT'],
];

const profileCache = new Map<string, CountryProfile>();

const PROFILE_LOADERS: Record<string, () => Promise<{ default: CountryProfile }>> = {
  US: () => import('./profiles/US'),
  CA: () => import('./profiles/CA'),
  GB: () => import('./profiles/GB'),
  EU: () => import('./profiles/EU'),
  IN: () => import('./profiles/IN'),
  AU: () => import('./profiles/AU'),
  NZ: () => import('./profiles/NZ'),
  SG: () => import('./profiles/SG'),
  AE: () => import('./profiles/AE'),
  SA: () => import('./profiles/SA'),
  ZA: () => import('./profiles/ZA'),
  GENERIC: () => import('./profiles/GENERIC'),
};

export function normalizeCountryCode(code: string | null | undefined): string {
  const upper = (code || '').trim().toUpperCase();
  if (upper in PROFILE_LOADERS) return upper;
  if (EU_MEMBER_CODES.has(upper)) return 'EU';
  if (upper === 'UK') return 'GB';
  return 'GENERIC';
}

/**
 * Lazy-loads a single country profile module so initial page JS stays small.
 */
export async function loadCountryProfile(code: string): Promise<CountryProfile> {
  const normalized = normalizeCountryCode(code);
  const cached = profileCache.get(normalized);
  if (cached) return cached;

  const loader = PROFILE_LOADERS[normalized] ?? PROFILE_LOADERS.GENERIC;
  const mod = await loader();
  profileCache.set(normalized, mod.default);
  return mod.default;
}

export function getCountrySummary(code: string | undefined): CountrySummary {
  const normalized = normalizeCountryCode(code);
  return (
    COUNTRY_SUMMARIES.find((c) => c.code === normalized) ??
    COUNTRY_SUMMARIES[COUNTRY_SUMMARIES.length - 1]
  );
}

/**
 * Infers initial country/region strictly from browser locale & timezone
 * (zero geolocation permission prompts, zero external network requests).
 */
export function detectCountryFromLocaleAndTimezone(): {
  countryCode: string;
  subRegionCode?: string;
} {
  if (typeof window === 'undefined') {
    return { countryCode: 'US', subRegionCode: 'US-CA' };
  }

  let tz: string;
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    tz = '';
  }

  if (tz) {
    for (const [prefix, mapped] of TZ_PREFIX_TO_COUNTRY) {
      if (tz === prefix || (prefix.endsWith('/') && tz.startsWith(prefix))) {
        if (EU_MEMBER_CODES.has(mapped)) {
          return { countryCode: 'EU', subRegionCode: EU_SUBREGION_MAP[mapped] };
        }
        return { countryCode: mapped };
      }
    }
  }

  const tags: string[] = [];
  if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) {
      for (const langTag of navigator.languages) {
        if (typeof langTag === 'string') tags.push(langTag);
      }
    }
    if (navigator.language) tags.push(navigator.language);
  }

  for (const tag of tags) {
    const parts = tag.replace(/_/g, '-').split('-');
    const region = parts.slice(1).find((p) => /^[a-zA-Z]{2}$/.test(p))?.toUpperCase();
    if (region) {
      if (region in PROFILE_LOADERS) {
        return { countryCode: region };
      }
      if (EU_MEMBER_CODES.has(region)) {
        return { countryCode: 'EU', subRegionCode: EU_SUBREGION_MAP[region] };
      }
      if (region === 'UK') return { countryCode: 'GB' };
    }
  }

  return { countryCode: 'US', subRegionCode: 'US-CA' };
}
