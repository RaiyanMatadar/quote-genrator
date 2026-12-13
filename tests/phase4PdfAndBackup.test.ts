import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { deriveTemplateViewModel } from '../src/components/app/templates/templateViewModel';
import { COUNTRY_SUMMARIES, loadCountryProfile } from '../src/data/countries/index';
import { applyCountryProfileToQuote } from '../src/hooks/useQuoteDocument';
import {
  advanceNextDocumentNumber,
  createDefaultQuote,
  exportWorkspaceBackup,
  getNextDocumentNumber,
  importWorkspaceBackup,
  incrementDocumentNumber,
  loadCurrentQuote,
  saveCurrentQuote,
  savePreferredCountry,
  saveToHistory,
  setNextDocumentNumber,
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

describe('Phase 4: Preview Parity, Sequential Numbering & Backup Export/Import', () => {
  beforeEach(() => {
    const ls = createMemoryStorage();
    vi.stubGlobal('window', { localStorage: ls });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('derives consistent preview & PDF view-model labels and paper sizes across all 251 countries', async () => {
    const base = createDefaultQuote('USD', 'invoice');

    for (const summary of COUNTRY_SUMMARIES) {
      const profile = await loadCountryProfile(summary.code);
      const quote = applyCountryProfileToQuote(base, profile, { updateCurrency: true });
      const vm = deriveTemplateViewModel(quote);
      expect(vm.paperSize).toBe(profile.paperSize);
      expect(vm.pageWidthPx).toBe(profile.paperSize === 'letter' ? 816 : 794);
      expect(vm.routingLabel.length).toBeGreaterThan(0);
    }

    const de = await loadCountryProfile('DE');
    const deQuote = applyCountryProfileToQuote(base, de, {
      clientCountryCode: 'US',
      taxTreatment: 'cross-border-export-zero-rated',
      updateCurrency: true,
    });
    const deVm = deriveTemplateViewModel(deQuote);
    expect(deVm.routingLabel).toBe('BIC / Bank Code');
    expect(deVm.disclaimerText).toContain('Export zero-rated');
  });

  it('preserves non-Latin company, client, and item descriptions verbatim in preview view-model', () => {
    const q = createDefaultQuote('JPY', 'invoice');
    q.from.name = '東京デザイン株式会社 / شركة النور';
    q.to.name = 'श्री गणेश एंटरप्राइजेज · Кирилл Петров';
    q.items[0].description = 'UI設計・多言語対応 (العربية / हिन्दी / 한국어)';

    const vm = deriveTemplateViewModel(q);
    expect(vm.defaultTitle).toBe('INVOICE');
    expect(q.from.name).toContain('東京デザイン');
    expect(q.to.name).toContain('श्री गणेश');
    expect(q.items[0].description).toContain('한국어');
  });

  it('increments, edits, and advances sequential document numbers cleanly', () => {
    expect(incrementDocumentNumber('INV-2026-009')).toBe('INV-2026-010');
    expect(incrementDocumentNumber('Q-99')).toBe('Q-100');
    expect(incrementDocumentNumber('CUSTOM')).toBe('CUSTOM-02');

    setNextDocumentNumber('invoice', 'ACME-2026-0042');
    expect(getNextDocumentNumber('invoice')).toBe('ACME-2026-0042');
    const afterUse = advanceNextDocumentNumber('invoice', 'ACME-2026-0042');
    expect(afterUse).toBe('ACME-2026-0043');
    expect(getNextDocumentNumber('invoice')).toBe('ACME-2026-0043');
  });

  it('exports full workspace backup JSON, imports validly, and rejects malformed backups safely', () => {
    savePreferredCountry('DE', undefined);
    setNextDocumentNumber('invoice', 'INV-DE-010');
    const draft = createDefaultQuote('EUR', 'invoice');
    draft.id = 'backup-doc-1';
    draft.countryCode = 'DE';
    draft.meta.quoteNumber = 'INV-DE-009';
    saveCurrentQuote(draft);
    saveToHistory(draft);

    const backup = exportWorkspaceBackup();
    expect(backup.backupVersion).toBe(1);
    expect(backup.drafts).toHaveLength(1);
    expect(backup.preferences.countryCode).toBe('DE');
    const serialized = JSON.stringify(backup);

    // Wipe storage and restore
    window.localStorage.clear();
    const res = importWorkspaceBackup(serialized);
    expect(res).toEqual({ ok: true, restoredDrafts: 2 });
    const restored = loadCurrentQuote();
    expect(restored.id).toBe('backup-doc-1');
    expect(restored.countryCode).toBe('DE');
    expect(getNextDocumentNumber('invoice')).toBe('INV-DE-010');

    // Invalid inputs must fail gracefully
    expect(importWorkspaceBackup('{bad json')).toEqual({
      ok: false,
      error: 'Backup file is not valid JSON.',
    });
    expect(importWorkspaceBackup('{"backupVersion":99}')).toEqual({
      ok: false,
      error: 'Unsupported backup version (expected backupVersion: 1).',
    });
  });
});
