import React from 'react';
import type { TemplateComponentProps } from './QuoteDocumentView';
import { formatMoney } from '../../../utils/calculations';
import { deriveTemplateViewModel } from './templateViewModel';
import {
  DocumentLineItemCodes,
  DocumentLogo,
  DocumentPaymentBlock,
  DocumentTotals,
  DocumentTypeMetaStrip,
} from './DocumentBlocks';

export const NordicTemplate: React.FC<TemplateComponentProps> = ({ quote }) => {
  const vm = deriveTemplateViewModel(quote, '#10b981', 0.48, 84);
  const { t, accent, logoMaxWidth, logoAlignment, numberLabel, date2Label, toLabel } = vm;

  return (
    <div
      style={{
        width: `${vm.pageWidthPx}px`,
        minWidth: `${vm.pageWidthPx}px`,
        maxWidth: `${vm.pageWidthPx}px`,
        minHeight: `${vm.pageMinHeightPx}px`,
      }}
      className="text-neutral-800 bg-[#fafafa] font-sans text-xs leading-relaxed p-9 mx-auto box-border flex flex-col justify-between"
    >
      <div>
        {/* Soft Nordic Header */}
        <div data-pdf-block="header" className="bg-white px-5 py-3.5 rounded-2xl border border-neutral-200/80 mb-4 flex flex-col justify-center items-center">
          <span
            className="inline-block px-4 py-1 rounded-full text-white text-xs font-mono uppercase tracking-widest font-semibold"
            style={{ backgroundColor: accent }}
          >
            {quote.meta.title || vm.defaultTitle}
          </span>
          <DocumentTypeMetaStrip vm={vm} />
        </div>

        {/* From & Quote To Side by Side */}
        <div data-pdf-block="parties" className="grid grid-cols-2 gap-4 mb-4">
          {/* From Card */}
          <div className="min-w-0 bg-white p-4 rounded-2xl border border-neutral-200/80">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1.5">{vm.fromLabel}</span>
            <div className={logoAlignment === 'left' ? 'flex flex-row items-start gap-3' : 'space-y-1.5'}>
              <DocumentLogo
                logoUrl={quote.branding.logoUrl}
                maxWidth={logoMaxWidth}
                maxHeightClass="max-h-16"
                alignment={logoAlignment}
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-neutral-900 break-words">
                  {quote.from.name || 'Your Company Name'}
                </div>
                <div className="text-neutral-500 text-[11px] mt-1 space-y-0.5 leading-snug">
                  {quote.from.email && <p className="break-all">{quote.from.email}</p>}
                  {quote.from.phone && <p className="break-words">{quote.from.phone}</p>}
                  {quote.from.address && <p className="break-words">{quote.from.address}</p>}
                  {quote.from.cityStateZip && <p className="break-words">{quote.from.cityStateZip}</p>}
                  {quote.from.taxId && <p className="font-mono text-neutral-600 break-words">{t.taxId}: {quote.from.taxId}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Quote To Card */}
          <div className="min-w-0 bg-white p-4 rounded-2xl border border-neutral-200/80 text-right">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1.5">{toLabel}</span>
            <p className="text-sm font-bold text-neutral-900 break-words">{quote.to.name || 'Client Name'}</p>
            <div className="text-neutral-500 text-[11px] mt-1 space-y-0.5 leading-snug">
              {quote.to.email && <p className="break-all">{quote.to.email}</p>}
              {quote.to.phone && <p className="break-words">{quote.to.phone}</p>}
              {quote.to.address && <p className="break-words">{quote.to.address}</p>}
              {quote.to.cityStateZip && <p className="break-words">{quote.to.cityStateZip}</p>}
              {quote.to.taxId && <p className="font-mono text-neutral-600 break-words">{t.taxId}: {quote.to.taxId}</p>}
            </div>

            {quote.to.hasShippingAddress && quote.to.shipToAddress && (
              <div className="mt-2.5 pt-2 border-t border-neutral-100">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-0.5">
                  {t.shipTo}
                </span>
                <p className="text-neutral-600 text-[11px] whitespace-pre-line break-words leading-snug">
                  {quote.to.shipToAddress}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Rounded Items Container */}
        <div className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden mb-5">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 text-neutral-400 font-mono text-[10px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">{t.description}</th>
                <th className="py-3 px-4 text-right w-16">{t.quantity}</th>
                <th className="py-3 px-4 text-right w-24">{t.rate}</th>
                <th className="py-3 px-4 text-right w-28">{t.amount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {quote.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="py-3.5 px-4 font-mono text-neutral-400">{idx + 1}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-neutral-900">{item.description || 'Item description'}</p>
                    {item.details && <p className="text-[11px] text-neutral-500 mt-0.5">{item.details}</p>}
                    <DocumentLineItemCodes item={item} />
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-neutral-600">
                    {item.quantity} {item.unit && <span className="text-[10px] text-neutral-400">{item.unit}</span>}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-neutral-600">{formatMoney(item.rate, quote.currency)}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-neutral-900">
                    {formatMoney(item.amount, quote.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals & Notes */}
        <div className="grid grid-cols-2 gap-5 mb-4 items-start">
          <div className="space-y-3">
            {quote.payment.notes && (
              <div data-pdf-block="notes" className="bg-white p-5 rounded-2xl border border-neutral-200/80">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">{t.notes}</span>
                <p className="text-neutral-600 text-[11px] whitespace-pre-line">{quote.payment.notes}</p>
              </div>
            )}
            {quote.payment.terms && (
              <div data-pdf-block="terms" className="bg-white p-5 rounded-2xl border border-neutral-200/80">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">{t.termsAndConditions}</span>
                <p className="text-neutral-500 text-[11px] whitespace-pre-line">{quote.payment.terms}</p>
              </div>
            )}
            <DocumentPaymentBlock quote={quote} vm={vm} variant="nordic" />
          </div>

          <DocumentTotals quote={quote} vm={vm} variant="nordic" />
        </div>
      </div>

      <div className="mt-auto space-y-3">
        {quote.signature.enabled && (
          <div data-pdf-block="signature" className="bg-white p-5 rounded-2xl border border-neutral-200/80">
            {quote.signature.declarationText && (
              <p className="text-[10px] text-neutral-400 italic mb-3 max-w-lg">
                {quote.signature.declarationText}
              </p>
            )}
            <div className="flex justify-between items-end">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">{t.authorizedSignature}</span>
                {quote.signature.type === 'drawn' && quote.signature.dataUrl ? (
                  <img src={quote.signature.dataUrl} alt="Signature" className="h-10 object-contain" />
                ) : (
                  <p className="font-serif italic text-base text-neutral-900 py-1">{quote.signature.typedName || quote.from.name}</p>
                )}
                <div className="w-40 border-b border-neutral-300 pt-1" />
                {quote.signature.signerTitle && (
                  <p className="text-[11px] font-medium text-neutral-800 mt-1">{quote.signature.signerTitle}</p>
                )}
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">{t.signatureDate}</span>
                <p className="font-mono text-xs">{quote.signature.signedDate || quote.meta.issueDate}</p>
              </div>
            </div>
          </div>
        )}

        <div
          data-pdf-block="doc-meta"
          className="bg-white px-5 py-3.5 rounded-2xl border border-neutral-200/80 flex flex-wrap justify-between items-center gap-x-6 gap-y-1 font-mono text-[11px] text-neutral-500"
        >
          <span><span className="font-sans text-neutral-400">{numberLabel}:</span> <span className="font-bold text-neutral-900">{quote.meta.quoteNumber}</span></span>
          <span><span className="font-sans text-neutral-400">{vm.date1Label}:</span> {vm.formattedIssueDate}</span>
          {vm.showSecondaryDate && vm.formattedSecondaryDate && (
            <span><span className="font-sans text-neutral-400">{date2Label}:</span> {vm.formattedSecondaryDate}</span>
          )}
          {quote.meta.poNumber && (
            <span><span className="font-sans text-neutral-400">{vm.secondaryRefLabel}:</span> {quote.meta.poNumber}</span>
          )}
        </div>
      </div>
    </div>
  );
};
