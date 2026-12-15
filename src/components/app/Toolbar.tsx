import React, { useState } from 'react';
import type { Branding, QuoteData } from '../../types/quote';
import { TEMPLATES, ACCENT_COLORS } from '../../data/templates';
import { CurrencySelector } from './CurrencySelector';
import { CountrySelector } from './CountrySelector';
import { SUPPORTED_LANGUAGES } from '../../data/translations';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import {
  Printer,
  FilePlus,
  History,
  Palette,
  Check,
  Globe2,
  ChevronDown,
} from 'lucide-react';
import { getDocumentType } from '../../utils/documentMode';
import { getDocumentTypeConfig } from '../../data/documentTypes';
import { normalizeCountryCode } from '../../data/countries/index';
import type { SavedDraftSummary } from '../../utils/storage';
import { ModernModal } from '../ui/ModernModal';
import { SectionCard } from '../ui/SectionCard';
import { HistoryModal } from './HistoryModal';
import { Sheet } from '../ui/Sheet';
import { buttonClass } from '../ui/Button';

interface ToolbarProps {
  quote: QuoteData;
  ui: SiteUiDictionary;
  siteLanguage: string;
  historyDrafts: SavedDraftSummary[];
  onSiteLanguageChange: (lang: string) => void;
  onChange: (updated: QuoteData) => void;
  onCurrencyChange: (currency: string) => void;
  onCountryChange: (countryCode: string) => void;
  onReset: () => void;
  onRefreshHistory: () => void;
  onRestoreDraft: (id: string) => boolean;
  onDeleteDraft: (id: string) => void;
  onExportBackup?: () => string;
  onImportBackup?: (rawJson: string) => { ok: boolean; error?: string; restoredDrafts?: number };
}

const selectClass = 'field cursor-pointer truncate';
const actionBtn = buttonClass({ variant: 'secondary', size: 'sm', className: 'min-w-0' });

function isTemplateId(value: string): value is Branding['templateId'] {
  return TEMPLATES.some((t) => t.id === value);
}

