import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  ALL_CURRENCIES,
  POPULAR_CURRENCIES,
  getCurrency,
} from '../../data/currencies';
import type { Currency } from '../../data/currencies';

interface CurrencySelectorProps {
  value: string;
  onChange: (currencyCode: string) => void;
  label: string;
  className?: string;
}

const POPULAR_SET = new Set(POPULAR_CURRENCIES);
const POPULAR_ORDER = new Map(POPULAR_CURRENCIES.map((code, idx) => [code, idx]));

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
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    const selectedCurrency = useMemo(() => getCurrency(value), [value]);

    const { popularList, otherList, filteredList } = useMemo(() => {
      const trimmed = query.trim().toLowerCase();
      if (!trimmed) {
        const popular = ALL_CURRENCIES.filter((c) => POPULAR_SET.has(c.code)).sort(
          (a, b) => (POPULAR_ORDER.get(a.code) ?? 99) - (POPULAR_ORDER.get(b.code) ?? 99)
        );
        const others = ALL_CURRENCIES.filter((c) => !POPULAR_SET.has(c.code));
        return {
          popularList: popular,
          otherList: others,
          filteredList: [...popular, ...others],
        };
      }

      const tokens = trimmed.split(/\s+/).filter(Boolean);
      const matches = ALL_CURRENCIES.filter((c) =>
        tokens.every((tok) => c.searchText.includes(tok))
      ).sort((a, b) => {
        const diff = rankMatch(a, trimmed) - rankMatch(b, trimmed);
        return diff !== 0 ? diff : a.code.localeCompare(b.code);
      });

      return {
        popularList: [] as Currency[],
        otherList: [] as Currency[],
        filteredList: matches,
      };
    }, [query]);

    const closeDropdown = () => {
      setIsOpen(false);
      setQuery('');
    };

    const toggleDropdown = () => {
      if (isOpen) {
        closeDropdown();
        return;
      }
      const popular = ALL_CURRENCIES.filter((c) => POPULAR_SET.has(c.code)).sort(
        (a, b) => (POPULAR_ORDER.get(a.code) ?? 99) - (POPULAR_ORDER.get(b.code) ?? 99)
      );
      const others = ALL_CURRENCIES.filter((c) => !POPULAR_SET.has(c.code));
      const initialList = [...popular, ...others];
      const selectedIdx = initialList.findIndex((c) => c.code === selectedCurrency.code);
      setQuery('');
      setActiveIndex(selectedIdx >= 0 ? selectedIdx : 0);
      setIsOpen(true);
    };

    // Close on outside click
    useEffect(() => {
      if (!isOpen) return;

      const handlePointerDown = (e: MouseEvent | TouchEvent) => {
        if (
          containerRef.current &&
          !e.composedPath().includes(containerRef.current)
        ) {
          setIsOpen(false);
          setQuery('');
        }
      };

      document.addEventListener('mousedown', handlePointerDown);
      document.addEventListener('touchstart', handlePointerDown);
      return () => {
        document.removeEventListener('mousedown', handlePointerDown);
        document.removeEventListener('touchstart', handlePointerDown);
      };
    }, [isOpen]);

    // Focus search input when opening
    useEffect(() => {
      if (!isOpen) return;
      const raf = requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }, [isOpen]);

    // Keep highlighted item scrolled into view during keyboard navigation
    useEffect(() => {
      if (!isOpen || !listRef.current) return;
      const activeEl = listRef.current.querySelector<HTMLElement>(
        `[data-currency-idx="${activeIndex}"]`
      );
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }, [activeIndex, isOpen]);

    const handleSelect = (code: string) => {
      onChange(code);
      closeDropdown();
      triggerRef.current?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDropdown();
        triggerRef.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredList.length > 0 ? (prev + 1) % filteredList.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredList.length > 0
            ? (prev - 1 + filteredList.length) % filteredList.length
            : 0
        );
      } else if (e.key === 'Enter') {
        const chosen = filteredList[activeIndex];
        if (chosen) {
          e.preventDefault();
          handleSelect(chosen.code);
        }
      }
    };

    const renderOption = (currency: Currency, flatIdx: number) => {
      const isSelected = currency.code === selectedCurrency.code;
      const isHighlighted = flatIdx === activeIndex;

      return (
        <button
          key={currency.code}
          type="button"
          role="option"
          aria-selected={isSelected}
          data-currency-idx={flatIdx}
          onMouseEnter={() => setActiveIndex(flatIdx)}
          onClick={() => handleSelect(currency.code)}
          className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
            isHighlighted
              ? 'bg-neutral-100 dark:bg-neutral-800'
              : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
          } ${isSelected ? 'ring-1 ring-inset ring-neutral-300 dark:ring-neutral-700' : ''}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              dir="auto"
              className="min-w-[2.25rem] px-1.5 h-6 rounded-md bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700 text-[11px] font-mono font-semibold text-neutral-800 dark:text-neutral-200 flex items-center justify-center shrink-0"
            >
              {currency.symbol}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-xs text-neutral-900 dark:text-white">
                  {currency.code}
                </span>
                <span className="text-xs text-neutral-600 dark:text-neutral-300 truncate">
                  {currency.name}
                </span>
              </div>
            </div>
          </div>
          {isSelected && (
            <Check className="w-3.5 h-3.5 text-neutral-900 dark:text-white shrink-0" />
          )}
        </button>
      );
    };

    return (
      <div ref={containerRef} className={`relative ${className}`}>
        <button
          ref={triggerRef}
          type="button"
          onClick={toggleDropdown}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label={`${label}: ${selectedCurrency.code} (${selectedCurrency.name})`}
          title={`${selectedCurrency.name} (${selectedCurrency.code})`}
          className="h-9 w-full sm:w-auto min-w-[6.75rem] text-xs rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 text-neutral-800 dark:text-neutral-200 px-2.5 flex items-center justify-between gap-2 active:scale-[0.98] transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
        >
          <span className="font-mono font-medium truncate">
            {selectedCurrency.code}{' '}
            <span dir="auto" className="text-neutral-500 dark:text-neutral-400">
              ({selectedCurrency.symbol})
            </span>
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400 shrink-0 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isOpen && (
          <>
            {/* Mobile backdrop */}
            <div
              className="fixed inset-0 z-[55] bg-neutral-950/50 backdrop-blur-[1px] sm:hidden"
              onClick={closeDropdown}
              aria-hidden="true"
            />

            {/* Dropdown (desktop) / Bottom-centered sheet (mobile) */}
            <div
              role="dialog"
              aria-label={label}
              onKeyDown={handleKeyDown}
              className="fixed inset-x-3 bottom-3 z-[60] sm:inset-auto sm:absolute sm:left-0 sm:top-full sm:mt-1.5 sm:w-80 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[70vh] sm:max-h-96"
            >
              {/* Search Header */}
              <div className="p-2 border-b border-neutral-100 dark:border-neutral-800 flex items-center gap-2 bg-neutral-50/70 dark:bg-neutral-900">
                <Search className="w-3.5 h-3.5 text-neutral-400 shrink-0 ml-1" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Search currency, code, or symbol..."
                  aria-label="Search currencies by name, ISO code, or symbol"
                  className="flex-1 min-w-0 text-xs bg-transparent text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none py-1"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveIndex(0);
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="p-1 text-neutral-400 hover:text-neutral-800 dark:hover:text-white rounded"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={closeDropdown}
                    aria-label="Close currency list"
                    className="sm:hidden p-1 text-neutral-400 hover:text-neutral-800 dark:hover:text-white rounded"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Currency Options List */}
              <div
                ref={listRef}
                role="listbox"
                aria-label={label}
                className="overflow-y-auto p-1.5 space-y-0.5 flex-1"
              >
                {filteredList.length === 0 ? (
                  <div className="py-8 px-3 text-center text-xs text-neutral-500 dark:text-neutral-400">
                    No matching currency found for &ldquo;{query}&rdquo;
                  </div>
                ) : query.trim() ? (
                  filteredList.map((currency, idx) => renderOption(currency, idx))
                ) : (
                  <>
                    <div className="px-2 pt-1 pb-1 text-[10px] font-mono uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                      Popular Currencies
                    </div>
                    {popularList.map((currency, idx) => renderOption(currency, idx))}
                    <div className="px-2 pt-2.5 pb-1 text-[10px] font-mono uppercase tracking-wider text-neutral-400 dark:text-neutral-500 border-t border-neutral-100 dark:border-neutral-800 mt-1">
                      All Currencies ({ALL_CURRENCIES.length})
                    </div>
                    {otherList.map((currency, idx) =>
                      renderOption(currency, popularList.length + idx)
                    )}
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }
);

CurrencySelector.displayName = 'CurrencySelector';
