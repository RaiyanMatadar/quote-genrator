import React from 'react';
import type { DocumentType, LineItem, QuoteData } from '../../types/quote';
import { LogoUploader } from './LogoUploader';
import { LineItemsEditor } from './LineItemsEditor';
import { SignaturePad } from './SignaturePad';
import { PartyDetailsCard } from './PartyDetailsCard';
import type { PartyFields } from './PartyDetailsCard';
import { FinancialSummaryCard } from './FinancialSummaryCard';
import { computeFinancials } from '../../utils/calculations';
import { getDocumentType, getPaymentStatus } from '../../utils/documentMode';
import type { PaymentStatusKey } from '../../utils/documentMode';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import type { PdfExportStatus } from '../../hooks/usePdfExport';
import type { ValidationErrorsMap } from '../../utils/pdfValidation';
import { DownloadPdfButton } from './DownloadPdfButton';
import { Building, User, CreditCard, FileText, Receipt } from 'lucide-react';

const PAYMENT_STATUS_LABEL_KEY: Record<PaymentStatusKey, keyof Pick<SiteUiDictionary, 'statusPaid' | 'statusPartiallyPaid' | 'statusUnpaid'>> = {
  paid: 'statusPaid',
  partially_paid: 'statusPartiallyPaid',
  unpaid: 'statusUnpaid',
};

interface QuoteEditorProps {
  quote: QuoteData;
  ui: SiteUiDictionary;
  validationErrors?: ValidationErrorsMap;
  exportStatus: PdfExportStatus;
  onChange: (updated: QuoteData) => void;
  onDocumentTypeChange: (nextType: DocumentType) => void;
  onLogoUploaded?: (format: string) => void;
  onDownloadPdf: () => void;
}

