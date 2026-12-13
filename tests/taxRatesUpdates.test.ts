import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  loadCountryProfile,
  resetCountryProfileCache,
} from '../src/data/countries/index';
import {
  TAX_RATES_PATH,
  applyTaxRateOverrideToProfile,
  loadTaxRatesFromSite,
  parseAndValidateTaxRates,
} from '../src/data/countries/taxRatesLoader';
import type { TaxRatesFile } from '../src/data/countries/taxRatesLoader';
import {
  applyCountryProfileToQuote,
  resolveQuoteUpdate,
} from '../src/hooks/useQuoteDocument';
import { switchQuoteDocumentType } from '../src/utils/documentMode';
import { getCountryTaxConfig, resolveTaxLocationUiState } from '../src/utils/resolveCountryTaxConfig';
import {
  createDefaultQuote,
  exportWorkspaceBackup,
  importWorkspaceBackup,
  migrateLoadedQuote,
} from '../src/utils/storage';
import { computeFinancials } from '../src/utils/calculations';

function readPublicTaxRatesJsonText(): string {
  const filePath = resolve(process.cwd(), 'public', 'tax-rates.json');
  return readFileSync(filePath, 'utf8');
}

describe('Safe tax-rate updates (public/tax-rates.json)', () => {
  beforeEach(() => {
    resetCountryProfileCache();
  });

  it('ships valid public/tax-rates.json for IN, GB, AE, DE, and JP matching built-in values verbatim', async () => {
    const raw: unknown = JSON.parse(readPublicTaxRatesJsonText());
    const parsed = parseAndValidateTaxRates(raw);
    expect(parsed).not.toBeNull();
    const countries = parsed!.countries;

    expect(Object.keys(countries).sort()).toEqual(['AE', 'DE', 'GB', 'IN', 'JP']);

    for (const code of ['IN', 'GB', 'AE', 'DE', 'JP'] as const) {
      const builtIn = await loadCountryProfile(code, { taxRates: null });
      const entry = countries[code];
      const builtInRate = builtIn.defaultTaxes.reduce((sum, t) => sum + t.rate, 0);

      expect(entry.standardRate).toBe(builtInRate);
      expect(entry.effectiveFrom).toBe(builtIn.effectiveFrom);
      expect(entry.sourceUrl).toBe(builtIn.sourceUrl);
      expect(entry.sourceUrl).toMatch(/^https:\/\//);
      expect(entry.lastChecked).toBe(builtIn.lastVerified);
      expect(entry.presets).toEqual(builtIn.taxRatePresets);
      expect(Array.isArray(entry.reducedRates)).toBe(true);
    }
  });

  it('rejects malformed payloads and invalid per-country entries while keeping valid ones', () => {
    expect(parseAndValidateTaxRates(null)).toBeNull();
    expect(parseAndValidateTaxRates([])).toBeNull();
    expect(parseAndValidateTaxRates({})).toBeNull();
    expect(parseAndValidateTaxRates({ countries: [] })).toBeNull();

    const mixed = parseAndValidateTaxRates({
      countries: {
        GB: {
          standardRate: 20,
          effectiveFrom: '2025-01-01',
          sourceUrl: 'https://www.gov.uk/vat-record-keeping/vat-invoices',
          lastChecked: '2026-12-12',
        },
        BAD_RATE: {
          standardRate: -5,
          effectiveFrom: '2025-01-01',
          sourceUrl: 'https://example.com',
          lastChecked: '2026-12-12',
        },
        DE: {
          standardRate: 150,
          effectiveFrom: '2025-01-01',
          sourceUrl: 'https://example.com',
          lastChecked: '2026-12-12',
        },
        FR: {
          standardRate: 20,
          effectiveFrom: '2026-02-30',
          sourceUrl: 'https://example.com',
          lastChecked: '2026-12-12',
        },
        JP: {
          standardRate: 10,
          effectiveFrom: '2023-10-01',
          sourceUrl: 'javascript:alert(1)',
          lastChecked: '2026-12-13',
        },
        AE: {
          standardRate: 5,
          effectiveFrom: '2025-01-01',
          sourceUrl: 'https://tax.gov.ae/en/taxes/Vat/vat.topics/tax.invoices.aspx',
          lastChecked: '2026-12-12',
          presets: [{ id: '', label: 'Bad', rate: 5, taxName: 'VAT' }],
        },
      },
    });

    expect(mixed).not.toBeNull();
    expect(Object.keys(mixed!.countries)).toEqual(['GB']);
  });

  it('only fetches from same-origin /tax-rates.json and falls back to built-in rates on failure', async () => {
    const requestedUrls: string[] = [];

    const failingFetch: typeof fetch = async (input) => {
      requestedUrls.push(String(input));
      return new Response('Not Found', { status: 404 });
    };
    expect(await loadTaxRatesFromSite({ fetcher: failingFetch })).toBeNull();
    expect(requestedUrls).toEqual([TAX_RATES_PATH]);

    const throwingFetch: typeof fetch = async (input) => {
      requestedUrls.push(String(input));
      throw new Error('Network down');
    };
    expect(await loadTaxRatesFromSite({ fetcher: throwingFetch })).toBeNull();

    const invalidJsonFetch: typeof fetch = async () =>
      new Response('{"broken": true}', { status: 200 });
    expect(await loadTaxRatesFromSite({ fetcher: invalidJsonFetch })).toBeNull();

    const validFetch: typeof fetch = async (input) => {
      requestedUrls.push(String(input));
      return new Response(readPublicTaxRatesJsonText(), { status: 200 });
    };
    const loaded = await loadTaxRatesFromSite({ fetcher: validFetch });
    expect(loaded?.countries.GB?.standardRate).toBe(20);
    expect(requestedUrls.every((u) => u === '/tax-rates.json')).toBe(true);

    // Backup rates remain intact when taxRates is null
    const gbFallback = await loadCountryProfile('GB', { taxRates: null });
    expect(gbFallback.defaultTaxes[0].rate).toBe(20);
  });

  it('applies a new rate only from its effectiveFrom date and keeps the old rate until then', async () => {
    const updatedRates: TaxRatesFile = {
      countries: {
        GB: {
          standardRate: 22,
          effectiveFrom: '2027-01-01',
          sourceUrl: 'https://www.gov.uk/vat-record-keeping/vat-invoices',
          lastChecked: '2026-12-14',
          reducedRates: [5],
          presets: [
            { id: 'gb-std', label: 'Standard rate (22%)', rate: 22, taxName: 'VAT', effectiveFrom: '2027-01-01' },
            { id: 'gb-red', label: 'Reduced rate (5%)', rate: 5, taxName: 'VAT (Reduced)', effectiveFrom: '2025-01-01' },
            { id: 'gb-zero', label: 'Zero rate (0%)', rate: 0, taxName: 'VAT (Zero-rated)', isExemptOrZero: true, effectiveFrom: '2025-01-01' },
          ],
        },
        IN: {
          standardRate: 20,
          effectiveFrom: '2027-04-01',
          sourceUrl: 'https://www.cbic.gov.in/entities/cbic-content-mst/Mzc0',
          lastChecked: '2026-12-14',
        },
      },
    };

    // Before GB effective date -> keeps built-in 20%
    const gbBefore = await loadCountryProfile('GB', {
      referenceDate: '2026-12-31',
      taxRates: updatedRates,
    });
    expect(gbBefore.defaultTaxes[0].rate).toBe(20);
    expect(gbBefore.effectiveFrom).toBe('2025-01-01');
    expect(gbBefore.taxRatePresets.find((p) => p.id === 'gb-std')?.rate).toBe(20);

    // On GB effective date -> applies 22% to new documents
    const gbOnDate = await loadCountryProfile('GB', {
      referenceDate: '2027-01-01',
      taxRates: updatedRates,
    });
    expect(gbOnDate.defaultTaxes[0].rate).toBe(22);
    expect(gbOnDate.effectiveFrom).toBe('2027-01-01');
    expect(gbOnDate.lastVerified).toBe('2026-12-14');

    const newGbDoc = applyCountryProfileToQuote(
      createDefaultQuote('GBP', 'invoice', new Date('2027-01-01T00:00:00Z')),
      gbOnDate,
      { updateCurrency: true }
    );
    expect(newGbDoc.financials.taxes[0].rate).toBe(22);

    // India splits updated rate cleanly across CGST+SGST and subRegions only from effectiveFrom
    const inBefore = await loadCountryProfile('IN', {
      referenceDate: '2027-03-31',
      taxRates: updatedRates,
    });
    expect(inBefore.defaultTaxes.map((t) => t.rate)).toEqual([9, 9]);

    const inOnDate = await loadCountryProfile('IN', {
      referenceDate: '2027-04-01',
      taxRates: updatedRates,
    });
    expect(inOnDate.defaultTaxes.map((t) => t.rate)).toEqual([10, 10]);
    expect(inOnDate.subRegions?.[0].taxes.map((t) => t.rate)).toEqual([10, 10]);

    const newInInterDoc = applyCountryProfileToQuote(
      createDefaultQuote('INR', 'tax-invoice', new Date('2027-04-01T00:00:00Z')),
      inOnDate,
      {
        subRegionCode: 'IN-27',
        placeOfSupplyCode: 'IN-29',
        updateCurrency: true,
      }
    );
    expect(newInInterDoc.financials.taxes.map((t) => ({ name: t.name, rate: t.rate }))).toEqual([
      { name: 'IGST', rate: 20 },
    ]);

    // Per-preset effectiveFrom filtering when country entry is already active
    const builtInGb = await loadCountryProfile('GB', { taxRates: null });
    const partialPresetOverride = applyTaxRateOverrideToProfile(
      builtInGb,
      {
        standardRate: 20,
        effectiveFrom: '2025-01-01',
        sourceUrl: 'https://www.gov.uk/vat-record-keeping/vat-invoices',
        lastChecked: '2026-12-14',
        presets: [
          { id: 'gb-std', label: 'Standard rate (20%)', rate: 20, taxName: 'VAT', effectiveFrom: '2025-01-01' },
          { id: 'gb-future', label: 'Upcoming rate (22%)', rate: 22, taxName: 'VAT', effectiveFrom: '2028-01-01' },
        ],
      },
      '2027-06-01'
    );
    expect(partialPresetOverride.taxRatePresets.map((p) => p.id)).toEqual(['gb-std']);
  });

  it('never alters saved documents when rates update in tax-rates.json', async () => {
    // 1. User creates and saves a GB invoice under the old 20% rate
    const oldGbProfile = await loadCountryProfile('GB', { taxRates: null });
    const savedGbDoc = applyCountryProfileToQuote(
      createDefaultQuote('GBP', 'invoice', new Date('2026-12-14T00:00:00Z')),
      oldGbProfile,
      { updateCurrency: true }
    );
    const savedTotal = savedGbDoc.financials.total;
    const savedTaxTotal = savedGbDoc.financials.taxTotal;
    expect(savedGbDoc.financials.taxes[0].rate).toBe(20);

    // 2. Later, tax-rates.json updates GB to 22% effective 2027-01-01
    const updatedRates: TaxRatesFile = {
      countries: {
        GB: {
          standardRate: 22,
          effectiveFrom: '2027-01-01',
          sourceUrl: 'https://www.gov.uk/vat-record-keeping/vat-invoices',
          lastChecked: '2027-01-01',
        },
      },
    };
    const newGbProfile = await loadCountryProfile('GB', {
      referenceDate: '2027-01-02',
      taxRates: updatedRates,
    });
    expect(newGbProfile.defaultTaxes[0].rate).toBe(22);

    // 3. Loading/migrating/editing/switching type on the saved document preserves 20%
    const migrated = migrateLoadedQuote(savedGbDoc);
    expect(migrated.financials.taxes[0].rate).toBe(20);
    expect(migrated.financials.total).toBe(savedTotal);
    expect(migrated.financials.taxTotal).toBe(savedTaxTotal);

    const switchedType = switchQuoteDocumentType(migrated, 'tax-invoice');
    expect(switchedType.financials.taxes[0].rate).toBe(20);
    expect(switchedType.financials.total).toBe(savedTotal);

    const editedItems = migrated.items.map((item, idx) =>
      idx === 0 ? { ...item, rate: 2000, amount: 2000 } : item
    );
    const editedFinancials = computeFinancials(
      editedItems,
      migrated.financials.discountType,
      migrated.financials.discountValue,
      migrated.financials.taxes,
      migrated.financials.shipping,
      migrated.financials.amountPaid,
      migrated.currency
    );
    const { quote: afterEdit } = resolveQuoteUpdate(
      migrated,
      { ...migrated, items: editedItems, financials: editedFinancials },
      newGbProfile
    );
    expect(afterEdit.financials.taxes[0].rate).toBe(20);
    expect(afterEdit.taxRulesSnapshot?.taxesApplied[0].rate).toBe(20);

    // TaxLocationCard badge reflects the saved document's 20% snapshot rather than 22%
    const cfg = getCountryTaxConfig('GB', newGbProfile);
    const uiState = resolveTaxLocationUiState(cfg, migrated);
    expect(uiState.badge.text).toContain('20%');

    // Backup round-trip keeps the saved 20% document untouched (even in Node without localStorage)
    const backup = exportWorkspaceBackup();
    expect(backup.backupVersion).toBe(1);
    const importWithoutStorage = importWorkspaceBackup(JSON.stringify(backup));
    expect(importWithoutStorage.ok).toBe(false);

    // Meanwhile a brand-new document created on 2027-01-02 gets 22%
    const brandNewGbDoc = applyCountryProfileToQuote(
      createDefaultQuote('GBP', 'invoice', new Date('2027-01-02T00:00:00Z')),
      newGbProfile,
      { updateCurrency: true }
    );
    expect(brandNewGbDoc.financials.taxes[0].rate).toBe(22);
    expect(brandNewGbDoc.financials.total).toBeGreaterThan(savedTotal);
  });
});
