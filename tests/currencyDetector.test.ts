import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  detectCountrySync,
  getSupportedCurrencyForCountry,
  resolveDetectedCurrencySync,
  resolveDocumentCurrency,
} from '../src/utils/currencyDetector';
import {
  createDefaultQuote,
  loadCurrentQuote,
  saveCurrentQuote,
  savePreferredCountry,
  savePreferredCurrency,
} from '../src/utils/storage';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('currencyDetector (no GeoIP, country-derived, preserves saved documents)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('removes all GeoIP network/cache calls and never invokes fetch', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const source = fs.readFileSync(
      path.resolve(process.cwd(), 'src/utils/currencyDetector.ts'),
      'utf8'
    );
    expect(source).not.toMatch(/\bfetch\b|detectCountryByIp|cdn-cgi\/trace|api\.country\.is|geojs\.io|ipapi\.co/);

    const res = resolveDetectedCurrencySync({ detectedCountryCode: 'GB' });
    expect(res).toEqual({ currency: 'GBP', needsIpFallback: false });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('derives currency from the locally detected country (timezone/locale) without network calls', () => {
    const realTokyoDtf = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo' });
    const dtfSpy = vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(() => realTokyoDtf);

    vi.stubGlobal('window', {});
    vi.stubGlobal('navigator', { languages: ['en-US'], language: 'en-US' });

    expect(detectCountrySync()).toEqual({ country: 'JP', isUnclear: false });
    expect(resolveDetectedCurrencySync()).toEqual({ currency: 'JPY', needsIpFallback: false });
    expect(getSupportedCurrencyForCountry('DE')).toBe('EUR');
    expect(getSupportedCurrencyForCountry('ZZ')).toBeNull();
    dtfSpy.mockRestore();
  });

  it('prefers manually chosen country over detected country when deriving currency', () => {
    expect(
      resolveDocumentCurrency({
        manualCountryCode: 'AE',
        detectedCountryCode: 'IN',
      })
    ).toBe('AED');

    expect(
      resolveDetectedCurrencySync({
        manualCountryCode: 'CA',
        detectedCountryCode: 'GB',
      })
    ).toEqual({ currency: 'CAD', needsIpFallback: false });
  });

  it('never changes the currency of saved documents', () => {
    expect(
      resolveDocumentCurrency({
        savedDocumentCurrency: 'CHF',
        preferredCurrency: 'EUR',
        manualCountryCode: 'GB',
        detectedCountryCode: 'IN',
      })
    ).toBe('CHF');

    const ls = createMemoryStorage();
    vi.stubGlobal('window', { localStorage: ls });

    const savedQuote = createDefaultQuote('JPY', 'invoice');
    savedQuote.id = 'saved-doc-jpy';
    savedQuote.countryCode = 'JP';
    saveCurrentQuote(savedQuote);

    // Changing preferred country/currency afterward must not alter the saved document's currency
    savePreferredCountry('GB');
    savePreferredCurrency('GBP');

    const loaded = loadCurrentQuote();
    expect(loaded.id).toBe('saved-doc-jpy');
    expect(loaded.currency).toBe('JPY');
  });
});
