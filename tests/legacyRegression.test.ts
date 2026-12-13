import { describe, expect, it } from 'vitest';
import { computeFinancials, calculateLineAmount } from '../src/utils/calculations';
import { createDefaultQuote, migrateLoadedQuote } from '../src/utils/storage';
import type { LineItem, QuoteData } from '../src/types/quote';

/**
 * Frozen baseline regression totals for old/legacy documents captured BEFORE
 * Phase 2 calculation changes (seller/client/place-of-supply/snapshot).
 * Old documents MUST continue to open and produce exact identical totals.
 */
describe('Legacy Document Calculation Regression Suite', () => {
  it('preserves exact default seeded quote totals (USD, 5% disc, manual tax, and 10% tax math)', () => {
    const q = createDefaultQuote('USD', 'quotation', new Date('2026-11-24T00:00:00Z'));
    // Default items: 1850 (taxable) + 3400 (taxable) + 750 (non-taxable) = 6000 subtotal
    // 5% disc = 300 -> no invented default tax -> total = 5700
    expect(q.countryCode).toBe('GENERIC');
    expect(q.subRegionCode).toBeUndefined();
    expect(q.financials.subtotal).toBe(6000);
    expect(q.financials.discountAmount).toBe(300);
    expect(q.financials.taxes).toEqual([]);
    expect(q.financials.total).toBe(5700);
    expect(q.financials.balanceDue).toBe(5700);

    // Legacy 10% calculation baseline on the same items: taxable 5250 * 0.95 = 4987.50 -> 10% tax = 498.75 -> total = 6198.75
    const taxedFin = computeFinancials(
      q.items,
      'percentage',
      5,
      [{ id: 'tax-1', name: 'Tax / VAT', rate: 10, amount: 0 }],
      0,
      0,
      'USD'
    );
    expect(taxedFin.taxes[0].amount).toBe(498.75);
    expect(taxedFin.total).toBe(6198.75);
    expect(taxedFin.balanceDue).toBe(6198.75);
  });

  it('preserves exact legacy draft totals without countryCode/taxMode/roundingMode/snapshot fields', () => {
    const legacyItems: LineItem[] = [
      {
        id: 'old-1',
        description: 'Website Design',
        details: '',
        quantity: 2,
        unit: 'hrs',
        rate: 125.5,
        amount: calculateLineAmount(2, 125.5, 'USD'),
        isTaxable: true,
      },
      {
        id: 'old-2',
        description: 'Domain Registration',
        details: '',
        quantity: 1,
        unit: 'yr',
        rate: 20,
        amount: 20,
        isTaxable: false,
      },
    ];

    const frozenFin = computeFinancials(
      legacyItems,
      'fixed',
      25,
      [{ id: 'tax-old', name: 'Sales Tax', rate: 8.25, amount: 0 }],
      12.5,
      100,
      'USD'
    );

    expect(frozenFin.subtotal).toBe(271);
    expect(frozenFin.discountAmount).toBe(25);
    expect(frozenFin.taxes[0].amount).toBe(18.8);
    expect(frozenFin.total).toBe(277.3);
    expect(frozenFin.balanceDue).toBe(177.3);

    const rawLegacyQuote: QuoteData = {
      ...createDefaultQuote('USD', 'invoice'),
      documentType: 'invoice',
      countryCode: undefined,
      subRegionCode: undefined,
      paperSize: undefined,
      dateFormat: undefined,
      items: legacyItems,
      financials: {
        ...frozenFin,
        taxMode: undefined,
        roundingMode: undefined,
      },
    };

    const migrated = migrateLoadedQuote(rawLegacyQuote);
    const recomputed = computeFinancials(
      migrated.items,
      migrated.financials.discountType,
      migrated.financials.discountValue,
      migrated.financials.taxes,
      migrated.financials.shipping,
      migrated.financials.amountPaid,
      migrated.currency
    );

    expect(recomputed.total).toBe(277.3);
    expect(recomputed.balanceDue).toBe(177.3);
    expect(recomputed.taxes[0].amount).toBe(18.8);
  });

  it('preserves 0-decimal (JPY) and 3-decimal (KWD) rounding baselines', () => {
    const jpyFin = computeFinancials(
      [{ id: 'j1', description: 'Consulting', quantity: 3, rate: 333, amount: 999, isTaxable: true }],
      'percentage',
      0,
      [{ id: 'j-tax', name: 'Consumption Tax', rate: 10, amount: 0 }],
      0,
      0,
      'JPY'
    );
    expect(jpyFin.taxes[0].amount).toBe(100);
    expect(jpyFin.total).toBe(1099);

    const kwdFin = computeFinancials(
      [{ id: 'k1', description: 'Audit', quantity: 1, rate: 100.125, amount: 100.125, isTaxable: true }],
      'percentage',
      0,
      [{ id: 'k-tax', name: 'Tax', rate: 5, amount: 0 }],
      0,
      0,
      'KWD'
    );
    expect(kwdFin.taxes[0].amount).toBe(5.006);
    expect(kwdFin.total).toBe(105.131);
  });
});
