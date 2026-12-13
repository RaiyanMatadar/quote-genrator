import type { CountryProfile, CountryTaxPreset, SubRegionOption } from './types';
import { buildIndiaGstRows } from '../../utils/taxEngine';

export const TAX_RATES_PATH = '/tax-rates.json';

export interface TaxRateConfigEntry {
  standardRate: number;
  effectiveFrom: string;
  sourceUrl: string;
  lastChecked: string;
  reducedRates?: number[];
  presets?: CountryTaxPreset[];
}

export interface TaxRatesFile {
  countries: Record<string, TaxRateConfigEntry>;
}

let cachedTaxRatesPromise: Promise<TaxRatesFile | null> | null = null;

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parts = value.split('-').map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (year === undefined || month === undefined || day === undefined) {
    return false;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function isPlainObject(value: unknown): value is object {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isValidRate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
}

function isValidHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function parsePreset(raw: unknown): CountryTaxPreset | null {
  if (!isPlainObject(raw)) return null;
  let id: unknown;
  let label: unknown;
  let rate: unknown;
  let taxName: unknown;
  let isExemptOrZero: unknown;
  let effectiveFrom: unknown;

  for (const [k, v] of Object.entries(raw)) {
    if (k === 'id') id = v;
    else if (k === 'label') label = v;
    else if (k === 'rate') rate = v;
    else if (k === 'taxName') taxName = v;
    else if (k === 'isExemptOrZero') isExemptOrZero = v;
    else if (k === 'effectiveFrom') effectiveFrom = v;
  }

  if (typeof id !== 'string' || !id.trim()) return null;
  if (typeof label !== 'string' || !label.trim()) return null;
  if (!isValidRate(rate)) return null;
  if (typeof taxName !== 'string' || !taxName.trim()) return null;
  if (isExemptOrZero !== undefined && typeof isExemptOrZero !== 'boolean') return null;
  if (effectiveFrom !== undefined && !isValidIsoDate(effectiveFrom)) return null;

  const preset: CountryTaxPreset = {
    id: id.trim(),
    label: label.trim(),
    rate,
    taxName: taxName.trim(),
  };
  if (isExemptOrZero !== undefined) {
    preset.isExemptOrZero = isExemptOrZero;
  }
  if (typeof effectiveFrom === 'string') {
    preset.effectiveFrom = effectiveFrom;
  }
  return preset;
}

function parseCountryRateEntry(raw: unknown): TaxRateConfigEntry | null {
  if (!isPlainObject(raw)) return null;
  let standardRate: unknown;
  let effectiveFrom: unknown;
  let sourceUrl: unknown;
  let lastChecked: unknown;
  let reducedRatesRaw: unknown;
  let presetsRaw: unknown;

  for (const [k, v] of Object.entries(raw)) {
    if (k === 'standardRate') standardRate = v;
    else if (k === 'effectiveFrom') effectiveFrom = v;
    else if (k === 'sourceUrl') sourceUrl = v;
    else if (k === 'lastChecked') lastChecked = v;
    else if (k === 'reducedRates') reducedRatesRaw = v;
    else if (k === 'presets') presetsRaw = v;
  }

  if (!isValidRate(standardRate)) return null;
  if (!isValidIsoDate(effectiveFrom)) return null;
  if (!isValidHttpUrl(sourceUrl)) return null;
  if (!isValidIsoDate(lastChecked)) return null;

  let reducedRates: number[] | undefined;
  if (reducedRatesRaw !== undefined) {
    if (!Array.isArray(reducedRatesRaw) || !reducedRatesRaw.every(isValidRate)) {
      return null;
    }
    reducedRates = [...reducedRatesRaw];
  }

  let presets: CountryTaxPreset[] | undefined;
  if (presetsRaw !== undefined) {
    if (!Array.isArray(presetsRaw)) return null;
    const parsedPresets: CountryTaxPreset[] = [];
    for (const item of presetsRaw) {
      const parsed = parsePreset(item);
      if (!parsed) return null;
      parsedPresets.push(parsed);
    }
    presets = parsedPresets;
  }

  const entry: TaxRateConfigEntry = {
    standardRate,
    effectiveFrom,
    sourceUrl: sourceUrl.trim(),
    lastChecked,
  };
  if (reducedRates !== undefined) {
    entry.reducedRates = reducedRates;
  }
  if (presets !== undefined) {
    entry.presets = presets;
  }
  return entry;
}

/**
 * Validates raw JSON payload against the expected `tax-rates.json` schema.
 * Returns null if the root object is malformed, and skips invalid per-country entries
 * so those countries safely fall back to built-in profiles.
 */
export function parseAndValidateTaxRates(raw: unknown): TaxRatesFile | null {
  if (!isPlainObject(raw)) return null;
  let countriesRaw: unknown;
  for (const [k, v] of Object.entries(raw)) {
    if (k === 'countries') {
      countriesRaw = v;
      break;
    }
  }
  if (!isPlainObject(countriesRaw)) return null;

  const countries: Record<string, TaxRateConfigEntry> = {};
  for (const [rawCode, rawEntry] of Object.entries(countriesRaw)) {
    const code = rawCode.trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) continue;
    const parsed = parseCountryRateEntry(rawEntry);
    if (parsed) {
      countries[code] = parsed;
    }
  }

  return { countries };
}

