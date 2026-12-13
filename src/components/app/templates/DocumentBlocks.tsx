import React from 'react';
import type { Branding, LineItem, QuoteData } from '../../../types/quote';
import type { TemplateViewModel } from './templateViewModel';
import { formatMoney } from '../../../utils/calculations';

type TemplateVariant = Branding['templateId'];

interface DocumentLogoProps {
  logoUrl?: string;
  maxWidth: number;
  maxHeightClass?: string;
  alignment: Branding['logoAlignment'];
  wrapperClassName?: string;
  alt?: string;
}

export const DocumentLogo: React.FC<DocumentLogoProps> = ({
  logoUrl,
  maxWidth,
  maxHeightClass = 'max-h-16',
  alignment,
  wrapperClassName = '',
  alt = 'Company Logo',
}) => {
  if (!logoUrl) return null;

  const alignClass =
    alignment === 'center'
      ? 'flex justify-center w-full mb-2'
      : alignment === 'right'
        ? 'flex justify-end w-full mb-2'
        : 'shrink-0';

  return (
    <div className={`${alignClass} ${wrapperClassName}`.trim()}>
      <img
        src={logoUrl}
        alt={alt}
        style={{ maxWidth: `${maxWidth}px`, width: 'auto', height: 'auto' }}
        className={`block object-contain ${maxHeightClass}`}
      />
    </div>
  );
};

/**
 * Renders document-type stamp, legal/estimate disclaimer, and type-specific metadata
 * (e.g. Incoterms, Original Invoice #, Payment Method, Delivery Date) uniformly.
 */