export const QuoteEditor: React.FC<QuoteEditorProps> = React.memo(({
  quote,
  ui,
  validationErrors,
  exportStatus,
  onChange,
  onDocumentTypeChange,
  onLogoUploaded,
  onDownloadPdf,
}) => {
  const updateMeta = (field: keyof QuoteData['meta'], value: string) => {
    onChange({
      ...quote,
      meta: { ...quote.meta, [field]: value },
    });
  };

  const updateFromField = (field: keyof PartyFields, value: string | boolean) => {
    onChange({
      ...quote,
      from: { ...quote.from, [field]: value },
    });
  };

  const updateToField = (field: keyof PartyFields, value: string | boolean) => {
    onChange({
      ...quote,
      to: { ...quote.to, [field]: value },
    });
  };

  const updatePayment = (field: keyof QuoteData['payment'], value: string) => {
    onChange({
      ...quote,
      payment: { ...quote.payment, [field]: value },
    });
  };

  const applyFinancialUpdate = (
    items: LineItem[],
    partialFinancials: Partial<QuoteData['financials']> = {}
  ) => {
    const nextFinancials = computeFinancials(
      items,
      partialFinancials.discountType ?? quote.financials.discountType,
      partialFinancials.discountValue ?? quote.financials.discountValue,
      partialFinancials.taxes ?? quote.financials.taxes,
      partialFinancials.shipping ?? quote.financials.shipping,
      partialFinancials.amountPaid ?? quote.financials.amountPaid,
      quote.currency
    );
    onChange({
      ...quote,
      items,
      financials: nextFinancials,
    });
  };

  const recomputeFinancials = (partialFinancials: Partial<QuoteData['financials']>) => {
    applyFinancialUpdate(quote.items, partialFinancials);
  };

  const handleLineItemsChange = (newItems: LineItem[]) => {
    applyFinancialUpdate(newItems);
  };

  const addTaxRow = () => {
    const newTax = {
      id: 'tax-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
      name: 'Tax / VAT',
      rate: 10,
      amount: 0,
    };
    recomputeFinancials({
      taxes: [...quote.financials.taxes, newTax],
    });
  };

  const removeTaxRow = (id: string) => {
    recomputeFinancials({
      taxes: quote.financials.taxes.filter((t) => t.id !== id),
    });
  };

  const updateTaxRow = (index: number, field: 'name' | 'rate', value: string | number) => {
    const updated = [...quote.financials.taxes];
    updated[index] = { ...updated[index], [field]: value };
    recomputeFinancials({ taxes: updated });
  };

  const docType = getDocumentType(quote);
  const isInvoice = docType === 'invoice';
  const paymentStatus = getPaymentStatus(
    quote.financials.total,
    quote.financials.amountPaid,
    quote.financials.balanceDue
  );
  const paymentStatusLabel = ui[PAYMENT_STATUS_LABEL_KEY[paymentStatus]];

  return (
    <div className="space-y-6 text-xs text-neutral-800 dark:text-neutral-200">
      {/* 0. Document Type Selector */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-medium">
          {ui.docTypeLabel}
        </span>
        <div
          role="radiogroup"
          aria-label={ui.docTypeLabel}
          className="grid grid-cols-2 sm:inline-flex rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800 p-1 gap-1"
        >
          <button
            type="button"
            role="radio"
            aria-checked={!isInvoice}
            onClick={() => onDocumentTypeChange('quotation')}
            className={`px-3.5 py-1.5 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-[background-color,color,box-shadow,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
              !isInvoice
                ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{ui.docTypeQuotation}</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={isInvoice}
            onClick={() => onDocumentTypeChange('invoice')}
            className={`px-3.5 py-1.5 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-[background-color,color,box-shadow,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
              isInvoice
                ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>{ui.docTypeInvoice}</span>
          </button>
        </div>
      </div>

      {/* 1. Header & Logo */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <LogoUploader
            branding={quote.branding}
            onChange={(newBranding) => onChange({ ...quote, branding: newBranding })}
            onLogoUploaded={onLogoUploaded}
          />

          <div className="space-y-3">
            <div>
              <label htmlFor="doc-title" className="text-xs font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-medium block mb-1">
                {ui.docTitleLabel}
              </label>
              <input
                id="doc-title"
                type="text"
                value={quote.meta.title}
                onChange={(e) => updateMeta('title', e.target.value)}
                placeholder={isInvoice ? 'INVOICE' : 'QUOTATION'}
                className="w-full text-base font-bold px-3 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md focus:border-neutral-900 dark:focus:border-neutral-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="doc-number" className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 block mb-1">
                  {isInvoice ? ui.invoiceNumberLabel : ui.quoteNumberLabel}
                </label>
                <input
                  id="doc-number"
                  type="text"
                  value={quote.meta.quoteNumber}
                  onChange={(e) => updateMeta('quoteNumber', e.target.value)}
                  aria-invalid={Boolean(validationErrors?.quoteNumber)}
                  aria-describedby={validationErrors?.quoteNumber ? 'doc-number-error' : undefined}
                  className={`w-full font-mono text-xs px-2.5 py-1.5 border bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md transition-colors ${
                    validationErrors?.quoteNumber
                      ? 'border-amber-500 ring-2 ring-amber-500/20 dark:border-amber-400 dark:ring-amber-400/20 focus:border-amber-600'
                      : 'border-neutral-200 dark:border-neutral-700 focus:border-neutral-900'
                  }`}
                />
                {validationErrors?.quoteNumber && (
                  <p id="doc-number-error" role="alert" className="text-[11px] font-medium text-amber-700 dark:text-amber-300 mt-1">
                    {validationErrors.quoteNumber}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="doc-po" className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 block mb-1">
                  {ui.poNumberLabel}
                </label>
                <input
                  id="doc-po"
                  type="text"
                  placeholder="Optional PO#"
                  value={quote.meta.poNumber || ''}
                  onChange={(e) => updateMeta('poNumber', e.target.value)}
                  className="w-full font-mono text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md focus:border-neutral-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="doc-issue-date" className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 block mb-1">
                  {ui.dateLabel}
                </label>
                <input
                  id="doc-issue-date"
                  type="date"
                  value={quote.meta.issueDate}
                  onChange={(e) => updateMeta('issueDate', e.target.value)}
                  className="w-full font-mono text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md focus:border-neutral-900"
                />
              </div>
              <div>
                <label htmlFor="doc-due-date" className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 block mb-1">
                  {isInvoice ? ui.dueDateLabel : ui.validUntilLabel}
                </label>
                <input
                  id="doc-due-date"
                  type="date"
                  value={quote.meta.validUntil || ''}
                  onChange={(e) => updateMeta('validUntil', e.target.value)}
                  className="w-full font-mono text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md focus:border-neutral-900"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. From & To Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4 items-start">
        <PartyDetailsCard
          kind="from"
          title={ui.fromTitle}
          icon={<Building className="w-3.5 h-3.5 shrink-0" />}
          namePlaceholder={ui.fromNamePlaceholder}
          ui={ui}
          party={quote.from}
          nameError={validationErrors?.fromName}
          onFieldChange={updateFromField}
        />

        <PartyDetailsCard
          kind="to"
          title={isInvoice ? ui.billToTitle : ui.toTitle}
          icon={<User className="w-3.5 h-3.5 shrink-0" />}
          namePlaceholder={ui.toNamePlaceholder}
          ui={ui}
          party={quote.to}
          nameError={validationErrors?.toName}
          onFieldChange={updateToField}
        />
      </div>

      {/* 3. Line Items Editor */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 sm:p-5 shadow-xs">
        <LineItemsEditor
          items={quote.items}
          currency={quote.currency}
          ui={ui}
          itemsError={validationErrors?.items}
          onChange={handleLineItemsChange}
        />
      </div>

      {/* 4. Financials Calculation Block */}
      <FinancialSummaryCard
        financials={quote.financials}
        currency={quote.currency}
        isInvoice={isInvoice}
        paymentStatus={paymentStatus}
        paymentStatusLabel={paymentStatusLabel}
        ui={ui}
        onUpdateFinancials={recomputeFinancials}
        onAddTaxRow={addTaxRow}
        onRemoveTaxRow={removeTaxRow}
        onUpdateTaxRow={updateTaxRow}
      />

      {/* 5. Notes & Terms & Payment Wire Info */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <span className="text-xs font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-medium flex items-center gap-1.5">
          <CreditCard className="w-3.5 h-3.5" /> {isInvoice ? ui.notesAndTermsTitle : ui.notesOnlyTitle}
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="doc-notes" className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 block mb-1">
              {ui.notesLabel}
            </label>
            <textarea
              id="doc-notes"
              rows={3}
              placeholder={ui.notesPlaceholder}
              value={quote.payment.notes}
              onChange={(e) => updatePayment('notes', e.target.value)}
              className="w-full text-xs p-2.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md"
            />
          </div>

          <div>
            <label htmlFor="doc-terms" className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 block mb-1">
              {ui.termsLabel}
            </label>
            <textarea
              id="doc-terms"
              rows={3}
              placeholder={ui.termsPlaceholder}
              value={quote.payment.terms}
              onChange={(e) => updatePayment('terms', e.target.value)}
              className="w-full text-xs p-2.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md"
            />
          </div>
        </div>

        {isInvoice && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <div>
              <label htmlFor="bank-name" className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 block mb-0.5">{ui.bankNameLabel}</label>
              <input
                id="bank-name"
                type="text"
                placeholder="e.g. Chase / Barclays"
                value={quote.payment.bankName}
                onChange={(e) => updatePayment('bankName', e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md"
              />
            </div>
            <div>
              <label htmlFor="account-name" className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 block mb-0.5">Account Holder Name</label>
              <input
                id="account-name"
                type="text"
                placeholder="e.g. Acme Studio Design Inc."
                value={quote.payment.accountName}
                onChange={(e) => updatePayment('accountName', e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md"
              />
            </div>
            <div>
              <label htmlFor="account-number" className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 block mb-0.5">{ui.accountNumberLabel}</label>
              <input
                id="account-number"
                type="text"
                placeholder="e.g. 123456789"
                value={quote.payment.accountNumber}
                onChange={(e) => updatePayment('accountNumber', e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md font-mono"
              />
            </div>
            <div>
              <label htmlFor="iban-swift" className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 block mb-0.5">IBAN / SWIFT</label>
              <input
                id="iban-swift"
                type="text"
                placeholder="e.g. SVNBUS33XXX"
                value={quote.payment.ibanSwift}
                onChange={(e) => updatePayment('ibanSwift', e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="payment-link" className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 block mb-0.5">{ui.paymentLinkLabel}</label>
              <input
                id="payment-link"
                type="text"
                placeholder="https://pay.yoursite.com"
                value={quote.payment.paymentLink}
                onChange={(e) => updatePayment('paymentLink', e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md"
              />
            </div>
          </div>
        )}
      </div>

      {/* 6. Signature Pad */}
      <SignaturePad
        signature={quote.signature}
        onChange={(newSig) => onChange({ ...quote, signature: newSig })}
        labels={{
          signatureTitle: ui.signatureTitle,
          includeSignature: ui.includeSignature,
          typeName: ui.typeName,
          drawSignature: ui.drawSignature,
          clear: ui.clear,
          drawHint: ui.drawHint,
          typePlaceholder: ui.typePlaceholder,
          signerTitle: ui.signerTitle,
          signedDate: ui.signedDate,
          statement: isInvoice ? ui.paymentNoticeLabel : ui.statement,
        }}
      />

      {/* 7. End-of-Form Primary Download CTA */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-neutral-900 dark:text-white">
            {ui.readyToDownloadTitle || 'Ready to save your document?'}
          </p>
          <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
            {ui.noSignupInstantHint || 'Instant download · No sign-up required'}
          </p>
        </div>
        <DownloadPdfButton
          exportStatus={exportStatus}
          ui={ui}
          onClick={onDownloadPdf}
          size="lg"
          className="w-full sm:w-auto shrink-0"
        />
      </div>
    </div>
  );
});

QuoteEditor.displayName = 'QuoteEditor';