export function resetTaxRatesCache(): void {
  cachedTaxRatesPromise = null;
}

/**
 * Fetches `/tax-rates.json` exclusively from the app's own origin (never third-party hosts).
 * Returns null cleanly when unavailable or invalid so callers fall back to built-in rates.
 */
export async function loadTaxRatesFromSite(options?: {
  fetcher?: typeof fetch;
  forceRefresh?: boolean;
}): Promise<TaxRatesFile | null> {
  const customFetcher = options?.fetcher;
  if (!customFetcher) {
    if (typeof window === 'undefined' || typeof fetch !== 'function') {
      return null;
    }
    if (cachedTaxRatesPromise && !options?.forceRefresh) {
      return cachedTaxRatesPromise;
    }
  }

  const runFetch = async (): Promise<TaxRatesFile | null> => {
    const activeFetch = customFetcher ?? fetch;
    try {
      const response = await activeFetch(TAX_RATES_PATH, { cache: 'no-cache' });
      if (!response.ok) return null;
      const payload: unknown = await response.json();
      return parseAndValidateTaxRates(payload);
    } catch {
      return null;
    }
  };

  if (customFetcher) {
    return runFetch();
  }

  cachedTaxRatesPromise = runFetch();
  return cachedTaxRatesPromise;
}

function buildUpdatedPresetsWithoutExplicitList(
  profile: CountryProfile,
  entry: TaxRateConfigEntry,
  previousStandardRate: number
): CountryTaxPreset[] {
  if (entry.standardRate === previousStandardRate && entry.reducedRates === undefined) {
    return profile.taxRatePresets;
  }

  const primaryName = profile.defaultTaxes[0]?.name || (profile.taxSystemName.includes('GST') ? 'GST' : 'VAT');
  const shortTaxLabel = primaryName.replace(/\s*\(Standard\)$/i, '').trim() || 'VAT';

  if (entry.reducedRates !== undefined) {
    const codeLower = profile.code.toLowerCase();
    const list: CountryTaxPreset[] = [
      {
        id: `${codeLower}-std`,
        label: `Standard (${entry.standardRate}%)`,
        rate: entry.standardRate,
        taxName: shortTaxLabel,
        effectiveFrom: entry.effectiveFrom,
      },
      ...entry.reducedRates.map((rate, idx) => ({
        id: `${codeLower}-red-${idx + 1}`,
        label: `Reduced (${rate}%)`,
        rate,
        taxName: `${shortTaxLabel} (Reduced)`,
        effectiveFrom: entry.effectiveFrom,
      })),
      {
        id: `${codeLower}-zero`,
        label: 'Zero-rated / Exempt (0%)',
        rate: 0,
        taxName: `${shortTaxLabel} (0%)`,
        isExemptOrZero: true,
        effectiveFrom: entry.effectiveFrom,
      },
    ];
    return list;
  }

  return profile.taxRatePresets.map((preset, idx) => {
    if (idx === 0 && !preset.isExemptOrZero && preset.rate === previousStandardRate) {
      return {
        ...preset,
        rate: entry.standardRate,
        label: preset.label.includes(`${previousStandardRate}%`)
          ? preset.label.replace(`${previousStandardRate}%`, `${entry.standardRate}%`)
          : `Standard (${entry.standardRate}%)`,
        effectiveFrom: entry.effectiveFrom,
      };
    }
    return preset;
  });
}

