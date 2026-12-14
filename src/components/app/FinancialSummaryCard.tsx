import React, { useState } from 'react';
import { DollarSign, Plus, Trash2 } from 'lucide-react';
import type { Financials, SupplyScope } from '../../types/quote';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import type { PaymentStatusKey } from '../../utils/documentMode';
import type { CountryProfile, CountryTaxPreset } from '../../data/countries/types';
import { formatMoney } from '../../utils/calculations';
import { SectionCard } from '../ui/SectionCard';
import { SegmentedControl } from '../ui/SegmentedControl';
import { StatusBadge } from '../ui/StatusBadge';
import type { StatusBadgeTone } from '../ui/StatusBadge';

interface FinancialSummaryCardProps {
  financials: Financials;
  currency: string;
  showAmountPaid: boolean;
  showBalanceDue: boolean;
  showPaymentStatus: boolean;
  showLateFee: boolean;
  totalLabel: string;
  amountPaidLabel: string;
  balanceDueLabel: string;
  paymentStatus: PaymentStatusKey;
  paymentStatusLabel: string;
  countryProfile: CountryProfile | null;
  supplyScope?: SupplyScope;
  ui: SiteUiDictionary;
  onUpdateFinancials: (partial: Partial<Financials>) => void;
  onApplyTaxPreset: (preset: CountryTaxPreset) => void;
  onSupplyScopeChange?: (scope: SupplyScope) => void;
  onAddTaxRow: () => void;
  onRemoveTaxRow: (id: string) => void;
  onUpdateTaxRow: (index: number, field: 'name' | 'rate', value: string | number) => void;
}

const summaryInput =
  'border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) placeholder:text-(--color-body-warm)/75 dark:placeholder:text-(--color-body-dark)/70 rounded-xl transition-colors focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/15 focus:outline-none';