export const Toolbar: React.FC<ToolbarProps> = React.memo(({
  quote,
  ui,
  siteLanguage,
  historyDrafts,
  onSiteLanguageChange,
  onChange,
  onCurrencyChange,
  onCountryChange,
  onReset,
  onRefreshHistory,
  onRestoreDraft,
  onDeleteDraft,
  onExportBackup,
  onImportBackup,
}) => {
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showNewQuoteModal, setShowNewQuoteModal] = useState(false);
  const [openSheet, setOpenSheet] = useState<'design' | 'region' | null>(null);

  const docType = getDocumentType(quote);
  const docCfg = getDocumentTypeConfig(docType);
  const isInvoice = docCfg.quickStartType === 'invoice';
  const activeCountryCode = normalizeCountryCode(quote.countryCode || 'US');

  const openHistory = () => {
    onRefreshHistory();
    setShowHistoryModal(true);
  };

  const restoreDraft = (id: string) => {
    if (onRestoreDraft(id)) {
      setShowHistoryModal(false);
    }
  };

  const confirmNewQuote = () => {
    onReset();
    setShowNewQuoteModal(false);
  };

  const templateSelect = (
    <select
      value={quote.branding.templateId}
      onChange={(e) => {
        const val = e.target.value;
        if (isTemplateId(val)) {
          onChange({
            ...quote,
            branding: { ...quote.branding, templateId: val },
          });
        }
      }}
      title={ui.template}
      aria-label={ui.template}
      className={`${selectClass} w-full sm:w-auto font-medium`}
    >
      {TEMPLATES.map((tmpl) => (
        <option key={tmpl.id} value={tmpl.id}>
          {tmpl.name}
        </option>
      ))}
    </select>
  );

  const accentSwatches = (
    <div
      role="group"
      aria-label={ui.accentColor}
      className="min-h-11 sm:min-h-10 flex items-center gap-1.5 rounded-field border border-line bg-surface-sunken px-2.5"
    >
      <Palette className="w-3.5 h-3.5 text-fg-muted shrink-0" aria-hidden="true" />
      <div className="flex flex-1 items-center justify-between gap-0.5 sm:flex-none sm:justify-start">
        {ACCENT_COLORS.map((color) => {
          const selected = quote.branding.accentColor === color.hex;
          return (
            <button
              key={color.id}
              type="button"
              onClick={() =>
                onChange({
                  ...quote,
                  branding: { ...quote.branding, accentColor: color.hex },
                })
              }
              title={color.name}
              aria-label={color.name}
              aria-pressed={selected}
              className="w-9 h-9 sm:w-7 sm:h-7 rounded-full active:scale-[0.92] motion-reduce:active:scale-100 transition-transform duration-(--dur-press) ease-out flex items-center justify-center shrink-0 cursor-pointer"
            >
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center ${
                  selected ? 'ring-2 ring-offset-2 ring-offset-surface-sunken ring-fg/40' : ''
                }`}
                style={{ backgroundColor: color.hex }}
              >
                {selected && <Check className="w-2.5 h-2.5 text-white stroke-[3]" aria-hidden="true" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const countrySelector = (
    <CountrySelector
      value={activeCountryCode}
      onChange={onCountryChange}
      label="Country / Tax Region"
      className="w-full sm:w-auto"
    />
  );

  const currencySelector = (
    <CurrencySelector value={quote.currency} onChange={onCurrencyChange} label={ui.currency} className="w-full sm:w-auto" />
  );

  const languageSelect = (
    <select
      value={siteLanguage}
      onChange={(e) => onSiteLanguageChange(e.target.value)}
      title={ui.websiteLanguage}
      aria-label={ui.websiteLanguage}
      className={`${selectClass} w-full sm:w-auto`}
    >
      {SUPPORTED_LANGUAGES.map((lang) => (
        <option key={lang.code} value={lang.code}>
          {lang.nativeName}
        </option>
      ))}
    </select>
  );

  const activeTemplateName = TEMPLATES.find((t) => t.id === quote.branding.templateId)?.name ?? ui.template;

  return (
    <SectionCard noPrint className="p-2 sm:p-3">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        {/* Phones: two chips that open sheets */}
        <div className="grid grid-cols-2 gap-2 sm:hidden">
          <button
            type="button"
            onClick={() => setOpenSheet('design')}
            aria-haspopup="dialog"
            aria-label={`${ui.template}: ${activeTemplateName}`}
            className="chip min-w-0 justify-between"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-3 h-3 rounded-full shrink-0 ring-1 ring-inset ring-black/10"
                style={{ backgroundColor: quote.branding.accentColor }}
                aria-hidden="true"
              />
              <span className="truncate">{activeTemplateName}</span>
            </span>
            <ChevronDown className="w-3.5 h-3.5 shrink-0 text-fg-muted" aria-hidden="true" />
          </button>
          <button
            type="button"
            id="toolbar-region-chip"
            onClick={() => setOpenSheet('region')}
            aria-haspopup="dialog"
            aria-label={`Country / Tax Region: ${activeCountryCode}, ${ui.currency}: ${quote.currency}`}
            className="chip min-w-0 justify-between"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <Globe2 className="w-3.5 h-3.5 shrink-0 text-fg-muted" aria-hidden="true" />
              <span className="truncate font-mono" suppressHydrationWarning>
                {activeCountryCode} · {quote.currency}
              </span>
            </span>
            <ChevronDown className="w-3.5 h-3.5 shrink-0 text-fg-muted" aria-hidden="true" />
          </button>
        </div>

        {/* Tablet and desktop: inline controls */}
        <div className="hidden sm:flex sm:flex-wrap sm:items-center gap-2">
          {templateSelect}
          {accentSwatches}
          <span aria-hidden="true" className="hidden xl:block h-5 w-px bg-line" />
          {countrySelector}
          {currencySelector}
          {languageSelect}
        </div>

        {/* History, New, Print */}
        <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center shrink-0 sm:border-t sm:border-line sm:pt-2.5 lg:border-t-0 lg:pt-0">
          <button
            type="button"
            onClick={openHistory}
            title={ui.savedDraftsTitle}
            aria-label={ui.btnHistory}
            className={actionBtn}
          >
            <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{ui.btnHistory}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNewQuoteModal(true)}
            title={`Create new ${docCfg.label.toLowerCase()}`}
            aria-label={ui.btnNew}
            className={actionBtn}
          >
            <FilePlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{ui.btnNew}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            aria-label={ui.btnPrint}
            className={actionBtn}
          >
            <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{ui.btnPrint}</span>
          </button>
        </div>
      </div>

      <Sheet isOpen={openSheet === 'design'} title={ui.template} closeLabel={ui.close} onClose={() => setOpenSheet(null)}>
        <div className="space-y-4">
          {templateSelect}
          <div>
            <p className="field-label">{ui.accentColor}</p>
            {accentSwatches}
          </div>
        </div>
      </Sheet>

      <Sheet
        isOpen={openSheet === 'region'}
        title="Country / Tax Region"
        closeLabel={ui.close}
        returnFocusFallbackId="toolbar-region-chip"
        onClose={() => setOpenSheet(null)}
      >
        <div className="space-y-4">
          {countrySelector}
          <div className="grid grid-cols-2 gap-2">
            {currencySelector}
            {languageSelect}
          </div>
        </div>
      </Sheet>

      <ModernModal
        isOpen={showNewQuoteModal}
        title={isInvoice ? ui.newInvoiceModalTitle : ui.newQuoteModalTitle}
        description={isInvoice ? ui.newInvoiceModalDesc : ui.newQuoteModalDesc}
        confirmLabel={`Create New ${docCfg.shortLabel}`}
        cancelLabel={ui.keepEditingBtn}
        onConfirm={confirmNewQuote}
        onCancel={() => setShowNewQuoteModal(false)}
      />

      <HistoryModal
        isOpen={showHistoryModal}
        isInvoice={isInvoice}
        docLabel={docCfg.label}
        activeQuoteId={quote.id}
        drafts={historyDrafts}
        ui={ui}
        onRestore={restoreDraft}
        onDelete={onDeleteDraft}
        onExportBackup={onExportBackup}
        onImportBackup={onImportBackup}
        onClose={() => setShowHistoryModal(false)}
      />
    </SectionCard>
  );
});

Toolbar.displayName = 'Toolbar';
