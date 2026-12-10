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

const LineItemRowActions: React.FC<LineItemRowActionsProps> = ({
  index,
  totalCount,
  onMove,
  onDuplicate,
  onDelete,
}) => (
  <div className="flex items-center justify-end gap-1">
    <button
      type="button"
      onClick={() => onMove(index, 'up')}
      disabled={index === 0}
      title="Move up"
      aria-label={`Move item ${index + 1} up`}
      className="p-1.5 hover:text-neutral-900 dark:hover:text-white disabled:opacity-20 text-neutral-500 dark:text-neutral-400"
    >
      <ChevronUp className="w-3.5 h-3.5" />
    </button>
    <button
      type="button"
      onClick={() => onMove(index, 'down')}
      disabled={index === totalCount - 1}
      title="Move down"
      aria-label={`Move item ${index + 1} down`}
      className="p-1.5 hover:text-neutral-900 dark:hover:text-white disabled:opacity-20 text-neutral-500 dark:text-neutral-400"
    >
      <ChevronDown className="w-3.5 h-3.5" />
    </button>
    <button
      type="button"
      onClick={() => onDuplicate(index)}
      title="Duplicate row"
      aria-label={`Duplicate item ${index + 1}`}
      className="p-1.5 hover:text-neutral-900 dark:hover:text-white text-neutral-500 dark:text-neutral-400"
    >
      <Copy className="w-3.5 h-3.5" />
    </button>
    <button
      type="button"
      onClick={() => onDelete(index)}
      title="Delete row"
      aria-label={`Delete item ${index + 1}`}
      className="p-1.5 text-red-500 hover:text-red-700"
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
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-medium">
          {ui.lineItemsTitle} ({items.length})
        </span>
        <button
          type="button"
          onClick={addItem}
          className="text-xs font-medium text-neutral-900 dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 px-2.5 py-1 rounded-md flex items-center gap-1 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[var(--ease-ui)]"
        >
          <Plus className="w-3.5 h-3.5" /> {ui.btnAddItem}
        </button>
      </div>

      {/* Desktop Table View */}
      <div className="hidden sm:block border border-neutral-200 dark:border-neutral-800 rounded-md overflow-hidden bg-white dark:bg-neutral-900">
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-50/80 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 font-mono text-[11px]">
            <tr>
              <th className="py-2 pl-3 pr-1 w-8">{ui.colIndex}</th>
              <th className="py-2 px-2">{ui.colDescription}</th>
              <th className="py-2 px-2 w-20">{ui.colQty}</th>
              <th className="py-2 px-2 w-20">{ui.colUnit}</th>
              <th className="py-2 px-2 w-28">{ui.colRate}</th>
              <th className="py-2 px-2 w-28 text-right">{ui.colAmount}</th>
              <th className="py-2 px-2 w-16 text-center">{ui.colTax}</th>
              <th className="py-2 pr-3 pl-1 w-20 text-right">{ui.colActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
            {items.map((item, idx) => (
              <tr key={item.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 group">
                <td className="py-2 pl-3 pr-1 text-neutral-400 font-mono tabular-nums text-[11px]">{idx + 1}</td>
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
                    className={`w-full font-medium text-neutral-900 dark:text-neutral-100 rounded px-1.5 py-1 text-xs placeholder:text-neutral-400 dark:placeholder:text-neutral-500 transition-colors ${
                      itemsError && idx === 0
                        ? 'border border-amber-500 ring-2 ring-amber-500/20 dark:border-amber-400 dark:ring-amber-400/20 bg-amber-50/40 dark:bg-amber-950/20'
                        : 'border-0 bg-transparent'
                    }`}
                  />
                  <input
                    type="text"
                    aria-label={`Item ${idx + 1} details`}
                    placeholder={ui.detailsPlaceholder}
                    value={item.details || ''}
                    onChange={(e) => handleItemChange(idx, 'details', e.target.value)}
                    className="w-full text-[11px] text-neutral-600 dark:text-neutral-400 border-0 rounded px-1 py-1 mt-0.5 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 bg-transparent"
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
                    className="w-full text-xs font-mono tabular-nums border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded px-1.5 py-1.5 text-right focus:border-neutral-900 dark:focus:border-neutral-400"
                  />
                </td>
                <td className="py-2 px-2">
                  <input
                    type="text"
                    aria-label={`Item ${idx + 1} ${ui.colUnit}`}
                    placeholder="hrs/pcs"
                    value={item.unit || ''}
                    onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                    className="w-full text-xs border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded px-1.5 py-1.5 focus:border-neutral-900 dark:focus:border-neutral-400"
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
                    className="w-full text-xs font-mono tabular-nums border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded px-1.5 py-1.5 text-right focus:border-neutral-900 dark:focus:border-neutral-400"
                  />
                </td>
                <td className="py-2 px-2 text-right font-mono tabular-nums font-medium text-neutral-900 dark:text-neutral-100">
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
                      className="rounded border-neutral-300 dark:border-neutral-700 text-neutral-900 w-4 h-4 cursor-pointer"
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
          <div key={item.id} className="border border-neutral-200 dark:border-neutral-800 rounded-md p-3 bg-white dark:bg-neutral-900 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">#{idx + 1}</span>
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
              className={`w-full text-xs font-medium border rounded p-1.5 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white transition-colors ${
                itemsError && idx === 0
                  ? 'border-amber-500 ring-2 ring-amber-500/20 dark:border-amber-400 dark:ring-amber-400/20'
                  : 'border-neutral-200 dark:border-neutral-700'
              }`}
            />
            <input
              type="text"
              aria-label={`Item ${idx + 1} details`}
              placeholder={ui.detailsPlaceholder}
              value={item.details || ''}
              onChange={(e) => handleItemChange(idx, 'details', e.target.value)}
              className="w-full text-[11px] text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700 rounded p-1.5 bg-white dark:bg-neutral-800"
            />

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label htmlFor={`mobile-qty-${item.id}`} className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 block mb-0.5">{ui.colQty}</label>
                <input
                  id={`mobile-qty-${item.id}`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.quantity === 0 ? '' : item.quantity}
                  onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                  className="w-full text-xs font-mono tabular-nums border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded p-1.5 text-right"
                />
              </div>
              <div>
                <label htmlFor={`mobile-unit-${item.id}`} className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 block mb-0.5">{ui.colUnit}</label>
                <input
                  id={`mobile-unit-${item.id}`}
                  type="text"
                  placeholder="hrs/pcs"
                  value={item.unit || ''}
                  onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                  className="w-full text-xs border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded p-1.5"
                />
              </div>
              <div>
                <label htmlFor={`mobile-rate-${item.id}`} className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 block mb-0.5">{ui.colRate}</label>
                <input
                  id={`mobile-rate-${item.id}`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.rate === 0 ? '' : item.rate}
                  onChange={(e) => handleItemChange(idx, 'rate', e.target.value)}
                  className="w-full text-xs font-mono tabular-nums border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded p-1.5 text-right"
                />
              </div>
              <div className="flex flex-col justify-between">
                <span className="text-[10px] font-mono text-neutral-400 block mb-0.5">{ui.colAmount}</span>
                <div className="flex items-center justify-between gap-2 py-1">
                  <label className="inline-flex items-center gap-1 text-[10px] text-neutral-500 dark:text-neutral-400 cursor-pointer">
                    <input
                      type="checkbox"
                      aria-label={`Include item ${idx + 1} in tax calculation`}
                      checked={item.isTaxable !== false}
                      onChange={(e) => handleItemChange(idx, 'isTaxable', e.target.checked)}
                      className="rounded border-neutral-300 dark:border-neutral-700 text-neutral-900 w-3.5 h-3.5"
                    />
                    <span>{ui.colTax}</span>
                  </label>
                  <span className="text-xs font-mono tabular-nums font-medium text-neutral-900 dark:text-white">
                    {formatMoney(item.amount, currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {itemsError && (
        <p id="line-items-error" role="alert" className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
          {itemsError}
        </p>
      )}

      <button
        type="button"
        onClick={addItem}
        className="w-full py-2 border border-dashed border-neutral-300 dark:border-neutral-700 hover:border-neutral-400 dark:hover:border-neutral-600 rounded-md text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white flex items-center justify-center gap-1.5 active:scale-[0.99] transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-ui)] bg-neutral-50/50 dark:bg-neutral-800/30"
      >
        <Plus className="w-3.5 h-3.5" /> {ui.btnAddAnotherItem}
      </button>
    </div>
  );
};
