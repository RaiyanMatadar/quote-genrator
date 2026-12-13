import { describe, expect, it } from 'vitest';
import { loadCountryProfile } from '../src/data/countries/index';
import {
  applyCountryProfileToQuote,
  resolveQuoteUpdate,
} from '../src/hooks/useQuoteDocument';
import { createDefaultQuote } from '../src/utils/storage';
import { computeFinancials } from '../src/utils/calculations';

describe('useQuoteDocument updateQuote() taxRulesSnapshot behavior', () => {
  it('does not refresh taxRulesSnapshot on ordinary edits (items, financials, metadata)', async () => {
    const gb = await loadCountryProfile('GB');
    const base = createDefaultQuote('GBP', 'invoice');
    const savedDoc = applyCountryProfileToQuote(base, gb, { updateCurrency: true });

    // Simulate an older historical snapshot from an earlier rate/verification date
    const frozenSnapshot = {
      snapshotVersion: 1,
      capturedAt: '2024-05-01T10:00:00.000Z',
      sellerCountryCode: 'GB',
      clientCountryCode: 'GB',
      taxTreatment: 'domestic' as const,
      countryStatus: 'verified' as const,
      taxSystemName: 'UK VAT (Historical)',
      sourceName: 'HMRC Archive',
      sourceUrl: 'https://www.gov.uk/vat-rates-archive',
      lastVerified: '2024-05-01',
      effectiveFrom: '2020-01-01',
      taxMode: 'exclusive' as const,
      roundingMode: 'per-invoice' as const,
      reverseCharge: false,
      taxesApplied: [{ name: 'VAT (Legacy)', rate: 17.5, isCompound: false }],
    };

    const historicalQuote = {
      ...savedDoc,
      financials: computeFinancials(
        savedDoc.items,
        savedDoc.financials.discountType,
        savedDoc.financials.discountValue,
        [{ id: 'tax-legacy', name: 'VAT (Legacy)', rate: 17.5, amount: 0 }],
        savedDoc.financials.shipping,
        savedDoc.financials.amountPaid,
        'GBP'
      ),
      taxRulesSnapshot: frozenSnapshot,
    };

    // Ordinary edit: change line item rate and discount (produces new financials object)
    const editedItems = historicalQuote.items.map((item, idx) =>
      idx === 0 ? { ...item, rate: 2500, amount: 2500 } : item
    );
    const editedFinancials = computeFinancials(
      editedItems,
      'percentage',
      10,
      historicalQuote.financials.taxes,
      50,
      0,
      'GBP'
    );
    const editedQuote = {
      ...historicalQuote,
      meta: { ...historicalQuote.meta, quoteNumber: 'INV-2024-099' },
      items: editedItems,
      financials: editedFinancials,
    };

    const { quote: afterUpdate } = resolveQuoteUpdate(historicalQuote, editedQuote, gb);
    expect(afterUpdate.taxRulesSnapshot).toBe(frozenSnapshot);
    expect(afterUpdate.taxRulesSnapshot?.lastVerified).toBe('2024-05-01');
    expect(afterUpdate.taxRulesSnapshot?.taxesApplied).toEqual([
      { name: 'VAT (Legacy)', rate: 17.5, isCompound: false },
    ]);
  });

  it('does not synthesize taxRulesSnapshot on ordinary edits when an older quote lacks one', async () => {
    const de = await loadCountryProfile('DE');
    const legacyQuote = createDefaultQuote('EUR', 'invoice');
    legacyQuote.countryCode = 'DE';
    delete legacyQuote.taxRulesSnapshot;

    const editedQuote = {
      ...legacyQuote,
      financials: computeFinancials(
        legacyQuote.items,
        'fixed',
        100,
        legacyQuote.financials.taxes,
        0,
        0,
        'EUR'
      ),
    };

    const { quote: afterUpdate } = resolveQuoteUpdate(legacyQuote, editedQuote, de);
    expect(afterUpdate.taxRulesSnapshot).toBeUndefined();
  });

  it('replaces taxRulesSnapshot only when tax rules are deliberately re-applied', async () => {
    const gb = await loadCountryProfile('GB');
    const de = await loadCountryProfile('DE');
    const base = createDefaultQuote('GBP', 'invoice');
    const initial = applyCountryProfileToQuote(base, gb, { updateCurrency: true });

    const frozenSnapshot = {
      ...initial.taxRulesSnapshot!,
      capturedAt: '2024-05-01T10:00:00.000Z',
      lastVerified: '2024-05-01',
    };
    const withOldSnapshot = { ...initial, taxRulesSnapshot: frozenSnapshot };

    // Deliberately re-applying country tax rules refreshes the snapshot
    const reapplied = applyCountryProfileToQuote(withOldSnapshot, de, { updateCurrency: true });
    expect(reapplied.taxRulesSnapshot).not.toBe(frozenSnapshot);
    expect(reapplied.taxRulesSnapshot?.sellerCountryCode).toBe('DE');
    expect(reapplied.taxRulesSnapshot?.lastVerified).toBe(de.lastVerified);
    expect(reapplied.taxRulesSnapshot?.taxesApplied).toEqual([
      { name: 'VAT', rate: 19, isCompound: false },
    ]);
  });
});
