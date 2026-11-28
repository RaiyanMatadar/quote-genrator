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
  createDefaultQuote
} from '../../utils/storage';
import { getSiteUiTranslation } from '../../data/uiTranslations';
import { ToastNotification, type ToastMessage } from '../ui/ToastNotification';
import { Edit3, Eye, CheckCircle2, User } from 'lucide-react';

export const QuoteApp: React.FC = () => {
  // Start with default quote for SSR consistency
  const [quote, setQuote] = useState<QuoteData>(() => createDefaultQuote());
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [isFullViewerOpen, setIsFullViewerOpen] = useState<boolean>(false);
  const [isWorkspaceVisible, setIsWorkspaceVisible] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<string>('Ready');
  const [isClient, setIsClient] = useState<boolean>(false);
  const workspaceRef = useRef<HTMLDivElement>(null);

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

    // 1. Load active draft
    const saved = loadCurrentQuote();
    if (saved) {
      setQuote(saved);
      setSaveStatus('Loaded from browser');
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

  const handleReset = useCallback(() => {
    const fresh = createDefaultQuote();
    fresh.id = 'quote-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const randomNum = Math.floor(100 + Math.random() * 900);
    fresh.meta.quoteNumber = `Q-2026-${randomNum}`;
    setQuote(fresh);
    saveCurrentQuote(fresh);
    setSaveStatus('Draft reset');
  }, []);

  const updateTo = useCallback((field: string, value: any) => {
    setQuote((prev) => ({
      ...prev,
      to: { ...prev.to, [field]: value }
    }));
  }, []);

  const ui = getSiteUiTranslation(siteLanguage);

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
        onChange={setQuote}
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
          <Edit3 className="w-3.5 h-3.5" /> {ui.tabEdit}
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
          className={`lg:col-span-7 space-y-6 editor-pane ${
            activeTab === 'editor' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between no-print px-1">
            <span className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
              {ui.formEditorTitle}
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

          <QuoteEditor quote={quote} ui={ui} onChange={setQuote} />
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

      {/* Full-Width Quote To Box at End of Workspace */}
      <div
        className={`editor-pane no-print pb-16 md:pb-0 ${
          activeTab === 'editor' ? 'block' : 'hidden lg:block'
        }`}
      >
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-3 text-xs text-neutral-800 dark:text-neutral-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-medium flex items-center gap-1.5 min-w-0">
              <User className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{ui.toTitle}</span>
            </label>
            <label className="flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={quote.to.hasShippingAddress}
                onChange={(e) => updateTo('hasShippingAddress', e.target.checked)}
                className="rounded border-neutral-300 dark:border-neutral-700 text-neutral-900 focus:ring-0 w-3.5 h-3.5"
              />
              <span>{ui.shipToToggle}</span>
            </label>
          </div>

          <input
            type="text"
            placeholder={ui.toNamePlaceholder}
            value={quote.to.name}
            onChange={(e) => updateTo('name', e.target.value)}
            className="w-full min-w-0 font-semibold text-xs sm:text-sm px-3 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md focus:border-neutral-900"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="email"
              placeholder={ui.emailPlaceholder}
              value={quote.to.email}
              onChange={(e) => updateTo('email', e.target.value)}
              className="w-full min-w-0 text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md focus:border-neutral-900"
            />
            <input
              type="tel"
              placeholder={ui.phonePlaceholder}
              value={quote.to.phone}
              onChange={(e) => updateTo('phone', e.target.value)}
              className="w-full min-w-0 text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md focus:border-neutral-900"
            />
          </div>
          <input
            type="text"
            placeholder={ui.addressPlaceholder}
            value={quote.to.address}
            onChange={(e) => updateTo('address', e.target.value)}
            className="w-full min-w-0 text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md focus:border-neutral-900"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder={ui.cityZipPlaceholder}
              value={quote.to.cityStateZip}
              onChange={(e) => updateTo('cityStateZip', e.target.value)}
              className="w-full min-w-0 text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md focus:border-neutral-900"
            />
            <input
              type="text"
              placeholder={ui.taxIdPlaceholder}
              value={quote.to.taxId}
              onChange={(e) => updateTo('taxId', e.target.value)}
              className="w-full min-w-0 text-xs font-mono px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md focus:border-neutral-900"
            />
          </div>

          {quote.to.hasShippingAddress && (
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <label className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 uppercase block mb-1">
                {ui.shippingDestination}
              </label>
              <textarea
                rows={2}
                placeholder="Specific site or delivery address..."
                value={quote.to.shipToAddress || ''}
                onChange={(e) => updateTo('shipToAddress', e.target.value)}
                className="w-full min-w-0 text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md"
              />
            </div>
          )}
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
