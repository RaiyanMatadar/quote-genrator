import { ALL_CURRENCIES } from '../data/currencies';
import {
  COUNTRY_TO_CURRENCY,
  DEFAULT_CURRENCY_CODE,
  LANGUAGE_TO_COUNTRY,
  TIMEZONE_TO_COUNTRY
} from '../data/countryCurrencies';

const SUPPORTED_CURRENCY_CODES = new Set(ALL_CURRENCIES.map((c) => c.code.toUpperCase()));

const GENERIC_TIMEZONES = new Set(['UTC', 'Etc/UTC', 'Etc/GMT', 'GMT', 'GMT0', 'UCT', 'Universal', 'Zulu']);

/**
 * Map a 2-letter ISO country code to a supported currency code, or null if unknown/unsupported.
 */
function getSupportedCurrencyForCountry(countryCode: string | null | undefined): string | null {
  if (!countryCode) return null;
  const currency = COUNTRY_TO_CURRENCY[countryCode.trim().toUpperCase()];
  if (!currency) return null;
  return SUPPORTED_CURRENCY_CODES.has(currency.toUpperCase()) ? currency.toUpperCase() : null;
}

function parseLocaleTag(tag: string): { language: string; region: string | null } {
  if (!tag) return { language: '', region: null };
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Locale === 'function') {
      const loc = new Intl.Locale(tag);
      return {
        language: (loc.language || '').toLowerCase(),
        region: loc.region ? loc.region.toUpperCase() : null
      };
    }
  } catch {
    // Fall back to regex parsing for non-standard tags
  }
  const parts = tag.replace(/_/g, '-').split('-');
  const language = (parts[0] || '').toLowerCase();
  const regionPart = parts.slice(1).find((p) => /^[a-zA-Z]{2}$/.test(p));
  return {
    language,
    region: regionPart ? regionPart.toUpperCase() : null
  };
}

/**
 * Synchronously detect the user's country using timezone and browser locale.
 * Returns null if detection is unclear (e.g. generic UTC timezone + bare/ambiguous locale).
 */
function detectCountrySync(): { country: string | null; isUnclear: boolean } {
  if (typeof window === 'undefined') {
    return { country: null, isUnclear: true };
  }

  let timeZone: string;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    timeZone = '';
  }

  // 1. Timezone is the strongest non-prompt location signal
  if (timeZone && TIMEZONE_TO_COUNTRY[timeZone]) {
    return { country: TIMEZONE_TO_COUNTRY[timeZone], isUnclear: false };
  }

  const isGenericTz = !timeZone || GENERIC_TIMEZONES.has(timeZone);

  // 2. Check browser locales (navigator.languages, navigator.language, Intl locale)
  const candidateTags: string[] = [];
  if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) {
      candidateTags.push(...navigator.languages);
    }
    if (navigator.language) {
      candidateTags.push(navigator.language);
    }
  }
  try {
    const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
    if (intlLocale) candidateTags.push(intlLocale);
  } catch {
    // Ignore
  }

  for (const tag of candidateTags) {
    const { language, region } = parseLocaleTag(tag);
    if (region) {
      // If timezone is generic UTC/missing and locale is default en-US, treat as unclear so IP lookup can disambiguate
      if (isGenericTz && language === 'en' && region === 'US') {
        continue;
      }
      return { country: region, isUnclear: false };
    }
    if (language && LANGUAGE_TO_COUNTRY[language]) {
      return { country: LANGUAGE_TO_COUNTRY[language], isUnclear: false };
    }
  }

  return { country: null, isUnclear: true };
}

/**
 * Free IP-based country lookup fallback (used only when timezone + locale are unclear).
 */
async function detectCountryByIp(timeoutMs: number = 2500): Promise<string | null> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return null;
  }

  const endpoints = [
    { url: 'https://ipapi.co/json/', field: 'country_code' as const },
    { url: 'https://api.country.is/', field: 'country' as const }
  ];

  const extractCountryField = (payload: unknown, field: 'country_code' | 'country'): string | null => {
    if (!payload || typeof payload !== 'object' || !(field in payload)) return null;
    const value = field === 'country_code'
      ? (payload as { country_code?: unknown }).country_code
      : (payload as { country?: unknown }).country;
    return typeof value === 'string' ? value : null;
  };

  for (const ep of endpoints) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(ep.url, {
        method: 'GET',
        signal: controller?.signal,
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) continue;
      const data: unknown = await res.json();
      const country = extractCountryField(data, ep.field);
      if (country && /^[a-zA-Z]{2}$/.test(country.trim())) {
        return country.trim().toUpperCase();
      }
    } catch {
      // Fall through to the next endpoint.
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  return null;
}

/**
 * Resolve default currency synchronously from timezone/locale, flagging whether IP fallback is needed.
 */
export function resolveDetectedCurrencySync(): { currency: string; needsIpFallback: boolean } {
  const { country, isUnclear } = detectCountrySync();
  if (country) {
    const mapped = getSupportedCurrencyForCountry(country);
    return {
      currency: mapped || DEFAULT_CURRENCY_CODE,
      needsIpFallback: false
    };
  }
  return {
    currency: DEFAULT_CURRENCY_CODE,
    needsIpFallback: isUnclear
  };
}

/**
 * Resolve currency via free IP lookup fallback, defaulting to DEFAULT_CURRENCY_CODE.
 */
export async function resolveDetectedCurrencyAsync(): Promise<string> {
  const country = await detectCountryByIp();
  const mapped = getSupportedCurrencyForCountry(country);
  return mapped || DEFAULT_CURRENCY_CODE;
}
