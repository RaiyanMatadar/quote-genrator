import React, { useState } from 'react';
import type { Branding, DocumentType, QuoteData } from '../../types/quote';
import { TEMPLATES, ACCENT_COLORS } from '../../data/templates';
import { ALL_CURRENCIES } from '../../data/currencies';
import { SUPPORTED_LANGUAGES } from '../../data/translations';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import {
  Download,
  Printer,
  FilePlus,
  History,
  Palette,
  Check,
} from 'lucide-react';
import { getDocumentType } from '../../utils/documentMode';
import type { SavedDraftSummary } from '../../utils/storage';
import { usePdfExport } from '../../hooks/usePdfExport';
import { ModernModal } from '../ui/ModernModal';
import { HistoryModal } from './HistoryModal';

interface ToolbarProps {
  quote: QuoteData;
  ui: SiteUiDictionary;
  siteLanguage: string;
  historyDrafts: SavedDraftSummary[];
  printTargetRef: React.RefObject<HTMLDivElement | null>;
  onSiteLanguageChange: (lang: string) => void;
  onChange: (updated: QuoteData) => void;
  onCurrencyChange: (currency: string) => void;
  onReset: () => void;
  onRefreshHistory: () => void;
  onSaveToHistory: (quote: QuoteData) => void;
  onRestoreDraft: (id: string) => boolean;
  onDeleteDraft: (id: string) => void;
  onPdfDownloaded: (docId: string, docType: DocumentType) => void;
  onNotify?: (text: string, type: 'success' | 'error' | 'info') => void;
}

const controlBase =
  'h-9 min-w-0 text-xs rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 px-2.5 transition-colors truncate';

const ghostBtn =
  'h-9 min-w-0 px-2.5 text-xs text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md border border-neutral-200 dark:border-neutral-700 flex items-center justify-center gap-1.5 active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)]';

function isTemplateId(value: string): value is Branding['templateId'] {
  return TEMPLATES.some((t) => t.id === value);
}

export const Toolbar: React.FC<ToolbarProps> = React.memo(({
  quote,
  ui,
  siteLanguage,
  historyDrafts,
  printTargetRef,
  onSiteLanguageChange,
  onChange,
  onCurrencyChange,
  onReset,
  onRefreshHistory,
  onSaveToHistory,
  onRestoreDraft,
  onDeleteDraft,
  onPdfDownloaded,
  onNotify,
}) => {
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showNewQuoteModal, setShowNewQuoteModal] = useState(false);

  const isInvoice = getDocumentType(quote) === 'invoice';

  const { isExporting, handleDownloadPdf } = usePdfExport({
    quote,
    targetRef: printTargetRef,
    onBeforeExport: onSaveToHistory,
    onExportSuccess: onPdfDownloaded,
    onNotify,
  });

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
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 shadow-xs no-print transition-colors">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Left group: Template, Colors, Currency, Website Language */}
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
            className={`${controlBase} col-span-2 w-full sm:col-span-1 sm:w-auto`}
          >
            {TEMPLATES.map((tmpl) => (
              <option key={tmpl.id} value={tmpl.id}>
                {tmpl.name}
              </option>
            ))}
          </select>

          <div className="col-span-2 h-9 flex items-center gap-1.5 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-md px-2 sm:col-span-1">
            <Palette className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400 shrink-0" />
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
                  className="w-6 h-6 rounded-full hover:scale-110 active:scale-[0.95] transition-transform duration-150 ease-[var(--ease-ui)] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <span
                    className="w-4 h-4 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: color.hex }}
                  >
                    {quote.branding.accentColor === color.hex && (
                      <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <select
            value={quote.currency}
            onChange={(e) => {
              onCurrencyChange(e.target.value);
            }}
            title={ui.currency}
            aria-label={ui.currency}
            className={`${controlBase} w-full sm:w-auto font-mono font-medium`}
          >
            {ALL_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol})
              </option>
            ))}
          </select>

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

        {/* Right group: History, New, Print, Download */}
        <div className="grid grid-cols-2 gap-2 border-t border-neutral-100 dark:border-neutral-800 pt-3 sm:flex sm:flex-wrap sm:items-center sm:justify-end lg:border-t-0 lg:pt-0">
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
            title={isInvoice ? ui.createNewInvoiceBtn : ui.createNewQuoteBtn}
            aria-label={ui.btnNew}
            className={ghostBtn}
          >
            <FilePlus className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{ui.btnNew}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="h-9 min-w-0 px-3 text-xs font-medium text-neutral-800 dark:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700 sm:border-transparent rounded-md flex items-center justify-center gap-1.5 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[var(--ease-ui)]"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{ui.btnPrint}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void handleDownloadPdf();
            }}
            disabled={isExporting}
            className="h-9 min-w-0 px-3 sm:px-4 text-xs font-semibold text-white dark:text-neutral-900 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-100 disabled:opacity-50 enabled:active:scale-[0.97] rounded-full flex items-center justify-center gap-1.5 transition-[background-color,transform] duration-150 ease-[var(--ease-ui)] shadow-xs"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{isExporting ? ui.generatingPdf : ui.btnDownloadPdf}</span>
          </button>
        </div>
      </div>

      <ModernModal
        isOpen={showNewQuoteModal}
        title={isInvoice ? ui.newInvoiceModalTitle : ui.newQuoteModalTitle}
        description={isInvoice ? ui.newInvoiceModalDesc : ui.newQuoteModalDesc}
        confirmLabel={isInvoice ? ui.createNewInvoiceBtn : ui.createNewQuoteBtn}
        cancelLabel={ui.keepEditingBtn}
        onConfirm={confirmNewQuote}
        onCancel={() => setShowNewQuoteModal(false)}
      />

      <HistoryModal
        isOpen={showHistoryModal}
        isInvoice={isInvoice}
        activeQuoteId={quote.id}
        drafts={historyDrafts}
        ui={ui}
        onRestore={restoreDraft}
        onDelete={onDeleteDraft}
        onClose={() => setShowHistoryModal(false)}
      />
    </div>
  );
});

Toolbar.displayName = 'Toolbar';
