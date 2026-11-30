import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { QuoteData } from '../../types/quote';
import { Toolbar } from './Toolbar';
import { QuoteEditor } from './QuoteEditor';
import { QuotePreview } from './QuotePreview';
import { PdfViewerModal } from './PdfViewerModal';
import { MobilePreviewButton } from './MobilePreviewButton';
import {
  loadCurrentQuote,
  saveCurrentQuote,
  createDefaultQuote,
  getPreferredCurrency,
  getPreferredDocumentType,
  hasSavedCurrentQuote
} from '../../utils/storage';
import {
  resolveDetectedCurrencySync,
  resolveDetectedCurrencyAsync
} from '../../utils/currencyDetector';
import { getSiteUiTranslation } from '../../data/uiTranslations';
import { ToastNotification, type ToastMessage } from '../ui/ToastNotification';
import { trackDocumentCreatedOnce } from '../../utils/analytics';
import { getDocumentType } from '../../utils/documentMode';
import { Edit3, Eye, CheckCircle2 } from 'lucide-react';

export const QuoteApp: React.FC = () => {
  // Start with default quote for SSR consistency
  const [quote, setQuote] = useState<QuoteData>(() => createDefaultQuote());
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [isFullViewerOpen, setIsFullViewerOpen] = useState<boolean>(false);
  const [isWorkspaceVisible, setIsWorkspaceVisible] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<string>('Ready');
  const [isClient, setIsClient] = useState<boolean>(false);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const detectedCurrencyRef = useRef<string | null>(null);
  const manualCurrencyTouchedRef = useRef<boolean>(false);
  const activeDocRef = useRef<{ id: string; type: 'quotation' | 'invoice' }>({
    id: quote.id,
    type: getDocumentType(quote)
  });

  // Modern Toast notification state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Website UI Language state
  const [siteLanguage, setSiteLanguage] = useState<string>('en');

  const addToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openFullViewer = useCallback(() => {
    setIsFullViewerOpen(true);
  }, []);

  const closeFullViewer = useCallback(() => {
    setIsFullViewerOpen(false);
  }, []);

  // Hydrate client-side state on mount & synchronize global language
  useEffect(() => {
    setIsClient(true);
    let cancelled = false;

    const preferred = getPreferredCurrency();
    const syncDetected = resolveDetectedCurrencySync();
    detectedCurrencyRef.current = syncDetected.currency;

    // 1. Load active draft if present (never overwrite existing quote currency)
    if (hasSavedCurrentQuote()) {
      const saved = loadCurrentQuote();
      activeDocRef.current = { id: saved.id, type: getDocumentType(saved) };
      setQuote(saved);
      setSaveStatus('Loaded from browser');
      if (!preferred && syncDetected.needsIpFallback) {
        resolveDetectedCurrencyAsync().then((ipCurrency) => {
          if (!cancelled) {
            detectedCurrencyRef.current = ipCurrency;
          }
        });
      }
    } else {
      // New quote: use remembered manual preference, else detected country currency + remembered doc type
      const initialCurrency = preferred || syncDetected.currency;
      const initialDocType = getPreferredDocumentType() || 'quotation';
      const freshInitial = createDefaultQuote(initialCurrency, initialDocType);
      setQuote((prev) => {
        activeDocRef.current = { id: prev.id, type: initialDocType };
        return {
          ...freshInitial,
          id: prev.id
        };
      });

      if (!preferred && syncDetected.needsIpFallback) {
        resolveDetectedCurrencyAsync().then((ipCurrency) => {
          if (cancelled) return;
          detectedCurrencyRef.current = ipCurrency;
          if (!manualCurrencyTouchedRef.current && !getPreferredCurrency()) {
            setQuote((prev) =>
              prev.currency === ipCurrency ? prev : { ...prev, currency: ipCurrency }
            );
          }
        });
      }
    }

    // 2. Load site UI language
    const storedLang = localStorage.getItem('site_language');
    if (storedLang) {
      setSiteLanguage(storedLang);
    }

    // 3. Listen for global language changes from Navbar
    const handleGlobalLang = (e: any) => {
      const lang = e.detail?.lang;
      if (lang) {
        setSiteLanguage(lang);
      }
    };
    window.addEventListener('site-language-changed', handleGlobalLang);
    return () => {
      cancelled = true;
      window.removeEventListener('site-language-changed', handleGlobalLang);
    };
  }, []);

  // Debounced auto-save to localStorage on quote updates
  useEffect(() => {
    if (!isClient) return;

    setSaveStatus('Saving...');
    const timer = setTimeout(() => {
      saveCurrentQuote(quote);
      setSaveStatus('Saved in browser');
    }, 400);

    return () => clearTimeout(timer);
  }, [quote, isClient]);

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

  // Handle website UI language switch (does NOT modify quotation content)
  const handleSiteLanguageChange = useCallback((newLang: string) => {
    setSiteLanguage(newLang);
    try {
      localStorage.setItem('site_language', newLang);
      window.dispatchEvent(new CustomEvent('site-language-changed', { detail: { lang: newLang } }));
      addToast('Website language updated', 'info');
    } catch {}
  }, [addToast]);

  const handleQuoteChange = useCallback((updated: QuoteData) => {
    const nextType = getDocumentType(updated);
    const prevDoc = activeDocRef.current;
    if (updated.id === prevDoc.id) {
      const method = nextType !== prevDoc.type ? 'type_switch' : 'edit';
      trackDocumentCreatedOnce(updated.id, nextType, method);
    }
    activeDocRef.current = { id: updated.id, type: nextType };

    setQuote((prev) => {
      if (updated.currency !== prev.currency) {
        manualCurrencyTouchedRef.current = true;
      }
      return updated;
    });
  }, []);

  const handleReset = useCallback(() => {
    const defaultCurrency =
      getPreferredCurrency() ||
      detectedCurrencyRef.current ||
      resolveDetectedCurrencySync().currency;
    const defaultDocType = getPreferredDocumentType() || quote.documentType || 'quotation';
    const fresh = createDefaultQuote(defaultCurrency, defaultDocType);
    fresh.id = 'quote-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const randomNum = Math.floor(100 + Math.random() * 900);
    fresh.meta.quoteNumber = `${defaultDocType === 'invoice' ? 'INV' : 'QUO'}-2026-${randomNum}`;
    activeDocRef.current = { id: fresh.id, type: defaultDocType };
    setQuote(fresh);
    saveCurrentQuote(fresh);
    setSaveStatus('Draft reset');
    trackDocumentCreatedOnce(fresh.id, defaultDocType, 'new_document');
  }, [quote.documentType]);

  const ui = getSiteUiTranslation(siteLanguage);
  const isInvoice = quote.documentType === 'invoice';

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
        onSiteLanguageChange={handleSiteLanguageChange}
        onChange={handleQuoteChange}
        onReset={handleReset}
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
            <span className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
              {isInvoice ? ui.invoiceFormEditorTitle : ui.formEditorTitle}
            </span>
            <span className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />{' '}
              {saveStatus === 'Saving...'
                ? ui.statusSaving
                : saveStatus === 'Saved in browser'
                ? ui.statusSaved
                : saveStatus}
            </span>
          </div>

          <QuoteEditor quote={quote} ui={ui} onChange={handleQuoteChange} />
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
            onOpenFullViewer={openFullViewer}
          />
        </div>
      </div>

      {/* Mobile-only Sticky Floating Live Preview Button */}
      <MobilePreviewButton
        label={ui.livePreview || 'Live Preview'}
        ariaLabel={ui.tabPreview || ui.livePreview || 'Live Preview'}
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
          onNotify={addToast}
        />
      )}

      {/* Modern Toast Notifications (Replacing plain alert()) */}
      <ToastNotification toasts={toasts} onDismiss={removeToast} />
    </div>
  );
};
