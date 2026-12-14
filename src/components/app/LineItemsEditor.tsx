import React from 'react';
import { Plus, Trash2, Copy, ChevronUp, ChevronDown } from 'lucide-react';

import type { LineItem } from '../../types/quote';
import type { DocumentTypeConfig } from '../../data/documentTypes';
import { calculateLineAmount, formatMoney } from '../../utils/calculations';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import { SectionCard } from '../ui/SectionCard';

const UNIT_PRESETS = ['hrs', 'days', 'proj', 'units', 'pcs', 'set', 'kg', 'month'];

interface LineItemsEditorProps {
  items: LineItem[];
  currency: string;
  ui: SiteUiDictionary;
  itemsError?: string;
  columns?: DocumentTypeConfig['lineItemColumns'];
  showHsnSac?: boolean;
  showHsCode?: boolean;
  showOriginCountry?: boolean;
  onChange: (updated: LineItem[]) => void;
}

function createBlankLineItem(): LineItem {
  return {
    id: 'item-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
    description: '',
    details: '',
    quantity: 1,
    unit: '',
    rate: 0,
    amount: 0,
    isTaxable: true,
  };
}

export const LineItemsEditor: React.FC<LineItemsEditorProps> = ({
  items,
  currency,
  ui,
  itemsError,
  columns,
  showHsnSac = false,
  showHsCode = false,
  showOriginCountry = false,
  onChange,
}) => {
  const showUnitCol = columns ? columns.showUnit : true;
  const showTaxCol = columns ? columns.showTaxToggle : true;
  const effectiveShowHsCode = columns ? columns.showHsCode : showHsCode;
  const effectiveShowOrigin = columns ? columns.showOriginCountry : showOriginCountry;
  const hasOptionalFields = showHsnSac || effectiveShowHsCode || effectiveShowOrigin;

  const handleItemChange = (
    index: number,
    field: keyof LineItem,
    value: string | number | boolean | undefined,
  ) => {
    const updated = [...items];
    const item = { ...updated[index], [field]: value };

    if (field === 'quantity' || field === 'rate') {
      const quantity = field === 'quantity' ? Math.max(0, Number(value) || 0) : item.quantity;
      const rate = field === 'rate' ? Math.max(0, Number(value) || 0) : item.rate;
      item.amount = calculateLineAmount(quantity, rate, currency);
    }

    updated[index] = item;
    onChange(updated);
  };

  const addItem = () => onChange([...items, createBlankLineItem()]);

  const duplicateItem = (index: number) => {
    const original = items[index];
    const copy: LineItem = {
      ...original,
      id: 'item-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      description: original.description ? `${original.description} (Copy)` : '',
    };
    const updated = [...items];
    updated.splice(index + 1, 0, copy);
    onChange(updated);
  };

  const deleteItem = (index: number) => {
    onChange(items.length <= 1 ? [createBlankLineItem()] : items.filter((_, i) => i !== index));
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= items.length) return;
    const updated = [...items];
    [updated[index], updated[target]] = [updated[target], updated[index]];
    onChange(updated);
  };

  return (
    <SectionCard as="section" ariaLabel={ui.lineItemsTitle} className="w-full min-w-0 space-y-3">
      <datalist id="quote-unit-presets">
        {UNIT_PRESETS.map((unit) => (
          <option key={unit} value={unit} />
        ))}
      </datalist>

      {/* Header: wraps cleanly at 320px */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="h-4 w-1 shrink-0 rounded-full bg-(--color-accent) dark:bg-(--color-accent-text-dark)"
            aria-hidden="true"
          />
          <h3 className="truncate text-sm font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark)">
            {ui.lineItemsTitle}
          </h3>
          <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md border border-(--color-hairline-warm) bg-(--color-surface-card) px-1.5 font-mono text-[11px] font-medium tabular-nums text-(--color-body-warm) dark:border-(--color-hairline-dark-soft) dark:bg-(--color-surface-card-dark) dark:text-(--color-body-dark)">
            {items.length}
          </span>
        </div>

        <button
          type="button"
          onClick={addItem}
          className="inline-flex min-h-10 sm:h-9 shrink-0 items-center gap-1.5 rounded-lg border border-transparent bg-(--color-ink-warm) px-3 sm:px-3.5 text-xs font-semibold text-(--color-sheet) transition-[opacity,background-color,transform] duration-150 ease-[var(--ease-ui)] hover:opacity-90 active:scale-[0.97] dark:border-(--color-hairline-dark-strong) dark:bg-(--color-paper-dark) dark:text-(--color-ink-dark) cursor-pointer select-none"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" />
          <span>{ui.btnAddItem}</span>
        </button>
      </div>

      {/* Items */}
      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="min-w-0 overflow-hidden rounded-xl border border-(--color-hairline-warm) bg-(--color-surface-card)/40 dark:border-(--color-hairline-dark-soft) dark:bg-(--color-surface-card-dark)/40 ui-row-enter"
          >
            {/* ── Top: Index Badge + Description & Details ─────────────── */}
            <div className="flex items-start gap-2 sm:gap-2.5 px-2.5 sm:px-3 pt-2.5 sm:pt-3 pb-2">
              <div className="mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-(--color-hairline-warm)/80 bg-(--color-sheet) font-mono text-[10px] sm:text-[11px] font-medium tabular-nums text-(--color-body-warm) dark:border-(--color-hairline-dark-soft) dark:bg-(--color-sheet-dark) dark:text-(--color-body-dark)">
                {String(index + 1).padStart(2, '0')}
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <input
                  type="text"
                  aria-label={`Item ${index + 1} description`}
                  aria-invalid={Boolean(itemsError && index === 0)}
                  placeholder={ui.itemPlaceholder}
                  value={item.description}
                  onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                  className={`w-full min-w-0 rounded-lg px-2.5 py-1.5 text-base sm:text-sm font-semibold leading-snug text-(--color-ink-warm) outline-none transition-colors placeholder:font-normal placeholder:text-(--color-body-warm)/60 dark:text-(--color-ink-dark) dark:placeholder:text-(--color-body-dark)/60 ${
                    itemsError && index === 0
                      ? 'border border-(--color-error) bg-(--color-error)/5 text-(--color-error-deep) focus:ring-2 focus:ring-(--color-error)/20 dark:text-(--color-error-text-dark)'
                      : 'border border-(--color-hairline-warm) bg-(--color-sheet) hover:border-(--color-ink-warm)/40 focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/15 dark:border-(--color-hairline-dark-soft) dark:bg-(--color-sheet-dark) dark:hover:border-(--color-body-dark)/40'
                  }`}
                />

                <input
                  type="text"
                  aria-label={`Item ${index + 1} details`}
                  placeholder={ui.detailsPlaceholder}
                  value={item.details || ''}
                  onChange={(e) => handleItemChange(index, 'details', e.target.value)}
                  className="w-full min-w-0 rounded-lg border border-(--color-hairline-warm)/80 bg-(--color-sheet)/75 px-2.5 py-1 text-base sm:text-xs leading-relaxed text-(--color-body-warm) outline-none transition-colors placeholder:text-(--color-body-warm)/55 hover:border-(--color-ink-warm)/35 focus:border-(--color-accent) focus:bg-(--color-sheet) focus:ring-2 focus:ring-(--color-accent)/15 dark:border-(--color-hairline-dark-soft)/80 dark:bg-(--color-sheet-dark)/75 dark:text-(--color-body-dark) dark:placeholder:text-(--color-body-dark)/55 dark:hover:border-(--color-body-dark)/35 dark:focus:bg-(--color-sheet-dark)"
                />
              </div>
            </div>

            {/* ── Middle: Qty / Unit / Rate Inputs ─────────────────────── */}
            <div className="border-t border-(--color-hairline-warm)/60 px-2.5 sm:px-3 py-2.5 dark:border-(--color-hairline-dark)/60">
              <div
                className={`grid items-end gap-2 ${
                  showUnitCol
                    ? 'grid-cols-2 min-[400px]:grid-cols-3'
                    : 'grid-cols-2'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <label className="block truncate text-[10px] font-medium uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark)">
                    {ui.colQty}
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    aria-label={`Item ${index + 1} Qty`}
                    value={item.quantity === 0 ? '' : item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                    className="w-full min-w-0 rounded-lg border border-(--color-hairline-warm) bg-(--color-sheet) px-2 py-1.5 text-right font-mono text-base sm:text-[13px] tabular-nums outline-none focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/15 dark:border-(--color-hairline-dark-soft) dark:bg-(--color-sheet-dark)"
                  />
                </div>

                {showUnitCol && (
                  <div className="min-w-0 space-y-1">
                    <label className="block truncate text-[10px] font-medium uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark)">
                      {ui.colUnit}
                    </label>
                    <input
                      type="text"
                      list="quote-unit-presets"
                      aria-label={`Item ${index + 1} unit`}
                      placeholder="hrs"
                      value={item.unit || ''}
                      onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                      className="w-full min-w-0 rounded-lg border border-(--color-hairline-warm) bg-(--color-sheet) px-2 py-1.5 text-base sm:text-[13px] outline-none focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/15 dark:border-(--color-hairline-dark-soft) dark:bg-(--color-sheet-dark)"
                    />
                  </div>
                )}

                <div
                  className={`min-w-0 space-y-1 ${
                    showUnitCol ? 'col-span-2 min-[400px]:col-span-1' : ''
                  }`}
                >
                  <label className="block truncate text-[10px] font-medium uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark)">
                    {columns?.rateHeader || ui.colRate}
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    aria-label={`Item ${index + 1} Rate`}
                    value={item.rate === 0 ? '' : item.rate}
                    onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                    className="w-full min-w-0 rounded-lg border border-(--color-hairline-warm) bg-(--color-sheet) px-2 py-1.5 text-right font-mono text-base sm:text-[13px] tabular-nums outline-none focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/15 dark:border-(--color-hairline-dark-soft) dark:bg-(--color-sheet-dark)"
                  />
                </div>
              </div>

              {/* Optional Tax / Customs Fields */}
              {hasOptionalFields && (
                <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2 border-t border-(--color-hairline-warm)/40 pt-2.5 dark:border-(--color-hairline-dark)/40">
                  {showHsnSac && (
                    <input
                      aria-label={`Item ${index + 1} HSN/SAC code`}
                      placeholder="HSN/SAC"
                      value={item.hsnSac || ''}
                      onChange={(e) => handleItemChange(index, 'hsnSac', e.target.value)}
                      className="w-full min-w-0 rounded-lg border border-(--color-hairline-warm) bg-(--color-sheet) px-2 py-1.5 font-mono text-base sm:text-xs outline-none focus:border-(--color-accent) dark:border-(--color-hairline-dark-soft) dark:bg-(--color-sheet-dark)"
                    />
                  )}
                  {effectiveShowHsCode && (
                    <input
                      aria-label={`Item ${index + 1} HS tariff code`}
                      placeholder="HS Code"
                      value={item.hsCode || ''}
                      onChange={(e) => handleItemChange(index, 'hsCode', e.target.value)}
                      className="w-full min-w-0 rounded-lg border border-(--color-hairline-warm) bg-(--color-sheet) px-2 py-1.5 font-mono text-base sm:text-xs outline-none focus:border-(--color-accent) dark:border-(--color-hairline-dark-soft) dark:bg-(--color-sheet-dark)"
                    />
                  )}
                  {effectiveShowOrigin && (
                    <input
                      aria-label={`Item ${index + 1} country of origin`}
                      placeholder="Origin"
                      value={item.countryOfOrigin || ''}
                      onChange={(e) => handleItemChange(index, 'countryOfOrigin', e.target.value)}
                      className="col-span-2 sm:col-span-1 w-full min-w-0 rounded-lg border border-(--color-hairline-warm) bg-(--color-sheet) px-2 py-1.5 text-base sm:text-xs outline-none focus:border-(--color-accent) dark:border-(--color-hairline-dark-soft) dark:bg-(--color-sheet-dark)"
                    />
                  )}
                </div>
              )}
            </div>

            {/* ── Footer: Total Amount + Tax Toggle & Item Actions ─────── */}
            <div className="flex flex-col min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between gap-2 border-t border-(--color-hairline-warm)/50 bg-(--color-sheet)/45 px-2.5 sm:px-3 py-2 dark:border-(--color-hairline-dark)/50 dark:bg-(--color-sheet-dark)/45">
              {/* Line Total + Taxable Toggle */}
              <div className="flex min-w-0 items-center justify-between min-[420px]:justify-start gap-3">
                <span className="truncate font-mono text-sm font-semibold tabular-nums text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                  {formatMoney(item.amount, currency)}
                </span>

                {showTaxCol && (
                  <label className="inline-flex min-h-10 sm:min-h-8 px-1.5 -mx-1.5 shrink-0 cursor-pointer items-center gap-1.5 select-none">
                    <input
                      type="checkbox"
                      aria-label={`Include item ${index + 1} in tax calculation`}
                      checked={item.isTaxable !== false}
                      onChange={(e) => handleItemChange(index, 'isTaxable', e.target.checked)}
                      className="h-4 w-4 rounded accent-(--color-accent) cursor-pointer"
                    />
                    <span className="text-[11px] font-medium text-(--color-body-warm) dark:text-(--color-body-dark)">
                      {ui.colTax}
                    </span>
                  </label>
                )}
              </div>

              {/* Action Controls: full-width equal segments below 420px, compact inline above */}
              <div className="grid grid-cols-4 min-[420px]:flex items-center gap-1 border-t border-(--color-hairline-warm)/40 pt-1.5 min-[420px]:border-t-0 min-[420px]:pt-0 dark:border-(--color-hairline-dark)/40">
                <button
                  type="button"
                  onClick={() => moveItem(index, 'up')}
                  disabled={index === 0}
                  aria-label={`Move item ${index + 1} up`}
                  title="Move up"
                  className="flex min-h-10 sm:h-8 min-[420px]:w-9 sm:min-[420px]:w-8 items-center justify-center rounded-lg text-(--color-body-warm) transition-[background-color,transform] hover:bg-(--color-sheet) active:scale-[0.95] disabled:cursor-default disabled:opacity-30 dark:text-(--color-body-dark) dark:hover:bg-(--color-sheet-dark) cursor-pointer"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(index, 'down')}
                  disabled={index === items.length - 1}
                  aria-label={`Move item ${index + 1} down`}
                  title="Move down"
                  className="flex min-h-10 sm:h-8 min-[420px]:w-9 sm:min-[420px]:w-8 items-center justify-center rounded-lg text-(--color-body-warm) transition-[background-color,transform] hover:bg-(--color-sheet) active:scale-[0.95] disabled:cursor-default disabled:opacity-30 dark:text-(--color-body-dark) dark:hover:bg-(--color-sheet-dark) cursor-pointer"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => duplicateItem(index)}
                  aria-label={`Duplicate item ${index + 1}`}
                  title={`Duplicate item ${index + 1}`}
                  className="flex min-h-10 sm:h-8 min-[420px]:w-9 sm:min-[420px]:w-8 items-center justify-center rounded-lg text-(--color-body-warm) transition-[background-color,transform] hover:bg-(--color-sheet) active:scale-[0.95] dark:text-(--color-body-dark) dark:hover:bg-(--color-sheet-dark) cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem(index)}
                  aria-label={`Delete item ${index + 1}`}
                  title={`Delete item ${index + 1}`}
                  className="flex min-h-10 sm:h-8 min-[420px]:w-9 sm:min-[420px]:w-8 items-center justify-center rounded-lg text-(--color-body-warm) transition-[background-color,color,transform] hover:bg-(--color-error)/10 hover:text-(--color-error-deep) active:scale-[0.95] dark:text-(--color-body-dark) dark:hover:text-(--color-error-text-dark) cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {itemsError && (
        <p className="text-[13px] font-medium text-(--color-error-deep) dark:text-(--color-error-text-dark)">
          {itemsError}
        </p>
      )}

      {/* Add another */}
      <button
        type="button"
        onClick={addItem}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-(--color-hairline-warm) py-2.5 text-[13px] font-medium text-(--color-body-warm) transition hover:border-(--color-ink-warm)/30 hover:bg-(--color-surface-card)/40 hover:text-(--color-ink-warm) active:scale-[0.99] dark:border-(--color-hairline-dark-soft) dark:text-(--color-body-dark) dark:hover:text-(--color-ink-dark) cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5 shrink-0" />
        <span>{ui.btnAddAnotherItem}</span>
      </button>
    </SectionCard>
  );
};