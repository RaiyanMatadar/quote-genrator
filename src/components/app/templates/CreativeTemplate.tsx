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

export const CreativeTemplate: React.FC<TemplateComponentProps> = ({ quote }) => {
  const vm = deriveTemplateViewModel(quote, '#7928ca', 0.48, 84);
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
        {/* Creative Top Accent Line */}
        <div className="h-2 w-full rounded-full mb-4" style={{ backgroundColor: accent }} />

        {/* Header */}
        <div data-pdf-block="header" className="pb-3">
          <div className="flex flex-row justify-between items-center gap-6">
            <div className="min-w-0">
              <div className="text-2xl font-black tracking-tight text-neutral-950 break-words">
                {quote.from.name || 'Your Company Name'}
              </div>
            </div>

            <div className="text-right bg-neutral-900 text-white px-5 py-3 rounded-xl shrink-0">
              <span className="text-sm font-mono font-black uppercase tracking-wider text-white block">
                {quote.meta.title || vm.defaultTitle}
              </span>
            </div>
          </div>
          <DocumentTypeMetaStrip vm={vm} />
        </div>

        {/* Addresses in Pill Cards: From & Quote To */}
        <div data-pdf-block="parties" className="grid grid-cols-2 gap-4 my-4">
          <div className="min-w-0 p-3.5 rounded-xl bg-neutral-50 border border-neutral-100">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1.5">{vm.fromLabel}</span>
            <div className={logoAlignment === 'left' ? 'flex flex-row items-start gap-3' : 'space-y-1.5'}>
              <DocumentLogo
                logoUrl={quote.branding.logoUrl}
                maxWidth={logoMaxWidth}
                maxHeightClass="max-h-16"
                alignment={logoAlignment}
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-sm text-neutral-900 break-words">
                  {quote.from.name || 'Your Company Name'}
                </p>
                <div className="text-neutral-500 text-[11px] space-y-0.5 mt-1 leading-snug">
                  {quote.from.email && <p className="break-all">{quote.from.email}</p>}
                  {quote.from.phone && <p className="break-words">{quote.from.phone}</p>}
                  {quote.from.address && <p className="break-words">{quote.from.address}</p>}
                  {quote.from.cityStateZip && <p className="break-words">{quote.from.cityStateZip}</p>}
                  {quote.from.taxId && <p className="font-mono text-neutral-600 break-words">{t.taxId}: {quote.from.taxId}</p>}
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 p-3.5 rounded-xl bg-neutral-50 border border-neutral-100 text-right">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1.5">{toLabel}</span>
            <p className="font-bold text-sm text-neutral-900 break-words">{quote.to.name || 'Client Name'}</p>
            <div className="text-neutral-500 text-[11px] space-y-0.5 mt-1 leading-snug">
              {quote.to.email && <p className="break-all">{quote.to.email}</p>}
              {quote.to.phone && <p className="break-words">{quote.to.phone}</p>}
              {quote.to.address && <p className="break-words">{quote.to.address}</p>}
              {quote.to.cityStateZip && <p className="break-words">{quote.to.cityStateZip}</p>}
              {quote.to.taxId && <p className="font-mono text-neutral-600 break-words">{t.taxId}: {quote.to.taxId}</p>}
            </div>

            {quote.to.hasShippingAddress && quote.to.shipToAddress && (
              <div className="mt-2.5 pt-2 border-t border-neutral-200/70">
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

        {/* Creative Items Table */}
        <div className="my-5">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-neutral-900 text-neutral-900 font-mono text-[11px] uppercase font-bold">
                <th className="py-2.5 px-2 w-8">#</th>
                <th className="py-2.5 px-2">{t.description}</th>
                <th className="py-2.5 px-2 text-right w-16">{t.quantity}</th>
                <th className="py-2.5 px-2 text-right w-24">{t.rate}</th>
                <th className="py-2.5 px-2 text-right w-28">{t.amount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {quote.items.map((item, idx) => (
                <tr key={item.id} className="hover:bg-neutral-50/50">
                  <td className="py-3 px-2 font-mono text-neutral-400">{idx + 1}</td>
                  <td className="py-3 px-2">
                    <p className="font-bold text-neutral-900">{item.description || 'Item description'}</p>
                    {item.details && <p className="text-[11px] text-neutral-500 mt-0.5">{item.details}</p>}
                    <DocumentLineItemCodes item={item} />
                  </td>
                  <td className="py-3 px-2 text-right font-mono font-medium">
                    {item.quantity} {item.unit && <span className="text-neutral-400 text-[10px]">{item.unit}</span>}
                  </td>
                  <td className="py-3 px-2 text-right font-mono">{formatMoney(item.rate, quote.currency)}</td>
                  <td className="py-3 px-2 text-right font-mono font-bold text-neutral-900">
                    {formatMoney(item.amount, quote.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Details & Totals */}
        <div className="flex flex-row justify-between items-start gap-8 pt-4 pb-4 border-t-2 border-neutral-900">
          <div className="w-1/2 space-y-3">
            {quote.payment.notes && (
              <div data-pdf-block="notes">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-0.5">{t.notes}</span>
                <p className="text-neutral-600 text-[11px] whitespace-pre-line">{quote.payment.notes}</p>
              </div>
            )}
            {quote.payment.terms && (
              <div data-pdf-block="terms">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-0.5">{t.termsAndConditions}</span>
                <p className="text-neutral-500 text-[11px] whitespace-pre-line">{quote.payment.terms}</p>
              </div>
            )}
            <DocumentPaymentBlock quote={quote} vm={vm} variant="creative" />
          </div>

          <DocumentTotals quote={quote} vm={vm} variant="creative" />
        </div>
      </div>

      <div className="mt-auto pt-4 space-y-4">
        {quote.signature.enabled && (
          <div data-pdf-block="signature" className="pt-4 border-t border-neutral-200">
            {quote.signature.declarationText && (
              <p className="text-[10px] text-neutral-400 italic mb-3 max-w-lg">
                {quote.signature.declarationText}
              </p>
            )}
            <div className="flex justify-between items-end">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">{t.authorizedSignature}</span>
                {quote.signature.type === 'drawn' && quote.signature.dataUrl ? (
                  <img src={quote.signature.dataUrl} alt="Signature" className="h-12 object-contain" />
                ) : (
                  <p className="font-serif italic text-lg text-neutral-900">{quote.signature.typedName || quote.from.name}</p>
                )}
                <div className="w-48 border-b-2 border-neutral-900 pt-1" />
                {quote.signature.signerTitle && (
                  <p className="text-[11px] font-medium text-neutral-800 mt-1">{quote.signature.signerTitle}</p>
                )}
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">{t.signatureDate}</span>
                <p className="font-mono text-xs font-bold">{quote.signature.signedDate || quote.meta.issueDate}</p>
                <div className="w-32 border-b-2 border-neutral-900 pt-1" />
              </div>
            </div>
          </div>
        )}

        <div
          data-pdf-block="doc-meta"
          className="bg-neutral-900 text-white px-4 py-3 rounded-xl font-mono text-[11px] flex flex-wrap justify-between items-center gap-x-6 gap-y-1"
        >
          <p><span className="text-neutral-400 font-sans">{numberLabel}:</span> <span className="font-bold">{quote.meta.quoteNumber}</span></p>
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
