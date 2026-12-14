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
    <SectionCard as="section" ariaLabel={ui.lineItemsTitle} className="w-full space-y-3">
      <datalist id="quote-unit-presets">
        {UNIT_PRESETS.map((unit) => (
          <option key={unit} value={unit} />
        ))}
      </datalist>

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-(--color-accent) dark:bg-(--color-accent-text-dark) shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark)">
            {ui.lineItemsTitle}
          </h3>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) px-1.5 text-[11px] font-mono font-medium tabular-nums text-(--color-body-warm) dark:text-(--color-body-dark)">
            {items.length}
          </span>
        </div>

        <button
          type="button"
          onClick={addItem}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-(--color-ink-warm) dark:bg-(--color-paper-dark) border border-transparent dark:border-(--color-hairline-dark-strong) px-3.5 text-xs font-semibold text-(--color-sheet) dark:text-(--color-ink-dark) active:scale-[0.97] transition-[opacity,background-color,transform] duration-150 ease-[var(--ease-ui)] hover:opacity-90 cursor-pointer select-none"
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
            className="rounded-xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card)/40 dark:bg-(--color-surface-card-dark)/40 overflow-hidden ui-row-enter"
          >
            {/* ── Header: Index + Description ─────────────── */}
            <div className="flex items-start gap-2.5 px-3 pt-3 pb-2">
              <div className="mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-(--color-sheet) dark:bg-(--color-sheet-dark) border border-(--color-hairline-warm)/80 dark:border-(--color-hairline-dark-soft) text-[11px] font-mono font-medium tabular-nums text-(--color-body-warm) dark:text-(--color-body-dark)">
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
                  className={`w-full rounded-lg px-2.5 py-1.5 text-base sm:text-sm font-semibold leading-snug text-(--color-ink-warm) dark:text-(--color-ink-dark) placeholder:font-normal placeholder:text-(--color-body-warm)/60 dark:placeholder:text-(--color-body-dark)/60 outline-none transition-colors ${itemsError && index === 0
                      ? 'border border-(--color-error) bg-(--color-error)/5 text-(--color-error-deep) dark:text-(--color-error-text-dark) focus:ring-2 focus:ring-(--color-error)/20'
                      : 'border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) hover:border-(--color-ink-warm)/40 dark:hover:border-(--color-body-dark)/40 focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/15'
                    }`}
                />

                <input
                  type="text"
                  aria-label={`Item ${index + 1} details`}
                  placeholder={ui.detailsPlaceholder}
                  value={item.details || ''}
                  onChange={(e) => handleItemChange(index, 'details', e.target.value)}
                  className="w-full rounded-lg border border-(--color-hairline-warm)/80 dark:border-(--color-hairline-dark-soft)/80 bg-(--color-sheet)/75 dark:bg-(--color-sheet-dark)/75 px-2.5 py-1 text-base sm:text-xs leading-relaxed text-(--color-body-warm) dark:text-(--color-body-dark) placeholder:text-(--color-body-warm)/55 dark:placeholder:text-(--color-body-dark)/55 outline-none transition-colors hover:border-(--color-ink-warm)/35 dark:hover:border-(--color-body-dark)/35 focus:border-(--color-accent) focus:bg-(--color-sheet) dark:focus:bg-(--color-sheet-dark) focus:ring-2 focus:ring-(--color-accent)/15"
                />
              </div>
            </div>

            {/* ── Qty / Unit / Rate + Amount + Actions ─────── */}
            <div className="border-t border-(--color-hairline-warm)/60 dark:border-(--color-hairline-dark)/60 px-3 py-2.5 space-y-2.5">
              <div className={`grid items-end ${showUnitCol ? 'grid-cols-3' : 'grid-cols-2'} gap-2`}>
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
                    className="w-full rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) px-2 py-1.5 text-right text-base sm:text-[13px] font-mono tabular-nums outline-none focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/15"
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
                      className="w-full rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) px-2 py-1.5 text-base sm:text-[13px] outline-none focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/15"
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
                    className="w-full rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) px-2 py-1.5 text-right text-base sm:text-[13px] font-mono tabular-nums outline-none focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/15"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-(--color-hairline-warm)/40 dark:border-(--color-hairline-dark)/40">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono font-semibold tabular-nums text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                    {formatMoney(item.amount, currency)}
                  </span>

                  {showTaxCol && (
                    <label className="inline-flex cursor-pointer items-center gap-1.5 select-none">
                      <input
                        type="checkbox"
                        aria-label={`Include item ${index + 1} in tax calculation`}
                        checked={item.isTaxable !== false}
                        onChange={(e) => handleItemChange(index, 'isTaxable', e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-(--color-accent) cursor-pointer"
                      />
                      <span className="text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark)">
                        {ui.colTax}
                      </span>
                    </label>
                  )}
                </div>

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => moveItem(index, 'up')}
                    disabled={index === 0}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-(--color-body-warm) dark:text-(--color-body-dark) hover:bg-(--color-sheet) dark:hover:bg-(--color-sheet-dark) active:scale-[0.95] transition-[background-color,transform] disabled:opacity-30 cursor-pointer disabled:cursor-default"
                    title="Move up"
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(index, 'down')}
                    disabled={index === items.length - 1}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-(--color-body-warm) dark:text-(--color-body-dark) hover:bg-(--color-sheet) dark:hover:bg-(--color-sheet-dark) active:scale-[0.95] transition-[background-color,transform] disabled:opacity-30 cursor-pointer disabled:cursor-default"
                    title="Move down"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateItem(index)}
                    aria-label={`Duplicate item ${index + 1}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-(--color-body-warm) dark:text-(--color-body-dark) hover:bg-(--color-sheet) dark:hover:bg-(--color-sheet-dark) active:scale-[0.95] transition-[background-color,transform] cursor-pointer"
                    title={`Duplicate item ${index + 1}`}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem(index)}
                    aria-label={`Delete item ${index + 1}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-(--color-body-warm) dark:text-(--color-body-dark) hover:bg-(--color-error)/10 hover:text-(--color-error-deep) dark:hover:text-(--color-error-text-dark) active:scale-[0.95] transition-[background-color,color,transform] cursor-pointer"
                    title={`Delete item ${index + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Optional fields */}
            {(showHsnSac || effectiveShowHsCode || effectiveShowOrigin) && (
              <div className="flex flex-wrap gap-2 border-t border-(--color-hairline-warm)/40 dark:border-(--color-hairline-dark)/40 px-3 py-2">
                {showHsnSac && (
                  <input
                    aria-label={`Item ${index + 1} HSN/SAC code`}
                    placeholder="HSN/SAC"
                    value={item.hsnSac || ''}
                    onChange={(e) => handleItemChange(index, 'hsnSac', e.target.value)}
                    className="w-24 rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) px-2 py-1 text-base sm:text-xs font-mono outline-none focus:border-(--color-accent)"
                  />
                )}
                {effectiveShowHsCode && (
                  <input
                    aria-label={`Item ${index + 1} HS tariff code`}
                    placeholder="HS Code"
                    value={item.hsCode || ''}
                    onChange={(e) => handleItemChange(index, 'hsCode', e.target.value)}
                    className="w-24 rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) px-2 py-1 text-base sm:text-xs font-mono outline-none focus:border-(--color-accent)"
                  />
                )}
                {effectiveShowOrigin && (
                  <input
                    aria-label={`Item ${index + 1} country of origin`}
                    placeholder="Origin"
                    value={item.countryOfOrigin || ''}
                    onChange={(e) => handleItemChange(index, 'countryOfOrigin', e.target.value)}
                    className="w-24 rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) px-2 py-1 text-base sm:text-xs outline-none focus:border-(--color-accent)"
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
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) py-2.5 text-[13px] font-medium text-(--color-body-warm) dark:text-(--color-body-dark) transition hover:border-(--color-ink-warm)/30 hover:bg-(--color-surface-card)/40 hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) active:scale-[0.99] cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" />
        {ui.btnAddAnotherItem}
      </button>
    </SectionCard>
  );
};