import { useCallback, useEffect, useRef, useState } from 'react';
import type { DocumentType, QuoteData } from '../types/quote';
import type { ToastMessage } from '../components/ui/ToastNotification';
import {
  createDefaultQuote,
  deleteQuoteFromHistory,
  getHistoryList,
  getPreferredCurrency,
  getPreferredDocumentType,
  hasSavedCurrentQuote,
  loadCurrentQuote,
  loadQuoteFromHistory,
  saveCurrentQuote,
  savePreferredCurrency,
  savePreferredDocumentType,
  saveToHistory,
} from '../utils/storage';
import type { SavedDraftSummary } from '../utils/storage';
import {
  resolveDetectedCurrencyAsync,
  resolveDetectedCurrencySync,
} from '../utils/currencyDetector';
import {
  resolveInitialSiteLanguage,
  SITE_LANGUAGE_STORAGE_KEY,
} from '../utils/languageDetector';
import {
  markDocumentCreationKnown,
  trackDocumentCreatedOnce,
  trackPdfDownload,
} from '../utils/analytics';
import { getDocumentType, switchQuoteDocumentType } from '../utils/documentMode';

export function useQuoteDocument() {
  const [quote, setQuote] = useState<QuoteData>(() => createDefaultQuote());
  const [saveStatus, setSaveStatus] = useState<string>('Ready');
  const [siteLanguage, setSiteLanguage] = useState<string>('en');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [historyDrafts, setHistoryDrafts] = useState<SavedDraftSummary[]>([]);

  const hasHydratedRef = useRef<boolean>(false);
  const detectedCurrencyRef = useRef<string | null>(null);
  const manualCurrencyTouchedRef = useRef<boolean>(false);
  const activeDocRef = useRef<{ id: string; type: DocumentType }>({
    id: quote.id,
    type: getDocumentType(quote),
  });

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

  // Keep hydration and site language sync together on mount
  useEffect(() => {
    hasHydratedRef.current = true;
    let cancelled = false;

    const preferred = getPreferredCurrency();
    const syncDetected = resolveDetectedCurrencySync();
    detectedCurrencyRef.current = syncDetected.currency;

    const saved = hasSavedCurrentQuote() ? loadCurrentQuote() : null;
    if (saved) {
      const savedType = getDocumentType(saved);
      markDocumentCreationKnown(saved.id, savedType);
      activeDocRef.current = { id: saved.id, type: savedType };
      // oxlint-disable-next-line react/set-state-in-effect -- hydrate client-only localStorage draft after SSR
      setQuote(saved);
      setSaveStatus('Loaded from browser');
    } else {
      const initialCurrency = preferred || syncDetected.currency;
      const initialDocType = getPreferredDocumentType() || 'quotation';
      const freshInitial = createDefaultQuote(initialCurrency, initialDocType);
      setQuote((prev) => {
        activeDocRef.current = { id: prev.id, type: initialDocType };
        return {
          ...freshInitial,
          id: prev.id,
        };
      });
    }

    if (!preferred && syncDetected.needsIpFallback) {
      void resolveDetectedCurrencyAsync()
        .then((ipCurrency) => {
          if (cancelled) return;
          detectedCurrencyRef.current = ipCurrency;
          if (!saved && !manualCurrencyTouchedRef.current && !getPreferredCurrency()) {
            setQuote((prev) =>
              prev.currency === ipCurrency ? prev : { ...prev, currency: ipCurrency }
            );
          }
        })
        .catch(() => {});
    }

    setSiteLanguage(resolveInitialSiteLanguage());

    const isLanguageChangeEvent = (e: Event): e is CustomEvent<{ lang?: unknown }> => 'detail' in e;
    const handleGlobalLang = (e: Event) => {
      if (!isLanguageChangeEvent(e)) return;
      const lang = e.detail?.lang;
      if (typeof lang === 'string' && lang) {
        setSiteLanguage(lang);
      }
    };
    window.addEventListener('site-language-changed', handleGlobalLang);
    return () => {
      cancelled = true;
      window.removeEventListener('site-language-changed', handleGlobalLang);
    };
  }, []);

  useEffect(() => {
    if (!hasHydratedRef.current) return;

    const timer = setTimeout(() => {
      saveCurrentQuote(quote);
      setSaveStatus('Saved in browser');
    }, 400);

    return () => clearTimeout(timer);
  }, [quote]);

  const changeSiteLanguage = useCallback(
    (newLang: string) => {
      setSiteLanguage(newLang);
      try {
        localStorage.setItem(SITE_LANGUAGE_STORAGE_KEY, newLang);
        window.dispatchEvent(new CustomEvent('site-language-changed', { detail: { lang: newLang } }));
        addToast('Website language updated', 'info');
      } catch {
        // Storage may be unavailable in restricted contexts.
      }
    },
    [addToast]
  );

  const updateQuote = useCallback((updated: QuoteData) => {
    setSaveStatus('Saving...');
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

  const changeCurrency = useCallback(
    (nextCurrency: string) => {
      savePreferredCurrency(nextCurrency);
      updateQuote({ ...quote, currency: nextCurrency });
    },
    [quote, updateQuote]
  );

  const changeDocumentType = useCallback(
    (nextType: DocumentType) => {
      savePreferredDocumentType(nextType);
      updateQuote(switchQuoteDocumentType(quote, nextType));
    },
    [quote, updateQuote]
  );

  const resetDocument = useCallback(() => {
    saveToHistory(quote);
    const defaultCurrency =
      getPreferredCurrency() ||
      detectedCurrencyRef.current ||
      resolveDetectedCurrencySync().currency;
    const defaultDocType = getPreferredDocumentType() || quote.documentType || 'quotation';
    const fresh = createDefaultQuote(defaultCurrency, defaultDocType, new Date());
    fresh.id = 'quote-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const randomNum = Math.floor(100 + Math.random() * 900);
    fresh.meta.quoteNumber = `${defaultDocType === 'invoice' ? 'INV' : 'QUO'}-2026-${randomNum}`;
    activeDocRef.current = { id: fresh.id, type: defaultDocType };
    setQuote(fresh);
    saveCurrentQuote(fresh);
    setSaveStatus('Draft reset');
    trackDocumentCreatedOnce(fresh.id, defaultDocType, 'new_document');
    addToast('Created new quotation draft', 'info');
  }, [quote, addToast]);

  const refreshHistory = useCallback(() => {
    setHistoryDrafts(getHistoryList());
  }, []);

  const restoreDraft = useCallback(
    (id: string): boolean => {
      const loaded = loadQuoteFromHistory(id);
      if (!loaded) return false;
      markDocumentCreationKnown(loaded.id, getDocumentType(loaded));
      updateQuote(loaded);
      addToast(`Restored draft ${loaded.meta.quoteNumber}`, 'info');
      return true;
    },
    [updateQuote, addToast]
  );

  const deleteDraft = useCallback(
    (id: string) => {
      deleteQuoteFromHistory(id);
      setHistoryDrafts(getHistoryList());
      addToast('Quotation draft removed from history', 'info');
    },
    [addToast]
  );

  const recordPdfDownloaded = useCallback((docId: string, docType: DocumentType) => {
    trackDocumentCreatedOnce(docId, docType, 'download');
    trackPdfDownload(docType);
  }, []);

  return {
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
  };
}
