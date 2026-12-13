import { isSupportedCurrency } from '../data/currencies';
import {
  COUNTRY_TO_CURRENCY,
  DEFAULT_CURRENCY_CODE,
  LANGUAGE_TO_COUNTRY,
  TIMEZONE_TO_COUNTRY,
} from '../data/countryCurrencies';

const GEO_CACHE_KEY = 'quote_geo_country_cache';
const GEO_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface GeoCacheEntry {
  country: string;
  timestamp: number;
}

let inFlightIpCountryPromise: Promise<string | null> | null = null;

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

/**
 * Read cached IP-detected country code from localStorage if still within TTL.
 */
export function getCachedGeoCountry(): string | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = localStorage.getItem(GEO_CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const { country, timestamp } = parsed as Partial<GeoCacheEntry>;
    if (
      typeof country === 'string' &&
      /^[A-Z]{2}$/.test(country.trim().toUpperCase()) &&
      typeof timestamp === 'number' &&
      Date.now() - timestamp < GEO_CACHE_TTL_MS
    ) {
      return country.trim().toUpperCase();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Persist IP-detected country code in localStorage to avoid repeated geolocation API calls.
 */
export function cacheGeoCountry(countryCode: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  const normalized = countryCode.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized)) return;
  try {
    const entry: GeoCacheEntry = {
      country: normalized,
      timestamp: Date.now(),
    };
    localStorage.setItem(GEO_CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage quota or private-mode errors
  }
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
 * Synchronously infer a fallback country from timezone or browser locale.
 * Never prompts for location permission.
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

function isLocalhost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
  accept: string
): Promise<Response> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    return await fetch(url, {
      method: 'GET',
      signal: controller?.signal,
      headers: { Accept: accept },
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function extractCountryField(payload: unknown, field: 'country_code' | 'country'): string | null {
  if (!payload || typeof payload !== 'object' || !(field in payload)) return null;
  const value =
    field === 'country_code'
      ? (payload as { country_code?: unknown }).country_code
      : (payload as { country?: unknown }).country;
  return typeof value === 'string' ? value : null;
}

/**
 * IP-based country detection with persistent caching, in-flight deduplication,
 * and multi-provider fallback. Never requests browser GPS/location permission.
 */
export async function detectCountryByIp(timeoutMs: number = 2500): Promise<string | null> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return null;
  }

  const cached = getCachedGeoCountry();
  if (cached) {
    return cached;
  }

  if (inFlightIpCountryPromise) {
    return inFlightIpCountryPromise;
  }

  inFlightIpCountryPromise = (async () => {
    // 1. Same-origin Cloudflare edge trace in production (zero external API call)
    if (!isLocalhost()) {
      try {
        const res = await fetchWithTimeout('/cdn-cgi/trace', timeoutMs, 'text/plain');
        if (res.ok) {
          const text = await res.text();
          const match = text.match(/^loc=([A-Z]{2})$/m);
          if (match?.[1] && match[1] !== 'XX' && match[1] !== 'T1') {
            cacheGeoCountry(match[1]);
            return match[1];
          }
        }
      } catch {
        // Fall through to external IP geolocation endpoints
      }
    }

    // 2. Reliable HTTPS GeoIP JSON endpoints (ordered by availability & rate limits)
    const endpoints = [
      { url: 'https://api.country.is/', field: 'country' as const },
      { url: 'https://get.geojs.io/v1/ip/country.json', field: 'country' as const },
      { url: 'https://ipapi.co/json/', field: 'country_code' as const },
    ];

    for (const ep of endpoints) {
      try {
        const res = await fetchWithTimeout(ep.url, timeoutMs, 'application/json');
        if (!res.ok) continue;
        const data: unknown = await res.json();
        const rawCountry = extractCountryField(data, ep.field);
        if (rawCountry && /^[a-zA-Z]{2}$/.test(rawCountry.trim())) {
          const normalized = rawCountry.trim().toUpperCase();
          if (normalized !== 'XX' && normalized !== 'ZZ') {
            cacheGeoCountry(normalized);
            return normalized;
          }
        }
      } catch {
        // Fall through to the next endpoint.
      }
    }

    return null;
  })();

  try {
    return await inFlightIpCountryPromise;
  } finally {
    inFlightIpCountryPromise = null;
  }
}

/**
 * Resolve an immediate initial currency synchronously (cached IP country -> timezone/locale -> USD),
 * indicating whether a fresh IP lookup should run in the background.
 */
export function resolveDetectedCurrencySync(): { currency: string; needsIpFallback: boolean } {
  const cachedCountry = getCachedGeoCountry();
  if (cachedCountry) {
    const mapped = getSupportedCurrencyForCountry(cachedCountry);
    return {
      currency: mapped || DEFAULT_CURRENCY_CODE,
      needsIpFallback: false,
    };
  }

  const { country } = detectCountrySync();
  const mapped = country ? getSupportedCurrencyForCountry(country) : null;
  return {
    currency: mapped || DEFAULT_CURRENCY_CODE,
    needsIpFallback: false,
  };
}

/**
 * Resolve currency via IP-based geolocation, falling back cleanly to timezone/locale or USD.
 */
export async function resolveDetectedCurrencyAsync(): Promise<string> {
  const ipCountry = await detectCountryByIp();
  if (ipCountry) {
    const mapped = getSupportedCurrencyForCountry(ipCountry);
    if (mapped) return mapped;
  }

  const { country } = detectCountrySync();
  const fallbackMapped = country ? getSupportedCurrencyForCountry(country) : null;
  return fallbackMapped || DEFAULT_CURRENCY_CODE;
}
