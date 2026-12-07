import React from 'react';
import { DollarSign, Plus, Trash2 } from 'lucide-react';
import type { Financials } from '../../types/quote';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import type { PaymentStatusKey } from '../../utils/documentMode';
import { formatMoney } from '../../utils/calculations';

interface FinancialSummaryCardProps {
  financials: Financials;
  currency: string;
  isInvoice: boolean;
  paymentStatus: PaymentStatusKey;
  paymentStatusLabel: string;
  ui: SiteUiDictionary;
  onUpdateFinancials: (partial: Partial<Financials>) => void;
  onAddTaxRow: () => void;
  onRemoveTaxRow: (id: string) => void;
  onUpdateTaxRow: (index: number, field: 'name' | 'rate', value: string | number) => void;
}

export const FinancialSummaryCard: React.FC<FinancialSummaryCardProps> = ({
  financials,
  currency,
  isInvoice,
  paymentStatus,
  paymentStatusLabel,
  ui,
  onUpdateFinancials,
  onAddTaxRow,
  onRemoveTaxRow,
  onUpdateTaxRow,
}) => {
  return (
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
      <span className="text-xs font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-medium flex items-center gap-1.5">
        <DollarSign className="w-3.5 h-3.5" /> {ui.financialsTitle}
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Controls: Discount, Taxes, Shipping, Deposit */}
        <div className="space-y-4">
          <div className="p-3 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-md space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">{ui.clientDiscount}</span>
              <div className="flex rounded border border-neutral-200 dark:border-neutral-700 overflow-hidden bg-white dark:bg-neutral-800 text-[11px]">
                <button
                  type="button"
                  aria-pressed={financials.discountType === 'percentage'}
                  onClick={() => onUpdateFinancials({ discountType: 'percentage' })}
                  className={`px-2 py-0.5 transition-colors ${
                    financials.discountType === 'percentage'
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  %
                </button>
                <button
                  type="button"
                  aria-pressed={financials.discountType === 'fixed'}
                  onClick={() => onUpdateFinancials({ discountType: 'fixed' })}
                  className={`px-2 py-0.5 transition-colors ${
                    financials.discountType === 'fixed'
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {ui.fixed}
                </button>
              </div>
            </div>
            <input
              type="number"
              min="0"
              step="any"
              aria-label={ui.clientDiscount}
              placeholder={financials.discountType === 'percentage' ? 'e.g. 10 (%)' : 'e.g. 150'}
              value={financials.discountValue === 0 ? '' : financials.discountValue}
              onChange={(e) => onUpdateFinancials({ discountValue: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full text-xs font-mono tabular-nums px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 rounded bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-right"
            />
          </div>

          <div className="p-3 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-md space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">{ui.taxesTitle}</span>
              <button
                type="button"
                onClick={onAddTaxRow}
                className="text-[11px] text-blue-600 dark:text-blue-400 hover:text-blue-800 font-medium flex items-center gap-0.5 active:scale-[0.97] transition-transform duration-150 ease-[var(--ease-ui)] rounded"
              >
                <Plus className="w-3 h-3" /> {ui.btnAddTaxRow}
              </button>
            </div>

            {financials.taxes.map((tax, idx) => (
              <div key={tax.id} className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label={`Tax ${idx + 1} name`}
                  value={tax.name}
                  onChange={(e) => onUpdateTaxRow(idx, 'name', e.target.value)}
                  className="flex-1 text-xs px-2 py-1 border border-neutral-200 dark:border-neutral-700 rounded bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                />
                <div className="flex items-center gap-1 w-24">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    aria-label={`Tax ${idx + 1} rate percentage`}
                    value={tax.rate === 0 ? '' : tax.rate}
                    onChange={(e) => onUpdateTaxRow(idx, 'rate', Math.max(0, Number(e.target.value) || 0))}
                    className="w-full text-xs font-mono tabular-nums px-1.5 py-1 border border-neutral-200 dark:border-neutral-700 rounded bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-right"
                  />
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono">%</span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveTaxRow(tax.id)}
                  title={`Remove tax ${idx + 1}`}
                  aria-label={`Remove tax ${idx + 1}`}
                  className="text-neutral-500 dark:text-neutral-400 hover:text-red-600 p-1.5 rounded active:scale-[0.97] transition-[color,transform] duration-150 ease-[var(--ease-ui)]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className={`grid grid-cols-1 ${isInvoice ? 'sm:grid-cols-2' : ''} gap-3`}>
            <div>
              <label htmlFor="shipping-fee" className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 block mb-1">
                {ui.shippingFee}
              </label>
              <input
                id="shipping-fee"
                type="number"
                min="0"
                step="any"
                value={financials.shipping === 0 ? '' : financials.shipping}
                onChange={(e) => onUpdateFinancials({ shipping: Math.max(0, Number(e.target.value) || 0) })}
                className="w-full text-xs font-mono tabular-nums px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded text-right"
              />
            </div>
            {isInvoice && (
              <div>
                <label htmlFor="amount-paid" className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 block mb-1">
                  {ui.depositPaid}
                </label>
                <input
                  id="amount-paid"
                  type="number"
                  min="0"
                  step="any"
                  value={financials.amountPaid === 0 ? '' : financials.amountPaid}
                  onChange={(e) => onUpdateFinancials({ amountPaid: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full text-xs font-mono tabular-nums px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded text-right"
                />
              </div>
            )}
          </div>
        </div>

        {/* Computed Summary Card */}
        <div className="p-4 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-lg flex flex-col justify-between font-mono tabular-nums space-y-2">
          <div className="space-y-1.5">
            <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
              <span className="font-sans">{ui.subtotal}:</span>
              <span>{formatMoney(financials.subtotal, currency)}</span>
            </div>

            {financials.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span className="font-sans">
                  {ui.discount} ({financials.discountType === 'percentage' ? `${financials.discountValue}%` : ui.fixed}):
                </span>
                <span>-{formatMoney(financials.discountAmount, currency)}</span>
              </div>
            )}

            {financials.taxes.map((t) => (
              <div key={t.id} className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span className="font-sans">
                  {t.name} ({t.rate}%):
                </span>
                <span>{formatMoney(t.amount, currency)}</span>
              </div>
            ))}

            {financials.shipping > 0 && (
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span className="font-sans">{ui.shippingFee}:</span>
                <span>{formatMoney(financials.shipping, currency)}</span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t-2 border-neutral-900 dark:border-neutral-600 space-y-1">
            <div className="flex justify-between text-base font-bold text-neutral-950 dark:text-white">
              <span className="font-sans">{ui.total}:</span>
              <span>{formatMoney(financials.total, currency)}</span>
            </div>

            {isInvoice && (
              <>
                <div className="flex justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                  <span className="font-sans">{ui.amountPaid}:</span>
                  <span>{formatMoney(financials.amountPaid, currency)}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-neutral-900 dark:text-white pt-1 border-t border-neutral-200 dark:border-neutral-700">
                  <span className="font-sans">{ui.balanceDue}:</span>
                  <span>{formatMoney(financials.balanceDue, currency)}</span>
                </div>
                <div className="flex justify-between items-center pt-1.5 text-[11px]">
                  <span className="font-sans text-neutral-500 dark:text-neutral-400">{ui.paymentStatusLabel}:</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      paymentStatus === 'paid'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : paymentStatus === 'partially_paid'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-neutral-200 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-200'
                    }`}
                  >
                    {paymentStatusLabel}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
