import React, { useCallback, useMemo } from 'react';
import { Globe2 } from 'lucide-react';
import {
  COUNTRY_SUMMARIES,
  POPULAR_COUNTRY_CODES,
  normalizeCountryCode,
} from '../../data/countries/index';
import type { CountrySummary } from '../../data/countries/types';
import { SearchableSelect } from '../ui/SearchableSelect';

interface CountrySelectorProps {
  value: string;
  onChange: (countryCode: string) => void;
  label?: string;
  className?: string;
}

interface CountryOption extends CountrySummary {
  normalizedName: string;
  normalizedTax: string;
  searchText: string;
}

const EXTRA_COUNTRY_ALIASES: Record<string, string> = {
  US: 'usa america united states of america',
  GB: 'uk britain great britain england scotland wales northern ireland',
  AE: 'uae dubai abu dhabi emirates',
  SA: 'ksa saudi',
  NL: 'holland',
  KR: 'south korea republic of korea',
  KP: 'north korea',
  CZ: 'czech republic czechia',
  TR: 'turkey turkiye',
  VN: 'viet nam',
  CI: 'ivory coast cote divoire',
  CD: 'drc congo kinshasa',
  CG: 'congo brazzaville',
  TW: 'taiwan',
  HK: 'hong kong',
  PS: 'palestine',
  GENERIC: 'other generic international manual custom',
};

const EXACT_ALIAS_TO_CODE: Record<string, string> = {
  uk: 'gb',
  usa: 'us',
  uae: 'ae',
  ksa: 'sa',
};

function normalizeSearchStr(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const ALL_COUNTRY_OPTIONS: CountryOption[] = COUNTRY_SUMMARIES.map((country) => {
  const normalizedName = normalizeSearchStr(country.name);
  const normalizedTax = normalizeSearchStr(country.taxSystemName);
  const alias = EXTRA_COUNTRY_ALIASES[country.code] || '';
  const euTag = country.isEuMember ? 'eu european union' : '';
  const searchText = normalizeSearchStr(
    [
      country.code,
      country.name,
      country.taxSystemName,
      country.defaultCurrency,
      euTag,
      alias,
    ]
      .filter(Boolean)
      .join(' ')
  );

  return {
    ...country,
    normalizedName,
    normalizedTax,
    searchText,
  };
});

const COUNTRY_OPTION_MAP = new Map<string, CountryOption>(
  ALL_COUNTRY_OPTIONS.map((c) => [c.code, c])
);

const FALLBACK_COUNTRY: CountryOption =
  ALL_COUNTRY_OPTIONS[ALL_COUNTRY_OPTIONS.length - 1];

const POPULAR_SET = new Set(POPULAR_COUNTRY_CODES);
const POPULAR_ORDER = new Map(POPULAR_COUNTRY_CODES.map((code, idx) => [code, idx]));

const POPULAR_COUNTRY_LIST: CountryOption[] = ALL_COUNTRY_OPTIONS.filter((c) =>
  POPULAR_SET.has(c.code)
).sort((a, b) => (POPULAR_ORDER.get(a.code) ?? 99) - (POPULAR_ORDER.get(b.code) ?? 99));

const OTHER_COUNTRY_LIST: CountryOption[] = ALL_COUNTRY_OPTIONS.filter(
  (c) => !POPULAR_SET.has(c.code)
);

function rankMatch(country: CountryOption, query: string): number {
  const code = country.code.toLowerCase();

  if (code === query || EXACT_ALIAS_TO_CODE[query] === code) return 0;
  if (code.startsWith(query)) return 1;
  if (country.normalizedName.startsWith(query)) return 2;
  if (country.normalizedName.includes(query)) return 3;
  if (country.defaultCurrency.toLowerCase() === query) return 4;
  if (country.normalizedTax.includes(query)) return 5;
  return 6;
}

export const CountrySelector: React.FC<CountrySelectorProps> = React.memo(
  ({ value, onChange, label = 'Country / Tax Region', className = '' }) => {
    const selectedCountry = useMemo(() => {
      const normalized = normalizeCountryCode(value);
      return COUNTRY_OPTION_MAP.get(normalized) ?? FALLBACK_COUNTRY;
    }, [value]);

    const filterCountries = useCallback((rawQuery: string): CountryOption[] => {
      const trimmed = normalizeSearchStr(rawQuery.trim());
      const tokens = trimmed.split(/\s+/).filter(Boolean);
      return ALL_COUNTRY_OPTIONS.filter((c) =>
        tokens.every((tok) => c.searchText.includes(tok))
      ).sort((a, b) => {
        const diff = rankMatch(a, trimmed) - rankMatch(b, trimmed);
        return diff !== 0 ? diff : a.name.localeCompare(b.name);
      });
    }, []);

    return (
      <SearchableSelect
        popularItems={POPULAR_COUNTRY_LIST}
        otherItems={OTHER_COUNTRY_LIST}
        totalCount={ALL_COUNTRY_OPTIONS.length}
        selectedItem={selectedCountry}
        onSelect={onChange}
        filterItems={filterCountries}
        label={label}
        triggerId="country-region-select"
        triggerAriaLabel={`${label}: ${selectedCountry.name} (${selectedCountry.code})`}
        triggerTitle={`${selectedCountry.name} (${selectedCountry.code})`}
        triggerClassName="w-full sm:w-auto min-w-[8.5rem] sm:max-w-[210px]"
        containerClassName={className}
        searchPlaceholder="Search country, code, or tax..."
        searchAriaLabel="Search countries by name, ISO code, or tax system"
        closeAriaLabel="Close country list"
        popularHeading="Popular Countries"
        allHeading="All Countries"
        emptyMessage={(q) => `No matching country found for “${q}”`}
        suppressTriggerHydrationWarning={true}
        renderTriggerContent={(country) => (
          <span className="flex items-center gap-2 min-w-0">
            <Globe2
              className="w-3.5 h-3.5 text-(--color-body-warm) dark:text-(--color-body-dark) shrink-0"
              aria-hidden="true"
            />
            <span className="font-medium truncate" suppressHydrationWarning>
              {country.name}
            </span>
          </span>
        )}
        renderOptionContent={(country) => (
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="min-w-[2.25rem] px-1.5 h-6 rounded-lg bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) border border-(--color-hairline-warm)/80 dark:border-(--color-hairline-dark-soft)/80 text-[11px] font-mono font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) flex items-center justify-center shrink-0">
              {country.code === 'GENERIC' ? (
                <Globe2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                country.code
              )}
            </span>
            <div className="min-w-0">
              <div className="text-xs font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark) truncate">
                {country.name}
              </div>
              <div className="text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) truncate">
                {country.taxSystemName}
                {country.code !== 'GENERIC' ? ` · ${country.defaultCurrency}` : ''}
              </div>
            </div>
          </div>
        )}
      />
    );
  }
);

CountrySelector.displayName = 'CountrySelector';
