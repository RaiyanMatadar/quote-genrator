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
} from 'lucide-react';
import { getDocumentType } from '../../utils/documentMode';
import { getDocumentTypeConfig } from '../../data/documentTypes';
import { normalizeCountryCode } from '../../data/countries/index';
import type { SavedDraftSummary } from '../../utils/storage';
import { ModernModal } from '../ui/ModernModal';
import { SectionCard } from '../ui/SectionCard';
import { HistoryModal } from './HistoryModal';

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

const controlBase =
  'min-h-10 sm:h-9 min-w-0 text-base sm:text-xs rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-surface-card-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) px-2.5 transition-colors truncate cursor-pointer';

const ghostBtn =
  'min-h-10 sm:h-9 min-w-0 px-3 text-xs font-medium text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark) rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) flex items-center justify-center gap-1.5 active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer';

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

  return (
    <SectionCard noPrint className="p-2.5 sm:p-3">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Left group: Appearance & Region selectors */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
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
            className={`${controlBase} col-span-2 w-full sm:col-span-1 sm:w-auto font-medium`}
          >
            {TEMPLATES.map((tmpl) => (
              <option key={tmpl.id} value={tmpl.id}>
                {tmpl.name}
              </option>
            ))}
          </select>

          <div className="col-span-2 min-h-10 sm:h-9 flex items-center gap-1.5 bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-lg px-2.5 sm:col-span-1">
            <Palette className="w-3.5 h-3.5 text-(--color-body-warm) dark:text-(--color-body-dark) shrink-0" aria-hidden="true" />
            <div className="flex flex-1 items-center justify-between gap-0.5 sm:flex-none sm:justify-start">
              {ACCENT_COLORS.map((color) => (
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
                  aria-pressed={quote.branding.accentColor === color.hex}
                  className="w-8 h-8 sm:w-7 sm:h-7 rounded-full hover:scale-110 active:scale-[0.95] transition-transform duration-150 ease-[var(--ease-ui)] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center transition-shadow ${
                      quote.branding.accentColor === color.hex
                        ? 'ring-2 ring-offset-2 ring-offset-(--color-sheet) dark:ring-offset-(--color-sheet-dark) ring-(--color-ink-warm)/35 dark:ring-(--color-ink-dark)/35'
                        : ''
                    }`}
                    style={{ backgroundColor: color.hex }}
                  >
                    {quote.branding.accentColor === color.hex && (
                      <Check className="w-2.5 h-2.5 text-(--color-accent-ink) stroke-[3]" />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <span
            aria-hidden="true"
            className="hidden xl:block h-5 w-px bg-(--color-hairline-warm) dark:bg-(--color-hairline-dark)"
          />

          <CountrySelector
            value={activeCountryCode}
            onChange={onCountryChange}
            label="Country / Tax Region"
            className="col-span-2 sm:col-span-1 w-full sm:w-auto"
          />

          <CurrencySelector
            value={quote.currency}
            onChange={onCurrencyChange}
            label={ui.currency}
            className="w-full sm:w-auto"
          />

          <select
            value={siteLanguage}
            onChange={(e) => onSiteLanguageChange(e.target.value)}
            title={ui.websiteLanguage}
            aria-label={ui.websiteLanguage}
            className={`${controlBase} w-full sm:w-auto`}
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName}
              </option>
            ))}
          </select>
        </div>

        {/* Right group: History, New, Print */}
        <div className="grid grid-cols-3 gap-2 border-t border-(--color-hairline-warm)/70 dark:border-(--color-hairline-dark-faint) pt-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-start lg:justify-end lg:border-t-0 lg:pt-0 shrink-0">
          <button
            type="button"
            onClick={openHistory}
            title={ui.savedDraftsTitle}
            aria-label={ui.btnHistory}
            className={ghostBtn}
          >
            <History className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{ui.btnHistory}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNewQuoteModal(true)}
            title={`Create new ${docCfg.label.toLowerCase()}`}
            aria-label={ui.btnNew}
            className={ghostBtn}
          >
            <FilePlus className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{ui.btnNew}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-10 sm:h-9 min-w-0 px-3 text-xs font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) hover:bg-(--color-hairline-warm) dark:hover:bg-(--color-paper-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-lg flex items-center justify-center gap-1.5 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{ui.btnPrint}</span>
          </button>
        </div>
      </div>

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
