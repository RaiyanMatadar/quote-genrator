import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadCountryProfile, normalizeCountryCode } from '../src/data/countries/index';
import { computeFinancials } from '../src/utils/calculations';
import {
  createDefaultQuote,
  loadCurrentQuote,
  loadQuoteFromHistory,
  migrateLoadedQuote,
  saveCurrentQuote,
  saveToHistory,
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

describe('normalizeCountryCode() EU -> GENERIC without altering saved documents', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('maps EU to GENERIC instead of DE while keeping valid ISO codes and UK -> GB', async () => {
    expect(normalizeCountryCode('EU')).toBe('GENERIC');
    expect(normalizeCountryCode('eu')).toBe('GENERIC');
    expect(normalizeCountryCode(' eu ')).toBe('GENERIC');
    expect(normalizeCountryCode('UK')).toBe('GB');
    expect(normalizeCountryCode('DE')).toBe('DE');
    expect(normalizeCountryCode('')).toBe('GENERIC');

    const euLoaded = await loadCountryProfile('EU');
    expect(euLoaded.code).toBe('GENERIC');
    expect(euLoaded.defaultTaxes).toEqual([]);
  });

  it('does not alter saved documents that already have countryCode EU or DE', () => {
    const ls = createMemoryStorage();
    vi.stubGlobal('window', { localStorage: ls });

    const savedEuDoc = createDefaultQuote('EUR', 'invoice');
    savedEuDoc.id = 'legacy-eu-doc';
    savedEuDoc.countryCode = 'EU';
    savedEuDoc.financials = computeFinancials(
      savedEuDoc.items,
      'percentage',
      0,
      [{ id: 'tax-eu', name: 'EU VAT', rate: 21, amount: 0 }],
      0,
      0,
      'EUR'
    );

    saveCurrentQuote(savedEuDoc);
    saveToHistory(savedEuDoc);

    const loadedCurrent = loadCurrentQuote();
    const loadedHistory = loadQuoteFromHistory('legacy-eu-doc');
    const migrated = migrateLoadedQuote(savedEuDoc);

    for (const doc of [loadedCurrent, loadedHistory, migrated]) {
      expect(doc).not.toBeNull();
      expect(doc?.countryCode).toBe('EU');
      expect(doc?.currency).toBe('EUR');
      expect(doc?.financials.taxes).toEqual([
        { id: 'tax-eu', name: 'EU VAT', rate: 21, amount: 1102.5 },
      ]);
      expect(doc?.financials.total).toBe(7102.5);
    }
  });
});
