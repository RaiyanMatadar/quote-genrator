import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Toolbar } from './Toolbar';
import { QuoteEditor } from './QuoteEditor';
import { QuotePreview } from './QuotePreview';
import { PdfViewerModal } from './PdfViewerModal';
import { MobileActionBar } from './MobileActionBar';
import { PostDownloadBar } from './PostDownloadBar';
import { ModernModal } from '../ui/ModernModal';
import { getSiteUiTranslation } from '../../data/uiTranslations';
import { ToastNotification } from '../ui/ToastNotification';
import { getDocumentType, isInvoiceStyleType } from '../../utils/documentMode';
import { getDocumentTypeConfig } from '../../data/documentTypes';
import { SELECT_DOCUMENT_TYPE_EVENT } from '../../utils/documentSelection';
import { saveToHistory } from '../../utils/storage';
import { trackLogoUploaded } from '../../utils/analytics';
import { useQuoteDocument } from '../../hooks/useQuoteDocument';
import { usePdfExport } from '../../hooks/usePdfExport';
import { validateQuoteForPdf } from '../../utils/pdfValidation';
import type { PdfValidationIssue, ValidationErrorsMap } from '../../utils/pdfValidation';
import type { DocumentType, QuoteData } from '../../types/quote';
import { Edit3, Eye, CheckCircle2 } from 'lucide-react';

function findFocusableIssueElement(issue: PdfValidationIssue): HTMLElement | null {
  const candidates = [issue.elementId, issue.fallbackElementId].filter(
    (id): id is string => Boolean(id)
  );
  for (const id of candidates) {
    const el = document.getElementById(id);
    if (el && el.offsetParent !== null) {
      return el;
    }
  }
  return document.getElementById(issue.elementId);
}

function focusValidationIssue(issue: PdfValidationIssue): void {
  const el = findFocusableIssueElement(issue);
  if (!el) return;
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({
    behavior: prefersReduced ? 'auto' : 'smooth',
    block: 'center',
  });
  el.focus({ preventScroll: true });
}

