import React from 'react';
import type {
  DocumentType,
  DocumentTypeDetails,
  LineItem,
  PaymentTermsPreset,
  QuoteData,
  SupplyScope,
  TaxTreatment,
} from '../../types/quote';
import { LogoUploader } from './LogoUploader';
import { LineItemsEditor } from './LineItemsEditor';
import { SignaturePad } from './SignaturePad';
import { PartyDetailsCard } from './PartyDetailsCard';
import type { PartyFields } from './PartyDetailsCard';
import { FinancialSummaryCard } from './FinancialSummaryCard';
import { CountryCompliancePanel } from './CountryCompliancePanel';
import { computeFinancials } from '../../utils/calculations';
import { buildIndiaGstRows } from '../../utils/taxEngine';
import { getDocumentType, getPaymentStatus } from '../../utils/documentMode';
import type { PaymentStatusKey } from '../../utils/documentMode';
import {
  ALL_DOCUMENT_TYPES,
  getDocumentTypeConfig,
  isValidDocumentType,
} from '../../data/documentTypes';
import { SUPPORTED_LANGUAGES } from '../../data/translations';
import type { CountryProfile, CountryTaxPreset } from '../../data/countries/types';
import { validateSoftTaxId } from '../../data/countries/types';
import { COUNTRY_SUMMARIES } from '../../data/countries/index';
import { EU_MEMBER_CODES } from '../../data/countries/iso3166';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import type { PdfExportStatus } from '../../hooks/usePdfExport';
import type { ValidationErrorsMap } from '../../utils/pdfValidation';
import { DownloadPdfButton } from './DownloadPdfButton';
import {
  Building,
  User,
  CreditCard,
  FileText,
  Receipt,
  MapPin,
  Package,
} from 'lucide-react';

const PAYMENT_STATUS_LABEL_KEY: Record<
  PaymentStatusKey,
  keyof Pick<SiteUiDictionary, 'statusPaid' | 'statusPartiallyPaid' | 'statusUnpaid'>
> = {
  paid: 'statusPaid',
  partially_paid: 'statusPartiallyPaid',
  unpaid: 'statusUnpaid',
};

const PAYMENT_TERMS_OPTIONS: Array<{
  id: PaymentTermsPreset;
  label: string;
  days: number | null;
}> = [
    { id: 'due_on_receipt', label: 'Due on receipt', days: 0 },
    { id: 'net_7', label: 'Net 7 days', days: 7 },
    { id: 'net_15', label: 'Net 15 days', days: 15 },
    { id: 'net_30', label: 'Net 30 days', days: 30 },
    { id: 'net_60', label: 'Net 60 days', days: 60 },
    { id: 'custom', label: 'Custom date', days: null },
  ];

