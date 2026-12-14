import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';

export interface SearchableSelectProps<T extends { code: string }> {
  popularItems: readonly T[];
  otherItems: readonly T[];
  totalCount: number;
  selectedItem: T;
  onSelect: (code: string) => void;
  filterItems: (query: string) => T[];
  label: string;
  triggerId?: string;
  triggerAriaLabel: string;
  triggerTitle: string;
  triggerClassName?: string;
  containerClassName?: string;
  dropdownWidthClass?: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  closeAriaLabel: string;
  popularHeading: string;
  allHeading: string;
  emptyMessage: (query: string) => string;
  suppressTriggerHydrationWarning?: boolean;
  renderTriggerContent: (selected: T) => React.ReactNode;
  renderOptionContent: (item: T) => React.ReactNode;
}

/**
 * Accessible searchable dropdown (desktop popover + mobile bottom sheet)
 * with keyboard navigation, popular/all grouping, and outside-click dismissal.
 */
export function SearchableSelect<T extends { code: string }>({
  popularItems,
  otherItems,
  totalCount,
  selectedItem,
  onSelect,
  filterItems,
  label,
  triggerId,
  triggerAriaLabel,
  triggerTitle,
  triggerClassName = 'w-full sm:w-auto min-w-[6.75rem]',
  containerClassName = '',
  dropdownWidthClass = 'sm:w-80',
  searchPlaceholder,
  searchAriaLabel,
  closeAriaLabel,
  popularHeading,
  allHeading,
  emptyMessage,
  suppressTriggerHydrationWarning = false,
  renderTriggerContent,
  renderOptionContent,
}: SearchableSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const initialList = useMemo(
    () => [...popularItems, ...otherItems],
    [popularItems, otherItems]
  );

  const filteredList = useMemo(() => {
    const trimmed = query.trim();
    return trimmed ? filterItems(trimmed) : initialList;
  }, [query, filterItems, initialList]);

  const closeDropdown = () => {
    setIsOpen(false);
    setQuery('');
  };

  const toggleDropdown = () => {
    if (isOpen) {
      closeDropdown();
      return;
    }
    const selectedIdx = initialList.findIndex((item) => item.code === selectedItem.code);
    setQuery('');
    setActiveIndex(selectedIdx >= 0 ? selectedIdx : 0);
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !e.composedPath().includes(containerRef.current)) {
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

  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-option-idx="${activeIndex}"]`
    );
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, isOpen]);

  const handleSelect = (code: string) => {
    onSelect(code);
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
      setActiveIndex((prev) => (filteredList.length > 0 ? (prev + 1) % filteredList.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredList.length > 0 ? (prev - 1 + filteredList.length) % filteredList.length : 0
      );
    } else if (e.key === 'Enter') {
      const chosen = filteredList[activeIndex];
      if (chosen) {
        e.preventDefault();
        handleSelect(chosen.code);
      }
    }
  };

  const renderOption = (item: T, flatIdx: number) => {
    const isSelected = item.code === selectedItem.code;
    const isHighlighted = flatIdx === activeIndex;

    return (
      <button
        key={item.code}
        type="button"
        role="option"
        aria-selected={isSelected}
        data-option-idx={flatIdx}
        onMouseEnter={() => setActiveIndex(flatIdx)}
        onClick={() => handleSelect(item.code)}
        className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-start transition-colors cursor-pointer ${
          isHighlighted
            ? 'bg-(--color-surface-card) dark:bg-(--color-surface-card-dark)'
            : 'hover:bg-(--color-surface-card)/80 dark:hover:bg-(--color-surface-card-dark)/80'
        } ${
          isSelected
            ? 'ring-1 ring-inset ring-(--color-accent)/35 dark:ring-(--color-accent-text-dark)/40'
            : ''
        }`}
      >
        {renderOptionContent(item)}
        {isSelected && (
          <Check
            className="w-3.5 h-3.5 text-(--color-accent) dark:text-(--color-accent-text-dark) shrink-0"
            aria-hidden="true"
          />
        )}
      </button>
    );
  };

  return (
    <div ref={containerRef} className={`relative ${containerClassName}`}>
      <button
        id={triggerId}
        ref={triggerRef}
        type="button"
        onClick={toggleDropdown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={triggerAriaLabel}
        title={triggerTitle}
        suppressHydrationWarning={suppressTriggerHydrationWarning}
        className={`min-h-10 sm:h-9 text-xs rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-surface-card-dark) hover:border-(--color-hairline-warm-strong) dark:hover:border-(--color-hairline-dark-strong) hover:bg-(--color-surface-card) dark:hover:bg-(--color-paper-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) px-2.5 flex items-center justify-between gap-2 active:scale-[0.98] transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${triggerClassName}`}
      >
        {renderTriggerContent(selectedItem)}
        <ChevronDown
          className={`w-3.5 h-3.5 text-(--color-body-warm) dark:text-(--color-body-dark) shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-[55] bg-[#0F172A]/55 dark:bg-black/70 sm:hidden"
            onClick={closeDropdown}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-label={label}
            onKeyDown={handleKeyDown}
            className={`fixed inset-x-3 bottom-3 z-[60] sm:inset-auto sm:absolute sm:start-0 sm:top-full sm:mt-1.5 ${dropdownWidthClass} bg-(--color-sheet) dark:bg-(--color-sheet-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-xl shadow-lift overflow-hidden flex flex-col max-h-[70dvh] sm:max-h-96 ui-panel-enter`}
          >
            <div className="p-2 border-b border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) flex items-center gap-2 bg-(--color-surface-card)/70 dark:bg-(--color-surface-card-dark)">
              <Search
                className="w-3.5 h-3.5 text-(--color-body-warm) dark:text-(--color-body-dark) shrink-0 ms-1"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder={searchPlaceholder}
                aria-label={searchAriaLabel}
                className="flex-1 min-w-0 text-base sm:text-xs bg-transparent text-(--color-ink-warm) dark:text-(--color-ink-dark) placeholder-(--color-body-warm) dark:placeholder-(--color-body-dark) focus:outline-none py-1"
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
                  className="p-1 text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) rounded-full cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={closeDropdown}
                  aria-label={closeAriaLabel}
                  className="sm:hidden p-1 text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) rounded-full cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div
              ref={listRef}
              role="listbox"
              aria-label={label}
              className="overflow-y-auto overscroll-contain p-1.5 space-y-0.5 flex-1"
            >
              {filteredList.length === 0 ? (
                <div className="py-8 px-3 text-center text-xs text-(--color-body-warm) dark:text-(--color-body-dark)">
                  {emptyMessage(query)}
                </div>
              ) : query.trim() ? (
                filteredList.map((item, idx) => renderOption(item, idx))
              ) : (
                <>
                  <div className="px-2 pt-1 pb-1 text-[10px] font-mono uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark)">
                    {popularHeading}
                  </div>
                  {popularItems.map((item, idx) => renderOption(item, idx))}
                  <div className="px-2 pt-2.5 pb-1 text-[10px] font-mono uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark) border-t border-(--color-hairline-warm) dark:border-(--color-hairline-dark) mt-1">
                    {allHeading} ({totalCount})
                  </div>
                  {otherItems.map((item, idx) => renderOption(item, popularItems.length + idx))}
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
