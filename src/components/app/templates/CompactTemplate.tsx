import React from 'react';
import type { QuoteData } from '../../../types/quote';
import { formatMoney } from '../../../utils/calculations';
import { getTranslation } from '../../../data/translations';
import { getDocumentType, getPaymentStatus } from '../../../utils/documentMode';

interface TemplateProps {
  quote: QuoteData;
  pdfMode?: boolean;
}

export const CompactTemplate: React.FC<TemplateProps> = ({ quote, pdfMode = false }) => {
  const t = getTranslation(quote.language);
  const accent = quote.branding.accentColor || '#171717';
  const logoMaxWidth = Math.round(Math.min(76, Math.max(44, (quote.branding.logoWidth || 150) * 0.44)));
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
      <div className="text-neutral-900 bg-white font-mono text-[11px] leading-tight p-7 w-[794px] min-w-[794px] max-w-[794px] min-h-[1123px] mx-auto box-border flex flex-col justify-between border border-neutral-300">
        <div>
          {/* Compact Spec-Sheet Top Bar */}
          <div data-pdf-block="header" className="border-b border-neutral-300 pb-2.5 mb-3 text-center">
            <div className="text-xl font-bold uppercase tracking-wider font-sans break-words" style={{ color: accent }}>
              {quote.meta.title || defaultTitle}
            </div>
          </div>
  
          {/* From & Quote To Side by Side */}
          <div data-pdf-block="parties" className="grid grid-cols-2 gap-3 mb-3">
            <div className="min-w-0 border border-neutral-300 p-2.5 bg-neutral-50/50">
              <span className="text-[9px] uppercase tracking-widest text-neutral-400 block mb-1.5">// {t.from}</span>
              <div className="flex flex-row items-start gap-2.5">
                {quote.branding.logoUrl && (
                  <div className="shrink-0">
                    <img
                      src={quote.branding.logoUrl}
                      alt="Logo"
                      style={{ maxWidth: `${logoMaxWidth}px`, maxHeight: '56px', width: 'auto', height: 'auto' }}
                      className="block object-contain"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-bold text-xs tracking-tight font-sans text-neutral-950 break-words">
                    {quote.from.name || 'Your Company Name'}
                  </p>
                  {quote.from.email && <p className="text-neutral-600 text-[10px] break-all">{quote.from.email}</p>}
                  {quote.from.phone && <p className="text-neutral-600 text-[10px] break-words">{quote.from.phone}</p>}
                  {quote.from.address && <p className="text-neutral-600 text-[10px] break-words">{quote.from.address}</p>}
                  {quote.from.cityStateZip && <p className="text-neutral-600 text-[10px] break-words">{quote.from.cityStateZip}</p>}
                  {quote.from.taxId && <p className="text-neutral-700 text-[10px] break-words">TAX ID: {quote.from.taxId}</p>}
                </div>
              </div>
            </div>
  
            <div className="min-w-0 border border-neutral-300 p-2.5 bg-neutral-50/50 text-right">
              <span className="text-[9px] uppercase tracking-widest text-neutral-400 block mb-1.5">// {toLabel}</span>
              <div className="space-y-0.5">
                <p className="font-bold text-xs tracking-tight font-sans text-neutral-950 break-words">
                  {quote.to.name || 'Client Name'}
                </p>
                {quote.to.email && <p className="text-neutral-600 text-[10px] break-all">{quote.to.email}</p>}
                {quote.to.phone && <p className="text-neutral-600 text-[10px] break-words">{quote.to.phone}</p>}
                {quote.to.address && <p className="text-neutral-600 text-[10px] break-words">{quote.to.address}</p>}
                {quote.to.cityStateZip && <p className="text-neutral-600 text-[10px] break-words">{quote.to.cityStateZip}</p>}
                {quote.to.taxId && <p className="text-neutral-700 text-[10px] break-words">TAX ID: {quote.to.taxId}</p>}
              </div>
  
              {quote.to.hasShippingAddress && quote.to.shipToAddress && (
                <div className="mt-2 pt-1.5 border-t border-neutral-200">
                  <span className="text-[9px] uppercase tracking-widest text-neutral-400 block mb-0.5">// {t.shipTo}</span>
                  <p className="text-neutral-700 text-[10px] whitespace-pre-line break-words">{quote.to.shipToAddress}</p>
                </div>
              )}
            </div>
          </div>
  
          {/* High Density Table */}
          <table className="w-full text-left text-[11px] border border-neutral-300 mb-3">
            <thead className="bg-neutral-100 border-b border-neutral-300 text-[10px] uppercase">
              <tr>
                <th className="py-1.5 px-2 border-r border-neutral-300 w-8">#</th>
                <th className="py-1.5 px-2 border-r border-neutral-300">{t.description}</th>
                <th className="py-1.5 px-2 border-r border-neutral-300 text-right w-16">{t.quantity}</th>
                <th className="py-1.5 px-2 border-r border-neutral-300 text-right w-20">{t.rate}</th>
                <th className="py-1.5 px-2 text-right w-24">{t.amount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {quote.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="py-1.5 px-2 border-r border-neutral-300 text-neutral-400">{idx + 1}</td>
                  <td className="py-1.5 px-2 border-r border-neutral-300">
                    <span className="font-semibold">{item.description}</span>
                    {item.details && <span className="text-neutral-500 block text-[10px]">{item.details}</span>}
                  </td>
                  <td className="py-1.5 px-2 border-r border-neutral-300 text-right">{item.quantity} {item.unit}</td>
                  <td className="py-1.5 px-2 border-r border-neutral-300 text-right">{formatMoney(item.rate, quote.currency)}</td>
                  <td className="py-1.5 px-2 text-right font-bold">{formatMoney(item.amount, quote.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
  
          {/* Compact Totals & Banking */}
          <div className="grid grid-cols-2 gap-3 mb-3 items-start">
            <div className="space-y-2 text-[10px]">
              {quote.payment.notes && (
                <div data-pdf-block="notes" className="border border-neutral-300 p-2.5">
                  <span className="text-[9px] uppercase tracking-widest text-neutral-400 block">// NOTES</span>
                  <p className="text-neutral-700 whitespace-pre-line">{quote.payment.notes}</p>
                </div>
              )}
              {quote.payment.terms && (
                <div data-pdf-block="terms" className="border border-neutral-300 p-2.5">
                  <span className="text-[9px] uppercase tracking-widest text-neutral-400 block">// TERMS</span>
                  <p className="text-neutral-600 whitespace-pre-line">{quote.payment.terms}</p>
                </div>
              )}
              {isInvoice && (quote.payment.bankName || quote.payment.accountNumber || quote.payment.paymentLink) && (
                <div data-pdf-block="payment" className="border border-neutral-300 p-2.5 text-neutral-700 space-y-0.5">
                  <span className="text-[9px] uppercase tracking-widest text-neutral-400 block">// {t.paymentInstructions}</span>
                  {quote.payment.bankName && <p>BANK: {quote.payment.bankName}</p>}
                  {quote.payment.accountNumber && <p>ACC: {quote.payment.accountNumber}</p>}
                  {quote.payment.ibanSwift && <p>IBAN: {quote.payment.ibanSwift}</p>}
                  {quote.payment.paymentLink && <p className="break-all text-blue-600 underline">{quote.payment.paymentLink}</p>}
                </div>
              )}
            </div>
  
            <div data-pdf-block="totals" className="border border-neutral-300 p-2.5 space-y-1 text-right">
              <div className="flex justify-between text-neutral-600">
                <span>SUBTOTAL:</span>
                <span>{formatMoney(quote.financials.subtotal, quote.currency)}</span>
              </div>
              {quote.financials.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>DISCOUNT:</span>
                  <span>-{formatMoney(quote.financials.discountAmount, quote.currency)}</span>
                </div>
              )}
              {quote.financials.taxes.map(tax => (
                <div key={tax.id} className="flex justify-between text-neutral-600">
                  <span>{tax.name} ({tax.rate}%):</span>
                  <span>{formatMoney(tax.amount, quote.currency)}</span>
                </div>
              ))}
              <div className="flex justify-between py-1 border-t border-neutral-300 font-bold text-xs mt-1 text-neutral-950">
                <span>{t.total.toUpperCase()}:</span>
                <span style={{ color: accent }}>{formatMoney(quote.financials.total, quote.currency)}</span>
              </div>
              {isInvoice && (
                <>
                  <div className="flex justify-between text-neutral-600 text-[10px]">
                    <span>{t.amountPaid.toUpperCase()}:</span>
                    <span>{formatMoney(quote.financials.amountPaid, quote.currency)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-neutral-900 border-t border-neutral-200 pt-1 text-[11px]">
                    <span>{t.balanceDue.toUpperCase()}:</span>
                    <span>{formatMoney(quote.financials.balanceDue, quote.currency)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-600 text-[10px]">
                    <span>{t.paymentStatus.toUpperCase()}:</span>
                    <span className="font-bold text-neutral-900">{paymentStatusLabel.toUpperCase()}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
  
        <div className="mt-auto pt-2 space-y-2">
          {quote.signature.enabled && (
            <div data-pdf-block="signature" className="border-t border-neutral-300 pt-3 text-[10px]">
              {quote.signature.declarationText && (
                <p className="text-[9px] text-neutral-400 italic mb-2">{quote.signature.declarationText}</p>
              )}
              <div className="flex justify-between items-end">
                <div>
                  <span className="text-neutral-400">// AUTHORIZED SIGNATURE</span>
                  {quote.signature.type === 'drawn' && quote.signature.dataUrl ? (
                    <img src={quote.signature.dataUrl} alt="Signature" className="h-8 object-contain my-1" />
                  ) : (
                    <p className="font-serif italic text-sm my-1">{quote.signature.typedName || quote.from.name}</p>
                  )}
                  <div className="w-36 border-b border-neutral-400" />
                  {quote.signature.signerTitle && (
                    <p className="text-[10px] font-medium text-neutral-800 mt-0.5">{quote.signature.signerTitle}</p>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-neutral-400">// DATE</span>
                  <p className="my-1">{quote.signature.signedDate}</p>
                  <div className="w-24 border-b border-neutral-400" />
                </div>
              </div>
            </div>
          )}
  
          <div
            data-pdf-block="doc-meta"
            className="border border-neutral-300 bg-neutral-50/50 px-3 py-2 flex flex-wrap justify-between items-center gap-x-6 gap-y-1 text-[10px] text-neutral-700"
          >
            <span className="font-bold">{numberLabel.toUpperCase()}: {quote.meta.quoteNumber}</span>
            <span>{t.date.toUpperCase()}: {quote.meta.issueDate}</span>
            {quote.meta.validUntil && <span>{date2Label.toUpperCase()}: {quote.meta.validUntil}</span>}
            {quote.meta.poNumber && <span>{t.poNumber.toUpperCase()}: {quote.meta.poNumber}</span>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-neutral-900 bg-white font-mono text-[11px] leading-tight p-8 w-[794px] min-w-[794px] max-w-[794px] min-h-[1123px] mx-auto box-border flex flex-col justify-between border border-neutral-300">
      <div>
        {/* Compact Spec-Sheet Top Bar */}
        <div className="border-b border-neutral-300 pb-4 mb-4 flex justify-between items-start">
          <div className="space-y-1">
            {quote.branding.logoUrl && (
              <img
                src={quote.branding.logoUrl}
                alt="Logo"
                style={{ width: `${Math.min(quote.branding.logoWidth, 120)}px` }}
                className="max-h-12 object-contain mb-2"
              />
            )}
            <p className="font-bold text-sm tracking-tight font-sans">{quote.from.name}</p>
            <p className="text-neutral-600 text-[10px]">{quote.from.address} | {quote.from.cityStateZip}</p>
            <p className="text-neutral-600 text-[10px]">{quote.from.email} | {quote.from.phone}</p>
            {quote.from.taxId && <p className="text-neutral-600 text-[10px]">TAX ID: {quote.from.taxId}</p>}
          </div>

          <div className="text-right space-y-1">
            <div className="text-xl font-bold uppercase tracking-wider font-sans" style={{ color: accent }}>
              {quote.meta.title || defaultTitle}
            </div>
            <p className="text-xs font-bold">{numberLabel.toUpperCase()}: {quote.meta.quoteNumber}</p>
            <p className="text-[10px] text-neutral-600">{t.date.toUpperCase()}: {quote.meta.issueDate}</p>
            {quote.meta.validUntil && <p className="text-[10px] text-neutral-600">{date2Label.toUpperCase()}: {quote.meta.validUntil}</p>}
          </div>
        </div>

        {/* Client Spec */}
        <div className="border border-neutral-300 p-2.5 mb-4 grid grid-cols-2 gap-4 bg-neutral-50/50">
          <div>
            <span className="text-[9px] uppercase tracking-widest text-neutral-400 block">// {toLabel.toUpperCase()}</span>
            <p className="font-bold text-xs">{quote.to.name}</p>
            <p className="text-neutral-600 text-[10px]">{quote.to.address}, {quote.to.cityStateZip}</p>
            <p className="text-neutral-600 text-[10px]">{quote.to.email} | {quote.to.phone}</p>
          </div>
          <div className="text-right">
            <span className="text-[9px] uppercase tracking-widest text-neutral-400 block">// REFERENCES</span>
            <p className="text-[10px]">PO: {quote.meta.poNumber || 'N/A'}</p>
            {quote.to.taxId && <p className="text-[10px]">CLIENT TAX ID: {quote.to.taxId}</p>}
          </div>
        </div>

        {/* High Density Table */}
        <table className="w-full text-left text-[11px] border border-neutral-300 mb-4">
          <thead className="bg-neutral-100 border-b border-neutral-300 text-[10px] uppercase">
            <tr>
              <th className="py-1.5 px-2 border-r border-neutral-300 w-8">#</th>
              <th className="py-1.5 px-2 border-r border-neutral-300">{t.description}</th>
              <th className="py-1.5 px-2 border-r border-neutral-300 text-right w-16">{t.quantity}</th>
              <th className="py-1.5 px-2 border-r border-neutral-300 text-right w-20">{t.rate}</th>
              <th className="py-1.5 px-2 text-right w-24">{t.amount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {quote.items.map((item, idx) => (
              <tr key={item.id}>
                <td className="py-1.5 px-2 border-r border-neutral-300 text-neutral-400">{idx + 1}</td>
                <td className="py-1.5 px-2 border-r border-neutral-300">
                  <span className="font-semibold">{item.description}</span>
                  {item.details && <span className="text-neutral-500 block text-[10px]">{item.details}</span>}
                </td>
                <td className="py-1.5 px-2 border-r border-neutral-300 text-right">{item.quantity} {item.unit}</td>
                <td className="py-1.5 px-2 border-r border-neutral-300 text-right">{formatMoney(item.rate, quote.currency)}</td>
                <td className="py-1.5 px-2 text-right font-bold">{formatMoney(item.amount, quote.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Compact Totals & Banking */}
        <div className="grid grid-cols-2 gap-4">
          <div className="border border-neutral-300 p-2.5 space-y-2 text-[10px]">
            {quote.payment.notes && (
              <div>
                <span className="text-[9px] uppercase tracking-widest text-neutral-400 block">// NOTES</span>
                <p className="text-neutral-700 whitespace-pre-line">{quote.payment.notes}</p>
              </div>
            )}
            {quote.payment.terms && (
              <div>
                <span className="text-[9px] uppercase tracking-widest text-neutral-400 block">// TERMS</span>
                <p className="text-neutral-600 whitespace-pre-line">{quote.payment.terms}</p>
              </div>
            )}
            {isInvoice && quote.payment.accountNumber && (
              <div className="pt-1 border-t border-neutral-200 text-neutral-700">
                <span>WIRE: {quote.payment.bankName} | ACC: {quote.payment.accountNumber}</span>
              </div>
            )}
          </div>

          <div className="border border-neutral-300 p-2.5 space-y-1 text-right">
            <div className="flex justify-between text-neutral-600">
              <span>SUBTOTAL:</span>
              <span>{formatMoney(quote.financials.subtotal, quote.currency)}</span>
            </div>
            {quote.financials.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>DISCOUNT:</span>
                <span>-{formatMoney(quote.financials.discountAmount, quote.currency)}</span>
              </div>
            )}
            {quote.financials.taxes.map(tax => (
              <div key={tax.id} className="flex justify-between text-neutral-600">
                <span>{tax.name} ({tax.rate}%):</span>
                <span>{formatMoney(tax.amount, quote.currency)}</span>
              </div>
            ))}
            <div className="flex justify-between py-1 border-t border-neutral-300 font-bold text-xs mt-1 text-neutral-950">
              <span>{t.total.toUpperCase()}:</span>
              <span style={{ color: accent }}>{formatMoney(quote.financials.total, quote.currency)}</span>
            </div>
            {isInvoice && (
              <>
                <div className="flex justify-between text-neutral-600 text-[10px]">
                  <span>{t.amountPaid.toUpperCase()}:</span>
                  <span>{formatMoney(quote.financials.amountPaid, quote.currency)}</span>
                </div>
                <div className="flex justify-between font-bold text-neutral-900 border-t border-neutral-200 pt-1 text-[11px]">
                  <span>{t.balanceDue.toUpperCase()}:</span>
                  <span>{formatMoney(quote.financials.balanceDue, quote.currency)}</span>
                </div>
                <div className="flex justify-between text-neutral-600 text-[10px]">
                  <span>{t.paymentStatus.toUpperCase()}:</span>
                  <span className="font-bold text-neutral-900">{paymentStatusLabel.toUpperCase()}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {quote.signature.enabled && (
        <div className="border-t border-neutral-300 pt-3 mt-auto flex justify-between items-end text-[10px]">
          <div>
            <span className="text-neutral-400">// AUTHORIZED SIGNATURE</span>
            {quote.signature.type === 'drawn' && quote.signature.dataUrl ? (
              <img src={quote.signature.dataUrl} alt="Signature" className="h-8 object-contain my-1" />
            ) : (
              <p className="font-serif italic text-sm my-1">{quote.signature.typedName || quote.from.name}</p>
            )}
            <div className="w-36 border-b border-neutral-400" />
          </div>
          <div className="text-right">
            <span className="text-neutral-400">// DATE</span>
            <p className="my-1">{quote.signature.signedDate}</p>
            <div className="w-24 border-b border-neutral-400" />
          </div>
        </div>
      )}
    </div>
  );
};