function addDaysIso(baseIso: string, days: number): string {
  const parsed = Date.parse(baseIso);
  const start = Number.isNaN(parsed) ? new Date() : new Date(parsed);
  const next = new Date(start.getTime() + days * 86_400_000);
  const y = next.getUTCFullYear();
  const m = String(next.getUTCMonth() + 1).padStart(2, '0');
  const d = String(next.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const editorCard =
  'bg-(--color-sheet) dark:bg-(--color-sheet-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-xl p-3 md:p-4';

const editorLabel =
  'text-[11px] font-medium text-(--color-body-warm) dark:text-(--color-body-dark) block mb-0.5';

const editorInputChrome =
  'w-full min-w-0 min-h-10 md:min-h-8 border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) rounded-lg placeholder:text-(--color-body-warm)/75 dark:placeholder:text-(--color-body-dark)/70 transition-colors focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/25 focus:outline-none';

const editorInput = `${editorInputChrome} text-xs px-2.5 py-1`;

interface QuoteEditorProps {
  quote: QuoteData;
  countryProfile: CountryProfile | null;
  nextDocNumber?: string;
  ui: SiteUiDictionary;
  validationErrors?: ValidationErrorsMap;
  exportStatus: PdfExportStatus;
  onChange: (updated: QuoteData) => void;
  onNextDocNumberChange?: (nextVal: string) => void;
  onDocumentTypeChange: (nextType: DocumentType) => void;
  onSubRegionChange: (subRegionCode: string) => void;
  onSupplyScopeChange: (scope: SupplyScope) => void;
  onClientCountryChange?: (countryCode: string) => void;
  onPlaceOfSupplyChange?: (code: string) => void;
  onTaxTreatmentChange?: (treatment: TaxTreatment) => void;
  onLogoUploaded?: (format: string) => void;
  onDownloadPdf: () => void;
}

export const QuoteEditor: React.FC<QuoteEditorProps> = React.memo(({
  quote,
  countryProfile,
  nextDocNumber,
  ui,
  validationErrors,
  exportStatus,
  onChange,
  onNextDocNumberChange,
  onDocumentTypeChange,
  onSubRegionChange,
  onSupplyScopeChange,
  onClientCountryChange,
  onPlaceOfSupplyChange,
  onTaxTreatmentChange,
  onLogoUploaded,
  onDownloadPdf,
}) => {
  const docType = getDocumentType(quote);
  const cfg = getDocumentTypeConfig(docType);

  const updateMeta = (field: keyof QuoteData['meta'], value: string) => {
    onChange({ ...quote, meta: { ...quote.meta, [field]: value } });
  };

  const updateTypeDetail = <K extends keyof DocumentTypeDetails>(
    field: K,
    value: DocumentTypeDetails[K]
  ) => {
    onChange({
      ...quote,
      typeDetails: { ...(quote.typeDetails || {}), [field]: value },
    });
  };

  const updateFromField = (field: keyof PartyFields, value: string | boolean) => {
    onChange({ ...quote, from: { ...quote.from, [field]: value } });
  };

  const updateToField = (field: keyof PartyFields, value: string | boolean) => {
    onChange({ ...quote, to: { ...quote.to, [field]: value } });
  };

  const updatePayment = (field: keyof QuoteData['payment'], value: string) => {
    onChange({ ...quote, payment: { ...quote.payment, [field]: value } });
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
      quote.currency,
      {
        taxMode: partialFinancials.taxMode ?? quote.financials.taxMode,
        roundingMode: partialFinancials.roundingMode ?? quote.financials.roundingMode,
        reverseCharge: partialFinancials.reverseCharge ?? quote.financials.reverseCharge,
        withholdingRate: partialFinancials.withholdingRate ?? quote.financials.withholdingRate,
        lateFee: partialFinancials.lateFee ?? quote.financials.lateFee,
      }
    );
    onChange({ ...quote, items, financials: nextFinancials });
  };

  const recomputeFinancials = (partialFinancials: Partial<QuoteData['financials']>) => {
    applyFinancialUpdate(quote.items, partialFinancials);
  };

  const handleLineItemsChange = (newItems: LineItem[]) => {
    applyFinancialUpdate(newItems);
  };

  const handleApplyTaxPreset = (preset: CountryTaxPreset) => {
    const nextTaxes =
      countryProfile?.code === 'IN' && countryProfile.supportsSupplyScope
        ? buildIndiaGstRows(preset.rate, quote.supplyScope ?? 'intra')
        : [{ id: `tax-${preset.id}`, name: preset.taxName, rate: preset.rate, amount: 0 }];
    recomputeFinancials({ taxes: nextTaxes, reverseCharge: false });
  };

  const addTaxRow = () => {
    const newTax = {
      id: 'tax-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
      name: countryProfile?.taxSystemName?.split(' ')[0] || 'Tax / VAT',
      rate: 10,
      amount: 0,
    };
    recomputeFinancials({ taxes: [...quote.financials.taxes, newTax] });
  };

  const removeTaxRow = (id: string) => {
    recomputeFinancials({ taxes: quote.financials.taxes.filter((t) => t.id !== id) });
  };

  const updateTaxRow = (index: number, field: 'name' | 'rate', value: string | number) => {
    const updated = [...quote.financials.taxes];
    updated[index] = { ...updated[index], [field]: value };
    recomputeFinancials({ taxes: updated });
  };

  const handlePaymentTermsPreset = (presetId: PaymentTermsPreset) => {
    const found = PAYMENT_TERMS_OPTIONS.find((p) => p.id === presetId);
    const nextValidUntil =
      found && found.days !== null
        ? addDaysIso(quote.meta.issueDate, found.days)
        : quote.meta.validUntil;
    onChange({
      ...quote,
      paymentTermsPreset: presetId,
      meta: { ...quote.meta, validUntil: nextValidUntil },
    });
  };

  const isQuotationBucket = docType === 'quotation' || docType === 'quote';
  const isInvoiceBucket = docType === 'invoice';
  const paymentStatus = getPaymentStatus(
    quote.financials.total,
    quote.financials.amountPaid,
    quote.financials.balanceDue
  );
  const paymentStatusLabel = ui[PAYMENT_STATUS_LABEL_KEY[paymentStatus]];

  const sellerTaxIdWarning =
    countryProfile &&
      quote.from.taxId.trim() &&
      !validateSoftTaxId(quote.from.taxId, countryProfile.taxIdPattern)
      ? `Expected format: ${countryProfile.taxIdFormatHint}`
      : null;

  const hasTypeSpecificBlock =
    cfg.features.showInvoiceReference ||
    cfg.features.showPaymentMethod ||
    cfg.features.showDeliveryDate ||
    cfg.features.showCustomsFields ||
    cfg.features.showEstimateRange;

  const showPaymentFieldsCard =
    cfg.features.showPaymentInstructions ||
    Boolean(quote.payment.notes) ||
    Boolean(quote.payment.terms);

  const routingLabel = countryProfile?.localPaymentFields.routingLabel || 'Routing / IFSC / Sort Code';
  const routingPlaceholder = countryProfile?.localPaymentFields.routingPlaceholder || 'Routing code';
  const instantLabel = countryProfile?.localPaymentFields.instantPayLabel;
  const instantPlaceholder = countryProfile?.localPaymentFields.instantPayPlaceholder;
  const showIban = countryProfile ? countryProfile.localPaymentFields.showIban : true;

  const quickPick = (active: boolean) =>
    `min-h-9 md:min-h-8 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-colors cursor-pointer ${active
      ? 'bg-(--color-ink-warm) dark:bg-(--color-ink-dark) text-(--color-sheet) dark:text-(--color-ink-warm) shadow-whisper'
      : 'text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark)'
    }`;

  const scopePick = (active: boolean) =>
    `px-2.5 py-2 md:py-1 rounded-lg font-semibold cursor-pointer ${active
      ? 'bg-(--color-ink-warm) dark:bg-(--color-ink-dark) text-(--color-sheet) dark:text-(--color-ink-warm)'
      : 'text-(--color-body-warm) dark:text-(--color-body-dark)'
    }`;

  return (
    <div className="@container space-y-2 md:space-y-3 text-xs text-(--color-body-warm) dark:text-(--color-body-dark) [&_select]:min-h-10 md:[&_select]:min-h-8">
      {/* 0. Document Type & Country Tax Region Bar */}
      <div className={`${editorCard} space-y-3`}>
        <div className="flex flex-col @2xl:flex-row @2xl:items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-sm font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) block">
              {ui.docTypeLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full @2xl:w-auto @2xl:shrink-0">
            <div
              role="radiogroup"
              aria-label={ui.docTypeLabel}
              className="grid grid-cols-2 flex-1 @2xl:flex-none rounded-xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card)/50 dark:bg-(--color-surface-card-dark)/50 p-1 gap-1"
            >
              <button
                type="button"
                role="radio"
                aria-checked={isQuotationBucket}
                onClick={() => onDocumentTypeChange('quotation')}
                className={quickPick(isQuotationBucket)}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{ui.docTypeQuotation}</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={isInvoiceBucket}
                onClick={() => onDocumentTypeChange('invoice')}
                className={quickPick(isInvoiceBucket)}
              >
                <Receipt className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{ui.docTypeInvoice}</span>
              </button>
            </div>

            <select
              id="doc-type-select"
              aria-label="Document Type Selector"
              value={docType}
              onChange={(e) => {
                if (isValidDocumentType(e.target.value)) {
                  onDocumentTypeChange(e.target.value);
                }
              }}
              className="flex-1 @2xl:flex-none min-w-[155px] text-xs font-semibold rounded-lg"
            >
              {ALL_DOCUMENT_TYPES.map((dt) => (
                <option key={dt.id} value={dt.id}>
                  {dt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-3 border-t border-(--color-hairline-warm)/70 dark:border-(--color-hairline-dark-soft) space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              {countryProfile?.subRegions && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-(--color-accent) dark:text-(--color-accent-text-dark) shrink-0" aria-hidden="true" />
                  <label htmlFor="subregion-select" className="sr-only">
                    {countryProfile.subRegionLabel || 'State / Province'}
                  </label>
                  <select
                    id="subregion-select"
                    value={quote.subRegionCode || ''}
                    onChange={(e) => onSubRegionChange(e.target.value)}
                    className="min-w-0 max-w-[230px] text-[11px] rounded-lg"
                  >
                    {!countryProfile.defaultSubRegionCode && (
                      <option value="">
                        Select {countryProfile.subRegionLabel || 'State / Province'}...
                      </option>
                    )}
                    {countryProfile.subRegions.map((sr) => (
                      <option key={sr.code} value={sr.code}>
                        {sr.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {countryProfile?.supportsSupplyScope && countryProfile.subRegions && onPlaceOfSupplyChange && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <label htmlFor="place-of-supply-select" className="text-[11px] font-medium whitespace-nowrap">
                    Place of supply:
                  </label>
                  <select
                    id="place-of-supply-select"
                    value={quote.placeOfSupplyCode || ''}
                    onChange={(e) => onPlaceOfSupplyChange(e.target.value)}
                    className="min-w-0 max-w-[200px] text-[11px] rounded-lg"
                  >
                    <option value="">Same state / toggle below</option>
                    {countryProfile.subRegions.map((sr) => (
                      <option key={sr.code} value={sr.code}>
                        {sr.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {countryProfile?.supportsSupplyScope && (
                <div className="inline-flex flex-wrap rounded-xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) p-0.5 text-[11px]">
                  <button
                    type="button"
                    aria-pressed={(quote.supplyScope ?? 'intra') === 'intra'}
                    onClick={() => onSupplyScopeChange('intra')}
                    className={scopePick((quote.supplyScope ?? 'intra') === 'intra')}
                  >
                    Intra-state (CGST+SGST)
                  </button>
                  <button
                    type="button"
                    aria-pressed={quote.supplyScope === 'inter'}
                    onClick={() => onSupplyScopeChange('inter')}
                    className={scopePick(quote.supplyScope === 'inter')}
                  >
                    Inter-state (IGST)
                  </button>
                </div>
              )}

              {onClientCountryChange && (
                <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
                  <label htmlFor="client-country-select" className="text-[11px] font-medium whitespace-nowrap">
                    Client country:
                  </label>
                  <select
                    id="client-country-select"
                    aria-label="Client Country for Tax Treatment"
                    value={quote.clientCountryCode || ''}
                    onChange={(e) => onClientCountryChange(e.target.value)}
                    className="min-w-0 w-full sm:w-auto max-w-full sm:max-w-[190px] text-[11px] rounded-lg truncate"
                  >
                    <option value="">
                      Same as seller ({countryProfile?.code || quote.countryCode})
                    </option>
                    {COUNTRY_SUMMARIES.filter((c) => c.code !== 'GENERIC').map((c) => (
                      <option key={c.code} value={c.code} suppressHydrationWarning>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {cfg.disclaimer && (
              <span className="text-[11px] font-medium text-(--color-warning-deep) dark:text-(--color-warning-dark) bg-(--color-warning-soft) dark:bg-(--color-warning-soft-dark) px-2.5 py-1 rounded-full">
                {cfg.disclaimer}
              </span>
            )}
          </div>

          {onTaxTreatmentChange &&
            quote.clientCountryCode &&
            quote.clientCountryCode !== (countryProfile?.code || quote.countryCode) &&
            quote.clientCountryCode !== 'GENERIC' && (
              <div
                role="region"
                aria-label="Cross-border tax treatment"
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-(--color-warning)/40 bg-(--color-warning-soft)/65 dark:bg-(--color-warning-soft-dark) px-3 py-2 text-[11px]"
              >
                <span className="font-medium text-(--color-warning-deep) dark:text-(--color-warning-dark)">
                  {quote.taxTreatment === 'needs-user-choice'
                    ? `Cross-border supply (${countryProfile?.code || quote.countryCode} -> ${quote.clientCountryCode}): select tax treatment:`
                    : `Cross-border (${countryProfile?.code || quote.countryCode} -> ${quote.clientCountryCode}):`}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(() => {
                    const sellerCode = (countryProfile?.code || quote.countryCode || '').toUpperCase();
                    const clientCode = quote.clientCountryCode.toUpperCase();
                    const bothEu = EU_MEMBER_CODES.has(sellerCode) && EU_MEMBER_CODES.has(clientCode);
                    const rcValue: TaxTreatment = bothEu
                      ? 'intra-eu-reverse-charge'
                      : 'cross-border-reverse-charge';
                    const options: Array<{ value: TaxTreatment; label: string }> = [
                      { value: 'cross-border-export-zero-rated', label: 'Export Zero-Rated (0%)' },
                      {
                        value: rcValue,
                        label: bothEu ? 'Intra-EU Reverse Charge (0%)' : 'Reverse Charge (0%)',
                      },
                      { value: 'cross-border-seller-tax', label: 'Charge Seller Tax' },
                    ];
                    return options.map((opt) => {
                      const active = quote.taxTreatment === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onTaxTreatmentChange(opt.value)}
                          className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer border transition-colors ${
                            active
                              ? 'bg-(--color-ink-warm) dark:bg-(--color-ink-dark) text-(--color-sheet) dark:text-(--color-ink-warm) border-transparent'
                              : 'bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>
            )}
        </div>
      </div>
      {/* 1. Header & Logo */}
      <div className={`${editorCard} @container`}>
        <div className="grid grid-cols-1 @xl:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] gap-3 items-start">
          <div className="min-w-0">
            <LogoUploader
              branding={quote.branding}
              onChange={(newBranding) => onChange({ ...quote, branding: newBranding })}
              onLogoUploaded={onLogoUploaded}
            />
          </div>

          <div className="@container min-w-0 space-y-3">
            <div>
              <label htmlFor="doc-title" className={editorLabel}>{ui.docTitleLabel}</label>
              <input
                id="doc-title"
                type="text"
                value={quote.meta.title}
                onChange={(e) => updateMeta('title', e.target.value)}
                placeholder={cfg.defaultTitle}
                className={`${editorInputChrome} text-base font-bold px-3 py-2`}
              />
            </div>

            <div className="grid grid-cols-2 @md:grid-cols-3 gap-2 items-end">
              <div>
                <label htmlFor="doc-number" className={editorLabel}>{cfg.numberLabel}</label>
                <input
                  id="doc-number"
                  type="text"
                  value={quote.meta.quoteNumber}
                  onChange={(e) => updateMeta('quoteNumber', e.target.value)}
                  aria-invalid={Boolean(validationErrors?.quoteNumber)}
                  aria-describedby={validationErrors?.quoteNumber ? 'doc-number-error' : undefined}
                  className={`${editorInput} font-mono aria-invalid:border-(--color-error) aria-invalid:ring-2 aria-invalid:ring-(--color-error)/20`}
                />
                {validationErrors?.quoteNumber && (
                  <p id="doc-number-error" role="alert" className="text-[11px] font-medium text-(--color-error-deep) dark:text-(--color-error-text-dark) mt-1">
                    {validationErrors.quoteNumber}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="doc-po" className={editorLabel}>{cfg.secondaryRefLabel}</label>
                <input
                  id="doc-po"
                  type="text"
                  placeholder="Optional reference"
                  value={quote.meta.poNumber || ''}
                  onChange={(e) => updateMeta('poNumber', e.target.value)}
                  className={`${editorInput} font-mono`}
                />
              </div>
              {onNextDocNumberChange && (
                <div>
                  <label htmlFor="next-doc-number" className={editorLabel}>
                    Next Auto #
                  </label>
                  <input
                    id="next-doc-number"
                    type="text"
                    aria-label="Editable next document number"
                    placeholder={`${cfg.numberPrefix}2026-002`}
                    value={nextDocNumber ?? ''}
                    onChange={(e) => onNextDocNumberChange(e.target.value)}
                    className={`${editorInput} font-mono`}
                  />
                </div>
              )}
              <div>
                <label htmlFor="doc-issue-date" className={editorLabel}>{cfg.dateFields.issueLabel}</label>
                <input
                  id="doc-issue-date"
                  type="date"
                  value={quote.meta.issueDate}
                  onChange={(e) => updateMeta('issueDate', e.target.value)}
                  className={`${editorInput} font-mono`}
                />
              </div>
              {cfg.dateFields.showSecondaryDate && (
                <div>
                  <label htmlFor="doc-due-date" className={editorLabel}>{cfg.dateFields.secondaryLabel}</label>
                  <input
                    id="doc-due-date"
                    type="date"
                    value={quote.meta.validUntil || ''}
                    onChange={(e) => {
                      onChange({
                        ...quote,
                        paymentTermsPreset: 'custom',
                        meta: { ...quote.meta, validUntil: e.target.value },
                      });
                    }}
                    className={`${editorInput} font-mono`}
                  />
                </div>
              )}
              <div>
                <label htmlFor="payment-terms-preset" className={editorLabel}>Terms</label>
                <select
                  id="payment-terms-preset"
                  value={quote.paymentTermsPreset || 'net_30'}
                  onChange={(e) => handlePaymentTermsPreset(e.target.value as PaymentTermsPreset)}
                  className="w-full text-sm md:text-xs rounded-lg"
                >
                  {PAYMENT_TERMS_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="doc-pdf-language" className={editorLabel}>PDF language</label>
                <select
                  id="doc-pdf-language"
                  value={quote.language || 'en'}
                  onChange={(e) => onChange({ ...quote, language: e.target.value })}
                  className="w-full text-sm md:text-xs rounded-lg"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>{lang.nativeName}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Type-Specific Details Card */}
      {hasTypeSpecificBlock && (
        <div className={`${editorCard} space-y-3`}>
          <span className="text-sm font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) flex items-center gap-1.5">
            <Package className="w-4 h-4" aria-hidden="true" /> {cfg.label} Details
          </span>

          <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-3 items-end">
            {cfg.features.showInvoiceReference && (
              <>
                <div>
                  <label htmlFor="orig-invoice-ref" className={editorLabel}>{cfg.secondaryRefLabel}</label>
                  <input
                    id="orig-invoice-ref"
                    type="text"
                    placeholder="e.g. INV-2026-014"
                    value={quote.typeDetails?.originalInvoiceNumber || ''}
                    onChange={(e) => updateTypeDetail('originalInvoiceNumber', e.target.value)}
                    className={`${editorInput} font-mono`}
                  />
                </div>
                {docType !== 'receipt' && (
                  <div className="col-span-2">
                    <label htmlFor="adjustment-reason" className={editorLabel}>
                      {docType === 'payment-reminder' ? 'Overdue Note' : 'Reason for Credit'}
                    </label>
                    <input
                      id="adjustment-reason"
                      type="text"
                      placeholder={
                        docType === 'payment-reminder'
                          ? 'e.g. Balance 14 days past Net 30 due date'
                          : 'e.g. Returned items or billing adjustment'
                      }
                      value={quote.typeDetails?.adjustmentReason || ''}
                      onChange={(e) => updateTypeDetail('adjustmentReason', e.target.value)}
                      className={editorInput}
                    />
                  </div>
                )}
                {docType === 'payment-reminder' && (
                  <div>
                    <label htmlFor="days-overdue" className={editorLabel}>Days Overdue</label>
                    <input
                      id="days-overdue"
                      type="number"
                      min="0"
                      placeholder="e.g. 14"
                      value={quote.typeDetails?.daysOverdue ?? ''}
                      onChange={(e) =>
                        updateTypeDetail('daysOverdue', e.target.value ? Math.max(0, Number(e.target.value)) : undefined)
                      }
                      className={`${editorInput} font-mono tabular-nums`}
                    />
                  </div>
                )}
              </>
            )}

            {cfg.features.showPaymentMethod && (
              <>
                <div>
                  <label htmlFor="receipt-payment-method" className={editorLabel}>Payment Method</label>
                  <select
                    id="receipt-payment-method"
                    value={quote.typeDetails?.paymentMethod || 'Bank Transfer'}
                    onChange={(e) => updateTypeDetail('paymentMethod', e.target.value)}
                    className="w-full text-sm md:text-xs rounded-lg"
                  >
                    <option value="Bank Transfer">Bank Transfer / Wire</option>
                    <option value="Card">Credit / Debit Card</option>
                    <option value="Cash">Cash</option>
                    <option value="Instant Pay">UPI / Instant Transfer</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="receipt-payment-date" className={editorLabel}>Payment Received Date</label>
                  <input
                    id="receipt-payment-date"
                    type="date"
                    value={quote.typeDetails?.paymentDate || quote.meta.issueDate}
                    onChange={(e) => updateTypeDetail('paymentDate', e.target.value)}
                    className={`${editorInput} font-mono`}
                  />
                </div>
              </>
            )}

            {cfg.features.showDeliveryDate && (
              <>
                <div>
                  <label htmlFor="po-delivery-date" className={editorLabel}>Expected Delivery Date</label>
                  <input
                    id="po-delivery-date"
                    type="date"
                    value={quote.typeDetails?.deliveryDate || ''}
                    onChange={(e) => updateTypeDetail('deliveryDate', e.target.value)}
                    className={`${editorInput} font-mono`}
                  />
                </div>
                <div>
                  <label htmlFor="po-requisition" className={editorLabel}>Requisition / Dept Ref</label>
                  <input
                    id="po-requisition"
                    type="text"
                    placeholder="e.g. REQ-409"
                    value={quote.typeDetails?.requisitionNumber || ''}
                    onChange={(e) => updateTypeDetail('requisitionNumber', e.target.value)}
                    className={`${editorInput} font-mono`}
                  />
                </div>
              </>
            )}

            {cfg.features.showCustomsFields && (
              <>
                <div>
                  <label htmlFor="commercial-incoterms" className={editorLabel}>Incoterms</label>
                  <select
                    id="commercial-incoterms"
                    value={quote.typeDetails?.incoterms || 'DAP'}
                    onChange={(e) => updateTypeDetail('incoterms', e.target.value)}
                    className="w-full text-sm md:text-xs rounded-lg"
                  >
                    <option value="EXW">EXW (Ex Works)</option>
                    <option value="FOB">FOB (Free On Board)</option>
                    <option value="CIF">CIF (Cost, Insurance &amp; Freight)</option>
                    <option value="CIP">CIP (Carriage &amp; Insurance Paid)</option>
                    <option value="DAP">DAP (Delivered at Place)</option>
                    <option value="DDP">DDP (Delivered Duty Paid)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="commercial-origin" className={editorLabel}>Country of Origin</label>
                  <input
                    id="commercial-origin"
                    type="text"
                    placeholder="e.g. United States"
                    value={quote.typeDetails?.originCountry || ''}
                    onChange={(e) => updateTypeDetail('originCountry', e.target.value)}
                    className={editorInput}
                  />
                </div>
                <div>
                  <label htmlFor="commercial-weight" className={editorLabel}>Gross / Net Weight</label>
                  <input
                    id="commercial-weight"
                    type="text"
                    placeholder="e.g. 24.5 kg gross / 22.0 kg net"
                    value={quote.typeDetails?.shipmentWeight || ''}
                    onChange={(e) => updateTypeDetail('shipmentWeight', e.target.value)}
                    className={editorInput}
                  />
                </div>
              </>
            )}

            {cfg.features.showEstimateRange && (
              <>
                <label htmlFor="toggle-estimate-range" className="col-span-full flex items-center gap-2 min-h-11 md:min-h-9 text-xs font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark) cursor-pointer">
                  <input
                    id="toggle-estimate-range"
                    type="checkbox"
                    checked={Boolean(quote.typeDetails?.showEstimateRange)}
                    onChange={(e) => updateTypeDetail('showEstimateRange', e.target.checked)}
                    className="rounded accent-(--color-accent) w-4 h-4"
                  />
                  Show low–high ballpark range on estimate
                </label>
                {quote.typeDetails?.showEstimateRange && (
                  <>
                    <div>
                      <label htmlFor="estimate-low" className={editorLabel}>Low Range</label>
                      <input
                        id="estimate-low"
                        type="number"
                        min="0"
                        step="any"
                        placeholder={String(Math.round(quote.financials.total * 0.9))}
                        value={quote.typeDetails?.estimateLow ?? ''}
                        onChange={(e) =>
                          updateTypeDetail('estimateLow', e.target.value ? Math.max(0, Number(e.target.value)) : undefined)
                        }
                        className={`${editorInput} font-mono tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor="estimate-high" className={editorLabel}>High Range</label>
                      <input
                        id="estimate-high"
                        type="number"
                        min="0"
                        step="any"
                        placeholder={String(Math.round(quote.financials.total * 1.15))}
                        value={quote.typeDetails?.estimateHigh ?? ''}
                        onChange={(e) =>
                          updateTypeDetail('estimateHigh', e.target.value ? Math.max(0, Number(e.target.value)) : undefined)
                        }
                        className={`${editorInput} font-mono tabular-nums`}
                      />
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}



{/* 2. From & To Details */}
<div className="grid grid-cols-1 @2xl:grid-cols-2 gap-2.5 items-start">
  <div className="min-w-0">
    <PartyDetailsCard
      kind="from"
      title={cfg.partyLabels.fromLabel}
      icon={<Building className="w-3.5 h-3.5 shrink-0" />}
      namePlaceholder={cfg.partyLabels.fromPlaceholder}
      taxIdLabel={countryProfile?.taxIdLabel}
      taxIdPlaceholder={countryProfile?.taxIdPlaceholder}
      addressPlaceholder={countryProfile?.addressHint}
      taxIdSoftWarning={sellerTaxIdWarning}
      ui={ui}
      party={quote.from}
      nameError={validationErrors?.fromName}
      onFieldChange={updateFromField}
    />
  </div>

  <div className="min-w-0">
    <PartyDetailsCard
      kind="to"
      title={cfg.partyLabels.toLabel}
      icon={<User className="w-3.5 h-3.5 shrink-0" />}
      namePlaceholder={cfg.partyLabels.toPlaceholder}
      taxIdLabel={countryProfile?.taxIdLabel}
      taxIdPlaceholder={countryProfile?.taxIdPlaceholder}
      addressPlaceholder={countryProfile?.addressHint}
      ui={ui}
      party={quote.to}
      nameError={validationErrors?.toName}
      onFieldChange={updateToField}
    />
  </div>
</div>



      {/* 3. Line Items Editor */}
      <div className={`${editorCard} min-w-0`}>
        <LineItemsEditor
          items={quote.items}
          currency={quote.currency}
          ui={ui}
          itemsError={validationErrors?.items}
          columns={cfg.lineItemColumns}
          showHsnSac={Boolean(countryProfile?.supportsHsnSac)}
          showHsCode={cfg.lineItemColumns.showHsCode}
          showOriginCountry={cfg.lineItemColumns.showOriginCountry}
          onChange={handleLineItemsChange}
        />
      </div>

      {/* 4. Financials Calculation Block */}
      <FinancialSummaryCard
        financials={quote.financials}
        currency={quote.currency}
        showAmountPaid={cfg.totalsRows.showAmountPaid}
        showBalanceDue={cfg.totalsRows.showBalanceDue}
        showPaymentStatus={cfg.features.showPaymentStatus}
        showLateFee={cfg.totalsRows.showLateFee}
        totalLabel={cfg.totalsLabels.totalLabel}
        amountPaidLabel={cfg.totalsLabels.amountPaidLabel}
        balanceDueLabel={cfg.totalsLabels.balanceDueLabel}
        paymentStatus={paymentStatus}
        paymentStatusLabel={paymentStatusLabel}
        countryProfile={countryProfile}
        supplyScope={quote.supplyScope}
        ui={ui}
        onUpdateFinancials={recomputeFinancials}
        onApplyTaxPreset={handleApplyTaxPreset}
        onSupplyScopeChange={onSupplyScopeChange}
        onAddTaxRow={addTaxRow}
        onRemoveTaxRow={removeTaxRow}
        onUpdateTaxRow={updateTaxRow}
      />

      {/* 5. Country Requirements Panel */}
      <CountryCompliancePanel quote={quote} docType={docType} countryProfile={countryProfile} />

      {/* 6. Notes, Terms & Payment Instructions */}
      {showPaymentFieldsCard && (
        <details className={editorCard}>
          <summary className="text-sm font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) cursor-pointer py-1">
            <CreditCard className="inline w-4 h-4 mr-1.5" aria-hidden="true" />
            {cfg.features.showPaymentInstructions ? ui.notesAndTermsTitle : ui.notesOnlyTitle}
          </summary>

          <div className="mt-3 grid grid-cols-1 @lg:grid-cols-2 gap-3">
            <div>
              <label htmlFor="doc-notes" className={editorLabel}>{ui.notesLabel}</label>
              <textarea
                id="doc-notes"
                rows={3}
                placeholder={ui.notesPlaceholder}
                value={quote.payment.notes}
                onChange={(e) => updatePayment('notes', e.target.value)}
                className={`${editorInputChrome} text-sm md:text-xs p-3`}
              />
            </div>
            <div>
              <label htmlFor="doc-terms" className={editorLabel}>{ui.termsLabel}</label>
              <textarea
                id="doc-terms"
                rows={3}
                placeholder={ui.termsPlaceholder}
                value={quote.payment.terms}
                onChange={(e) => updatePayment('terms', e.target.value)}
                className={`${editorInputChrome} text-sm md:text-xs p-3`}
              />
            </div>
          </div>

          {cfg.features.showPaymentInstructions && (
            <div className="grid grid-cols-2 @3xl:grid-cols-3 gap-3 items-end mt-3 pt-3 border-t border-(--color-hairline-warm) dark:border-(--color-hairline-dark)">
              <div>
                <label htmlFor="bank-name" className={editorLabel}>{ui.bankNameLabel}</label>
                <input
                  id="bank-name"
                  type="text"
                  placeholder="e.g. Chase / Barclays / HDFC"
                  value={quote.payment.bankName}
                  onChange={(e) => updatePayment('bankName', e.target.value)}
                  className={editorInput}
                />
              </div>
              <div>
                <label htmlFor="account-name" className={editorLabel}>Account Holder Name</label>
                <input
                  id="account-name"
                  type="text"
                  placeholder="e.g. Acme Studio Design Inc."
                  value={quote.payment.accountName}
                  onChange={(e) => updatePayment('accountName', e.target.value)}
                  className={editorInput}
                />
              </div>
              <div>
                <label htmlFor="account-number" className={editorLabel}>{ui.accountNumberLabel}</label>
                <input
                  id="account-number"
                  type="text"
                  placeholder="e.g. 123456789"
                  value={quote.payment.accountNumber}
                  onChange={(e) => updatePayment('accountNumber', e.target.value)}
                  className={`${editorInput} font-mono`}
                />
              </div>
              <div>
                <label htmlFor="routing-code" className={editorLabel}>{routingLabel}</label>
                <input
                  id="routing-code"
                  type="text"
                  placeholder={routingPlaceholder}
                  value={quote.payment.routingCode || ''}
                  onChange={(e) => updatePayment('routingCode', e.target.value)}
                  className={`${editorInput} font-mono`}
                />
              </div>
              {showIban && (
                <div>
                  <label htmlFor="iban-swift" className={editorLabel}>IBAN / SWIFT</label>
                  <input
                    id="iban-swift"
                    type="text"
                    placeholder="e.g. DEUTDEFFXXX"
                    value={quote.payment.ibanSwift}
                    onChange={(e) => updatePayment('ibanSwift', e.target.value)}
                    className={`${editorInput} font-mono`}
                  />
                </div>
              )}
              {instantLabel && (
                <div>
                  <label htmlFor="instant-pay-id" className={editorLabel}>{instantLabel}</label>
                  <input
                    id="instant-pay-id"
                    type="text"
                    placeholder={instantPlaceholder || ''}
                    value={quote.payment.instantPayId || ''}
                    onChange={(e) => updatePayment('instantPayId', e.target.value)}
                    className={`${editorInput} font-mono`}
                  />
                </div>
              )}
              <div className="col-span-2">
                <label htmlFor="payment-link" className={editorLabel}>{ui.paymentLinkLabel}</label>
                <input
                  id="payment-link"
                  type="text"
                  placeholder="https://pay.yoursite.com"
                  value={quote.payment.paymentLink}
                  onChange={(e) => updatePayment('paymentLink', e.target.value)}
                  className={editorInput}
                />
              </div>
            </div>
          )}
        </details>
      )}

      {/* 7. Signature Pad */}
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
          statement: cfg.defaultDeclaration,
        }}
      />

      {/* 8. End-of-Form Primary Download CTA */}
      <div className={`${editorCard} flex flex-col @2xl:flex-row @2xl:items-center justify-between gap-3 no-print`}>
        <div>
          <p className="text-sm font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark)">
            {ui.readyToDownloadTitle || 'Ready to save your document?'}
          </p>
          <p className="text-[11px]">
            {ui.noSignupInstantHint || 'Instant download · No sign-up required'}
          </p>
        </div>
        <DownloadPdfButton
          exportStatus={exportStatus}
          ui={ui}
          onClick={onDownloadPdf}
          size="lg"
          className="w-full @2xl:w-auto shrink-0"
        />
      </div>
    </div>
  );
});

QuoteEditor.displayName = 'QuoteEditor';