import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Toolbar } from './Toolbar';
import { QuoteEditor } from './QuoteEditor';
import { QuotePreview } from './QuotePreview';
import { PdfViewerModal } from './PdfViewerModal';
import { MobilePreviewButton } from './MobilePreviewButton';
import { getSiteUiTranslation } from '../../data/uiTranslations';
import { ToastNotification } from '../ui/ToastNotification';
import { getDocumentType } from '../../utils/documentMode';
import { saveToHistory } from '../../utils/storage';
import { trackLogoUploaded } from '../../utils/analytics';
import { useQuoteDocument } from '../../hooks/useQuoteDocument';
import { Edit3, Eye, CheckCircle2 } from 'lucide-react';

export const QuoteApp: React.FC = () => {
  const {
    quote,
    saveStatus,
    siteLanguage,
    toasts,
    historyDrafts,
    addToast,
    removeToast,
    changeSiteLanguage,
    updateQuote,
    changeCurrency,
    changeDocumentType,
    resetDocument,
    refreshHistory,
    restoreDraft,
    deleteDraft,
    recordPdfDownloaded,
  } = useQuoteDocument();

  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [isFullViewerOpen, setIsFullViewerOpen] = useState<boolean>(false);
  const [isWorkspaceVisible, setIsWorkspaceVisible] = useState<boolean>(true);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const printTargetRef = useRef<HTMLDivElement>(null);

  const openFullViewer = useCallback(() => {
    setIsFullViewerOpen(true);
  }, []);

  const closeFullViewer = useCallback(() => {
    setIsFullViewerOpen(false);
  }, []);

  // Keep mobile floating preview button visible while user is at or inside the quote workspace
  useEffect(() => {
    const el = workspaceRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setIsWorkspaceVisible(entry.isIntersecting || entry.boundingClientRect.top > 0);
      },
      { threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const ui = getSiteUiTranslation(siteLanguage);
  const isInvoice = getDocumentType(quote) === 'invoice';

  return (
    <div
      ref={workspaceRef}
      className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6"
    >
      {/* Top Toolbar */}
      <Toolbar
        quote={quote}
        ui={ui}
        siteLanguage={siteLanguage}
        historyDrafts={historyDrafts}
        printTargetRef={printTargetRef}
        onSiteLanguageChange={changeSiteLanguage}
        onChange={updateQuote}
        onCurrencyChange={changeCurrency}
        onReset={resetDocument}
        onRefreshHistory={refreshHistory}
        onSaveToHistory={saveToHistory}
        onRestoreDraft={restoreDraft}
        onDeleteDraft={deleteDraft}
        onPdfDownloaded={recordPdfDownloaded}
        onNotify={addToast}
      />

      {/* Mobile Tab Switcher (<lg) */}
      <div className="lg:hidden flex border border-neutral-200 dark:border-neutral-800 rounded-lg p-1 bg-white dark:bg-neutral-900 shadow-2xs no-print">
        <button
          type="button"
          onClick={() => setActiveTab('editor')}
          className={`flex-1 py-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'editor'
              ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
          }`}
        >
          <Edit3 className="w-3.5 h-3.5" /> {isInvoice ? ui.tabEditInvoice : ui.tabEdit}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('preview')}
          className={`flex-1 py-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'preview'
              ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-xs'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
          }`}
        >
          <Eye className="w-3.5 h-3.5" /> {ui.tabPreview}
        </button>
      </div>

      {/* Main Split-Pane Workspace (Sticky preview enabled) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start relative">
        {/* Editor Column (7 cols on desktop) */}
        <div
          className={`lg:col-span-7 space-y-6 editor-pane pb-16 md:pb-0 ${
            activeTab === 'editor' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between no-print px-1">
            <span className="text-[11px] font-mono text-neutral-600 dark:text-neutral-400 uppercase tracking-widest">
              {isInvoice ? ui.invoiceFormEditorTitle : ui.formEditorTitle}
            </span>
            <span className="text-[11px] font-mono text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />{' '}
              {saveStatus === 'Ready'
                ? ui.statusReady
                : saveStatus === 'Saving...'
                  ? ui.statusSaving
                  : saveStatus === 'Saved in browser'
                    ? ui.statusSaved
                    : saveStatus}
            </span>
          </div>

          <QuoteEditor
            quote={quote}
            ui={ui}
            onChange={updateQuote}
            onDocumentTypeChange={changeDocumentType}
            onLogoUploaded={trackLogoUploaded}
          />
        </div>

        {/* Live Preview Column (5 cols on desktop, sticky following user scroll) */}
        <div
          className={`lg:col-span-5 lg:sticky lg:top-20 z-10 self-start ${
            activeTab === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          <QuotePreview
            quote={quote}
            ui={ui}
            printTargetRef={printTargetRef}
            onOpenFullViewer={openFullViewer}
          />
        </div>
      </div>

      {/* Mobile-only Sticky Floating Live Preview Button */}
      <MobilePreviewButton
        label={ui.livePreview || 'Live Preview'}
        ariaLabel={ui.livePreview || 'Live Preview'}
        isModalOpen={isFullViewerOpen}
        visible={activeTab === 'editor' && !isFullViewerOpen && isWorkspaceVisible}
        onOpen={openFullViewer}
      />

      {/* Single Shared Full-Page PDF Viewer Modal (mounted only while open) */}
      {isFullViewerOpen && (
        <PdfViewerModal
          isOpen={true}
          onClose={closeFullViewer}
          quote={quote}
          ui={ui}
          printTargetRef={printTargetRef}
          onBeforeExport={saveToHistory}
          onPdfDownloaded={recordPdfDownloaded}
          onNotify={addToast}
        />
      )}

      {/* Modern Toast Notifications (Replacing plain alert()) */}
      <ToastNotification toasts={toasts} onDismiss={removeToast} />
    </div>
  );
};
