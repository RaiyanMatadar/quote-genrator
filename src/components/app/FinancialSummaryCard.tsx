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

const summaryInput =
  'border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) placeholder:text-(--color-body-warm)/75 dark:placeholder:text-(--color-body-dark)/70 rounded-xl transition-colors focus:border-(--color-ink-warm) dark:focus:border-(--color-body-dark)';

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
    <div className="bg-(--color-sheet) dark:bg-(--color-sheet-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-2xl p-4 sm:p-5 shadow-whisper space-y-4">
      <span className="text-xs font-mono uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark) font-medium flex items-center gap-1.5">
        <DollarSign className="w-3.5 h-3.5" /> {ui.financialsTitle}
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Controls: Discount, Taxes, Shipping, Deposit */}
        <div className="space-y-4">
          <div className="p-3 bg-(--color-surface-card)/60 dark:bg-(--color-surface-card-dark)/60 border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark)">{ui.clientDiscount}</span>
              <div className="flex rounded-full border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) overflow-hidden bg-(--color-sheet) dark:bg-(--color-sheet-dark) p-0.5 text-[11px]">
                <button
                  type="button"
                  aria-pressed={financials.discountType === 'percentage'}
                  onClick={() => onUpdateFinancials({ discountType: 'percentage' })}
                  className={`px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                    financials.discountType === 'percentage'
                      ? 'bg-(--color-ink-warm) dark:bg-(--color-ink-dark) text-(--color-sheet) dark:text-(--color-ink-warm) font-semibold'
                      : 'text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark)'
                  }`}
                >
                  %
                </button>
                <button
                  type="button"
                  aria-pressed={financials.discountType === 'fixed'}
                  onClick={() => onUpdateFinancials({ discountType: 'fixed' })}
                  className={`px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                    financials.discountType === 'fixed'
                      ? 'bg-(--color-ink-warm) dark:bg-(--color-ink-dark) text-(--color-sheet) dark:text-(--color-ink-warm) font-semibold'
                      : 'text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark)'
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
              className={`w-full text-xs font-mono tabular-nums px-2.5 py-1.5 text-right ${summaryInput}`}
            />
          </div>

          <div className="p-3 bg-(--color-surface-card)/60 dark:bg-(--color-surface-card-dark)/60 border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark)">{ui.taxesTitle}</span>
              <button
                type="button"
                onClick={onAddTaxRow}
                className="text-[11px] text-(--color-accent) dark:text-(--color-accent-text-dark) hover:text-(--color-accent-hover) dark:hover:text-(--color-accent-text-dark) hover:bg-(--color-accent)/10 dark:hover:bg-(--color-accent-text-dark)/15 font-medium flex items-center gap-0.5 active:scale-[0.97] transition-[color,background-color,transform] duration-150 ease-[var(--ease-ui)] rounded-full px-2 py-0.5 cursor-pointer"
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
                  className={`flex-1 text-xs px-2 py-1 ${summaryInput}`}
                />
                <div className="flex items-center gap-1 w-24">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    aria-label={`Tax ${idx + 1} rate percentage`}
                    value={tax.rate === 0 ? '' : tax.rate}
                    onChange={(e) => onUpdateTaxRow(idx, 'rate', Math.max(0, Number(e.target.value) || 0))}
                    className={`w-full text-xs font-mono tabular-nums px-1.5 py-1 text-right ${summaryInput}`}
                  />
                  <span className="text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) font-mono">%</span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveTaxRow(tax.id)}
                  title={`Remove tax ${idx + 1}`}
                  aria-label={`Remove tax ${idx + 1}`}
                  className="text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-error-deep) dark:hover:text-(--color-error-text-dark) hover:bg-(--color-error)/10 p-1.5 rounded-full active:scale-[0.97] transition-[color,background-color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className={`grid grid-cols-1 ${isInvoice ? 'sm:grid-cols-2' : ''} gap-3`}>
            <div>
              <label htmlFor="shipping-fee" className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-1">
                {ui.shippingFee}
              </label>
              <input
                id="shipping-fee"
                type="number"
                min="0"
                step="any"
                value={financials.shipping === 0 ? '' : financials.shipping}
                onChange={(e) => onUpdateFinancials({ shipping: Math.max(0, Number(e.target.value) || 0) })}
                className={`w-full text-xs font-mono tabular-nums px-2.5 py-1.5 text-right ${summaryInput}`}
              />
            </div>
            {isInvoice && (
              <div>
                <label htmlFor="amount-paid" className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-1">
                  {ui.depositPaid}
                </label>
                <input
                  id="amount-paid"
                  type="number"
                  min="0"
                  step="any"
                  value={financials.amountPaid === 0 ? '' : financials.amountPaid}
                  onChange={(e) => onUpdateFinancials({ amountPaid: Math.max(0, Number(e.target.value) || 0) })}
                  className={`w-full text-xs font-mono tabular-nums px-2.5 py-1.5 text-right ${summaryInput}`}
                />
              </div>
            )}
          </div>
        </div>

        {/* Computed Summary Card */}
        <div className="p-4 bg-(--color-surface-card)/60 dark:bg-(--color-surface-card-dark)/60 border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-xl flex flex-col justify-between font-mono tabular-nums space-y-2">
          <div className="space-y-1.5">
            <div className="flex justify-between text-(--color-body-warm) dark:text-(--color-body-dark)">
              <span className="font-sans">{ui.subtotal}:</span>
              <span>{formatMoney(financials.subtotal, currency)}</span>
            </div>

            {financials.discountAmount > 0 && (
              <div className="flex justify-between text-(--color-positive) dark:text-(--color-positive-dark)">
                <span className="font-sans">
                  {ui.discount} ({financials.discountType === 'percentage' ? `${financials.discountValue}%` : ui.fixed}):
                </span>
                <span>{formatMoney(-financials.discountAmount, currency)}</span>
              </div>
            )}

            {financials.taxes.map((t) => (
              <div key={t.id} className="flex justify-between text-(--color-body-warm) dark:text-(--color-body-dark)">
                <span className="font-sans">
                  {t.name} ({t.rate}%):
                </span>
                <span>{formatMoney(t.amount, currency)}</span>
              </div>
            ))}

            {financials.shipping > 0 && (
              <div className="flex justify-between text-(--color-body-warm) dark:text-(--color-body-dark)">
                <span className="font-sans">{ui.shippingFee}:</span>
                <span>{formatMoney(financials.shipping, currency)}</span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-(--color-ink-warm)/20 dark:border-(--color-body-dark)/30 space-y-1">
            <div className="flex justify-between text-base font-bold text-(--color-ink-warm) dark:text-(--color-ink-dark)">
              <span className="font-sans">{ui.total}:</span>
              <span>{formatMoney(financials.total, currency)}</span>
            </div>

            {isInvoice && (
              <>
                <div className="flex justify-between text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark)">
                  <span className="font-sans">{ui.amountPaid}:</span>
                  <span>{formatMoney(financials.amountPaid, currency)}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) pt-1 border-t border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)">
                  <span className="font-sans">{ui.balanceDue}:</span>
                  <span>{formatMoney(financials.balanceDue, currency)}</span>
                </div>
                <div className="flex justify-between items-center pt-1.5 text-[11px]">
                  <span className="font-sans text-(--color-body-warm) dark:text-(--color-body-dark)">{ui.paymentStatusLabel}:</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      paymentStatus === 'paid'
                        ? 'bg-(--color-positive-soft) text-(--color-positive) border-(--color-positive-border) dark:bg-(--color-positive-soft-dark) dark:text-(--color-positive-dark) dark:border-(--color-positive-border-dark)'
                        : paymentStatus === 'partially_paid'
                          ? 'bg-(--color-warning-soft) text-(--color-warning-deep) border-(--color-warning)/30 dark:bg-(--color-warning-soft-dark) dark:text-(--color-warning-dark) dark:border-(--color-warning)/30'
                          : 'bg-(--color-surface-card) text-(--color-body-warm) border-(--color-hairline-warm) dark:bg-(--color-surface-card-dark) dark:text-(--color-body-dark) dark:border-(--color-hairline-dark-soft)'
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
