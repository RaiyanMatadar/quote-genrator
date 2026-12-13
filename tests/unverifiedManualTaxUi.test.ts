import { describe, expect, it } from 'vitest';
import { COUNTRY_SUMMARIES, loadCountryProfile } from '../src/data/countries/index';
import { applyCountryProfileToQuote } from '../src/hooks/useQuoteDocument';
import { createDefaultQuote } from '../src/utils/storage';
import {
  getCountryTaxConfig,
  resolveTaxLocationUiState,
} from '../src/utils/resolveCountryTaxConfig';

describe('Manual tax entry configuration for unverified countries', () => {
  it('flags every unverified country with "Manual tax entry" behavior pill and rule badge', async () => {
    const unverifiedSummaries = COUNTRY_SUMMARIES.filter((c) => c.status === 'unverified');
    expect(unverifiedSummaries.length).toBe(128);

    for (const summary of unverifiedSummaries) {
      const profile = await loadCountryProfile(summary.code);
      const cfg = getCountryTaxConfig(summary.code, profile);
      expect(cfg.engine).toBe('universal-fallback');
      expect(cfg.isUnverified).toBe(true);
      expect(cfg.behaviorPill).toBe('Manual tax entry');

      const quote = applyCountryProfileToQuote(createDefaultQuote(profile.defaultCurrency), profile, {
        updateCurrency: true,
      });
      expect(quote.financials.taxes).toEqual([]);
      expect(resolveTaxLocationUiState(cfg, quote).badge).toEqual({
        text: 'Manual tax entry',
        tone: 'neutral',
      });
    }
  });

  it('switches badge to entered manual rate or 0% export while keeping non-unverified no-VAT countries distinct', async () => {
    const aq = await loadCountryProfile('AQ');
    const aqCfg = getCountryTaxConfig('AQ', aq);
    const aqQuote = applyCountryProfileToQuote(createDefaultQuote('USD'), aq, {
      updateCurrency: true,
    });

    const withManualTax = {
      ...aqQuote,
      financials: {
        ...aqQuote.financials,
        taxes: [{ id: 'manual-1', name: 'Local Tax', rate: 12, amount: 0 }],
      },
    };
    expect(resolveTaxLocationUiState(aqCfg, withManualTax).badge).toEqual({
      text: 'Local Tax (12%) applies',
      tone: 'positive',
    });

    const exported = applyCountryProfileToQuote(aqQuote, aq, {
      clientCountryCode: 'INTL',
      taxTreatment: 'cross-border-export-zero-rated',
      updateCurrency: false,
    });
    expect(resolveTaxLocationUiState(aqCfg, exported).badge).toEqual({
      text: '0% Export',
      tone: 'neutral',
    });

    // Verified no-VAT jurisdiction (HK) is not flagged as unverified manual entry
    const hk = await loadCountryProfile('HK');
    const hkCfg = getCountryTaxConfig('HK', hk);
    expect(hkCfg.isUnverified).toBe(false);
    expect(hkCfg.behaviorPill).toBe('Editable tax name, rate & export');
  });
});
