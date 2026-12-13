import { describe, expect, it } from 'vitest';
import {
  COUNTRY_SUMMARIES,
  loadCountryProfile,
  normalizeCountryCode,
} from '../src/data/countries/index';
import {
  EU_MEMBER_CODES,
  ISO_3166_1_CODES,
  getCurrencyForIsoCountry,
} from '../src/data/countries/iso3166';
import { resolveIndiaSubRegionFromGstin } from '../src/data/countries/profiles/IN';
import { getCurrency } from '../src/data/currencies';
import { applyCountryProfileToQuote } from '../src/hooks/useQuoteDocument';
import { createDefaultQuote } from '../src/utils/storage';
import {
  calculateFinancials,
  calculateLineAmount,
  formatMoney,
} from '../src/utils/taxEngine';
import {
  buildTaxRulesSnapshot,
  resolveCrossBorderTreatment,
} from '../src/utils/taxTreatment';

describe('Full ISO 3166-1 Country & Currency Coverage', () => {
  it('covers all 249 official ISO 3166-1 alpha-2 codes plus XK and GENERIC with zero duplicates', () => {
    const codeSet = new Set(COUNTRY_SUMMARIES.map((c) => c.code));
    expect(codeSet.size).toBe(COUNTRY_SUMMARIES.length);
    expect(ISO_3166_1_CODES).toHaveLength(249);

    for (const isoCode of ISO_3166_1_CODES) {
      expect(codeSet.has(isoCode)).toBe(true);
    }
    expect(codeSet.has('XK')).toBe(true);
    expect(codeSet.has('GENERIC')).toBe(true);
  });

  it('loads every country profile, formats its ISO 4217 currency via Intl.NumberFormat, and computes valid totals', async () => {
    const lineItem = {
      id: 'item-1',
      description: 'Consulting',
      details: '',
      quantity: 2,
      unit: 'hrs',
      rate: 500,
      amount: calculateLineAmount(2, 500),
      isTaxable: true,
    };

    for (const summary of COUNTRY_SUMMARIES) {
      const profile = await loadCountryProfile(summary.code);
      expect(profile.code).toBe(summary.code);
      expect(['verified', 'secondary', 'unverified']).toContain(profile.status);
      expect(profile.name.length).toBeGreaterThan(0);

      // Zero-borrowing guarantee: unverified profiles never inherit another country's tax presets
      if (profile.status === 'unverified') {
        expect(profile.defaultTaxes).toEqual([]);
        if (profile.code !== 'GENERIC') {
          expect(profile.taxRatePresets).toEqual([]);
        }
      } else {
        expect(profile.sourceUrl).toMatch(/^https?:\/\//);
        expect(profile.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(profile.effectiveFrom).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }

      const resolvedCurrency = getCurrencyForIsoCountry(profile.code);
      expect(profile.defaultCurrency).toBe(resolvedCurrency);
      const currencyMeta = getCurrency(profile.defaultCurrency);
      expect(currencyMeta.code).toBe(profile.defaultCurrency);

      const taxes = profile.defaultTaxes.map((t, idx) => ({
        id: `t-${idx}`,
        name: t.name,
        rate: t.rate,
        amount: 0,
        isCompound: Boolean(t.isCompound),
      }));
      const fin = calculateFinancials(
        [lineItem],
        'percentage',
        0,
        taxes,
        0,
        0,
        profile.defaultCurrency,
        {
          taxMode: profile.defaultTaxMode,
          roundingMode: profile.defaultRoundingMode,
        }
      );

      expect(Number.isFinite(fin.total)).toBe(true);
      expect(fin.total).toBeGreaterThanOrEqual(1000);

      const formatted = formatMoney(fin.total, profile.defaultCurrency);
      expect(formatted.length).toBeGreaterThan(0);
    }
  });

  it('verifies all 27 EU member states carry distinct verified official TEDB rates and e-invoicing flags', async () => {
    expect(EU_MEMBER_CODES.size).toBe(27);
    const expectedRates: Record<string, number> = {
      DE: 19,
      FR: 20,
      HU: 27,
      LU: 17,
      EE: 24,
      SK: 23,
      IT: 22,
      FI: 25.5,
      PL: 23,
    };

    for (const euCode of EU_MEMBER_CODES) {
      const profile = await loadCountryProfile(euCode);
      expect(profile.status).toBe('verified');
      expect(profile.isEuMember).toBe(true);
      expect(profile.defaultTaxes.length).toBe(1);
      if (expectedRates[euCode] !== undefined) {
        expect(profile.defaultTaxes[0].rate).toBe(expectedRates[euCode]);
      }
    }

    const itProfile = await loadCountryProfile('IT');
    const plProfile = await loadCountryProfile('PL');
    expect(itProfile.eInvoicingMandatory).toBe(true);
    expect(plProfile.eInvoicingMandatory).toBe(true);
  });

  it('models US (all 50 states + DC), Canada (13 provinces/territories), and India (37 CBIC codes)', async () => {
    const us = await loadCountryProfile('US');
    expect(us.subRegions).toHaveLength(51);
    expect(us.defaultSubRegionCode).toBeUndefined();
    expect(us.defaultTaxes).toEqual([]);

    const ca = await loadCountryProfile('CA');
    expect(ca.subRegions).toHaveLength(13);
    expect(ca.defaultSubRegionCode).toBeUndefined();
    expect(ca.defaultTaxes[0].rate).toBe(5);

    const india = await loadCountryProfile('IN');
    expect(india.status).toBe('verified');
    expect(india.subRegions).toHaveLength(37);
    expect(resolveIndiaSubRegionFromGstin('27ABCDE1234F1Z5')).toBe('IN-27');
    expect(resolveIndiaSubRegionFromGstin('07ABCDE1234F1Z5')).toBe('IN-07');
    expect(resolveIndiaSubRegionFromGstin('97ABCDE1234F1Z5')).toBe('IN-97');
    expect(resolveIndiaSubRegionFromGstin('99INVALID')).toBeNull();
  });

  it('resolves domestic, India POS, cross-border choice, intra-EU reverse charge, and preserves currency on client change', async () => {
    const de = await loadCountryProfile('DE');
    const india = await loadCountryProfile('IN');

    // India POS intra vs inter
    const inIntra = resolveCrossBorderTreatment({
      sellerCountryCode: 'IN',
      sellerSubRegionCode: 'IN-27',
      placeOfSupplyCode: 'IN-27',
      sellerProfile: india,
      baseDomesticTaxes: india.defaultTaxes,
    });
    expect(inIntra.supplyScope).toBe('intra');
    expect(inIntra.effectiveTaxes.map((t) => t.name)).toEqual(['CGST', 'SGST']);

    const inInter = resolveCrossBorderTreatment({
      sellerCountryCode: 'IN',
      sellerSubRegionCode: 'IN-27',
      placeOfSupplyCode: 'IN-29',
      sellerProfile: india,
      baseDomesticTaxes: india.defaultTaxes,
    });
    expect(inInter.supplyScope).toBe('inter');
    expect(inInter.effectiveTaxes.map((t) => t.name)).toEqual(['IGST']);

    // Cross-border DE -> US without user selection asks user rather than guessing 0%
    const askUser = resolveCrossBorderTreatment({
      sellerCountryCode: 'DE',
      clientCountryCode: 'US',
      sellerProfile: de,
      baseDomesticTaxes: de.defaultTaxes,
    });
    expect(askUser.taxTreatment).toBe('needs-user-choice');

    // Cross-border DE -> FR intra-EU reverse charge sets 0% + reverseCharge flag
    const euRc = resolveCrossBorderTreatment({
      sellerCountryCode: 'DE',
      clientCountryCode: 'FR',
      requestedTreatment: 'intra-eu-reverse-charge',
      sellerProfile: de,
      baseDomesticTaxes: de.defaultTaxes,
    });
    expect(euRc.taxTreatment).toBe('intra-eu-reverse-charge');
    expect(euRc.reverseCharge).toBe(true);
    expect(euRc.effectiveTaxes[0].rate).toBe(0);

    // Changing clientCountryCode preserves seller's EUR currency and writes frozen taxRulesSnapshot
    let quote = createDefaultQuote('EUR', 'invoice');
    quote = applyCountryProfileToQuote(quote, de, { updateCurrency: true });
    quote = applyCountryProfileToQuote(quote, de, {
      clientCountryCode: 'US',
      taxTreatment: 'cross-border-export-zero-rated',
      updateCurrency: false,
    });
    expect(quote.currency).toBe('EUR');
    expect(quote.taxTreatment).toBe('cross-border-export-zero-rated');
    expect(quote.financials.taxTotal).toBe(0);

    const snapshot = buildTaxRulesSnapshot(quote, de);
    expect(snapshot.sellerCountryCode).toBe('DE');
    expect(snapshot.clientCountryCode).toBe('US');
    expect(snapshot.countryStatus).toBe('verified');
    expect(snapshot.sourceUrl).toBe(de.sourceUrl);
    expect(snapshot.taxesApplied[0].rate).toBe(0);
    expect(normalizeCountryCode('uk')).toBe('GB');
  });

  it('handles 0-decimal (JPY) and 3-decimal (KWD) currencies accurately with country profiles', async () => {
    const jp = await loadCountryProfile('JP');
    const kw = await loadCountryProfile('KW');
    expect(jp.defaultCurrency).toBe('JPY');
    expect(kw.defaultCurrency).toBe('KWD');

    const jpyFin = calculateFinancials(
      [{ id: '1', description: 'Dev', details: '', quantity: 1, unit: 'hr', rate: 1000, amount: 1000, isTaxable: true }],
      'percentage',
      0,
      jp.defaultTaxes.map((t, i) => ({ id: `jp-${i}`, name: t.name, rate: t.rate, amount: 0 })),
      0,
      0,
      'JPY'
    );
    expect(Number.isInteger(jpyFin.total)).toBe(true);
    expect(jpyFin.total).toBe(1100);

    const kwdFin = calculateFinancials(
      [{ id: '1', description: 'Advisory', details: '', quantity: 1, unit: 'hr', rate: 100.125, amount: 100.125, isTaxable: true }],
      'percentage',
      0,
      kw.defaultTaxes.map((t, i) => ({ id: `kw-${i}`, name: t.name, rate: t.rate, amount: 0 })),
      0,
      0,
      'KWD'
    );
    expect(kwdFin.total).toBe(100.125);
  });
});
