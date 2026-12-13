import { describe, expect, it } from 'vitest';
import { loadCountryProfile } from '../src/data/countries/index';
import { createDefaultQuote } from '../src/utils/storage';
import { resolveCrossBorderTreatment } from '../src/utils/taxTreatment';

describe('No invented tax defaults (taxTreatment.ts & storage.ts)', () => {
  it('leaves India tax manual when baseDomesticTaxes is empty instead of inventing 18%', async () => {
    const india = await loadCountryProfile('IN');
    const res = resolveCrossBorderTreatment({
      sellerCountryCode: 'IN',
      sellerSubRegionCode: 'IN-27',
      placeOfSupplyCode: 'IN-27',
      sellerProfile: india,
      baseDomesticTaxes: [],
    });

    expect(res.effectiveTaxes).toEqual([]);
  });

  it('preserves a real 0% rate in India intra/inter-state split instead of turning it into 18%', async () => {
    const india = await loadCountryProfile('IN');

    const intraZero = resolveCrossBorderTreatment({
      sellerCountryCode: 'IN',
      sellerSubRegionCode: 'IN-27',
      placeOfSupplyCode: 'IN-27',
      sellerProfile: india,
      baseDomesticTaxes: [{ name: 'GST (Nil)', rate: 0 }],
    });
    expect(intraZero.supplyScope).toBe('intra');
    expect(intraZero.effectiveTaxes.map((t) => ({ name: t.name, rate: t.rate }))).toEqual([
      { name: 'CGST', rate: 0 },
      { name: 'SGST', rate: 0 },
    ]);

    const interZero = resolveCrossBorderTreatment({
      sellerCountryCode: 'IN',
      sellerSubRegionCode: 'IN-27',
      placeOfSupplyCode: 'IN-29',
      sellerProfile: india,
      baseDomesticTaxes: [{ name: 'GST (Nil)', rate: 0 }],
    });
    expect(interZero.supplyScope).toBe('inter');
    expect(interZero.effectiveTaxes.map((t) => ({ name: t.name, rate: t.rate }))).toEqual([
      { name: 'IGST', rate: 0 },
    ]);
  });

  it('seeds createDefaultQuote() as GENERIC with empty manual taxes instead of US / 10%', () => {
    const quote = createDefaultQuote('USD', 'quotation');
    expect(quote.countryCode).toBe('GENERIC');
    expect(quote.subRegionCode).toBeUndefined();
    expect(quote.paperSize).toBe('a4');
    expect(quote.dateFormat).toBe('YYYY-MM-DD');
    expect(quote.financials.taxes).toEqual([]);
    expect(quote.financials.taxTotal).toBe(0);
    expect(quote.financials.total).toBe(5700);

    const receipt = createDefaultQuote('USD', 'receipt');
    expect(receipt.financials.amountPaid).toBe(5700);
    expect(receipt.financials.balanceDue).toBe(0);
  });
});