export const QuoteApp: React.FC = () => {
  const {
    quote,
    countryProfile,
    countrySource,
    subRegionPromptDismissed,
    nextDocNumber,
    saveStatus,
    siteLanguage,
    toasts,
    historyDrafts,
    pendingTypeSwitch,
    addToast,
    removeToast,
    changeSiteLanguage,
    updateQuote,
    changeCurrency,
    changeDocumentType,
    confirmPendingTypeSwitch,
    cancelPendingTypeSwitch,
    changeCountry,
    changeClientCountry,
    changePlaceOfSupply,
    changeTaxTreatment,
    changeSubRegion,
    dismissUnsettledSubRegionPrompt,
    changeSupplyScope,
    resetDocument,
    updateNextDocNumber,
    exportBackupJson,
    importBackupJson,
    refreshHistory,
    restoreDraft,
    deleteDraft,
    recordPdfDownloaded,
  } = useQuoteDocument();

  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [isFullViewerOpen, setIsFullViewerOpen] = useState<boolean>(false);
  const [isWorkspaceVisible, setIsWorkspaceVisible] = useState<boolean>(true);
  const [validationErrors, setValidationErrors] = useState<ValidationErrorsMap>({});

  const workspaceRef = useRef<HTMLDivElement>(null);
  const printTargetRef = useRef<HTMLDivElement>(null);

  const ui = getSiteUiTranslation(siteLanguage);
  const docType = getDocumentType(quote);
  const docCfg = getDocumentTypeConfig(docType);
  const isInvoice = isInvoiceStyleType(docType);

  const validateBeforeExport = useCallback((): boolean => {
    const issues = validateQuoteForPdf(quote, ui);
    if (issues.length === 0) {
      setValidationErrors({});
      return true;
    }

    const nextErrors: ValidationErrorsMap = {};
    for (const issue of issues) {
      nextErrors[issue.field] = issue.message;
    }
    setValidationErrors(nextErrors);

    const firstIssue = issues[0];
    if (isFullViewerOpen) {
      setIsFullViewerOpen(false);
    }

    const isMobilePreview =
      typeof window !== 'undefined' &&
      window.innerWidth < 1024 &&
      activeTab === 'preview';

    if (isMobilePreview || isFullViewerOpen) {
      if (isMobilePreview) {
        setActiveTab('editor');
      }
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          focusValidationIssue(firstIssue);
        });
      });
    } else {
      focusValidationIssue(firstIssue);
    }

    addToast(firstIssue.message, 'error');
    return false;
  }, [quote, ui, activeTab, isFullViewerOpen, addToast]);

  const {
    exportStatus,
    hasDownloaded,
    lastDownloadedFilename,
    handleDownloadPdf,
    dismissPostDownload,
    resetExportFeedback,
  } = usePdfExport({
    quote,
    targetRef: printTargetRef,
    validateBeforeExport,
    onBeforeExport: saveToHistory,
    onExportSuccess: recordPdfDownloaded,
    onNotify: addToast,
  });

  const handleQuoteChange = useCallback(
    (updated: QuoteData) => {
      updateQuote(updated);
      setValidationErrors((prev) => {
        if (Object.keys(prev).length === 0) return prev;
        let changed = false;
        const next: ValidationErrorsMap = { ...prev };
        if (next.quoteNumber && updated.meta.quoteNumber.trim()) {
          delete next.quoteNumber;
          changed = true;
        }
        if (next.fromName && updated.from.name.trim()) {
          delete next.fromName;
          changed = true;
        }
        if (next.toName && updated.to.name.trim()) {
          delete next.toName;
          changed = true;
        }
        if (next.items && updated.items.some((item) => item.description.trim().length > 0)) {
          delete next.items;
          changed = true;
        }
        return changed ? next : prev;
      });
    },
    [updateQuote]
  );

  const handleDocumentTypeChange = useCallback(
    (nextType: DocumentType) => {
      changeDocumentType(nextType);
      setValidationErrors({});
      resetExportFeedback();
    },
    [changeDocumentType, resetExportFeedback]
  );

  const handleConfirmSwitch = useCallback(() => {
    confirmPendingTypeSwitch();
    setValidationErrors({});
    resetExportFeedback();
  }, [confirmPendingTypeSwitch, resetExportFeedback]);

  const handleResetDocument = useCallback(() => {
    resetDocument();
    setValidationErrors({});
    resetExportFeedback();
  }, [resetDocument, resetExportFeedback]);

  const handleRestoreDraft = useCallback(
    (id: string): boolean => {
      const ok = restoreDraft(id);
      if (ok) {
        setValidationErrors({});
        resetExportFeedback();
      }
      return ok;
    },
    [restoreDraft, resetExportFeedback]
  );

  const handleSwitchAfterDownload = useCallback(() => {
    saveToHistory(quote);
    const nextType: DocumentType = isInvoice ? 'quotation' : 'invoice';
    changeDocumentType(nextType);
    setValidationErrors({});
    resetExportFeedback();
    addToast(
      nextType === 'invoice'
        ? 'Switched to Invoice — client & item details kept'
        : 'Switched to Quotation — client & item details kept',
      'info'
    );
  }, [quote, isInvoice, changeDocumentType, resetExportFeedback, addToast]);

  const triggerDownloadPdf = useCallback(() => {
    void handleDownloadPdf();
  }, [handleDownloadPdf]);

  const openFullViewer = useCallback(() => {
    setIsFullViewerOpen(true);
  }, []);

  const closeFullViewer = useCallback(() => {
    setIsFullViewerOpen(false);
  }, []);

  useEffect(() => {
    const handleSelectSwitchToEditor = () => {
      setActiveTab('editor');
      setValidationErrors({});
      resetExportFeedback();
    };
    window.addEventListener(SELECT_DOCUMENT_TYPE_EVENT, handleSelectSwitchToEditor);
    return () => {
      window.removeEventListener(SELECT_DOCUMENT_TYPE_EVENT, handleSelectSwitchToEditor);
    };
  }, [resetExportFeedback]);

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

  const targetSwitchLabel = pendingTypeSwitch
    ? getDocumentTypeConfig(pendingTypeSwitch.targetType).label
    : '';

  return (
    <div
      ref={workspaceRef}
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 lg:pb-6"
    >
      <div className="space-y-4 sm:space-y-6">
        {/* Top Toolbar */}
        <Toolbar
          quote={quote}
          countryProfile={countryProfile}
          countrySource={countrySource}
          subRegionPromptDismissed={subRegionPromptDismissed}
          ui={ui}
          siteLanguage={siteLanguage}
          historyDrafts={historyDrafts}
          onSiteLanguageChange={changeSiteLanguage}
          onChange={handleQuoteChange}
          onCurrencyChange={changeCurrency}
          onCountryChange={(code) => {
            void changeCountry(code);
          }}
          onSubRegionChange={changeSubRegion}
          onDismissSubRegionPrompt={dismissUnsettledSubRegionPrompt}
          onReset={handleResetDocument}
          onRefreshHistory={refreshHistory}
          onRestoreDraft={handleRestoreDraft}
          onDeleteDraft={deleteDraft}
          onExportBackup={exportBackupJson}
          onImportBackup={importBackupJson}
        />

        {/* Mobile Tab Switcher (<lg) */}
        <div className="lg:hidden flex border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-xl p-1 bg-(--color-sheet) dark:bg-(--color-sheet-dark) shadow-whisper no-print">
          <button
            type="button"
            onClick={() => setActiveTab('editor')}
            className={`flex-1 min-h-[44px] py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'editor'
                ? 'bg-(--color-ink-warm) dark:bg-(--color-ink-dark) text-(--color-sheet) dark:text-(--color-ink-warm) shadow-whisper'
                : 'text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark)'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" /> {docCfg.tabEditLabel}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`flex-1 min-h-[44px] py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'preview'
                ? 'bg-(--color-ink-warm) dark:bg-(--color-ink-dark) text-(--color-sheet) dark:text-(--color-ink-warm) shadow-whisper'
                : 'text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark)'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> {ui.tabPreview}
          </button>
        </div>

        {/* Main Split-Pane Workspace (Sticky preview enabled) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start relative">
          {/* Editor Column (7 cols on desktop) */}
          <div
            className={`lg:col-span-7 space-y-6 editor-pane ${
              activeTab === 'editor' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between no-print px-1">
              <span className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) uppercase tracking-widest">
                {docCfg.editorHeading}
              </span>
              <span className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-(--color-positive) dark:text-(--color-positive-dark)" />{' '}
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
              countryProfile={countryProfile}
              nextDocNumber={nextDocNumber}
              ui={ui}
              validationErrors={validationErrors}
              exportStatus={exportStatus}
              onChange={handleQuoteChange}
              onNextDocNumberChange={updateNextDocNumber}
              onDocumentTypeChange={handleDocumentTypeChange}
              onSubRegionChange={changeSubRegion}
              onSupplyScopeChange={changeSupplyScope}
              onClientCountryChange={changeClientCountry}
              onPlaceOfSupplyChange={changePlaceOfSupply}
              onTaxTreatmentChange={changeTaxTreatment}
              onLogoUploaded={trackLogoUploaded}
              onDownloadPdf={triggerDownloadPdf}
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
              isInvoice={isInvoice}
              printTargetRef={printTargetRef}
              exportStatus={exportStatus}
              hasDownloaded={hasDownloaded}
              lastDownloadedFilename={lastDownloadedFilename}
              onOpenFullViewer={openFullViewer}
              onDownloadPdf={triggerDownloadPdf}
              onCreateAnother={handleResetDocument}
              onSwitchType={handleSwitchAfterDownload}
              onDismissPostDownload={dismissPostDownload}
            />
          </div>
        </div>
      </div>

      {/* Mobile Post-Download Next-Step Bar */}
      {hasDownloaded && activeTab === 'editor' && isWorkspaceVisible && !isFullViewerOpen && (
        <div
          className="lg:hidden fixed inset-x-3 z-30 no-print"
          style={{ bottom: 'calc(4.65rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="max-w-xl mx-auto">
            <PostDownloadBar
              isInvoice={isInvoice}
              isExporting={exportStatus === 'generating'}
              fileName={lastDownloadedFilename}
              ui={ui}
              onDownloadAgain={triggerDownloadPdf}
              onCreateAnother={handleResetDocument}
              onSwitchType={handleSwitchAfterDownload}
              onDismiss={dismissPostDownload}
            />
          </div>
        </div>
      )}

      {/* Mobile/Tablet Fixed Bottom Action Bar (<lg) */}
      <MobileActionBar
        activeTab={activeTab}
        isInvoice={isInvoice}
        isModalOpen={isFullViewerOpen}
        visible={!isFullViewerOpen && isWorkspaceVisible}
        exportStatus={exportStatus}
        ui={ui}
        onSwitchToEdit={() => setActiveTab('editor')}
        onOpenPreview={openFullViewer}
        onDownloadPdf={triggerDownloadPdf}
      />

      {/* Full-Page PDF Viewer Modal */}
      {isFullViewerOpen && (
        <PdfViewerModal
          isOpen={true}
          onClose={closeFullViewer}
          quote={quote}
          ui={ui}
          exportStatus={exportStatus}
          hasDownloaded={hasDownloaded}
          lastDownloadedFilename={lastDownloadedFilename}
          onDownloadPdf={triggerDownloadPdf}
          onCreateAnother={handleResetDocument}
          onSwitchType={handleSwitchAfterDownload}
          onDismissPostDownload={dismissPostDownload}
        />
      )}

      {/* Type-Switch Confirmation Modal (shown only when type-specific fields would be hidden) */}
      <ModernModal
        isOpen={Boolean(pendingTypeSwitch)}
        title={`Switch to ${targetSwitchLabel}?`}
        description={
          pendingTypeSwitch
            ? `Your sender, client, logo, currency, and line items will be kept. Fields specific to ${docCfg.label} (${pendingTypeSwitch.hiddenFields.join(', ')}) are not shown on a ${targetSwitchLabel}.`
            : ''
        }
        confirmLabel={`Switch to ${targetSwitchLabel}`}
        cancelLabel={ui.keepEditingBtn}
        onConfirm={handleConfirmSwitch}
        onCancel={cancelPendingTypeSwitch}
      />

      {/* Modern Toast Notifications */}
      <ToastNotification toasts={toasts} onDismiss={removeToast} />
    </div>
  );
};
