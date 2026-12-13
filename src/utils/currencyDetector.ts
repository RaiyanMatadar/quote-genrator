import { isSupportedCurrency } from '../data/currencies';
import {
  COUNTRY_TO_CURRENCY,
  DEFAULT_CURRENCY_CODE,
  LANGUAGE_TO_COUNTRY,
  TIMEZONE_TO_COUNTRY,
} from '../data/countryCurrencies';

export interface ResolveDocumentCurrencyOptions {
  savedDocumentCurrency?: string | null;
  preferredCurrency?: string | null;
  manualCountryCode?: string | null;
  detectedCountryCode?: string | null;
}

/**
 * Map a 2-letter ISO 3166-1 alpha-2 country code to a supported ISO 4217 currency code,
 * or null if unknown/unsupported.
 */
export function getSupportedCurrencyForCountry(
  countryCode: string | null | undefined
): string | null {
  if (!countryCode) return null;
  const currency = COUNTRY_TO_CURRENCY[countryCode.trim().toUpperCase()];
  if (!currency) return null;
  const upper = currency.toUpperCase();
  return isSupportedCurrency(upper) ? upper : null;
}

function parseLocaleTag(tag: string): { language: string; region: string | null } {
  if (!tag) return { language: '', region: null };
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Locale === 'function') {
      const loc = new Intl.Locale(tag);
      return {
        language: (loc.language || '').toLowerCase(),
        region: loc.region ? loc.region.toUpperCase() : null,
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
    region: regionPart ? regionPart.toUpperCase() : null,
  };
}

/**
 * Synchronously infer a country from timezone or browser locale.
 * Never makes network/GeoIP calls or prompts for location permission.
 */
export function detectCountrySync(): { country: string | null; isUnclear: boolean } {
  if (typeof window === 'undefined') {
    return { country: null, isUnclear: true };
  }

  let timeZone: string;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    timeZone = '';
  }

  if (timeZone && TIMEZONE_TO_COUNTRY[timeZone]) {
    return { country: TIMEZONE_TO_COUNTRY[timeZone], isUnclear: false };
  }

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
      // Do not treat generic default en-US locale as authoritative when timezone didn't match US
      if (language === 'en' && region === 'US') {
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
 * Derive currency from a saved document (preserved untouched), explicit preference,
 * manually chosen country, or locally detected country, falling back to USD.
 */
export function resolveDocumentCurrency(options: ResolveDocumentCurrencyOptions = {}): string {
  const savedCurrency = options.savedDocumentCurrency?.trim();
  if (savedCurrency) {
    return savedCurrency.toUpperCase();
  }

  const preferred = options.preferredCurrency?.trim().toUpperCase();
  if (preferred && isSupportedCurrency(preferred)) {
    return preferred;
  }

  const countryCode =
    options.manualCountryCode?.trim() ||
    options.detectedCountryCode?.trim() ||
    detectCountrySync().country;

  const mapped = getSupportedCurrencyForCountry(countryCode);
  return mapped || DEFAULT_CURRENCY_CODE;
}

/**
 * Synchronously resolve currency from a manually chosen or locally detected country.
 */
export function resolveDetectedCurrencySync(
  options: Omit<ResolveDocumentCurrencyOptions, 'preferredCurrency'> = {}
): { currency: string; needsIpFallback: boolean } {
  return {
    currency: resolveDocumentCurrency(options),
    needsIpFallback: false,
  };
}
