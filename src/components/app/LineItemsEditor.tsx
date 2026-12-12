import React from 'react';
import { Plus, Trash2, Copy, ChevronUp, ChevronDown } from 'lucide-react';
import type { LineItem } from '../../types/quote';
import { calculateLineAmount, formatMoney } from '../../utils/calculations';
import type { SiteUiDictionary } from '../../data/uiTranslations';

interface LineItemsEditorProps {
  items: LineItem[];
  currency: string;
  ui: SiteUiDictionary;
  itemsError?: string;
  onChange: (updated: LineItem[]) => void;
}

interface LineItemRowActionsProps {
  index: number;
  totalCount: number;
  onMove: (index: number, direction: 'up' | 'down') => void;
  onDuplicate: (index: number) => void;
  onDelete: (index: number) => void;
}

const rowAction =
  'p-1.5 rounded-full text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark) disabled:opacity-20 transition-[background-color,color] duration-150 ease-[var(--ease-ui)] cursor-pointer disabled:cursor-default';

const tableInput =
  'w-full text-xs border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) rounded-lg px-1.5 py-1.5 placeholder:text-(--color-body-warm)/75 dark:placeholder:text-(--color-body-dark)/70 transition-colors focus:border-(--color-ink-warm) dark:focus:border-(--color-body-dark)';

const LineItemRowActions: React.FC<LineItemRowActionsProps> = ({
  index,
  totalCount,
  onMove,
  onDuplicate,
  onDelete,
}) => (
  <div className="flex items-center justify-end gap-0.5">
    <button
      type="button"
      onClick={() => onMove(index, 'up')}
      disabled={index === 0}
      title="Move up"
      aria-label={`Move item ${index + 1} up`}
      className={rowAction}
    >
      <ChevronUp className="w-3.5 h-3.5" />
    </button>
    <button
      type="button"
      onClick={() => onMove(index, 'down')}
      disabled={index === totalCount - 1}
      title="Move down"
      aria-label={`Move item ${index + 1} down`}
      className={rowAction}
    >
      <ChevronDown className="w-3.5 h-3.5" />
    </button>
    <button
      type="button"
      onClick={() => onDuplicate(index)}
      title="Duplicate row"
      aria-label={`Duplicate item ${index + 1}`}
      className={rowAction}
    >
      <Copy className="w-3.5 h-3.5" />
    </button>
    <button
      type="button"
      onClick={() => onDelete(index)}
      title="Delete row"
      aria-label={`Delete item ${index + 1}`}
      className="p-1.5 rounded-full text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-error-deep) dark:hover:text-(--color-error-text-dark) hover:bg-(--color-error)/10 transition-[background-color,color] duration-150 ease-[var(--ease-ui)] cursor-pointer"
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  </div>
);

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

