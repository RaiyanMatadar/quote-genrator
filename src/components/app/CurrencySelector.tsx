import React, { useCallback, useMemo } from 'react';
import {
  ALL_CURRENCIES,
  POPULAR_CURRENCIES,
  getCurrency,
} from '../../data/currencies';
import type { Currency } from '../../data/currencies';
import { SearchableSelect } from '../ui/SearchableSelect';

interface CurrencySelectorProps {
  value: string;
  onChange: (currencyCode: string) => void;
  label: string;
  className?: string;
}

const POPULAR_SET = new Set(POPULAR_CURRENCIES);
const POPULAR_ORDER = new Map(POPULAR_CURRENCIES.map((code, idx) => [code, idx]));

const POPULAR_CURRENCY_LIST: Currency[] = ALL_CURRENCIES.filter((c) => POPULAR_SET.has(c.code)).sort(
  (a, b) => (POPULAR_ORDER.get(a.code) ?? 99) - (POPULAR_ORDER.get(b.code) ?? 99)
);

const OTHER_CURRENCY_LIST: Currency[] = ALL_CURRENCIES.filter((c) => !POPULAR_SET.has(c.code));

function rankMatch(currency: Currency, query: string): number {
  const code = currency.code.toLowerCase();
  const name = currency.name.toLowerCase();
  const symbol = currency.symbol.toLowerCase();

  if (code === query) return 0;
  if (code.startsWith(query)) return 1;
  if (symbol === query) return 2;
  if (name.startsWith(query)) return 3;
  if (name.includes(query)) return 4;
  if (symbol.includes(query)) return 5;
  return 6;
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = React.memo(
  ({ value, onChange, label, className = '' }) => {
    const selectedCurrency = useMemo(() => getCurrency(value), [value]);

    const filterCurrencies = useCallback((rawQuery: string): Currency[] => {
      const trimmed = rawQuery.trim().toLowerCase();
      const tokens = trimmed.split(/\s+/).filter(Boolean);
      return ALL_CURRENCIES.filter((c) =>
        tokens.every((tok) => c.searchText.includes(tok))
      ).sort((a, b) => {
        const diff = rankMatch(a, trimmed) - rankMatch(b, trimmed);
        return diff !== 0 ? diff : a.code.localeCompare(b.code);
      });
    }, []);

    return (
      <SearchableSelect
        popularItems={POPULAR_CURRENCY_LIST}
        otherItems={OTHER_CURRENCY_LIST}
        totalCount={ALL_CURRENCIES.length}
        selectedItem={selectedCurrency}
        onSelect={onChange}
        filterItems={filterCurrencies}
        label={label}
        triggerAriaLabel={`${label}: ${selectedCurrency.code} (${selectedCurrency.name})`}
        triggerTitle={`${selectedCurrency.name} (${selectedCurrency.code})`}
        containerClassName={className}
        searchPlaceholder="Search currency, code, or symbol..."
        searchAriaLabel="Search currencies by name, ISO code, or symbol"
        closeAriaLabel="Close currency list"
        popularHeading="Popular Currencies"
        allHeading="All Currencies"
        emptyMessage={(q) => `No matching currency found for “${q}”`}
        renderTriggerContent={(currency) => (
          <span className="font-mono font-medium truncate">
            {currency.code}{' '}
            <span dir="auto" className="text-(--color-body-warm) dark:text-(--color-body-dark)">
              ({currency.symbol})
            </span>
          </span>
        )}
        renderOptionContent={(currency) => (
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              dir="auto"
              className="min-w-[2.25rem] px-1.5 h-6 rounded-lg bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) border border-(--color-hairline-warm)/80 dark:border-(--color-hairline-dark-soft)/80 text-[11px] font-mono font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) flex items-center justify-center shrink-0"
            >
              {currency.symbol}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-xs text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                  {currency.code}
                </span>
                <span className="text-xs text-(--color-body-warm) dark:text-(--color-body-dark) truncate">
                  {currency.name}
                </span>
              </div>
            </div>
          </div>
        )}
      />
    );
  }
);

CurrencySelector.displayName = 'CurrencySelector';