export const FinancialSummaryCard: React.FC<FinancialSummaryCardProps> = ({
  financials,
  currency,
  showAmountPaid,
  showBalanceDue,
  showPaymentStatus,
  showLateFee,
  totalLabel,
  amountPaidLabel,
  balanceDueLabel,
  paymentStatus,
  paymentStatusLabel,
  countryProfile,
  supplyScope = 'intra',
  ui,
  onUpdateFinancials,
  onApplyTaxPreset,
  onSupplyScopeChange,
  onAddTaxRow,
  onRemoveTaxRow,
  onUpdateTaxRow,
}) => {
  const [flashKey, setFlashKey] = useState(0);

  const taxMode = financials.taxMode === 'inclusive' ? 'inclusive' : 'exclusive';
  const roundingMode = financials.roundingMode === 'per-line' ? 'per-line' : 'per-invoice';
  const isReverseCharge = Boolean(financials.reverseCharge);

  const triggerAmountHighlight = () => {
    setFlashKey((prev) => prev + 1);
  };

  const paymentTone: StatusBadgeTone =
    paymentStatus === 'paid'
      ? 'positive'
      : paymentStatus === 'partially_paid'
        ? 'warning'
        : 'neutral';

  return (
    <SectionCard as="section" ariaLabel={ui.financialsTitle} className="p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-(--color-ink-warm) dark:text-(--color-ink-dark) font-semibold flex items-center gap-2">
          <span className="w-1 h-3.5 rounded-full bg-(--color-accent) dark:bg-(--color-accent-text-dark) shrink-0" aria-hidden="true" />
          <DollarSign className="w-3.5 h-3.5 text-(--color-accent) dark:text-(--color-accent-text-dark)" aria-hidden="true" /> {ui.financialsTitle}
        </span>

        {/* Tax-Inclusive vs Exclusive & Rounding Mode */}
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl<'exclusive' | 'inclusive'>
            ariaLabel="Tax calculation mode"
            size="xs"
            value={taxMode}
            onChange={(nextMode) => {
              onUpdateFinancials({ taxMode: nextMode });
              triggerAmountHighlight();
            }}
            options={[
              { value: 'exclusive', label: 'Tax excl.' },
              { value: 'inclusive', label: 'Tax incl.' },
            ]}
          />

          <select
            aria-label="Tax rounding mode"
            value={roundingMode}
            onChange={(e) => {
              onUpdateFinancials({
                roundingMode: e.target.value === 'per-line' ? 'per-line' : 'per-invoice',
              });
              triggerAmountHighlight();
            }}
            className={`h-8 text-base sm:text-[11px] rounded-xl px-2.5 py-0 cursor-pointer ${summaryInput}`}
          >
            <option value="per-invoice">Round per invoice</option>
            <option value="per-line">Round per line</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Controls: Discount, Taxes, Shipping, Late Fee, Deposit, Withholding */}
        <div className="space-y-3.5">
          <div className="p-3 bg-(--color-surface-card)/60 dark:bg-(--color-surface-card-dark)/60 rounded-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                {ui.clientDiscount}
              </span>
              <SegmentedControl<'percentage' | 'fixed'>
                ariaLabel={ui.clientDiscount}
                size="xs"
                value={financials.discountType}
                onChange={(nextType) => onUpdateFinancials({ discountType: nextType })}
                options={[
                  { value: 'percentage', label: '%' },
                  { value: 'fixed', label: ui.fixed },
                ]}
              />
            </div>
            <input
              type="number"
              min="0"
              step="any"
              aria-label={ui.clientDiscount}
              placeholder={financials.discountType === 'percentage' ? 'e.g. 10 (%)' : 'e.g. 150'}
              value={financials.discountValue === 0 ? '' : financials.discountValue}
              onChange={(e) =>
                onUpdateFinancials({ discountValue: Math.max(0, Number(e.target.value) || 0) })
              }
              className={`w-full text-base sm:text-xs font-mono tabular-nums px-2.5 py-1.5 text-right ${summaryInput}`}
            />
          </div>

          <div className="p-3 bg-(--color-surface-card)/60 dark:bg-(--color-surface-card-dark)/60 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <span className="text-xs font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                  {countryProfile ? countryProfile.taxSystemName : ui.taxesTitle}
                </span>
                {countryProfile?.status === 'unverified' && (
                  <StatusBadge tone="neutral">Manual tax entry</StatusBadge>
                )}
              </div>
              <button
                type="button"
                onClick={onAddTaxRow}
                className="min-h-8 sm:min-h-7 text-[11px] text-(--color-accent) dark:text-(--color-accent-text-dark) hover:text-(--color-accent-hover) dark:hover:text-(--color-accent-text-dark) hover:bg-(--color-accent)/10 dark:hover:bg-(--color-accent-text-dark)/15 font-semibold flex items-center gap-0.5 active:scale-[0.97] transition-[color,background-color,transform] duration-150 ease-[var(--ease-ui)] rounded-full px-2.5 py-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3 h-3" /> {ui.btnAddTaxRow}
              </button>
            </div>

            {countryProfile?.status === 'unverified' && financials.taxes.length === 0 && (
              <p className="text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) leading-snug">
                Manual tax entry: no automatic rate is preset for {countryProfile.name}. Use{' '}
                <span className="font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                  {ui.btnAddTaxRow}
                </span>{' '}
                if tax applies.
              </p>
            )}

            {/* Country Tax Rate Presets */}
            {countryProfile && countryProfile.taxRatePresets.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {countryProfile.taxRatePresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyTaxPreset(preset)}
                    className="min-h-8 sm:min-h-7 px-2.5 py-1 rounded-full text-[10px] font-medium border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) hover:border-(--color-ink-warm)/40 cursor-pointer transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}

            {/* India CGST+SGST vs IGST Toggle */}
            {countryProfile?.supportsSupplyScope && onSupplyScopeChange && (
              <SegmentedControl<SupplyScope>
                ariaLabel="GST supply scope"
                size="xs"
                fullWidth
                value={supplyScope}
                onChange={onSupplyScopeChange}
                options={[
                  { value: 'intra', label: 'Intra-state (CGST+SGST)' },
                  { value: 'inter', label: 'Inter-state (IGST)' },
                ]}
              />
            )}

            {financials.taxes.map((tax, idx) => (
              <div key={tax.id} className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label={`Tax ${idx + 1} name`}
                  value={tax.name}
                  onChange={(e) => onUpdateTaxRow(idx, 'name', e.target.value)}
                  className={`flex-1 min-w-0 text-base sm:text-xs px-2 py-1 ${summaryInput}`}
                />
                <div className="flex items-center gap-1 w-24 shrink-0">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    aria-label={`Tax ${idx + 1} rate percentage`}
                    disabled={isReverseCharge}
                    value={tax.rate === 0 ? '' : tax.rate}
                    onChange={(e) =>
                      onUpdateTaxRow(idx, 'rate', Math.max(0, Number(e.target.value) || 0))
                    }
                    className={`w-full text-base sm:text-xs font-mono tabular-nums px-1.5 py-1 text-right disabled:opacity-50 ${summaryInput}`}
                  />
                  <span className="text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) font-mono">
                    %
                  </span>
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

            {countryProfile?.supportsReverseCharge && (
              <label className="flex items-center gap-2 pt-1 text-[11px] text-(--color-ink-warm) dark:text-(--color-ink-dark) cursor-pointer">
                <input
                  type="checkbox"
                  checked={isReverseCharge}
                  onChange={(e) => onUpdateFinancials({ reverseCharge: e.target.checked })}
                  className="rounded border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) accent-(--color-accent) w-3.5 h-3.5"
                />
                <span>Reverse charge (0% tax billed; customer accounts for VAT/GST)</span>
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="shipping-fee"
                className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-1"
              >
                {ui.shippingFee}
              </label>
              <input
                id="shipping-fee"
                type="number"
                min="0"
                step="any"
                value={financials.shipping === 0 ? '' : financials.shipping}
                onChange={(e) =>
                  onUpdateFinancials({ shipping: Math.max(0, Number(e.target.value) || 0) })
                }
                className={`w-full text-base sm:text-xs font-mono tabular-nums px-2.5 py-1.5 text-right ${summaryInput}`}
              />
            </div>

            {showAmountPaid && (
              <div>
                <label
                  htmlFor="amount-paid"
                  className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-1"
                >
                  {amountPaidLabel}
                </label>
                <input
                  id="amount-paid"
                  type="number"
                  min="0"
                  step="any"
                  value={financials.amountPaid === 0 ? '' : financials.amountPaid}
                  onChange={(e) =>
                    onUpdateFinancials({ amountPaid: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className={`w-full text-base sm:text-xs font-mono tabular-nums px-2.5 py-1.5 text-right ${summaryInput}`}
                />
              </div>
            )}

            {showLateFee && (
              <div>
                <label
                  htmlFor="late-fee"
                  className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-1"
                >
                  Late Fee
                </label>
                <input
                  id="late-fee"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="0.00"
                  value={(financials.lateFee || 0) === 0 ? '' : financials.lateFee}
                  onChange={(e) =>
                    onUpdateFinancials({ lateFee: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className={`w-full text-base sm:text-xs font-mono tabular-nums px-2.5 py-1.5 text-right ${summaryInput}`}
                />
              </div>
            )}

            {countryProfile?.supportsWithholding && (
              <div>
                <label
                  htmlFor="withholding-rate"
                  className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-1"
                >
                  {countryProfile.withholdingLabel || 'Withholding Tax (%)'}
                </label>
                <input
                  id="withholding-rate"
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  placeholder="e.g. 10 (%)"
                  value={(financials.withholdingRate || 0) === 0 ? '' : financials.withholdingRate}
                  onChange={(e) =>
                    onUpdateFinancials({
                      withholdingRate: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className={`w-full text-base sm:text-xs font-mono tabular-nums px-2.5 py-1.5 text-right ${summaryInput}`}
                />
              </div>
            )}
          </div>
        </div>

        {/* Computed Summary Card */}
        <div
          key={flashKey}
          className={`p-4 bg-(--color-surface-card)/60 dark:bg-(--color-surface-card-dark)/60 border rounded-xl flex flex-col justify-between font-mono text-xs tabular-nums space-y-2 transition-colors duration-500 ${
            flashKey > 0
              ? 'border-(--color-accent)/60 dark:border-(--color-accent-text-dark)/60'
              : 'border-(--color-hairline-warm)/80 dark:border-(--color-hairline-dark-soft)'
          }`}
        >
          <div className="space-y-1.5">
            <div className="flex justify-between text-(--color-body-warm) dark:text-(--color-body-dark)">
              <span className="font-sans">
                {ui.subtotal}
                {taxMode === 'inclusive' ? ' (incl. tax)' : ''}:
              </span>
              <span>{formatMoney(financials.subtotal, currency)}</span>
            </div>

            {financials.discountAmount > 0 && (
              <div className="flex justify-between text-(--color-positive) dark:text-(--color-positive-dark)">
                <span className="font-sans">
                  {ui.discount} (
                  {financials.discountType === 'percentage'
                    ? `${financials.discountValue}%`
                    : ui.fixed}
                  ):
                </span>
                <span>{formatMoney(-financials.discountAmount, currency)}</span>
              </div>
            )}

            {taxMode === 'inclusive' && typeof financials.taxableSubtotal === 'number' && (
              <div
                className={`flex justify-between text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) rounded-md px-1.5 -mx-1.5 ${
                  flashKey > 0 ? 'animate-amount-flash' : ''
                }`}
              >
                <span className="font-sans">Net (ex-tax):</span>
                <span>{formatMoney(financials.taxableSubtotal, currency)}</span>
              </div>
            )}

            {isReverseCharge ? (
              <div className="flex justify-between text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark)">
                <span className="font-sans">Tax (Reverse charge):</span>
                <span>{formatMoney(0, currency)}</span>
              </div>
            ) : (
              financials.taxes.map((t) => (
                <div
                  key={t.id}
                  className={`flex justify-between text-(--color-body-warm) dark:text-(--color-body-dark) rounded-md px-1.5 -mx-1.5 ${
                    flashKey > 0 ? 'animate-amount-flash' : ''
                  }`}
                >
                  <span className="font-sans">
                    {t.name} ({t.rate}%){taxMode === 'inclusive' ? ' incl.' : ''}:
                  </span>
                  <span className="font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                    {formatMoney(t.amount, currency)}
                  </span>
                </div>
              ))
            )}

            {financials.shipping > 0 && (
              <div className="flex justify-between text-(--color-body-warm) dark:text-(--color-body-dark)">
                <span className="font-sans">{ui.shippingFee}:</span>
                <span>{formatMoney(financials.shipping, currency)}</span>
              </div>
            )}

            {(financials.lateFee || 0) > 0 && (
              <div className="flex justify-between text-(--color-body-warm) dark:text-(--color-body-dark)">
                <span className="font-sans">Late Fee:</span>
                <span>{formatMoney(financials.lateFee || 0, currency)}</span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-(--color-hairline-warm) dark:border-(--color-body-dark)/30 space-y-2">
            <div
              className={`flex justify-between items-baseline text-base sm:text-[17px] font-bold bg-(--color-accent-soft) dark:bg-(--color-accent-soft-dark) border border-(--color-accent)/25 dark:border-(--color-accent-text-dark)/30 text-(--color-accent-hover) dark:text-(--color-accent-text-dark) rounded-lg px-2.5 py-2 ${
                flashKey > 0 ? 'animate-amount-flash' : ''
              }`}
            >
              <span className="font-sans">{totalLabel}:</span>
              <span className="tabular-nums">{formatMoney(financials.total, currency)}</span>
            </div>

            {(financials.withholdingAmount || 0) > 0 && (
              <div className="flex justify-between text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark)">
                <span className="font-sans">Less Withholding ({financials.withholdingRate}%):</span>
                <span>{formatMoney(-(financials.withholdingAmount || 0), currency)}</span>
              </div>
            )}

            {showAmountPaid && (
              <div className="flex justify-between text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark)">
                <span className="font-sans">{amountPaidLabel}:</span>
                <span>{formatMoney(financials.amountPaid, currency)}</span>
              </div>
            )}

            {showBalanceDue && (
              <div
                className={`flex justify-between text-sm font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) pt-1 border-t border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-md px-1.5 -mx-1.5 ${
                  flashKey > 0 ? 'animate-amount-flash' : ''
                }`}
              >
                <span className="font-sans">{balanceDueLabel}:</span>
                <span>{formatMoney(financials.balanceDue, currency)}</span>
              </div>
            )}

            {showPaymentStatus && (
              <div className="flex justify-between items-center pt-1.5 text-[11px]">
                <span className="font-sans text-(--color-body-warm) dark:text-(--color-body-dark)">
                  {ui.paymentStatusLabel}:
                </span>
                <StatusBadge tone={paymentTone} dot={paymentStatus === 'paid'}>
                  {paymentStatusLabel}
                </StatusBadge>
              </div>
            )}

            <p className="text-[10px] font-sans text-(--color-body-warm)/80 dark:text-(--color-body-dark)/80 pt-1">
              Rounding: {roundingMode === 'per-line' ? 'Rounded per line item' : 'Rounded on invoice total'}
            </p>
          </div>
        </div>
      </div>
    </SectionCard>
  );
};