export const LineItemsEditor: React.FC<LineItemsEditorProps> = ({ items, currency, ui, itemsError, onChange }) => {
  const handleItemChange = (index: number, field: keyof LineItem, value: string | number | boolean) => {
    const updated = [...items];
    const item = { ...updated[index], [field]: value };

    if (field === 'quantity' || field === 'rate') {
      const q = field === 'quantity' ? Math.max(0, Number(value) || 0) : item.quantity;
      const r = field === 'rate' ? Math.max(0, Number(value) || 0) : item.rate;
      item.amount = calculateLineAmount(q, r, currency);
    }

    updated[index] = item;
    onChange(updated);
  };

  const addItem = () => {
    onChange([...items, createBlankLineItem()]);
  };

  const duplicateItem = (index: number) => {
    const itemToClone = items[index];
    const cloned: LineItem = {
      ...itemToClone,
      id: 'item-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      description: `${itemToClone.description} (Copy)`,
    };
    const updated = [...items];
    updated.splice(index + 1, 0, cloned);
    onChange(updated);
  };

  const deleteItem = (index: number) => {
    if (items.length <= 1) {
      onChange([createBlankLineItem()]);
      return;
    }
    onChange(items.filter((_, i) => i !== index));
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const updated = [...items];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark) font-medium">
          {ui.lineItemsTitle} ({items.length})
        </span>
        <button
          type="button"
          onClick={addItem}
          className="min-h-[32px] text-xs font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark) bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) hover:bg-(--color-hairline-warm)/60 dark:hover:bg-(--color-hairline-dark) px-3 py-1 rounded-full flex items-center gap-1 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> {ui.btnAddItem}
        </button>
      </div>

      {/* Desktop Table View */}
      <div className="hidden sm:block border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-xl overflow-x-auto bg-(--color-sheet) dark:bg-(--color-sheet-dark)">
        <table className="w-full text-left text-xs">
          <thead className="bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) border-b border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) text-(--color-body-warm) dark:text-(--color-body-dark) font-mono text-[11px]">
            <tr>
              <th className="py-2 pl-3 pr-1 w-8">{ui.colIndex}</th>
              <th className="py-2 px-2 min-w-[165px]">{ui.colDescription}</th>
              <th className="py-2 px-1.5 w-[68px]">{ui.colQty}</th>
              <th className="py-2 px-1.5 w-[74px]">{ui.colUnit}</th>
              <th className="py-2 px-1.5 w-[84px]">{ui.colRate}</th>
              <th className="py-2 px-2 w-24 text-right">{ui.colAmount}</th>
              <th className="py-2 px-1 w-9 text-center">{ui.colTax}</th>
              <th className="py-2 pr-3 pl-1 w-[78px] text-right">{ui.colActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--color-hairline-warm) dark:divide-(--color-hairline-dark)">
            {items.map((item, idx) => (
              <tr key={item.id} className="hover:bg-(--color-surface-card)/50 dark:hover:bg-(--color-surface-card-dark)/50 group">
                <td className="py-2 pl-3 pr-1 text-(--color-body-warm) dark:text-(--color-body-dark) font-mono tabular-nums text-[11px]">{idx + 1}</td>
                <td className="py-2 px-2">
                  <input
                    id={idx === 0 ? 'line-item-0-description' : undefined}
                    type="text"
                    aria-label={`Item ${idx + 1} description`}
                    aria-invalid={Boolean(itemsError && idx === 0)}
                    aria-describedby={itemsError && idx === 0 ? 'line-items-error' : undefined}
                    placeholder={ui.itemPlaceholder}
                    value={item.description}
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    className={`w-full font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark) rounded-lg px-1.5 py-1 text-xs placeholder:text-(--color-body-warm)/75 dark:placeholder:text-(--color-body-dark)/70 transition-colors ${
                      itemsError && idx === 0
                        ? 'border border-(--color-error) ring-2 ring-(--color-error)/20 dark:border-(--color-error-text-dark) dark:ring-(--color-error-text-dark)/20 bg-(--color-error)/5 dark:bg-(--color-error-text-dark)/10'
                        : 'border-0 bg-transparent'
                    }`}
                  />
                  <input
                    type="text"
                    aria-label={`Item ${idx + 1} details`}
                    placeholder={ui.detailsPlaceholder}
                    value={item.details || ''}
                    onChange={(e) => handleItemChange(idx, 'details', e.target.value)}
                    className="w-full text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) border-0 rounded-lg px-1.5 py-1 mt-0.5 placeholder:text-(--color-body-warm)/70 dark:placeholder:text-(--color-body-dark)/60 bg-transparent"
                  />
                </td>
                <td className="py-2 px-2">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    aria-label={`Item ${idx + 1} ${ui.colQty}`}
                    value={item.quantity === 0 ? '' : item.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    className={`${tableInput} font-mono tabular-nums text-right`}
                  />
                </td>
                <td className="py-2 px-2">
                  <input
                    type="text"
                    aria-label={`Item ${idx + 1} ${ui.colUnit}`}
                    placeholder="hrs/pcs"
                    value={item.unit || ''}
                    onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                    className={tableInput}
                  />
                </td>
                <td className="py-2 px-2">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    aria-label={`Item ${idx + 1} ${ui.colRate}`}
                    value={item.rate === 0 ? '' : item.rate}
                    onChange={(e) => handleItemChange(idx, 'rate', e.target.value)}
                    className={`${tableInput} font-mono tabular-nums text-right`}
                  />
                </td>
                <td className="py-2 px-2 text-right font-mono tabular-nums font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                  {formatMoney(item.amount, currency)}
                </td>
                <td className="py-2 px-2 text-center">
                  <label className="inline-flex items-center justify-center w-6 h-6 cursor-pointer">
                    <input
                      type="checkbox"
                      title="Include in tax calculation"
                      aria-label={`Include item ${idx + 1} in tax calculation`}
                      checked={item.isTaxable !== false}
                      onChange={(e) => handleItemChange(idx, 'isTaxable', e.target.checked)}
                      className="rounded border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) accent-(--color-accent) w-4 h-4 cursor-pointer"
                    />
                  </label>
                </td>
                <td className="py-2 pr-3 pl-1 text-right">
                  <div className="opacity-70 group-hover:opacity-100 transition-opacity">
                    <LineItemRowActions
                      index={idx}
                      totalCount={items.length}
                      onMove={moveItem}
                      onDuplicate={duplicateItem}
                      onDelete={deleteItem}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card View */}
      <div className="sm:hidden space-y-2.5">
        {items.map((item, idx) => (
          <div key={item.id} className="border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-xl p-3 bg-(--color-sheet) dark:bg-(--color-sheet-dark) space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark)">#{idx + 1}</span>
              <LineItemRowActions
                index={idx}
                totalCount={items.length}
                onMove={moveItem}
                onDuplicate={duplicateItem}
                onDelete={deleteItem}
              />
            </div>

            <input
              id={idx === 0 ? 'mobile-line-item-0-description' : undefined}
              type="text"
              aria-label={`Item ${idx + 1} description`}
              aria-invalid={Boolean(itemsError && idx === 0)}
              aria-describedby={itemsError && idx === 0 ? 'line-items-error' : undefined}
              placeholder={ui.itemPlaceholder}
              value={item.description}
              onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
              className={`w-full text-xs font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark) border rounded-lg p-2 bg-(--color-sheet) dark:bg-(--color-sheet-dark) placeholder:text-(--color-body-warm)/75 dark:placeholder:text-(--color-body-dark)/70 transition-colors ${
                itemsError && idx === 0
                  ? 'border-(--color-error) ring-2 ring-(--color-error)/20 dark:border-(--color-error-text-dark) dark:ring-(--color-error-text-dark)/20 focus:border-(--color-error)'
                  : 'border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) focus:border-(--color-ink-warm) dark:focus:border-(--color-body-dark)'
              }`}
            />
            <input
              type="text"
              aria-label={`Item ${idx + 1} details`}
              placeholder={ui.detailsPlaceholder}
              value={item.details || ''}
              onChange={(e) => handleItemChange(idx, 'details', e.target.value)}
              className="w-full text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-lg p-2 bg-(--color-sheet) dark:bg-(--color-sheet-dark) placeholder:text-(--color-body-warm)/70 dark:placeholder:text-(--color-body-dark)/60 transition-colors focus:border-(--color-ink-warm) dark:focus:border-(--color-body-dark)"
            />

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label htmlFor={`mobile-qty-${item.id}`} className="text-[10px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-0.5">{ui.colQty}</label>
                <input
                  id={`mobile-qty-${item.id}`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.quantity === 0 ? '' : item.quantity}
                  onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                  className={`${tableInput} font-mono tabular-nums text-right`}
                />
              </div>
              <div>
                <label htmlFor={`mobile-unit-${item.id}`} className="text-[10px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-0.5">{ui.colUnit}</label>
                <input
                  id={`mobile-unit-${item.id}`}
                  type="text"
                  placeholder="hrs/pcs"
                  value={item.unit || ''}
                  onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                  className={tableInput}
                />
              </div>
              <div>
                <label htmlFor={`mobile-rate-${item.id}`} className="text-[10px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-0.5">{ui.colRate}</label>
                <input
                  id={`mobile-rate-${item.id}`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.rate === 0 ? '' : item.rate}
                  onChange={(e) => handleItemChange(idx, 'rate', e.target.value)}
                  className={`${tableInput} font-mono tabular-nums text-right`}
                />
              </div>
              <div className="flex flex-col justify-between">
                <span className="text-[10px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-0.5">{ui.colAmount}</span>
                <div className="flex items-center justify-between gap-2 py-1">
                  <label className="inline-flex items-center gap-1 text-[10px] text-(--color-body-warm) dark:text-(--color-body-dark) cursor-pointer">
                    <input
                      type="checkbox"
                      aria-label={`Include item ${idx + 1} in tax calculation`}
                      checked={item.isTaxable !== false}
                      onChange={(e) => handleItemChange(idx, 'isTaxable', e.target.checked)}
                      className="rounded border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) accent-(--color-accent) w-3.5 h-3.5"
                    />
                    <span>{ui.colTax}</span>
                  </label>
                  <span className="text-xs font-mono tabular-nums font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                    {formatMoney(item.amount, currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {itemsError && (
        <p id="line-items-error" role="alert" className="text-[11px] font-medium text-(--color-error-deep) dark:text-(--color-error-text-dark)">
          {itemsError}
        </p>
      )}

      <button
        type="button"
        onClick={addItem}
        className="w-full py-2.5 border border-dashed border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) hover:border-(--color-ink-warm)/40 dark:hover:border-(--color-hairline-dark-strong) rounded-xl text-xs font-medium text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) flex items-center justify-center gap-1.5 active:scale-[0.99] transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-ui)] bg-(--color-surface-card)/50 dark:bg-(--color-surface-card-dark)/50 cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" /> {ui.btnAddAnotherItem}
      </button>
    </div>
  );
};
