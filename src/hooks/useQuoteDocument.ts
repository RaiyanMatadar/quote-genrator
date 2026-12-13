import { useCallback, useEffect, useRef, useState } from 'react';
import type { DocumentType, QuoteData, SupplyScope } from '../types/quote';
import type { ToastMessage } from '../components/ui/ToastNotification';
import {
  createDefaultQuote,
  deleteQuoteFromHistory,
  getHistoryList,
  getPreferredCountry,
  getPreferredCurrency,
  getPreferredDocumentType,
  hasSavedCurrentQuote,
  loadCurrentQuote,
  loadQuoteFromHistory,
  saveCurrentQuote,
  savePreferredCountry,
  savePreferredCurrency,
  savePreferredDocumentType,
  saveToHistory,
} from '../utils/storage';
import type { SavedDraftSummary } from '../utils/storage';
import { resolveDetectedCurrencySync } from '../utils/currencyDetector';
import {
  resolveInitialSiteLanguage,
  SITE_LANGUAGE_STORAGE_KEY,
} from '../utils/languageDetector';
import {
  markDocumentCreationKnown,
  trackDocumentCreatedOnce,
  trackPdfDownload,
} from '../utils/analytics';
import {
  getDocumentType,
  getHiddenSpecificFieldsOnSwitch,
  switchQuoteDocumentType,
} from '../utils/documentMode';
import { getDocumentTypeConfig, isValidDocumentType } from '../data/documentTypes';
import {
  consumePendingDocumentType,
  focusFirstEditorField,
  parseDocumentTypeFromLocation,
  SELECT_DOCUMENT_TYPE_EVENT,
  syncUrlWithDocumentType,
} from '../utils/documentSelection';
import {
  detectCountryFromLocaleAndTimezone,
  loadCountryProfile,
  normalizeCountryCode,
} from '../data/countries/index';
import type { CountryProfile } from '../data/countries/types';
import { buildIndiaGstRows } from '../utils/taxEngine';
import { computeFinancials } from '../utils/calculations';

export interface PendingTypeSwitch {
  targetType: DocumentType;
  hiddenFields: string[];
  focusAfterSwitch?: boolean;
}

export function applyCountryProfileToQuote(
  quote: QuoteData,
  profile: CountryProfile,
  options: {
    subRegionCode?: string;
    supplyScope?: SupplyScope;
    updateCurrency?: boolean;
  } = {}
): QuoteData {
  const chosenSubRegionCode =
    options.subRegionCode ??
    (quote.countryCode === profile.code && quote.subRegionCode
      ? quote.subRegionCode
      : profile.defaultSubRegionCode);
  const subRegion = profile.subRegions?.find((s) => s.code === chosenSubRegionCode);
  const supplyScope: SupplyScope = options.supplyScope ?? quote.supplyScope ?? 'intra';

  let rawTaxes = subRegion ? subRegion.taxes : profile.defaultTaxes;
  if (profile.code === 'IN' && profile.supportsSupplyScope) {
    const combinedRate = rawTaxes.reduce((sum, t) => sum + (t.rate || 0), 0) || 18;
    const indiaRows = buildIndiaGstRows(combinedRate, supplyScope);
    rawTaxes = indiaRows.map((t) => ({ name: t.name, rate: t.rate }));
  }

  const mappedTaxes = rawTaxes.map((t, idx) => ({
    id: `tax-${profile.code.toLowerCase()}-${idx + 1}`,
    name: t.name,
    rate: t.rate,
    amount: 0,
    isCompound: Boolean(t.isCompound),
  }));

  const nextCurrency =
    options.updateCurrency === false
      ? quote.currency
      : profile.defaultCurrency || quote.currency;

  const nextFinancials = computeFinancials(
    quote.items,
    quote.financials.discountType,
    quote.financials.discountValue,
    mappedTaxes,
    quote.financials.shipping,
    quote.financials.amountPaid,
    nextCurrency,
    {
      taxMode: profile.defaultTaxMode,
      roundingMode: profile.defaultRoundingMode,
      reverseCharge: profile.supportsReverseCharge
        ? Boolean(quote.financials.reverseCharge)
        : false,
      withholdingRate: profile.supportsWithholding
        ? quote.financials.withholdingRate || 0
        : 0,
      lateFee: quote.financials.lateFee || 0,
    }
  );

  return {
    ...quote,
    currency: nextCurrency,
    countryCode: profile.code,
    subRegionCode: chosenSubRegionCode,
    supplyScope: profile.supportsSupplyScope ? supplyScope : undefined,
    paperSize: profile.paperSize,
    dateFormat: profile.dateFormat,
    financials: nextFinancials,
  };
}

