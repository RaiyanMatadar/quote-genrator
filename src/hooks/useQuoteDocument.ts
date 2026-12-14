import { useCallback, useEffect, useRef, useState } from 'react';
import type { DocumentType, QuoteData, SupplyScope, TaxTreatment } from '../types/quote';
import type { ToastMessage } from '../components/ui/ToastNotification';
import {
  advanceNextDocumentNumber,
  createDefaultQuote,
  deleteQuoteFromHistory,
  dismissSubRegionPrompt,
  exportWorkspaceBackup,
  getHistoryList,
  getNextDocumentNumber,
  getPreferredCountry,
  getPreferredCurrency,
  getPreferredDocumentType,
  hasSavedCurrentQuote,
  importWorkspaceBackup,
  isSubRegionPromptDismissed,
  loadCurrentQuote,
  loadQuoteFromHistory,
  saveCurrentQuote,
  savePreferredCountry,
  savePreferredCurrency,
  savePreferredDocumentType,
  saveToHistory,
  setNextDocumentNumber,
} from '../utils/storage';
import type { SavedDraftSummary } from '../utils/storage';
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
  buildEditorTypeHref,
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
import { getTodayIsoDate } from '../data/countries/taxRatesLoader';
import { resolveDocumentCurrency } from '../utils/currencyDetector';
import type { CountryProfile } from '../data/countries/types';
import {
  buildTaxRulesSnapshot,
  resolveCrossBorderTreatment,
  resolveIndiaSubRegionFromGstin,
} from '../utils/taxTreatment';
import { computeFinancials } from '../utils/calculations';

export type CountrySource = 'manual' | 'timezone' | 'language' | 'generic' | 'saved';

export interface PendingTypeSwitch {
  targetType: DocumentType;
  hiddenFields: string[];
  focusAfterSwitch?: boolean;
}

function readHistoryDocumentType(rawState: unknown): DocumentType | null {
  if (!rawState || typeof rawState !== 'object') return null;
  for (const [key, value] of Object.entries(rawState)) {
    if (key === 'documentType') {
      return isValidDocumentType(value) ? value : null;
    }
  }
  return null;
}

export function applyCountryProfileToQuote(
  quote: QuoteData,
  profile: CountryProfile,
  options: {
    subRegionCode?: string;
    supplyScope?: SupplyScope;
    clientCountryCode?: string;
    placeOfSupplyCode?: string;
    taxTreatment?: TaxTreatment;
    updateCurrency?: boolean;
  } = {}
): QuoteData {
  const chosenSubRegionCode =
    options.subRegionCode !== undefined
      ? options.subRegionCode || undefined
      : quote.countryCode === profile.code && quote.subRegionCode
        ? quote.subRegionCode
        : profile.defaultSubRegionCode;
  const subRegion = profile.subRegions?.find((s) => s.code === chosenSubRegionCode);
  const baseDomesticTaxes = subRegion ? subRegion.taxes : profile.defaultTaxes;

  const nextClientCountry =
    options.clientCountryCode !== undefined
      ? options.clientCountryCode || undefined
      : quote.clientCountryCode;
  const nextPlaceOfSupply =
    options.placeOfSupplyCode !== undefined
      ? options.placeOfSupplyCode || undefined
      : quote.placeOfSupplyCode;

  const treatment = resolveCrossBorderTreatment({
    sellerCountryCode: profile.code,
    sellerSubRegionCode: chosenSubRegionCode,
    clientCountryCode: nextClientCountry,
    placeOfSupplyCode: nextPlaceOfSupply,
    supplyScope: options.supplyScope ?? quote.supplyScope,
    requestedTreatment: options.taxTreatment ?? quote.taxTreatment,
    sellerProfile: profile,
    baseDomesticTaxes,
  });

  const nextCurrency =
    options.updateCurrency === false
      ? quote.currency
      : profile.defaultCurrency || quote.currency;

  const wasCrossBorderRc =
    quote.taxTreatment === 'cross-border-reverse-charge' ||
    quote.taxTreatment === 'intra-eu-reverse-charge';
  const nextReverseCharge = treatment.reverseCharge
    ? true
    : wasCrossBorderRc
      ? false
      : profile.supportsReverseCharge
        ? Boolean(quote.financials.reverseCharge)
        : false;

  const nextFinancials = computeFinancials(
    quote.items,
    quote.financials.discountType,
    quote.financials.discountValue,
    treatment.effectiveTaxes,
    quote.financials.shipping,
    quote.financials.amountPaid,
    nextCurrency,
    {
      taxMode: profile.defaultTaxMode,
      roundingMode: profile.defaultRoundingMode,
      reverseCharge: nextReverseCharge,
      withholdingRate: profile.supportsWithholding
        ? quote.financials.withholdingRate || 0
        : 0,
      lateFee: quote.financials.lateFee || 0,
    }
  );

  const nextQuote: QuoteData = {
    ...quote,
    currency: nextCurrency,
    countryCode: profile.code,
    subRegionCode: chosenSubRegionCode,
    clientCountryCode: nextClientCountry,
    placeOfSupplyCode: nextPlaceOfSupply,
    taxTreatment: treatment.taxTreatment,
    supplyScope: profile.supportsSupplyScope ? treatment.supplyScope : undefined,
    paperSize: profile.paperSize,
    dateFormat: profile.dateFormat,
    financials: nextFinancials,
  };

  return {
    ...nextQuote,
    taxRulesSnapshot: buildTaxRulesSnapshot(nextQuote, profile),
  };
}

