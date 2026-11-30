import React from 'react';
import type { QuoteData } from '../../../types/quote';
import { formatMoney } from '../../../utils/calculations';
import { getTranslation } from '../../../data/translations';
import { getDocumentType, getPaymentStatus } from '../../../utils/documentMode';

interface TemplateProps {
  quote: QuoteData;
  pdfMode?: boolean;
}

export const NordicTemplate: React.FC<TemplateProps> = ({ quote, pdfMode = false }) => {
  const t = getTranslation(quote.language);
  const accent = quote.branding.accentColor || '#10b981';
  const logoMaxWidth = Math.round(Math.min(84, Math.max(48, (quote.branding.logoWidth || 150) * 0.48)));
  const isInvoice = getDocumentType(quote) === 'invoice';
  const defaultTitle = isInvoice ? t.invoice : t.quotation;
  const numberLabel = isInvoice ? t.invoiceNumber : t.quoteNumber;
  const date2Label = isInvoice ? t.dueDate : t.validUntil;
  const toLabel = isInvoice ? t.billTo : t.to;
  const paymentStatus = getPaymentStatus(
    quote.financials.total,
    quote.financials.amountPaid,
    quote.financials.balanceDue
  );
  const paymentStatusLabel =
    paymentStatus === 'paid'
      ? t.statusPaid
      : paymentStatus === 'partially_paid'
      ? t.statusPartiallyPaid
      : t.statusUnpaid;

  if (pdfMode) {
    return (
      <div className="text-neutral-800 bg-[#fafafa] font-sans text-xs leading-relaxed p-9 w-[794px] min-w-[794px] max-w-[794px] min-h-[1123px] mx-auto box-border flex flex-col justify-between">
        <div>
          {/* Soft Nordic Header */}
          <div data-pdf-block="header" className="bg-white px-5 py-3.5 rounded-2xl border border-neutral-200/80 mb-4 flex flex-row justify-center items-center">
            <span
              className="inline-block px-4 py-1 rounded-full text-white text-xs font-mono uppercase tracking-widest font-semibold"
              style={{ backgroundColor: accent }}
            >
              {quote.meta.title || defaultTitle}
            </span>
          </div>
  
          {/* From & Quote To Side by Side */}
          <div data-pdf-block="parties" className="grid grid-cols-2 gap-4 mb-4">
            {/* From Card */}
            <div className="min-w-0 bg-white p-4 rounded-2xl border border-neutral-200/80">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1.5">{t.from}</span>
              <div className="flex flex-row items-start gap-3">
                {quote.branding.logoUrl && (
                  <div className="shrink-0">
                    <img
                      src={quote.branding.logoUrl}
                      alt="Logo"
                      style={{ maxWidth: `${logoMaxWidth}px`, maxHeight: '64px', width: 'auto', height: 'auto' }}
                      className="block object-contain"
                    />
                  </div>
                )}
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
                      <p className="font-semibold text-neutral-900">{item.description}</p>
                      {item.details && <p className="text-[11px] text-neutral-500 mt-0.5">{item.details}</p>}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-neutral-600">{item.quantity}</td>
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
              {isInvoice && (quote.payment.bankName || quote.payment.accountNumber || quote.payment.paymentLink) && (
                <div data-pdf-block="payment" className="bg-white p-5 rounded-2xl border border-neutral-200/80 text-[11px] space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">{t.paymentInstructions}</span>
                  {quote.payment.bankName && <p><span className="text-neutral-400">{t.bankName}:</span> {quote.payment.bankName}</p>}
                  {quote.payment.accountNumber && <p><span className="text-neutral-400">{t.accountNumber}:</span> {quote.payment.accountNumber}</p>}
                  {quote.payment.ibanSwift && <p><span className="text-neutral-400">{t.ibanSwift}:</span> {quote.payment.ibanSwift}</p>}
                  {quote.payment.paymentLink && (
                    <p className="pt-1">
                      <span className="text-neutral-400">{t.payOnline}:</span>{' '}
                      <span className="text-blue-600 underline font-mono break-all">{quote.payment.paymentLink}</span>
                    </p>
                  )}
                </div>
              )}
            </div>
  
            <div data-pdf-block="totals" className="bg-white p-5 rounded-2xl border border-neutral-200/80 space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 text-neutral-500">
                <span className="font-sans">{t.subtotal}</span>
                <span>{formatMoney(quote.financials.subtotal, quote.currency)}</span>
              </div>
              {quote.financials.discountAmount > 0 && (
                <div className="flex justify-between py-1 text-emerald-600">
                  <span className="font-sans">{t.discount}</span>
                  <span>-{formatMoney(quote.financials.discountAmount, quote.currency)}</span>
                </div>
              )}
              {quote.financials.taxes.map(tax => (
                <div key={tax.id} className="flex justify-between py-1 text-neutral-500">
                  <span className="font-sans">{tax.name}</span>
                  <span>{formatMoney(tax.amount, quote.currency)}</span>
                </div>
              ))}
              <div className="flex justify-between py-3 border-t border-neutral-100 font-bold text-base text-neutral-900 mt-2">
                <span className="font-sans">{t.total}</span>
                <span style={{ color: accent }}>{formatMoney(quote.financials.total, quote.currency)}</span>
              </div>
              {isInvoice && (
                <>
                  <div className="flex justify-between py-1 text-neutral-500 text-[11px]">
                    <span className="font-sans">{t.amountPaid}</span>
                    <span>{formatMoney(quote.financials.amountPaid, quote.currency)}</span>
                  </div>
                  <div className="flex justify-between py-1 font-semibold text-neutral-900 border-t border-neutral-100">
                    <span className="font-sans">{t.balanceDue}</span>
                    <span>{formatMoney(quote.financials.balanceDue, quote.currency)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-[11px] text-neutral-600">
                    <span className="font-sans">{t.paymentStatus}</span>
                    <span className="font-sans font-semibold text-neutral-900">{paymentStatusLabel}</span>
                  </div>
                </>
              )}
            </div>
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
                  <p className="font-mono text-xs">{quote.signature.signedDate}</p>
                </div>
              </div>
            </div>
          )}
  
          <div
            data-pdf-block="doc-meta"
            className="bg-white px-5 py-3.5 rounded-2xl border border-neutral-200/80 flex flex-wrap justify-between items-center gap-x-6 gap-y-1 font-mono text-[11px] text-neutral-500"
          >
            <span><span className="font-sans text-neutral-400">{numberLabel}:</span> <span className="font-bold text-neutral-900">{quote.meta.quoteNumber}</span></span>
            <span><span className="font-sans text-neutral-400">{t.date}:</span> {quote.meta.issueDate}</span>
            {quote.meta.validUntil && (
              <span><span className="font-sans text-neutral-400">{date2Label}:</span> {quote.meta.validUntil}</span>
            )}
            {quote.meta.poNumber && (
              <span><span className="font-sans text-neutral-400">{t.poNumber}:</span> {quote.meta.poNumber}</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-neutral-800 bg-[#fafafa] font-sans text-xs leading-relaxed p-12 w-[794px] min-w-[794px] max-w-[794px] min-h-[1123px] mx-auto box-border flex flex-col justify-between">
      <div>
        {/* Soft Nordic Header */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 mb-6 flex flex-row justify-between items-start gap-4">
          <div>
            {quote.branding.logoUrl && (
              <img
                src={quote.branding.logoUrl}
                alt="Logo"
                style={{ width: `${quote.branding.logoWidth}px` }}
                className="max-h-16 object-contain mb-3"
              />
            )}
            <div className="text-lg font-bold text-neutral-900">{quote.from.name}</div>
            <p className="text-neutral-500 text-[11px]">{quote.from.address} · {quote.from.cityStateZip}</p>
          </div>

          <div className="text-right">
            <span
              className="inline-block px-3 py-1 rounded-full text-white text-[10px] font-mono uppercase tracking-widest font-semibold mb-2"
              style={{ backgroundColor: accent }}
            >
              {quote.meta.title || defaultTitle}
            </span>
            <p className="text-sm font-mono font-bold text-neutral-900">#{quote.meta.quoteNumber}</p>
            <p className="text-neutral-400 font-mono text-[11px]">{quote.meta.issueDate}</p>
          </div>
        </div>

        {/* Client Box */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 mb-6">
          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">{toLabel}</span>
          <p className="text-base font-bold text-neutral-900">{quote.to.name}</p>
          <div className="text-neutral-500 text-[11px] mt-1 space-y-0.5">
            <p>{quote.to.address}, {quote.to.cityStateZip}</p>
            <p>{quote.to.email} · {quote.to.phone}</p>
          </div>
        </div>

        {/* Rounded Items Container */}
        <div className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden mb-6">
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
                    <p className="font-semibold text-neutral-900">{item.description}</p>
                    {item.details && <p className="text-[11px] text-neutral-500 mt-0.5">{item.details}</p>}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-neutral-600">{item.quantity}</td>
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
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 space-y-3">
            {quote.payment.notes && (
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">{t.notes}</span>
                <p className="text-neutral-600 text-[11px] whitespace-pre-line">{quote.payment.notes}</p>
              </div>
            )}
            {quote.payment.terms && (
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">{t.termsAndConditions}</span>
                <p className="text-neutral-500 text-[11px] whitespace-pre-line">{quote.payment.terms}</p>
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 space-y-2 text-xs font-mono">
            <div className="flex justify-between py-1 text-neutral-500">
              <span className="font-sans">{t.subtotal}</span>
              <span>{formatMoney(quote.financials.subtotal, quote.currency)}</span>
            </div>
            {quote.financials.discountAmount > 0 && (
              <div className="flex justify-between py-1 text-emerald-600">
                <span className="font-sans">{t.discount}</span>
                <span>-{formatMoney(quote.financials.discountAmount, quote.currency)}</span>
              </div>
            )}
            {quote.financials.taxes.map(tax => (
              <div key={tax.id} className="flex justify-between py-1 text-neutral-500">
                <span className="font-sans">{tax.name}</span>
                <span>{formatMoney(tax.amount, quote.currency)}</span>
              </div>
            ))}
            <div className="flex justify-between py-3 border-t border-neutral-100 font-bold text-base text-neutral-900 mt-2">
              <span className="font-sans">{t.total}</span>
              <span style={{ color: accent }}>{formatMoney(quote.financials.total, quote.currency)}</span>
            </div>
            {isInvoice && (
              <>
                <div className="flex justify-between py-1 text-neutral-500 text-[11px]">
                  <span className="font-sans">{t.amountPaid}</span>
                  <span>{formatMoney(quote.financials.amountPaid, quote.currency)}</span>
                </div>
                <div className="flex justify-between py-1 font-semibold text-neutral-900 border-t border-neutral-100">
                  <span className="font-sans">{t.balanceDue}</span>
                  <span>{formatMoney(quote.financials.balanceDue, quote.currency)}</span>
                </div>
                <div className="flex justify-between py-1 text-[11px] text-neutral-600">
                  <span className="font-sans">{t.paymentStatus}</span>
                  <span className="font-sans font-semibold text-neutral-900">{paymentStatusLabel}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {quote.signature.enabled && (
        <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 mt-auto flex justify-between items-end">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">{t.authorizedSignature}</span>
            {quote.signature.type === 'drawn' && quote.signature.dataUrl ? (
              <img src={quote.signature.dataUrl} alt="Signature" className="h-10 object-contain" />
            ) : (
              <p className="font-serif italic text-base text-neutral-900 py-1">{quote.signature.typedName || quote.from.name}</p>
            )}
            <div className="w-40 border-b border-neutral-300 pt-1" />
          </div>
          <div className="text-right">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">{t.signatureDate}</span>
            <p className="font-mono text-xs">{quote.signature.signedDate}</p>
          </div>
        </div>
      )}
    </div>
  );
};