export function useQuoteDocument() {
  const [quote, setQuote] = useState<QuoteData>(() => createDefaultQuote());
  const [countryProfile, setCountryProfile] = useState<CountryProfile | null>(null);
  const [saveStatus, setSaveStatus] = useState<string>('Ready');
  const [siteLanguage, setSiteLanguage] = useState<string>('en');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [historyDrafts, setHistoryDrafts] = useState<SavedDraftSummary[]>([]);
  const [pendingTypeSwitch, setPendingTypeSwitch] = useState<PendingTypeSwitch | null>(null);

  const hasHydratedRef = useRef<boolean>(false);
  const quoteRef = useRef<QuoteData>(quote);
  useEffect(() => {
    quoteRef.current = quote;
  }, [quote]);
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

  // Lazy-load active country profile whenever quote.countryCode changes
  useEffect(() => {
    let cancelled = false;
    const code = normalizeCountryCode(quote.countryCode || 'US');
    void loadCountryProfile(code)
      .then((loaded) => {
        if (!cancelled) {
          setCountryProfile(loaded);
        }
      })
      .catch(() => {
        // Fallback safely if chunk load fails
      });
    return () => {
      cancelled = true;
    };
  }, [quote.countryCode]);

  const commitDocumentTypeChange = useCallback(
    (
      nextType: DocumentType,
      options: { focusFirstField?: boolean; syncUrl?: 'push' | 'replace' | 'none' } = {}
    ) => {
      const { focusFirstField = false, syncUrl = 'push' } = options;
      savePreferredDocumentType(nextType);

      if (syncUrl !== 'none') {
        syncUrlWithDocumentType(nextType, syncUrl);
      }

      setQuote((prev) => {
        const currentType = getDocumentType(prev);
        if (currentType === nextType) return prev;
        const switched = switchQuoteDocumentType(prev, nextType);
        activeDocRef.current = { id: switched.id, type: nextType };
        trackDocumentCreatedOnce(switched.id, nextType, 'type_switch');
        return switched;
      });
      setSaveStatus('Saving...');

      if (focusFirstField) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            focusFirstEditorField();
          });
        });
      }
    },
    []
  );

  // Hydrate draft, URL deep-link type, locale/timezone country, and global selection listeners
  useEffect(() => {
    hasHydratedRef.current = true;

    const preferredCurrency = getPreferredCurrency();
    const syncDetected = resolveDetectedCurrencySync();
    const preferredCountry = getPreferredCountry();
    const detectedCountry = detectCountryFromLocaleAndTimezone();
    const initialCountryCode = normalizeCountryCode(
      preferredCountry.countryCode || detectedCountry.countryCode
    );
    const initialSubRegion =
      preferredCountry.countryCode
        ? preferredCountry.subRegionCode
        : detectedCountry.subRegionCode;

    const pendingSelection = consumePendingDocumentType();
    const urlType = parseDocumentTypeFromLocation();
    const requestedType = pendingSelection?.documentType ?? urlType;

    const saved = hasSavedCurrentQuote() ? loadCurrentQuote() : null;
    let initialQuote: QuoteData;

    if (saved) {
      const savedType = getDocumentType(saved);
      markDocumentCreationKnown(saved.id, savedType);
      initialQuote =
        requestedType && requestedType !== savedType
          ? switchQuoteDocumentType(saved, requestedType)
          : saved;
    } else {
      const initialDocType = requestedType || getPreferredDocumentType() || 'quotation';
      const initialCurrency = preferredCurrency || syncDetected.currency;
      const fresh = createDefaultQuote(initialCurrency, initialDocType);
      initialQuote = {
        ...fresh,
        countryCode: initialCountryCode,
        subRegionCode: initialSubRegion,
      };
    }

    const activeType = getDocumentType(initialQuote);
    activeDocRef.current = { id: initialQuote.id, type: activeType };
    if (requestedType) {
      savePreferredDocumentType(activeType);
    }

    if (!saved) {
      void loadCountryProfile(initialCountryCode).then((profile) => {
        setCountryProfile(profile);
        setQuote((prev) => {
          if (prev.id !== initialQuote.id) return prev;
          return applyCountryProfileToQuote(prev, profile, {
            subRegionCode: initialSubRegion,
            updateCurrency: !preferredCurrency,
          });
        });
      });
    }

    queueMicrotask(() => {
      setQuote(initialQuote);
      if (saved) setSaveStatus('Loaded from browser');
      setSiteLanguage(resolveInitialSiteLanguage());
    });

    if (pendingSelection?.focusFirstField) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          focusFirstEditorField();
        });
      });
    }

    const isDocumentSelectionEvent = (
      e: Event
    ): e is CustomEvent<{ documentType?: unknown; focusFirstField?: unknown }> => 'detail' in e;

    const handleSelectEvent = (e: Event) => {
      if (!isDocumentSelectionEvent(e)) return;
      const nextType = isValidDocumentType(e.detail?.documentType) ? e.detail.documentType : null;
      const focusAfter = Boolean(e.detail?.focusFirstField);
      if (!nextType) return;

      const current = quoteRef.current;
      const hidden = getHiddenSpecificFieldsOnSwitch(current, nextType);
      if (hidden.length > 0) {
        setPendingTypeSwitch({
          targetType: nextType,
          hiddenFields: hidden,
          focusAfterSwitch: focusAfter,
        });
        return;
      }

      commitDocumentTypeChange(nextType, {
        focusFirstField: focusAfter,
        syncUrl: 'none', // URL already updated by triggerDocumentTypeSelection
      });
    };

    const handlePopState = () => {
      const typeFromUrl = parseDocumentTypeFromLocation();
      if (typeFromUrl && typeFromUrl !== getDocumentType(quoteRef.current)) {
        commitDocumentTypeChange(typeFromUrl, {
          focusFirstField: false,
          syncUrl: 'none',
        });
      }
    };

    const isLanguageChangeEvent = (e: Event): e is CustomEvent<{ lang?: unknown }> => 'detail' in e;
    const handleGlobalLang = (e: Event) => {
      if (!isLanguageChangeEvent(e)) return;
      const lang = e.detail?.lang;
      if (typeof lang === 'string' && lang) {
        setSiteLanguage(lang);
      }
    };

    window.addEventListener(SELECT_DOCUMENT_TYPE_EVENT, handleSelectEvent);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('site-language-changed', handleGlobalLang);

    return () => {
      window.removeEventListener(SELECT_DOCUMENT_TYPE_EVENT, handleSelectEvent);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('site-language-changed', handleGlobalLang);
    };
  }, [commitDocumentTypeChange]);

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
        // Storage errors ignored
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

    setQuote(updated);
  }, []);

  const changeCurrency = useCallback(
    (nextCurrency: string) => {
      savePreferredCurrency(nextCurrency);
      const prev = quoteRef.current;
      const recomputed = computeFinancials(
        prev.items,
        prev.financials.discountType,
        prev.financials.discountValue,
        prev.financials.taxes,
        prev.financials.shipping,
        prev.financials.amountPaid,
        nextCurrency,
        {
          taxMode: prev.financials.taxMode,
          roundingMode: prev.financials.roundingMode,
          reverseCharge: prev.financials.reverseCharge,
          withholdingRate: prev.financials.withholdingRate,
          lateFee: prev.financials.lateFee,
        }
      );
      updateQuote({ ...prev, currency: nextCurrency, financials: recomputed });
    },
    [updateQuote]
  );

  const changeDocumentType = useCallback(
    (nextType: DocumentType) => {
      const current = quoteRef.current;
      if (getDocumentType(current) === nextType) return;
      const hidden = getHiddenSpecificFieldsOnSwitch(current, nextType);
      if (hidden.length > 0) {
        setPendingTypeSwitch({
          targetType: nextType,
          hiddenFields: hidden,
          focusAfterSwitch: false,
        });
        return;
      }
      commitDocumentTypeChange(nextType, { focusFirstField: false, syncUrl: 'push' });
    },
    [commitDocumentTypeChange]
  );

  const confirmPendingTypeSwitch = useCallback(() => {
    if (!pendingTypeSwitch) return;
    const { targetType, focusAfterSwitch } = pendingTypeSwitch;
    setPendingTypeSwitch(null);
    commitDocumentTypeChange(targetType, {
      focusFirstField: Boolean(focusAfterSwitch),
      syncUrl: 'push',
    });
  }, [pendingTypeSwitch, commitDocumentTypeChange]);

  const cancelPendingTypeSwitch = useCallback(() => {
    setPendingTypeSwitch(null);
  }, []);

  const changeCountry = useCallback(
    async (rawCode: string) => {
      const normalized = normalizeCountryCode(rawCode);
      const profile = await loadCountryProfile(normalized);
      setCountryProfile(profile);
      savePreferredCountry(profile.code, profile.defaultSubRegionCode);
      savePreferredCurrency(profile.defaultCurrency);

      setQuote((prev) => applyCountryProfileToQuote(prev, profile, { updateCurrency: true }));
      setSaveStatus('Saving...');
      addToast(`Applied ${profile.name} (${profile.taxSystemName}) rules`, 'info');
    },
    [addToast]
  );

  const changeSubRegion = useCallback(
    (subRegionCode: string) => {
      const profile = countryProfile;
      if (!profile) return;
      savePreferredCountry(profile.code, subRegionCode);
      setQuote((prev) =>
        applyCountryProfileToQuote(prev, profile, {
          subRegionCode,
          updateCurrency: false,
        })
      );
      setSaveStatus('Saving...');
    },
    [countryProfile]
  );

  const changeSupplyScope = useCallback(
    (supplyScope: SupplyScope) => {
      const profile = countryProfile;
      if (!profile) return;
      setQuote((prev) =>
        applyCountryProfileToQuote(prev, profile, {
          supplyScope,
          updateCurrency: false,
        })
      );
      setSaveStatus('Saving...');
    },
    [countryProfile]
  );

  const resetDocument = useCallback(() => {
    const current = quoteRef.current;
    saveToHistory(current);
    const defaultDocType = getDocumentType(current);
    const defaultCurrency = current.currency || getPreferredCurrency() || 'USD';
    const fresh = createDefaultQuote(defaultCurrency, defaultDocType, new Date());
    const cfg = getDocumentTypeConfig(defaultDocType);
    fresh.id = 'quote-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const randomNum = Math.floor(100 + Math.random() * 900);
    fresh.meta.quoteNumber = `${cfg.numberPrefix}2026-${randomNum}`;

    const withCountry = countryProfile
      ? applyCountryProfileToQuote(fresh, countryProfile, {
          subRegionCode: current.subRegionCode,
          supplyScope: current.supplyScope,
          updateCurrency: false,
        })
      : fresh;

    activeDocRef.current = { id: withCountry.id, type: defaultDocType };
    setQuote(withCountry);
    saveCurrentQuote(withCountry);
    setSaveStatus('Draft reset');
    trackDocumentCreatedOnce(withCountry.id, defaultDocType, 'new_document');
    addToast(`Created new ${cfg.label.toLowerCase()} draft`, 'info');
  }, [countryProfile, addToast]);

  const refreshHistory = useCallback(() => {
    setHistoryDrafts(getHistoryList());
  }, []);

  const restoreDraft = useCallback(
    (id: string): boolean => {
      const loaded = loadQuoteFromHistory(id);
      if (!loaded) return false;
      const docType = getDocumentType(loaded);
      markDocumentCreationKnown(loaded.id, docType);
      syncUrlWithDocumentType(docType, 'push');
      savePreferredDocumentType(docType);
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
      addToast('Draft removed from history', 'info');
    },
    [addToast]
  );

  const recordPdfDownloaded = useCallback((docId: string, docType: DocumentType) => {
    trackDocumentCreatedOnce(docId, docType, 'download');
    trackPdfDownload(docType);
  }, []);

  return {
    quote,
    countryProfile,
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
    changeSubRegion,
    changeSupplyScope,
    resetDocument,
    refreshHistory,
    restoreDraft,
    deleteDraft,
    recordPdfDownloaded,
  };
}
