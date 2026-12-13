import { describe, expect, it } from 'vitest';
import {
  COUNTRY_SUMMARIES,
  detectCountryFromLocaleAndTimezone,
  loadCountryProfile,
} from '../src/data/countries/index';
import { TIMEZONE_TO_COUNTRY } from '../src/data/countryCurrencies';
import { applyCountryProfileToQuote } from '../src/hooks/useQuoteDocument';
import { createDefaultQuote } from '../src/utils/storage';
import { resolveIndiaSubRegionFromGstin } from '../src/utils/taxTreatment';

describe('Phase 3: Automatic Country, Timezone & Currency Detection', () => {
  it('maps every canonical non-Etc IANA timezone from Intl.supportedValuesOf to a valid profile', () => {
    const validCodes = new Set(COUNTRY_SUMMARIES.map((c) => c.code));
    const zones = Intl.supportedValuesOf('timeZone').filter((z) => !z.startsWith('Etc/'));
    for (const tz of zones) {
      const detected = detectCountryFromLocaleAndTimezone({
        timeZone: tz,
        languages: ['en-US'],
      });
      expect(validCodes.has(detected.countryCode)).toBe(true);
      expect(detected.countryCode).not.toBe('GENERIC');
      expect(detected.method).toBe('timezone');
    }
  });

  it('gives IANA timezones (including legacy aliases) priority over en-US browser language', () => {
    const cases: Array<{ tz: string; languages: string[]; expected: string }> = [
      { tz: 'Asia/Calcutta', languages: ['en-US'], expected: 'IN' },
      { tz: 'Asia/Kolkata', languages: ['en-US'], expected: 'IN' },
      { tz: 'America/New_York', languages: ['en-GB', 'en-US'], expected: 'US' },
      { tz: 'Europe/London', languages: ['en-US'], expected: 'GB' },
      { tz: 'Asia/Dubai', languages: ['en-US'], expected: 'AE' },
      { tz: 'Asia/Tokyo', languages: ['en-US'], expected: 'JP' },
      { tz: 'Asia/Saigon', languages: ['en-US'], expected: 'VN' },
      { tz: 'Asia/Katmandu', languages: ['en-US'], expected: 'NP' },
      { tz: 'Europe/Kiev', languages: ['en-US'], expected: 'UA' },
      { tz: 'America/Godthab', languages: ['en-US'], expected: 'GL' },
    ];

    for (const tc of cases) {
      expect(TIMEZONE_TO_COUNTRY[tc.tz]).toBe(tc.expected);
      const res = detectCountryFromLocaleAndTimezone({
        timeZone: tc.tz,
        languages: tc.languages,
      });
      expect(res.countryCode).toBe(tc.expected);
      expect(res.method).toBe('timezone');
    }
  });

  it('falls back to navigator.languages region/primary tag when timezone is unknown, then GENERIC', () => {
    expect(
      detectCountryFromLocaleAndTimezone({ timeZone: 'Etc/UTC', languages: ['en-AU', 'en-US'] })
    ).toEqual({ countryCode: 'AU', method: 'language' });

    expect(
      detectCountryFromLocaleAndTimezone({ timeZone: 'Etc/Unknown', languages: ['ja'] })
    ).toEqual({ countryCode: 'JP', method: 'language' });

    expect(
      detectCountryFromLocaleAndTimezone({ timeZone: 'Etc/Unknown', languages: ['en'] })
    ).toEqual({ countryCode: 'GENERIC', method: 'generic' });

    expect(
      detectCountryFromLocaleAndTimezone({ timeZone: 'Etc/Unknown', languages: [] })
    ).toEqual({ countryCode: 'GENERIC', method: 'generic' });
  });

  it('does not guess unsettled states/provinces across multi-state or shared timezones', () => {
    // India timezone cannot determine state
    const india = detectCountryFromLocaleAndTimezone({
      timeZone: 'Asia/Calcutta',
      languages: ['en-IN'],
    });
    expect(india.subRegionCode).toBeUndefined();

    // US timezone cannot uniquely determine state (e.g. America/New_York covers many states)
    const us = detectCountryFromLocaleAndTimezone({
      timeZone: 'America/New_York',
      languages: ['en-US'],
    });
    expect(us.subRegionCode).toBeUndefined();

    // Canada: Toronto uniquely resolves Ontario, whereas shared Atlantic America/Halifax stays unsettled
    const toronto = detectCountryFromLocaleAndTimezone({
      timeZone: 'America/Toronto',
      languages: ['en-CA'],
    });
    expect(toronto.subRegionCode).toBe('CA-ON');

    const halifax = detectCountryFromLocaleAndTimezone({
      timeZone: 'America/Halifax',
      languages: ['en-CA'],
    });
    expect(halifax.subRegionCode).toBeUndefined();
  });

  it('applies detected currency & format cleanly, extracts India GSTIN state, and keeps seller currency on client changes', async () => {
    const jp = await loadCountryProfile('JP');
    const india = await loadCountryProfile('IN');

    // Zero-click country application sets JPY, A4, Japanese consumption tax without conversion
    const fresh = createDefaultQuote('USD', 'invoice');
    const appliedJp = applyCountryProfileToQuote(fresh, jp, { updateCurrency: true });
    expect(appliedJp.currency).toBe('JPY');
    expect(appliedJp.paperSize).toBe('a4');
    expect(appliedJp.dateFormat).toBe('YYYY-MM-DD');

    // Changing client country updates tax treatment cleanly without silently switching JPY -> EUR
    const crossBorderJpToDe = applyCountryProfileToQuote(appliedJp, jp, {
      clientCountryCode: 'DE',
      updateCurrency: false,
    });
    expect(crossBorderJpToDe.currency).toBe('JPY');
    expect(crossBorderJpToDe.taxTreatment).toBe('needs-user-choice');

    // India GSTIN extraction fills state sub-region without guessing beforehand
    const appliedIn = applyCountryProfileToQuote(fresh, india, { updateCurrency: true });
    expect(appliedIn.currency).toBe('INR');
    expect(appliedIn.subRegionCode).toBeUndefined();
    const fromGstin = resolveIndiaSubRegionFromGstin('27ABCDE1234F1Z5');
    expect(fromGstin).toBe('IN-27');
    const updatedIn = applyCountryProfileToQuote(appliedIn, india, {
      subRegionCode: fromGstin || undefined,
      updateCurrency: false,
    });
    expect(updatedIn.subRegionCode).toBe('IN-27');
    expect(updatedIn.currency).toBe('INR');
  });
});