/**
 * Applies a validated `tax-rates.json` entry to a built-in country profile only if its
 * `effectiveFrom` date has arrived as of `referenceDate` (defaults to today).
 * Keeps the built-in old rate until `effectiveFrom`.
 */
export function applyTaxRateOverrideToProfile(
  profile: CountryProfile,
  entry: TaxRateConfigEntry,
  referenceDate?: string
): CountryProfile {
  const effectiveRefDate =
    referenceDate && isValidIsoDate(referenceDate) ? referenceDate : getTodayIsoDate();

  if (entry.effectiveFrom > effectiveRefDate) {
    return profile;
  }

  const currentStandardRate = profile.defaultTaxes.reduce((sum, t) => sum + (t.rate || 0), 0);

  let nextDefaultTaxes = profile.defaultTaxes;
  let nextSubRegions: SubRegionOption[] | undefined;

  if (profile.hasNoGeneralSalesTax && entry.standardRate === 0) {
    nextDefaultTaxes = profile.defaultTaxes;
  } else if (profile.code === 'IN' && profile.supportsSupplyScope) {
    nextDefaultTaxes = buildIndiaGstRows(entry.standardRate, 'intra').map((t) => ({
      name: t.name,
      rate: t.rate,
    }));
    if (profile.subRegions && profile.subRegions.length > 0) {
      nextSubRegions = profile.subRegions.map((sr) => ({
        ...sr,
        taxes: nextDefaultTaxes.map((t) => ({ ...t })),
      }));
    }
  } else if (profile.defaultTaxes.length === 1) {
    nextDefaultTaxes = [{ ...profile.defaultTaxes[0], rate: entry.standardRate }];
  } else if (profile.defaultTaxes.length > 1) {
    if (Math.abs(currentStandardRate - entry.standardRate) >= 1e-9) {
      const label = profile.taxSystemName.includes('GST') ? 'GST' : 'VAT';
      nextDefaultTaxes = [{ name: label, rate: entry.standardRate }];
    }
  } else if (entry.standardRate > 0) {
    const label = profile.taxSystemName.includes('GST') ? 'GST' : 'VAT';
    nextDefaultTaxes = [{ name: label, rate: entry.standardRate }];
  }

  let nextPresets = profile.taxRatePresets;
  if (entry.presets) {
    const activePresets = entry.presets.filter(
      (preset) => (preset.effectiveFrom ?? entry.effectiveFrom) <= effectiveRefDate
    );
    if (activePresets.length > 0) {
      nextPresets = activePresets.map((preset) => ({ ...preset }));
    }
  } else {
    nextPresets = buildUpdatedPresetsWithoutExplicitList(profile, entry, currentStandardRate);
  }

  let nextTaxSystemName = profile.taxSystemName;
  if (
    entry.standardRate !== currentStandardRate &&
    profile.taxSystemName.includes(`${currentStandardRate}%`)
  ) {
    nextTaxSystemName = profile.taxSystemName.replace(
      `${currentStandardRate}%`,
      `${entry.standardRate}%`
    );
  }

  const updated: CountryProfile = {
    ...profile,
    effectiveFrom: entry.effectiveFrom,
    sourceUrl: entry.sourceUrl,
    lastVerified: entry.lastChecked,
    taxSystemName: nextTaxSystemName,
    defaultTaxes: nextDefaultTaxes,
    taxRatePresets: nextPresets,
  };
  if (nextSubRegions) {
    updated.subRegions = nextSubRegions;
  }
  return updated;
}
