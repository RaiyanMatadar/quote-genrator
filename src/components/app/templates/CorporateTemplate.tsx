import React from 'react';
import type { QuoteData } from '../../../types/quote';
import { formatMoney } from '../../../utils/calculations';
import { getTranslation } from '../../../data/translations';
import { getDocumentType, getPaymentStatus } from '../../../utils/documentMode';

interface TemplateProps {
  quote: QuoteData;
  pdfMode?: boolean;
}

export const CorporateTemplate: React.FC<TemplateProps> = ({ quote, pdfMode = false }) => {
  const t = getTranslation(quote.language);
  const accent = quote.branding.accentColor || '#171717';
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
      <div className="text-neutral-900 bg-white font-sans text-xs leading-relaxed p-9 w-[794px] min-w-[794px] max-w-[794px] min-h-[1123px] mx-auto box-border flex flex-col justify-between shadow-xs">
        <div>
          {/* Solid Header Banner */}
          <div
            data-pdf-block="header"
            className="p-5 rounded-t-md text-white mb-5 flex flex-row justify-between items-center gap-4"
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
              <div className="text-2xl font-black uppercase tracking-wider">{quote.meta.title || defaultTitle}</div>
            </div>
          </div>
  
          {/* Two Column Addresses: From & Quote To */}
          <div data-pdf-block="parties" className="grid grid-cols-2 gap-5 mb-4">
            <div className="min-w-0 p-3.5 rounded-md border border-neutral-200 bg-neutral-50/50">
              <span className="text-[10px] font-mono uppercase font-bold text-neutral-500 block mb-1.5">
                {t.from}
              </span>
              <div className="flex flex-row items-start gap-3">
                {quote.branding.logoUrl && (
                  <div className="shrink-0 bg-white p-1 rounded border border-neutral-200/80">
                    <img
                      src={quote.branding.logoUrl}
                      alt="Company Logo"
                      style={{ maxWidth: `${logoMaxWidth}px`, maxHeight: '64px', width: 'auto', height: 'auto' }}
                      className="block object-contain"
                    />
                  </div>
                )}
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
                      <p className="font-semibold text-neutral-900">{item.description}</p>
                      {item.details && <p className="text-[11px] text-neutral-500 mt-0.5">{item.details}</p>}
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
              {isInvoice && (quote.payment.bankName || quote.payment.accountNumber || quote.payment.paymentLink) && (
                <div data-pdf-block="payment" className="p-3 bg-neutral-50 rounded-md border border-neutral-200 text-[11px] space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500 font-bold block mb-1">
                    {t.paymentInstructions}
                  </span>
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
  
            <div data-pdf-block="totals" className="w-2/5 p-4 rounded-md bg-neutral-50 border border-neutral-200 space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 text-neutral-600">
                <span className="font-sans">{t.subtotal}:</span>
                <span>{formatMoney(quote.financials.subtotal, quote.currency)}</span>
              </div>
  
              {quote.financials.discountAmount > 0 && (
                <div className="flex justify-between py-1 text-emerald-600">
                  <span className="font-sans">{t.discount}:</span>
                  <span>-{formatMoney(quote.financials.discountAmount, quote.currency)}</span>
                </div>
              )}
  
              {quote.financials.taxes.map(tax => (
                <div key={tax.id} className="flex justify-between py-1 text-neutral-600">
                  <span className="font-sans">{tax.name} ({tax.rate}%):</span>
                  <span>{formatMoney(tax.amount, quote.currency)}</span>
                </div>
              ))}
  
              {quote.financials.shipping > 0 && (
                <div className="flex justify-between py-1 text-neutral-600">
                  <span className="font-sans">{t.shipping}:</span>
                  <span>{formatMoney(quote.financials.shipping, quote.currency)}</span>
                </div>
              )}
  
              <div
                className="flex justify-between py-2 border-t-2 font-bold text-sm text-white px-2 rounded mt-2"
                style={{ backgroundColor: accent }}
              >
                <span className="font-sans">{t.total}:</span>
                <span>{formatMoney(quote.financials.total, quote.currency)}</span>
              </div>
  
              {isInvoice && (
                <>
                  <div className="flex justify-between py-1 text-neutral-600 text-[11px]">
                    <span className="font-sans">{t.amountPaid}:</span>
                    <span>{formatMoney(quote.financials.amountPaid, quote.currency)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-neutral-700 font-bold border-t border-neutral-200">
                    <span className="font-sans">{t.balanceDue}:</span>
                    <span>{formatMoney(quote.financials.balanceDue, quote.currency)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-neutral-600 text-[11px]">
                    <span className="font-sans">{t.paymentStatus}:</span>
                    <span className="font-sans font-semibold text-neutral-900">{paymentStatusLabel}</span>
                  </div>
                </>
              )}
            </div>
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
                  <p className="font-mono text-xs">{quote.signature.signedDate}</p>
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
              <span className="text-neutral-500 font-sans block text-[10px] uppercase">{t.date}</span>
              <span className="font-semibold">{quote.meta.issueDate}</span>
            </div>
            <div>
              <span className="text-neutral-500 font-sans block text-[10px] uppercase">{date2Label}</span>
              <span className="font-semibold">{quote.meta.validUntil || 'Net 30'}</span>
            </div>
            <div>
              <span className="text-neutral-500 font-sans block text-[10px] uppercase">{t.poNumber}</span>
              <span className="font-semibold">{quote.meta.poNumber || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-neutral-900 bg-white font-sans text-xs leading-relaxed p-12 w-[794px] min-w-[794px] max-w-[794px] min-h-[1123px] mx-auto box-border flex flex-col justify-between shadow-xs">
      <div>
        {/* Solid Header Banner */}
        <div
          className="p-6 rounded-t-md text-white mb-8 flex flex-row justify-between items-center gap-4"
          style={{ backgroundColor: accent }}
        >
          <div className="flex items-center gap-4">
            {quote.branding.logoUrl && (
              <div className="bg-white p-2 rounded max-h-16 flex items-center justify-center">
                <img
                  src={quote.branding.logoUrl}
                  alt="Company Logo"
                  style={{ width: `${Math.min(quote.branding.logoWidth, 140)}px` }}
                  className="max-h-12 object-contain"
                />
              </div>
            )}
            <div>
              <div className="text-xl font-bold tracking-tight">{quote.from.name || 'Your Company Name'}</div>
              <p className="text-white/80 text-[11px]">{quote.from.email || quote.from.phone}</p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-black uppercase tracking-wider">{quote.meta.title || defaultTitle}</div>
            <p className="font-mono text-xs text-white/90 font-medium">#{quote.meta.quoteNumber}</p>
          </div>
        </div>

        {/* Meta Bar */}
        <div className="grid grid-cols-4 gap-4 p-3 bg-neutral-100 rounded-md font-mono text-[11px] mb-8">
          <div>
            <span className="text-neutral-500 font-sans block text-[10px] uppercase">{t.date}</span>
            <span className="font-semibold">{quote.meta.issueDate}</span>
          </div>
          <div>
            <span className="text-neutral-500 font-sans block text-[10px] uppercase">{date2Label}</span>
            <span className="font-semibold">{quote.meta.validUntil || 'Net 30'}</span>
          </div>
          <div>
            <span className="text-neutral-500 font-sans block text-[10px] uppercase">{t.poNumber}</span>
            <span className="font-semibold">{quote.meta.poNumber || 'N/A'}</span>
          </div>
          <div>
            <span className="text-neutral-500 font-sans block text-[10px] uppercase">{t.total}</span>
            <span className="font-bold text-neutral-900">{formatMoney(quote.financials.total, quote.currency)}</span>
          </div>
        </div>

        {/* Two Column Addresses */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="p-4 rounded-md border border-neutral-200 bg-neutral-50/50">
            <span className="text-[10px] font-mono uppercase font-bold text-neutral-500 block mb-1">
              {t.from}
            </span>
            <p className="font-bold text-sm text-neutral-900">{quote.from.name}</p>
            <div className="text-neutral-600 text-[11px] mt-1 space-y-0.5">
              <p>{quote.from.address}</p>
              <p>{quote.from.cityStateZip}</p>
              <p>{quote.from.phone}</p>
              {quote.from.taxId && <p className="font-mono text-neutral-700">{t.taxId}: {quote.from.taxId}</p>}
            </div>
          </div>

          <div className="p-4 rounded-md border border-neutral-200 bg-neutral-50/50">
            <span className="text-[10px] font-mono uppercase font-bold text-neutral-500 block mb-1">
              {toLabel}
            </span>
            <p className="font-bold text-sm text-neutral-900">{quote.to.name || 'Client Name'}</p>
            <div className="text-neutral-600 text-[11px] mt-1 space-y-0.5">
              <p>{quote.to.address}</p>
              <p>{quote.to.cityStateZip}</p>
              <p>{quote.to.email}</p>
              <p>{quote.to.phone}</p>
              {quote.to.taxId && <p className="font-mono text-neutral-700">{t.taxId}: {quote.to.taxId}</p>}
            </div>
          </div>
        </div>

        {/* Corporate Styled Table */}
        <div className="mb-8 border border-neutral-200 rounded-md overflow-hidden">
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
                    <p className="font-semibold text-neutral-900">{item.description}</p>
                    {item.details && <p className="text-[11px] text-neutral-500 mt-0.5">{item.details}</p>}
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
        <div className="flex flex-row justify-between items-start gap-8 mb-8">
          <div className="w-1/2 space-y-4">
            {quote.payment.notes && (
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500 font-bold block mb-1">
                  {t.notes}
                </span>
                <p className="text-neutral-600 text-[11px] whitespace-pre-line">{quote.payment.notes}</p>
              </div>
            )}
            {quote.payment.terms && (
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500 font-bold block mb-1">
                  {t.termsAndConditions}
                </span>
                <p className="text-neutral-500 text-[11px] whitespace-pre-line">{quote.payment.terms}</p>
              </div>
            )}
          </div>

          <div className="w-2/5 p-4 rounded-md bg-neutral-50 border border-neutral-200 space-y-2 text-xs font-mono">
            <div className="flex justify-between py-1 text-neutral-600">
              <span className="font-sans">{t.subtotal}:</span>
              <span>{formatMoney(quote.financials.subtotal, quote.currency)}</span>
            </div>

            {quote.financials.discountAmount > 0 && (
              <div className="flex justify-between py-1 text-emerald-600">
                <span className="font-sans">{t.discount}:</span>
                <span>-{formatMoney(quote.financials.discountAmount, quote.currency)}</span>
              </div>
            )}

            {quote.financials.taxes.map(tax => (
              <div key={tax.id} className="flex justify-between py-1 text-neutral-600">
                <span className="font-sans">{tax.name} ({tax.rate}%):</span>
                <span>{formatMoney(tax.amount, quote.currency)}</span>
              </div>
            ))}

            {quote.financials.shipping > 0 && (
              <div className="flex justify-between py-1 text-neutral-600">
                <span className="font-sans">{t.shipping}:</span>
                <span>{formatMoney(quote.financials.shipping, quote.currency)}</span>
              </div>
            )}

            <div
              className="flex justify-between py-2 border-t-2 font-bold text-sm text-white px-2 rounded mt-2"
              style={{ backgroundColor: accent }}
            >
              <span className="font-sans">{t.total}:</span>
              <span>{formatMoney(quote.financials.total, quote.currency)}</span>
            </div>

            {isInvoice && (
              <>
                <div className="flex justify-between py-1 text-neutral-600 text-[11px]">
                  <span className="font-sans">{t.amountPaid}:</span>
                  <span>{formatMoney(quote.financials.amountPaid, quote.currency)}</span>
                </div>
                <div className="flex justify-between py-1 text-neutral-700 font-bold border-t border-neutral-200">
                  <span className="font-sans">{t.balanceDue}:</span>
                  <span>{formatMoney(quote.financials.balanceDue, quote.currency)}</span>
                </div>
                <div className="flex justify-between py-1 text-neutral-600 text-[11px]">
                  <span className="font-sans">{t.paymentStatus}:</span>
                  <span className="font-sans font-semibold text-neutral-900">{paymentStatusLabel}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Corporate Signature */}
      {quote.signature.enabled && (
        <div className="pt-6 border-t border-neutral-300 mt-auto">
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
              <p className="font-mono text-xs">{quote.signature.signedDate}</p>
              <div className="w-32 border-b border-neutral-900 pt-1" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
