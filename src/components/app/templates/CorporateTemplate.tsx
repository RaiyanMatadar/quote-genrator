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

export const CorporateTemplate: React.FC<TemplateComponentProps> = ({ quote }) => {
  const vm = deriveTemplateViewModel(quote, '#171717', 0.48, 84);
  const { t, accent, logoMaxWidth, logoAlignment, numberLabel, date2Label, toLabel } = vm;

  return (
    <div
      style={{
        width: `${vm.pageWidthPx}px`,
        minWidth: `${vm.pageWidthPx}px`,
        maxWidth: `${vm.pageWidthPx}px`,
        minHeight: `${vm.pageMinHeightPx}px`,
      }}
      className="text-neutral-900 bg-white font-sans text-xs leading-relaxed p-9 mx-auto box-border flex flex-col justify-between shadow-xs"
    >
      <div>
        {/* Solid Header Banner */}
        <div
          data-pdf-block="header"
          className="p-5 rounded-t-md text-white mb-3 flex flex-row justify-between items-center gap-4"
          style={{ backgroundColor: accent }}
        >
          <div className="min-w-0">
            <div className="text-xl font-bold tracking-tight break-words">{quote.from.name || 'Your Company Name'}</div>
            {(quote.from.email || quote.from.phone) && (
              <p className="text-white/80 text-[11px] break-all">
                {quote.from.email || quote.from.phone}
              </p>
            )}
          </div>

          <div className="text-right shrink-0">
            <div className="text-2xl font-black uppercase tracking-wider">{quote.meta.title || vm.defaultTitle}</div>
          </div>
        </div>
        <div className="mb-4">
          <DocumentTypeMetaStrip vm={vm} />
        </div>

        {/* Two Column Addresses: From & Quote To */}
        <div data-pdf-block="parties" className="grid grid-cols-2 gap-5 mb-4">
          <div className="min-w-0 p-3.5 rounded-md border border-neutral-200 bg-neutral-50/50">
            <span className="text-[10px] font-mono uppercase font-bold text-neutral-500 block mb-1.5">
              {vm.fromLabel}
            </span>
            <div className={logoAlignment === 'left' ? 'flex flex-row items-start gap-3' : 'space-y-1.5'}>
              <DocumentLogo
                logoUrl={quote.branding.logoUrl}
                maxWidth={logoMaxWidth}
                maxHeightClass="max-h-16"
                alignment={logoAlignment}
                wrapperClassName={quote.branding.logoUrl && logoAlignment === 'left' ? 'bg-white p-1 rounded border border-neutral-200/80' : ''}
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-sm text-neutral-900 break-words">
                  {quote.from.name || 'Your Company Name'}
                </p>
                <div className="text-neutral-600 text-[11px] mt-1 space-y-0.5 leading-snug">
                  {quote.from.email && <p className="break-all">{quote.from.email}</p>}
                  {quote.from.phone && <p className="break-words">{quote.from.phone}</p>}
                  {quote.from.address && <p className="break-words">{quote.from.address}</p>}
                  {quote.from.cityStateZip && <p className="break-words">{quote.from.cityStateZip}</p>}
                  {quote.from.taxId && (
                    <p className="font-mono text-neutral-700 break-words">{t.taxId}: {quote.from.taxId}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 p-3.5 rounded-md border border-neutral-200 bg-neutral-50/50 text-right">
            <span className="text-[10px] font-mono uppercase font-bold text-neutral-500 block mb-1.5">
              {toLabel}
            </span>
            <p className="font-bold text-sm text-neutral-900 break-words">{quote.to.name || 'Client Name'}</p>
            <div className="text-neutral-600 text-[11px] mt-1 space-y-0.5 leading-snug">
              {quote.to.email && <p className="break-all">{quote.to.email}</p>}
              {quote.to.phone && <p className="break-words">{quote.to.phone}</p>}
              {quote.to.address && <p className="break-words">{quote.to.address}</p>}
              {quote.to.cityStateZip && <p className="break-words">{quote.to.cityStateZip}</p>}
              {quote.to.taxId && <p className="font-mono text-neutral-700 break-words">{t.taxId}: {quote.to.taxId}</p>}
            </div>

            {quote.to.hasShippingAddress && quote.to.shipToAddress && (
              <div className="mt-2.5 pt-2 border-t border-neutral-200">
                <span className="text-[10px] font-mono uppercase font-bold text-neutral-500 block mb-0.5">
                  {t.shipTo}
                </span>
                <p className="text-neutral-600 text-[11px] whitespace-pre-line break-words leading-snug">
                  {quote.to.shipToAddress}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Corporate Styled Table */}
        <div className="mb-6 border border-neutral-200 rounded-md overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-800 text-white font-mono text-[11px]">
              <tr>
                <th className="py-2.5 px-3 w-10">#</th>
                <th className="py-2.5 px-3">{t.description}</th>
                <th className="py-2.5 px-3 text-right w-16">{t.quantity}</th>
                <th className="py-2.5 px-3 text-right w-24">{t.rate}</th>
                <th className="py-2.5 px-3 text-right w-28">{t.amount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {quote.items.map((item, idx) => (
                <tr key={item.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-neutral-50/60'}>
                  <td className="py-3 px-3 font-mono text-neutral-400">{idx + 1}</td>
                  <td className="py-3 px-3">
                    <p className="font-semibold text-neutral-900">{item.description || 'Item description'}</p>
                    {item.details && <p className="text-[11px] text-neutral-500 mt-0.5">{item.details}</p>}
                    <DocumentLineItemCodes item={item} />
                  </td>
                  <td className="py-3 px-3 text-right font-mono">
                    {item.quantity} {item.unit && <span className="text-neutral-400 text-[10px]">{item.unit}</span>}
                  </td>
                  <td className="py-3 px-3 text-right font-mono">{formatMoney(item.rate, quote.currency)}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-neutral-900">
                    {formatMoney(item.amount, quote.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Corporate Financial Box */}
        <div className="flex flex-row justify-between items-start gap-8 mb-4">
          <div className="w-1/2 space-y-3">
            {quote.payment.notes && (
              <div data-pdf-block="notes">
                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500 font-bold block mb-1">
                  {t.notes}
                </span>
                <p className="text-neutral-600 text-[11px] whitespace-pre-line">{quote.payment.notes}</p>
              </div>
            )}
            {quote.payment.terms && (
              <div data-pdf-block="terms">
                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500 font-bold block mb-1">
                  {t.termsAndConditions}
                </span>
                <p className="text-neutral-500 text-[11px] whitespace-pre-line">{quote.payment.terms}</p>
              </div>
            )}
            <DocumentPaymentBlock quote={quote} vm={vm} variant="corporate" />
          </div>

          <DocumentTotals quote={quote} vm={vm} variant="corporate" />
        </div>
      </div>

      {/* Corporate Signature & Document Meta */}
      <div className="mt-auto pt-4 space-y-4">
        {quote.signature.enabled && (
          <div data-pdf-block="signature" className="pt-4 border-t border-neutral-300">
            {quote.signature.declarationText && (
              <p className="text-[10px] text-neutral-400 italic mb-3 max-w-lg">
                {quote.signature.declarationText}
              </p>
            )}
            <div className="flex justify-between items-end">
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-neutral-400 block">
                  {t.authorizedSignature}
                </span>
                {quote.signature.type === 'drawn' && quote.signature.dataUrl ? (
                  <img src={quote.signature.dataUrl} alt="Signature" className="h-12 object-contain" />
                ) : (
                  <p className="font-serif italic text-lg text-neutral-900 py-1">
                    {quote.signature.typedName || quote.from.name}
                  </p>
                )}
                <div className="w-56 border-b border-neutral-900 pt-1" />
                <p className="text-xs font-semibold text-neutral-800 mt-1">{quote.signature.signerTitle || 'Executive Officer'}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono uppercase font-bold text-neutral-400 block">{t.signatureDate}</span>
                <p className="font-mono text-xs">{quote.signature.signedDate || quote.meta.issueDate}</p>
                <div className="w-32 border-b border-neutral-900 pt-1" />
              </div>
            </div>
          </div>
        )}

        <div
          data-pdf-block="doc-meta"
          className="grid grid-cols-4 gap-4 p-2.5 bg-neutral-100 rounded-md font-mono text-[11px]"
        >
          <div>
            <span className="text-neutral-500 font-sans block text-[10px] uppercase">{numberLabel}</span>
            <span className="font-semibold text-neutral-900">{quote.meta.quoteNumber}</span>
          </div>
          <div>
            <span className="text-neutral-500 font-sans block text-[10px] uppercase">{vm.date1Label}</span>
            <span className="font-semibold">{vm.formattedIssueDate}</span>
          </div>
          <div>
            <span className="text-neutral-500 font-sans block text-[10px] uppercase">{date2Label}</span>
            <span className="font-semibold">{vm.formattedSecondaryDate || 'Net 30'}</span>
          </div>
          <div>
            <span className="text-neutral-500 font-sans block text-[10px] uppercase">{vm.secondaryRefLabel}</span>
            <span className="font-semibold">{quote.meta.poNumber || 'N/A'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
