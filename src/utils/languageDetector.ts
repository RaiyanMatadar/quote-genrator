import { SUPPORTED_LANGUAGES } from '../data/translations';

export const DEFAULT_SITE_LANGUAGE = 'en';
export const SITE_LANGUAGE_STORAGE_KEY = 'site_language';

const SUPPORTED_LANGUAGE_CODES = new Set(SUPPORTED_LANGUAGES.map((lang) => lang.code.toLowerCase()));

/**
 * Normalize a BCP-47 locale tag (e.g. "fr-FR", "zh-Hans-CN", "ar_AE") to a supported site language code,
 * or null if unsupported.
 */
export function normalizeSupportedLanguage(tag: string | null | undefined): string | null {
  if (!tag) return null;
  const trimmed = tag.trim().toLowerCase();
  if (!trimmed) return null;

  if (SUPPORTED_LANGUAGE_CODES.has(trimmed)) {
    return trimmed;
  }

  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Locale === 'function') {
      const primary = new Intl.Locale(trimmed).language.toLowerCase();
      if (SUPPORTED_LANGUAGE_CODES.has(primary)) {
        return primary;
      }
    }
  } catch {
    // Fall back to string splitting for non-standard tags.
  }

  const primary = trimmed.replace(/_/g, '-').split('-')[0] || '';
  return SUPPORTED_LANGUAGE_CODES.has(primary) ? primary : null;
}

export function isSupportedSiteLanguage(code: string | null | undefined): boolean {
  return normalizeSupportedLanguage(code) !== null;
}

/**
 * Detect the preferred supported language from the browser's navigator language preferences.
 * Never writes to storage so explicit user selection remains distinct from auto-detection.
 */
export function detectBrowserLanguage(): string {
  if (typeof navigator === 'undefined') {
    return DEFAULT_SITE_LANGUAGE;
  }

  const candidates: string[] = [];
  if (navigator.languages) {
    for (const lang of navigator.languages) {
      candidates.push(lang);
    }
  }
  if (navigator.language) {
    candidates.push(navigator.language);
  }

  for (const tag of candidates) {
    const matched = normalizeSupportedLanguage(tag);
    if (matched) {
      return matched;
    }
  }

  return DEFAULT_SITE_LANGUAGE;
}

/**
 * Resolve initial website language: explicit localStorage preference -> browser language -> "en".
 */
export function resolveInitialSiteLanguage(): string {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const stored = localStorage.getItem(SITE_LANGUAGE_STORAGE_KEY);
      const matched = normalizeSupportedLanguage(stored);
      if (matched) {
        return matched;
      }
    } catch {
      // Ignore storage access errors in restricted browsing modes.
    }
  }

  return detectBrowserLanguage();
}