export const DocumentTypeMetaStrip: React.FC<{ vm: TemplateViewModel }> = ({ vm }) => {
  const { stampText, disclaimerText, typeMetaEntries } = vm;
  if (!stampText && !disclaimerText && typeMetaEntries.length === 0) return null;

  return (
    <div
      data-pdf-block="type-meta"
      className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-neutral-600"
    >
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        {stampText && (
          <span className="px-2 py-0.5 rounded border border-neutral-300 bg-neutral-50 font-mono font-bold uppercase tracking-wider text-neutral-800">
            {stampText}
          </span>
        )}
        {disclaimerText && (
          <span className="text-neutral-600 italic">{disclaimerText}</span>
        )}
      </div>

      {typeMetaEntries.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px]">
          {typeMetaEntries.map((entry) => (
            <span key={entry.label}>
              <span className="text-neutral-400 font-sans">{entry.label}:</span>{' '}
              <span className="font-semibold text-neutral-800">{entry.value}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const DocumentLineItemCodes: React.FC<{ item: LineItem }> = ({ item }) => {
  if (!item.hsnSac && !item.hsCode && !item.countryOfOrigin) return null;
  const parts: string[] = [];
  if (item.hsnSac) parts.push(`HSN/SAC: ${item.hsnSac}`);
  if (item.hsCode) parts.push(`HS: ${item.hsCode}`);
  if (item.countryOfOrigin) parts.push(`Origin: ${item.countryOfOrigin}`);
  return (
    <p className="text-[10px] font-mono text-neutral-500 mt-0.5">
      {parts.join(' · ')}
    </p>
  );
};

interface DocumentPaymentBlockProps {
  quote: QuoteData;
  vm: TemplateViewModel;
  variant: TemplateVariant;
}

const PAYMENT_BOX_CLASSES: Record<TemplateVariant, string> = {
  minimalist: 'p-3 bg-neutral-50 rounded-md border border-neutral-100 text-[11px] space-y-1',
  corporate: 'p-3 bg-neutral-50 rounded-md border border-neutral-200 text-[11px] space-y-1',
  creative: 'p-3 bg-neutral-50 rounded-xl border border-neutral-100 text-[11px] space-y-1',
  nordic: 'bg-white p-5 rounded-2xl border border-neutral-200/80 text-[11px] space-y-1',
  compact: 'border border-neutral-300 p-2.5 text-neutral-700 space-y-0.5',
};

export const DocumentPaymentBlock: React.FC<DocumentPaymentBlockProps> = ({ quote, vm, variant }) => {
  const { t, docCfg } = vm;
  const { bankName, accountName, accountNumber, ibanSwift, routingCode, instantPayId, paymentLink } =
    quote.payment;

  if (
    !docCfg.features.showPaymentInstructions ||
    (!bankName && !accountName && !accountNumber && !ibanSwift && !routingCode && !instantPayId && !paymentLink)
  ) {
    return null;
  }

  const isCompact = variant === 'compact';

  return (
    <div data-pdf-block="payment" className={PAYMENT_BOX_CLASSES[variant]}>
      <span
        className={
          isCompact
            ? 'text-[9px] uppercase tracking-widest text-neutral-400 block'
            : variant === 'corporate' || variant === 'creative'
              ? 'font-mono text-[10px] uppercase tracking-wider text-neutral-500 font-bold block mb-1'
              : variant === 'nordic'
                ? 'text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1'
                : 'font-mono text-[10px] uppercase tracking-wider text-neutral-500 block mb-1'
        }
      >
        {isCompact ? `// ${t.paymentInstructions}` : t.paymentInstructions}
      </span>
      {bankName && (
        <p>
          <span className={isCompact ? undefined : 'text-neutral-400'}>
            {isCompact ? `${t.bankName.toUpperCase()}:` : `${t.bankName}:`}
          </span>{' '}
          {bankName}
        </p>
      )}
      {accountName && (
        <p>
          <span className={isCompact ? undefined : 'text-neutral-400'}>
            {isCompact ? 'ACC NAME:' : 'Account Name:'}
          </span>{' '}
          {accountName}
        </p>
      )}
      {accountNumber && (
        <p>
          <span className={isCompact ? undefined : 'text-neutral-400'}>
            {isCompact ? `${t.accountNumber.toUpperCase()}:` : `${t.accountNumber}:`}
          </span>{' '}
          {accountNumber}
        </p>
      )}
      {routingCode && (
        <p>
          <span className={isCompact ? undefined : 'text-neutral-400'}>
            {isCompact ? `${vm.routingLabel.toUpperCase()}:` : `${vm.routingLabel}:`}
          </span>{' '}
          {routingCode}
        </p>
      )}
      {ibanSwift && (
        <p>
          <span className={isCompact ? undefined : 'text-neutral-400'}>
            {isCompact ? `${t.ibanSwift.toUpperCase()}:` : `${t.ibanSwift}:`}
          </span>{' '}
          {ibanSwift}
        </p>
      )}
      {instantPayId && (
        <p>
          <span className={isCompact ? undefined : 'text-neutral-400'}>
            {isCompact ? `${vm.instantPayLabel.toUpperCase()}:` : `${vm.instantPayLabel}:`}
          </span>{' '}
          {instantPayId}
        </p>
      )}
      {paymentLink && (
        <p className={isCompact ? 'break-all text-blue-600 underline' : 'pt-1'}>
          {!isCompact && <span className="text-neutral-400">{t.payOnline}: </span>}
          <span className="text-blue-600 underline font-mono break-all">
            {isCompact ? `${t.payOnline.toUpperCase()}: ${paymentLink}` : paymentLink}
          </span>
        </p>
      )}
    </div>
  );
};

interface DocumentTotalsProps {
  quote: QuoteData;
  vm: TemplateViewModel;
  variant: TemplateVariant;
}

const TOTALS_CONTAINER_CLASSES: Record<TemplateVariant, string> = {
  minimalist: 'w-2/5 space-y-1.5 text-xs font-mono',
  corporate: 'w-2/5 p-4 rounded-md bg-neutral-50 border border-neutral-200 space-y-2 text-xs font-mono',
  creative: 'w-2/5 space-y-1.5 text-xs font-mono',
  nordic: 'bg-white p-5 rounded-2xl border border-neutral-200/80 space-y-2 text-xs font-mono',
  compact: 'border border-neutral-300 p-2.5 space-y-1 text-right',
};

export const DocumentTotals: React.FC<DocumentTotalsProps> = ({ quote, vm, variant }) => {
  const { t, accent, docCfg, paymentStatusLabel, estimateRangeText } = vm;
  const { financials, currency } = quote;
  const isCompact = variant === 'compact';
  const labelSuffix = variant === 'corporate' || isCompact ? ':' : '';
  const rowTextColor = variant === 'nordic' ? 'text-neutral-500' : 'text-neutral-600';
  const rowFontClass = isCompact ? '' : 'font-sans';

  const formatLabel = (text: string) => (isCompact ? text.toUpperCase() : text);
  const totalTitle = quote.language === 'en' ? docCfg.totalsLabels.totalLabel : t.total;
  const paidTitle = quote.language === 'en' ? docCfg.totalsLabels.amountPaidLabel : t.amountPaid;
  const balanceTitle = quote.language === 'en' ? docCfg.totalsLabels.balanceDueLabel : t.balanceDue;
  const isInclusive = financials.taxMode === 'inclusive';
  const signFactor = docCfg.features.isCreditAdjustment ? -1 : 1;

  return (
    <div data-pdf-block="totals" className={TOTALS_CONTAINER_CLASSES[variant]}>
      <div className={`flex justify-between ${isCompact ? '' : 'py-1'} ${rowTextColor}`}>
        <span className={rowFontClass}>
          {formatLabel(t.subtotal)}
          {labelSuffix}
        </span>
        <span>{formatMoney(financials.subtotal * signFactor, currency)}</span>
      </div>

      {financials.discountAmount > 0 && (
        <div className={`flex justify-between ${isCompact ? '' : 'py-1'} text-emerald-600`}>
          <span className={rowFontClass}>
            {formatLabel(t.discount)}
            {financials.discountType === 'percentage' ? ` (${financials.discountValue}%)` : ''}
            {labelSuffix}
          </span>
          <span>{formatMoney(-financials.discountAmount * signFactor, currency)}</span>
        </div>
      )}

      {isInclusive && typeof financials.taxableSubtotal === 'number' && (
        <div className={`flex justify-between ${isCompact ? '' : 'py-0.5'} text-[11px] ${rowTextColor}`}>
          <span className={rowFontClass}>
            {formatLabel('Net (ex-tax)')}
            {labelSuffix}
          </span>
          <span>{formatMoney(financials.taxableSubtotal * signFactor, currency)}</span>
        </div>
      )}

      {financials.reverseCharge ? (
        <div className={`flex justify-between ${isCompact ? '' : 'py-1'} ${rowTextColor}`}>
          <span className={rowFontClass}>
            {formatLabel('Reverse charge VAT/GST')}
            {labelSuffix}
          </span>
          <span>{formatMoney(0, currency)}</span>
        </div>
      ) : (
        financials.taxes.map((tax) => (
          <div key={tax.id} className={`flex justify-between ${isCompact ? '' : 'py-1'} ${rowTextColor}`}>
            <span className={rowFontClass}>
              {tax.name || 'Tax'} ({tax.rate}%)
              {isInclusive ? ' incl.' : ''}
              {labelSuffix}
            </span>
            <span>{formatMoney(tax.amount * signFactor, currency)}</span>
          </div>
        ))
      )}

      {financials.shipping > 0 && (
        <div className={`flex justify-between ${isCompact ? '' : 'py-1'} ${rowTextColor}`}>
          <span className={rowFontClass}>
            {formatLabel(t.shipping)}
            {labelSuffix}
          </span>
          <span>{formatMoney(financials.shipping * signFactor, currency)}</span>
        </div>
      )}

      {(financials.lateFee || 0) > 0 && (
        <div className={`flex justify-between ${isCompact ? '' : 'py-1'} ${rowTextColor}`}>
          <span className={rowFontClass}>
            {formatLabel('Late Fee')}
            {labelSuffix}
          </span>
          <span>{formatMoney((financials.lateFee || 0) * signFactor, currency)}</span>
        </div>
      )}

      {variant === 'corporate' ? (
        <div
          className="flex justify-between py-2 border-t-2 font-bold text-sm text-white px-2 rounded mt-2"
          style={{ backgroundColor: accent }}
        >
          <span className="font-sans">{totalTitle}:</span>
          <span>{formatMoney(financials.total * signFactor, currency)}</span>
        </div>
      ) : variant === 'minimalist' ? (
        <div
          className="flex justify-between py-2 border-t-2 border-neutral-900 font-bold text-sm text-neutral-950 mt-2"
          style={{ borderTopColor: accent }}
        >
          <span className="font-sans">{totalTitle}</span>
          <span>{formatMoney(financials.total * signFactor, currency)}</span>
        </div>
      ) : variant === 'creative' ? (
        <div className="flex justify-between py-3 border-t-2 border-neutral-900 font-black text-base text-neutral-950">
          <span className="font-sans">{totalTitle}</span>
          <span style={{ color: accent }}>{formatMoney(financials.total * signFactor, currency)}</span>
        </div>
      ) : variant === 'nordic' ? (
        <div className="flex justify-between py-3 border-t border-neutral-100 font-bold text-base text-neutral-900 mt-2">
          <span className="font-sans">{totalTitle}</span>
          <span style={{ color: accent }}>{formatMoney(financials.total * signFactor, currency)}</span>
        </div>
      ) : (
        <div className="flex justify-between py-1 border-t border-neutral-300 font-bold text-xs mt-1 text-neutral-950">
          <span>{totalTitle.toUpperCase()}:</span>
          <span style={{ color: accent }}>{formatMoney(financials.total * signFactor, currency)}</span>
        </div>
      )}

      {estimateRangeText && (
        <div className={`flex justify-between ${isCompact ? '' : 'py-1'} text-[11px] ${rowTextColor}`}>
          <span className={rowFontClass}>Estimated Range{labelSuffix}</span>
          <span className="font-semibold text-neutral-800">{estimateRangeText}</span>
        </div>
      )}

      {(financials.withholdingAmount || 0) > 0 && (
        <div className={`flex justify-between ${isCompact ? '' : 'py-1'} text-[11px] ${rowTextColor}`}>
          <span className={rowFontClass}>
            Withholding ({financials.withholdingRate}%){labelSuffix}
          </span>
          <span>{formatMoney(-(financials.withholdingAmount || 0), currency)}</span>
        </div>
      )}

      {(docCfg.totalsRows.showAmountPaid) && (
        <div
          className={`flex justify-between ${isCompact ? '' : 'py-1'} ${
            variant === 'corporate' || isCompact ? 'text-neutral-600' : 'text-neutral-500'
          } ${isCompact ? 'text-[10px]' : 'text-[11px]'}`}
        >
          <span className={rowFontClass}>
            {formatLabel(paidTitle)}
            {labelSuffix}
          </span>
          <span>{formatMoney(financials.amountPaid, currency)}</span>
        </div>
      )}

      {docCfg.totalsRows.showBalanceDue && (
        <div
          className={`flex justify-between ${isCompact ? '' : 'py-1'} ${
            variant === 'corporate'
              ? 'text-neutral-700 font-bold border-t border-neutral-200'
              : variant === 'creative'
                ? 'font-semibold text-neutral-900 border-t border-neutral-200'
                : variant === 'compact'
                  ? 'font-bold text-neutral-900 border-t border-neutral-200 pt-1 text-[11px]'
                  : 'font-semibold text-neutral-900 border-t border-neutral-100'
          }`}
        >
          <span className={rowFontClass}>
            {formatLabel(balanceTitle)}
            {labelSuffix}
          </span>
          <span>{formatMoney(financials.balanceDue, currency)}</span>
        </div>
      )}

      {docCfg.features.showPaymentStatus && (
        <div
          className={`flex justify-between ${isCompact ? '' : 'py-1'} text-neutral-600 ${
            isCompact ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          <span className={rowFontClass}>
            {formatLabel(t.paymentStatus)}
            {labelSuffix}
          </span>
          <span className={`${rowFontClass} ${isCompact ? 'font-bold text-neutral-900' : 'font-semibold text-neutral-900'}`}>
            {isCompact ? paymentStatusLabel.toUpperCase() : paymentStatusLabel}
          </span>
        </div>
      )}
    </div>
  );
};
