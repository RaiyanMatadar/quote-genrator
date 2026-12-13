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

export const MinimalistTemplate: React.FC<TemplateComponentProps> = ({ quote }) => {
  const vm = deriveTemplateViewModel(quote, '#171717', 0.5, 88);
  const { t, accent, logoMaxWidth, logoAlignment, numberLabel, date2Label, toLabel } = vm;

  return (
    <div
      style={{
        width: `${vm.pageWidthPx}px`,
        minWidth: `${vm.pageWidthPx}px`,
        maxWidth: `${vm.pageWidthPx}px`,
        minHeight: `${vm.pageMinHeightPx}px`,
      }}
      className="text-neutral-900 bg-white font-sans text-xs leading-relaxed p-9 mx-auto box-border flex flex-col justify-between"
    >
      <div>
        {/* Document Header */}
        <div data-pdf-block="header" className="pb-3.5 border-b border-neutral-200 text-center">
          <div
            className="text-2xl font-bold tracking-tight uppercase break-words"
            style={{ color: accent }}
          >
            {quote.meta.title || vm.defaultTitle}
          </div>
          <DocumentTypeMetaStrip vm={vm} />
        </div>

        {/* From & Quote To Side by Side */}
        <div data-pdf-block="parties" className="grid grid-cols-2 gap-6 py-4 border-b border-neutral-100">
          {/* From */}
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1.5">
              {vm.fromLabel}
            </span>
            <div className={logoAlignment === 'left' ? 'flex flex-row items-start gap-3.5' : 'space-y-1.5'}>
              <DocumentLogo
                logoUrl={quote.branding.logoUrl}
                maxWidth={logoMaxWidth}
                maxHeightClass="max-h-[72px]"
                alignment={logoAlignment}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold tracking-tight text-neutral-950 break-words">
                  {quote.from.name || 'Your Company Name'}
                </p>
                <div className="text-neutral-500 text-[11px] space-y-0.5 mt-1 leading-snug">
                  {quote.from.email && <p className="break-all">{quote.from.email}</p>}
                  {quote.from.phone && <p className="break-words">{quote.from.phone}</p>}
                  {quote.from.address && <p className="break-words">{quote.from.address}</p>}
                  {quote.from.cityStateZip && <p className="break-words">{quote.from.cityStateZip}</p>}
                  {quote.from.taxId && (
                    <p className="font-mono text-neutral-600 break-words">{t.taxId}: {quote.from.taxId}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Quote To */}
          <div className="min-w-0 text-right">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1.5">
              {toLabel}
            </span>
            <p className="font-semibold text-sm text-neutral-950 break-words">{quote.to.name || 'Client Name'}</p>
            <div className="text-neutral-500 text-[11px] space-y-0.5 mt-1 leading-snug">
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

        {/* Line Items Table */}
        <div className="py-4">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-300 text-neutral-400 font-mono text-[10px] uppercase tracking-wider">
                <th className="py-2 pr-2 w-8">#</th>
                <th className="py-2 px-2">{t.description}</th>
                <th className="py-2 px-2 text-right w-16">{t.quantity}</th>
                <th className="py-2 px-2 text-right w-24">{t.rate}</th>
                <th className="py-2 pl-2 text-right w-28">{t.amount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {quote.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-2 font-mono text-[11px] text-neutral-400">{idx + 1}</td>
                  <td className="py-2.5 px-2">
                    <p className="font-medium text-neutral-900">{item.description || 'Item description'}</p>
                    {item.details && <p className="text-[11px] text-neutral-500 mt-0.5">{item.details}</p>}
                    <DocumentLineItemCodes item={item} />
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-neutral-700">
                    {item.quantity} {item.unit && <span className="text-[10px] text-neutral-400">{item.unit}</span>}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-neutral-700">
                    {formatMoney(item.rate, quote.currency)}
                  </td>
                  <td className="py-2.5 pl-2 text-right font-mono font-medium text-neutral-900">
                    {formatMoney(item.amount, quote.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Financials & Calculation Breakdown */}
        <div className="flex flex-row justify-between items-start gap-8 pt-4 pb-4 border-t border-neutral-200">
          <div className="w-1/2 space-y-3">
            {quote.payment.notes && (
              <div data-pdf-block="notes">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">
                  {t.notes}
                </span>
                <p className="text-neutral-600 text-[11px] whitespace-pre-line leading-relaxed">{quote.payment.notes}</p>
              </div>
            )}

            {quote.payment.terms && (
              <div data-pdf-block="terms">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">
                  {t.termsAndConditions}
                </span>
                <p className="text-neutral-500 text-[11px] whitespace-pre-line leading-relaxed">{quote.payment.terms}</p>
              </div>
            )}

            <DocumentPaymentBlock quote={quote} vm={vm} variant="minimalist" />
          </div>

          <DocumentTotals quote={quote} vm={vm} variant="minimalist" />
        </div>
      </div>

      {/* Signature & Document Details Footer */}
      <div className="mt-auto pt-4 space-y-4">
        {quote.signature.enabled && (
          <div data-pdf-block="signature" className="pt-4 border-t border-neutral-200">
            {quote.signature.declarationText && (
              <p className="text-[10px] text-neutral-400 italic mb-3 max-w-lg">
                {quote.signature.declarationText}
              </p>
            )}

            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                  {t.authorizedSignature}
                </span>
                {quote.signature.type === 'drawn' && quote.signature.dataUrl ? (
                  <div className="h-12 flex items-end">
                    <img src={quote.signature.dataUrl} alt="Signature" className="max-h-11 object-contain" />
                  </div>
                ) : (
                  <div className="h-9 flex items-end">
                    <span className="font-serif italic text-lg text-neutral-900">
                      {quote.signature.typedName || quote.from.name}
                    </span>
                  </div>
                )}
                <div className="w-48 border-b border-neutral-400 pt-1" />
                <p className="text-[11px] font-medium text-neutral-800">{quote.signature.signerTitle || 'Authorized Representative'}</p>
              </div>

              <div className="text-right space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                  {t.signatureDate}
                </span>
                <p className="font-mono text-xs text-neutral-800">{quote.signature.signedDate || quote.meta.issueDate}</p>
                <div className="w-32 border-b border-neutral-400 pt-1" />
              </div>
            </div>
          </div>
        )}

        <div
          data-pdf-block="doc-meta"
          className="pt-3 border-t border-neutral-200 flex flex-wrap justify-between items-center gap-x-6 gap-y-1 text-[11px] font-mono text-neutral-600"
        >
          <p><span className="text-neutral-400 font-sans">{numberLabel}:</span> <span className="font-semibold text-neutral-900">{quote.meta.quoteNumber}</span></p>
          <p><span className="text-neutral-400 font-sans">{vm.date1Label}:</span> {vm.formattedIssueDate}</p>
          {vm.showSecondaryDate && vm.formattedSecondaryDate && (
            <p><span className="text-neutral-400 font-sans">{date2Label}:</span> {vm.formattedSecondaryDate}</p>
          )}
          {quote.meta.poNumber && (
            <p><span className="text-neutral-400 font-sans">{vm.secondaryRefLabel}:</span> {quote.meta.poNumber}</p>
          )}
        </div>
      </div>
    </div>
  );
};
