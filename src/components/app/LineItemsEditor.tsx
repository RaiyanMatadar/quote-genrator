import React from 'react';
import { Plus, Trash2, Copy, ChevronUp, ChevronDown } from 'lucide-react';

import type { LineItem } from '../../types/quote';
import type { DocumentTypeConfig } from '../../data/documentTypes';
import { calculateLineAmount, formatMoney } from '../../utils/calculations';
import type { SiteUiDictionary } from '../../data/uiTranslations';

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
    <div className="w-full space-y-3">
      <datalist id="quote-unit-presets">
        {UNIT_PRESETS.map((unit) => (
          <option key={unit} value={unit} />
        ))}
      </datalist>

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="text-sm font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark)">
            {ui.lineItemsTitle}
          </h3>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) px-1.5 text-[11px] font-medium tabular-nums text-(--color-body-warm) dark:text-(--color-body-dark)">
            {items.length}
          </span>
        </div>

        <button
          type="button"
          onClick={addItem}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-(--color-ink-warm) dark:bg-(--color-ink-dark) px-3.5 text-[13px] font-medium text-(--color-sheet) dark:text-(--color-sheet-dark) transition hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          {ui.btnAddItem}
        </button>
      </div>

      {/* Items */}
      <div className="space-y-2.5">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="rounded-xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) bg-(--color-sheet) dark:bg-(--color-sheet-dark)"
          >
            {/* ── Header: Index + Description ─────────────── */}
            <div className="flex items-start gap-2.5 px-3 pt-3 pb-2">
              <div className="mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-[11px] font-mono font-medium tabular-nums text-(--color-body-warm) dark:text-(--color-body-dark)">
                {String(index + 1).padStart(2, '0')}
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                {/* Line Item Title - Always visibly highlighted as an input */}
                <input
                  type="text"
                  aria-label={`Item ${index + 1} description`}
                  aria-invalid={Boolean(itemsError && index === 0)}
                  placeholder={ui.itemPlaceholder}
                  value={item.description}
                  onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                  className={`w-full rounded-md px-2.5 py-1.5 text-sm font-semibold leading-snug text-(--color-ink-warm) dark:text-(--color-ink-dark) placeholder:font-normal placeholder:text-(--color-body-warm)/60 dark:placeholder:text-(--color-body-dark)/60 outline-none transition-all ${itemsError && index === 0
                      ? 'border border-(--color-error) bg-(--color-error)/5 text-(--color-error) focus:ring-2 focus:ring-(--color-error)/20'
                      : 'border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card)/60 dark:bg-(--color-surface-card-dark)/60 hover:border-(--color-ink-warm)/50 dark:hover:border-(--color-body-dark)/50 focus:border-(--color-ink-warm) dark:focus:border-(--color-body-dark) focus:bg-(--color-sheet) dark:focus:bg-(--color-sheet-dark) focus:ring-2 focus:ring-(--color-ink-warm)/10 dark:focus:ring-(--color-body-dark)/15'
                    }`}
                />

                {/* Line Item Description - Always visibly highlighted as an input */}
                <input
                  type="text"
                  aria-label={`Item ${index + 1} details`}
                  placeholder={ui.detailsPlaceholder}
                  value={item.details || ''}
                  onChange={(e) => handleItemChange(index, 'details', e.target.value)}
                  className="w-full rounded-md border border-(--color-hairline-warm)/80 dark:border-(--color-hairline-dark-soft)/80 bg-(--color-surface-card)/35 dark:bg-(--color-surface-card-dark)/35 px-2.5 py-1 text-xs leading-relaxed text-(--color-body-warm) dark:text-(--color-body-dark) placeholder:text-(--color-body-warm)/55 dark:placeholder:text-(--color-body-dark)/55 outline-none transition-all hover:border-(--color-ink-warm)/40 dark:hover:border-(--color-body-dark)/40 focus:border-(--color-ink-warm)/80 dark:focus:border-(--color-body-dark)/80 focus:bg-(--color-sheet) dark:focus:bg-(--color-sheet-dark) focus:ring-2 focus:ring-(--color-ink-warm)/10 dark:focus:ring-(--color-body-dark)/15"
                />
              </div>
            </div>

            {/* ── Amount + Actions ────────────────────────── */}
            <div className="flex items-center justify-between gap-2 border-t border-(--color-hairline-warm)/50 dark:border-(--color-hairline-dark)/50 px-3 py-2">
              <div className="text-[15px] font-semibold tabular-nums text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                {formatMoney(item.amount, currency)}
              </div>

              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => moveItem(index, 'up')}
                  disabled={index === 0}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-(--color-body-warm) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark) disabled:opacity-30"
                  title="Move up"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(index, 'down')}
                  disabled={index === items.length - 1}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-(--color-body-warm) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark) disabled:opacity-30"
                  title="Move down"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => duplicateItem(index)}
                  aria-label={`Duplicate item ${index + 1}`}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-(--color-body-warm) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark)"
                  title={`Duplicate item ${index + 1}`}
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem(index)}
                  aria-label={`Delete item ${index + 1}`}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-(--color-body-warm) hover:bg-red-500/10 hover:text-red-500"
                  title={`Delete item ${index + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* ── Qty / Unit / Rate ───────────────────────── */}
            <div className={`grid ${showUnitCol ? 'grid-cols-3' : 'grid-cols-2'} gap-2 border-t border-(--color-hairline-warm)/50 dark:border-(--color-hairline-dark)/50 px-3 py-2.5`}>
              <div className="space-y-1">
                <label className="block text-[10px] font-medium uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark)">
                  {ui.colQty}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  aria-label={`Item ${index + 1} Qty`}
                  value={item.quantity === 0 ? '' : item.quantity}
                  onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                  className="w-full rounded-md border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) px-2 py-1.5 text-right text-[13px] tabular-nums outline-none focus:border-(--color-ink-warm)/40 focus:ring-1 focus:ring-(--color-ink-warm)/10"
                />
              </div>

              {showUnitCol && (
                <div className="space-y-1">
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark)">
                    {ui.colUnit}
                  </label>
                  <input
                    type="text"
                    list="quote-unit-presets"
                    aria-label={`Item ${index + 1} unit`}
                    placeholder="hrs"
                    value={item.unit || ''}
                    onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                    className="w-full rounded-md border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) px-2 py-1.5 text-[13px] outline-none focus:border-(--color-ink-warm)/40 focus:ring-1 focus:ring-(--color-ink-warm)/10"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-[10px] font-medium uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark)">
                  {columns?.rateHeader || ui.colRate}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  aria-label={`Item ${index + 1} Rate`}
                  value={item.rate === 0 ? '' : item.rate}
                  onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                  className="w-full rounded-md border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) px-2 py-1.5 text-right text-[13px] tabular-nums outline-none focus:border-(--color-ink-warm)/40 focus:ring-1 focus:ring-(--color-ink-warm)/10"
                />
              </div>
            </div>

            {/* ── Tax ─────────────────────────────────────── */}
            {showTaxCol && (
              <div className="flex items-center justify-end border-t border-(--color-hairline-warm)/40 dark:border-(--color-hairline-dark)/40 px-3 py-2">
                <label className="flex cursor-pointer items-center gap-1.5 select-none">
                  <input
                    type="checkbox"
                    aria-label={`Include item ${index + 1} in tax calculation`}
                    checked={item.isTaxable !== false}
                    onChange={(e) => handleItemChange(index, 'isTaxable', e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-(--color-accent)"
                  />
                  <span className="text-[12px] text-(--color-body-warm) dark:text-(--color-body-dark)">
                    {ui.colTax}
                  </span>
                </label>
              </div>
            )}

            {/* Optional fields */}
            {(showHsnSac || effectiveShowHsCode || effectiveShowOrigin) && (
              <div className="flex flex-wrap gap-2 border-t border-(--color-hairline-warm)/40 dark:border-(--color-hairline-dark)/40 px-3 py-2">
                {showHsnSac && (
                  <input
                    aria-label={`Item ${index + 1} HSN/SAC code`}
                    placeholder="HSN/SAC"
                    value={item.hsnSac || ''}
                    onChange={(e) => handleItemChange(index, 'hsnSac', e.target.value)}
                    className="w-24 rounded-md border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-transparent px-2 py-1 text-xs outline-none focus:border-(--color-ink-warm)/40"
                  />
                )}
                {effectiveShowHsCode && (
                  <input
                    aria-label={`Item ${index + 1} HS tariff code`}
                    placeholder="HS Code"
                    value={item.hsCode || ''}
                    onChange={(e) => handleItemChange(index, 'hsCode', e.target.value)}
                    className="w-24 rounded-md border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-transparent px-2 py-1 text-xs outline-none focus:border-(--color-ink-warm)/40"
                  />
                )}
                {effectiveShowOrigin && (
                  <input
                    aria-label={`Item ${index + 1} country of origin`}
                    placeholder="Origin"
                    value={item.countryOfOrigin || ''}
                    onChange={(e) => handleItemChange(index, 'countryOfOrigin', e.target.value)}
                    className="w-24 rounded-md border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-transparent px-2 py-1 text-xs outline-none focus:border-(--color-ink-warm)/40"
                  />
                )}
              </div>
            )}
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
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) py-2.5 text-[13px] font-medium text-(--color-body-warm) dark:text-(--color-body-dark) transition hover:border-(--color-ink-warm)/30 hover:bg-(--color-surface-card)/40 hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark)"
      >
        <Plus className="h-3.5 w-3.5" />
        {ui.btnAddAnotherItem}
      </button>
    </div>
  );
};