export function resolveQuoteUpdate(
  prev: QuoteData,
  updated: QuoteData,
  countryProfile: CountryProfile | null
): { quote: QuoteData; indiaSubRegion?: string } {
  if (
    countryProfile &&
    countryProfile.code === (updated.countryCode || '').toUpperCase() &&
    updated.countryCode === 'IN' &&
    updated.from.taxId !== prev.from.taxId
  ) {
    // Auto-fill India seller state from the first 2 digits of GSTIN when seller GSTIN is edited
    const gstinState = resolveIndiaSubRegionFromGstin(updated.from.taxId);
    if (gstinState && gstinState !== updated.subRegionCode) {
      return {
        quote: applyCountryProfileToQuote(updated, countryProfile, {
          subRegionCode: gstinState,
          updateCurrency: false,
        }),
        indiaSubRegion: gstinState,
      };
    }
  }

  return { quote: updated };
}

export interface UseQuoteDocumentOptions {
  initialDocumentType?: DocumentType;
  navigateOnTypeSwitch?: boolean;
}

export function useQuoteDocument(options: UseQuoteDocumentOptions = {}) {
  const { initialDocumentType, navigateOnTypeSwitch = false } = options;
  const [quote, setQuote] = useState<QuoteData>(() =>
    createDefaultQuote(undefined, initialDocumentType)
  );
  const [countryProfile, setCountryProfile] = useState<CountryProfile | null>(null);
  const [countrySource, setCountrySource] = useState<CountrySource>('generic');
  const [subRegionPromptDismissed, setSubRegionPromptDismissed] = useState<boolean>(false);
  const [nextDocNumber, setNextDocNumberState] = useState<string>('');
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
    const code = normalizeCountryCode(quote.countryCode || 'GENERIC');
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
      opts: { focusFirstField?: boolean; syncUrl?: 'push' | 'replace' | 'none' } = {}
    ) => {
      const { focusFirstField = false, syncUrl = 'push' } = opts;
      savePreferredDocumentType(nextType);

      if (navigateOnTypeSwitch && typeof window !== 'undefined') {
        const current = quoteRef.current;
        const switched =
          getDocumentType(current) === nextType
            ? current
            : switchQuoteDocumentType(current, nextType);
        saveCurrentQuote(switched);
        activeDocRef.current = { id: switched.id, type: nextType };
        trackDocumentCreatedOnce(switched.id, nextType, 'type_switch');
        setQuote(switched);
        window.location.assign(buildEditorTypeHref(nextType));
        return;
      }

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
      setNextDocNumberState(getNextDocumentNumber(nextType));
      setSaveStatus('Saving...');

      if (focusFirstField) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            focusFirstEditorField();
          });
        });
      }
    },
    [navigateOnTypeSwitch]
  );

  // Hydrate draft, URL deep-link type, locale/timezone country, and global selection listeners
  useEffect(() => {
    hasHydratedRef.current = true;

    const preferredCurrency = getPreferredCurrency();
    const preferredCountry = getPreferredCountry();
    const detectedCountry = detectCountryFromLocaleAndTimezone();
    const initialCountryCode = normalizeCountryCode(
      preferredCountry.countryCode || detectedCountry.countryCode
    );
    const initialSubRegion =
      preferredCountry.countryCode
        ? preferredCountry.subRegionCode
        : detectedCountry.subRegionCode;
    const detectedSource: CountrySource = preferredCountry.countryCode
      ? 'manual'
      : detectedCountry.method;

    const pendingSelection = consumePendingDocumentType();
    const urlType = parseDocumentTypeFromLocation();
    const requestedType =
      initialDocumentType ?? pendingSelection?.documentType ?? urlType;

    const saved = hasSavedCurrentQuote() ? loadCurrentQuote() : null;
    let initialQuote: QuoteData;

    if (saved) {
      const savedType = getDocumentType(saved);
      markDocumentCreationKnown(saved.id, savedType);
      initialQuote =
        requestedType && requestedType !== savedType
          ? switchQuoteDocumentType(saved, requestedType)
          : saved;
      if (requestedType && requestedType !== savedType) {
        saveCurrentQuote(initialQuote);
      }
    } else {
      const initialDocType = requestedType || getPreferredDocumentType() || 'quotation';
      const initialCurrency = resolveDocumentCurrency({
        preferredCurrency,
        manualCountryCode: preferredCountry.countryCode,
        detectedCountryCode: detectedCountry.countryCode,
      });
      const fresh = createDefaultQuote(initialCurrency, initialDocType);
      initialQuote = {
        ...fresh,
        countryCode: initialCountryCode,
        subRegionCode: initialSubRegion,
      };
    }

    const effectiveCountry = normalizeCountryCode(initialQuote.countryCode || initialCountryCode);
    const initialSource: CountrySource = saved
      ? preferredCountry.countryCode
        ? 'manual'
        : 'saved'
      : detectedSource;
    const initialDismissed = isSubRegionPromptDismissed(effectiveCountry);

    const activeType = getDocumentType(initialQuote);
    activeDocRef.current = { id: initialQuote.id, type: activeType };
    if (requestedType) {
      savePreferredDocumentType(activeType);
    } else if (
      typeof window !== 'undefined' &&
      window.history &&
      !readHistoryDocumentType(window.history.state)
    ) {
      try {
        window.history.replaceState({ documentType: activeType }, '', window.location.href);
      } catch {
        // Ignore history state errors
      }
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
      setCountrySource(initialSource);
      setSubRegionPromptDismissed(initialDismissed);
      setNextDocNumberState(getNextDocumentNumber(getDocumentType(initialQuote)));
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

    const handlePopState = (e: PopStateEvent) => {
      const targetType =
        parseDocumentTypeFromLocation() ||
        readHistoryDocumentType(e.state) ||
        getPreferredDocumentType() ||
        'quotation';
      setPendingTypeSwitch(null);
      if (targetType !== getDocumentType(quoteRef.current)) {
        commitDocumentTypeChange(targetType, {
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
  }, [commitDocumentTypeChange, initialDocumentType]);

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

  const updateQuote = useCallback(
    (updated: QuoteData) => {
      setSaveStatus('Saving...');
      const prev = quoteRef.current;
      const nextType = getDocumentType(updated);
      const prevDoc = activeDocRef.current;
      if (updated.id === prevDoc.id) {
        const method = nextType !== prevDoc.type ? 'type_switch' : 'edit';
        trackDocumentCreatedOnce(updated.id, nextType, method);
      }
      activeDocRef.current = { id: updated.id, type: nextType };

      const { quote: finalQuote, indiaSubRegion } = resolveQuoteUpdate(
        prev,
        updated,
        countryProfile
      );
      if (indiaSubRegion) {
        savePreferredCountry('IN', indiaSubRegion);
        setSubRegionPromptDismissed(false);
      }

      setQuote(finalQuote);
    },
    [countryProfile]
  );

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
      setCountrySource('manual');
      setSubRegionPromptDismissed(isSubRegionPromptDismissed(profile.code));
      savePreferredCountry(profile.code, profile.defaultSubRegionCode);
      savePreferredCurrency(profile.defaultCurrency);

      setQuote((prev) =>
        applyCountryProfileToQuote(prev, profile, {
          clientCountryCode: '',
          placeOfSupplyCode: '',
          taxTreatment: 'domestic',
          supplyScope: 'intra',
          updateCurrency: true,
        })
      );
      setSaveStatus('Saving...');
      addToast(`Applied ${profile.name} (${profile.taxSystemName}) rules`, 'info');
    },
    [addToast]
  );

  const changeSubRegion = useCallback(
    (subRegionCode: string) => {
      const profile = countryProfile;
      if (!profile) return;
      savePreferredCountry(profile.code, subRegionCode || undefined);
      setSubRegionPromptDismissed(false);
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

  const dismissUnsettledSubRegionPrompt = useCallback(() => {
    const code = countryProfile?.code || quoteRef.current.countryCode || '';
    if (code) {
      dismissSubRegionPrompt(code);
    }
    setSubRegionPromptDismissed(true);
  }, [countryProfile]);

  const changeClientCountry = useCallback(
    (rawCode: string) => {
      const profile = countryProfile;
      const nextClient = rawCode ? normalizeCountryCode(rawCode) : undefined;
      if (!profile) {
        setQuote((prev) => ({
          ...prev,
          clientCountryCode: nextClient,
        }));
        setSaveStatus('Saving...');
        return;
      }

      setQuote((prev) => {
        const sameAsSeller = !nextClient || nextClient === profile.code || nextClient === 'GENERIC';
        const resetTreatment: TaxTreatment | undefined = sameAsSeller
          ? 'domestic'
          : prev.taxTreatment === 'domestic' || !prev.taxTreatment
            ? undefined
            : prev.taxTreatment;
        return applyCountryProfileToQuote(
          {
            ...prev,
            clientCountryCode: nextClient,
            taxTreatment: resetTreatment,
          },
          profile,
          {
            clientCountryCode: nextClient ?? '',
            taxTreatment: resetTreatment,
            // Never silently change the seller's currency when the client country changes
            updateCurrency: false,
          }
        );
      });
      setSaveStatus('Saving...');
    },
    [countryProfile]
  );

  const changePlaceOfSupply = useCallback(
    (code: string) => {
      const profile = countryProfile;
      const cleaned = code || undefined;
      if (!profile) {
        setQuote((prev) => ({ ...prev, placeOfSupplyCode: cleaned }));
        setSaveStatus('Saving...');
        return;
      }
      setQuote((prev) =>
        applyCountryProfileToQuote(prev, profile, {
          placeOfSupplyCode: cleaned ?? '',
          updateCurrency: false,
        })
      );
      setSaveStatus('Saving...');
    },
    [countryProfile]
  );

  const changeTaxTreatment = useCallback(
    (treatment: TaxTreatment) => {
      const profile = countryProfile;
      if (!profile) return;
      setQuote((prev) =>
        applyCountryProfileToQuote(
          { ...prev, taxTreatment: treatment },
          profile,
          {
            taxTreatment: treatment,
            updateCurrency: false,
          }
        )
      );
      setSaveStatus('Saving...');
    },
    [countryProfile]
  );

  const changeClientLocation = useCallback(
    (selection: string) => {
      const profile = countryProfile;
      if (!profile) return;

      if (selection === 'INTERNATIONAL') {
        setQuote((prev) =>
          applyCountryProfileToQuote(prev, profile, {
            clientCountryCode: 'INTL',
            placeOfSupplyCode: '',
            taxTreatment: 'cross-border-export-zero-rated',
            updateCurrency: false,
          })
        );
      } else if (selection === 'EU_B2B') {
        setQuote((prev) =>
          applyCountryProfileToQuote(prev, profile, {
            clientCountryCode: 'EU_B2B',
            placeOfSupplyCode: '',
            taxTreatment: 'intra-eu-reverse-charge',
            updateCurrency: false,
          })
        );
      } else if (selection === 'DOMESTIC' || selection === 'SAME_SUBREGION' || !selection) {
        setQuote((prev) =>
          applyCountryProfileToQuote(prev, profile, {
            clientCountryCode: '',
            placeOfSupplyCode: '',
            supplyScope: 'intra',
            taxTreatment: 'domestic',
            updateCurrency: false,
          })
        );
      } else {
        setQuote((prev) =>
          applyCountryProfileToQuote(prev, profile, {
            clientCountryCode: '',
            placeOfSupplyCode: selection,
            taxTreatment: 'domestic',
            updateCurrency: false,
          })
        );
      }
      setSaveStatus('Saving...');
    },
    [countryProfile]
  );

  const changeFallbackTax = useCallback(
    (taxName: string, taxRate: number) => {
      const prev = quoteRef.current;
      const nextTaxes = [
        {
          id: prev.financials.taxes[0]?.id || 'tax-fallback-1',
          name: taxName || 'Tax / VAT',
          rate: taxRate,
          amount: 0,
        },
      ];
      const nextFinancials = computeFinancials(
        prev.items,
        prev.financials.discountType,
        prev.financials.discountValue,
        nextTaxes,
        prev.financials.shipping,
        prev.financials.amountPaid,
        prev.currency,
        {
          taxMode: prev.financials.taxMode,
          roundingMode: prev.financials.roundingMode,
          reverseCharge: prev.financials.reverseCharge,
          withholdingRate: prev.financials.withholdingRate,
          lateFee: prev.financials.lateFee,
        }
      );
      updateQuote({
        ...prev,
        taxTreatment: 'domestic',
        clientCountryCode: undefined,
        financials: nextFinancials,
      });
    },
    [updateQuote]
  );

  const changeSupplyScope = useCallback(
    (supplyScope: SupplyScope) => {
      const profile = countryProfile;
      if (!profile) return;
      setQuote((prev) =>
        applyCountryProfileToQuote(prev, profile, {
          supplyScope,
          placeOfSupplyCode: '',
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
    const assignedNumber = getNextDocumentNumber(defaultDocType, new Date());
    fresh.meta.quoteNumber = assignedNumber;
    const upcomingNumber = advanceNextDocumentNumber(defaultDocType, assignedNumber);
    setNextDocNumberState(upcomingNumber);

    const targetCountryCode = normalizeCountryCode(current.countryCode || 'GENERIC');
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

    const todayIso = getTodayIsoDate(new Date());
    void loadCountryProfile(targetCountryCode, { referenceDate: todayIso })
      .then((latestProfile) => {
        const ratesChanged =
          !countryProfile ||
          countryProfile.code !== latestProfile.code ||
          countryProfile.effectiveFrom !== latestProfile.effectiveFrom ||
          JSON.stringify(countryProfile.defaultTaxes) !==
            JSON.stringify(latestProfile.defaultTaxes);
        if (!ratesChanged) return;
        setCountryProfile(latestProfile);
        setQuote((prev) => {
          if (prev.id !== withCountry.id) return prev;
          return applyCountryProfileToQuote(prev, latestProfile, {
            subRegionCode: current.subRegionCode,
            supplyScope: current.supplyScope,
            updateCurrency: false,
          });
        });
      })
      .catch(() => {
        // Built-in rates remain intact
      });
  }, [countryProfile, addToast]);

  const updateNextDocNumber = useCallback((value: string) => {
    const docType = getDocumentType(quoteRef.current);
    setNextDocNumberState(value);
    setNextDocumentNumber(docType, value);
  }, []);

  const exportBackupJson = useCallback((): string => {
    saveCurrentQuote(quoteRef.current);
    return JSON.stringify(exportWorkspaceBackup(), null, 2);
  }, []);

  const importBackupJson = useCallback(
    (rawJson: string): { ok: true; restoredDrafts: number } | { ok: false; error: string } => {
      const result = importWorkspaceBackup(rawJson);
      if (!result.ok) {
        addToast(result.error, 'error');
        return result;
      }
      const restored = hasSavedCurrentQuote() ? loadCurrentQuote() : null;
      if (restored) {
        const docType = getDocumentType(restored);
        activeDocRef.current = { id: restored.id, type: docType };
        setQuote(restored);
        setNextDocNumberState(getNextDocumentNumber(docType));
        setCountrySource('saved');
      }
      setHistoryDrafts(getHistoryList());
      setSaveStatus('Backup restored');
      addToast(`Imported backup (${result.restoredDrafts} draft snapshot${result.restoredDrafts === 1 ? '' : 's'})`, 'success');
      return result;
    },
    [addToast]
  );

  const refreshHistory = useCallback(() => {
    setHistoryDrafts(getHistoryList());
  }, []);

  const restoreDraft = useCallback(
    (id: string): boolean => {
      const loaded = loadQuoteFromHistory(id);
      if (!loaded) return false;
      const docType = getDocumentType(loaded);
      markDocumentCreationKnown(loaded.id, docType);
      activeDocRef.current = { id: loaded.id, type: docType };
      savePreferredDocumentType(docType);
      saveCurrentQuote(loaded);

      if (
        navigateOnTypeSwitch &&
        typeof window !== 'undefined' &&
        initialDocumentType &&
        docType !== initialDocumentType
      ) {
        window.location.assign(buildEditorTypeHref(docType));
        return true;
      }

      if (!initialDocumentType) {
        syncUrlWithDocumentType(docType, 'push');
      }
      // Restore draft verbatim so historical totals and frozen taxRulesSnapshot stay intact
      setQuote(loaded);
      setSaveStatus('Restored from history');
      addToast(`Restored draft ${loaded.meta.quoteNumber}`, 'info');
      return true;
    },
    [addToast, initialDocumentType, navigateOnTypeSwitch]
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
    changeClientLocation,
    changeFallbackTax,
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
  };
}
