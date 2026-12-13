import type { DocumentType, QuoteData } from '../types/quote';
import { computeFinancials } from './calculations';
import { getDocumentType, isInvoiceStyleType } from './documentMode';
import { getDocumentTypeConfig, isValidDocumentType } from '../data/documentTypes';
import { isSupportedCurrency } from '../data/currencies';
import { DEFAULT_CURRENCY_CODE } from '../data/countryCurrencies';
import { TRANSLATIONS } from '../data/translations';

const CURRENT_QUOTE_KEY = 'quote_current_draft';
const HISTORY_LIST_KEY = 'quote_history_list';
const PREFERRED_CURRENCY_KEY = 'quote_preferred_currency';
const PREFERRED_DOC_TYPE_KEY = 'quote_preferred_document_type';
const PREFERRED_COUNTRY_KEY = 'quote_preferred_country';
const PREFERRED_SUBREGION_KEY = 'quote_preferred_subregion';
const SUBREGION_PROMPT_DISMISSED_PREFIX = 'quote_subregion_prompt_dismissed_';
const NEXT_DOC_NUMBERS_KEY = 'quote_next_doc_numbers_v1';
const MAX_HISTORY_DRAFTS = 20;

export interface SavedDraftSummary {
  id: string;
  documentType?: DocumentType;
  quoteNumber: string;
  clientName: string;
  total: number;
  currency: string;
  lastUpdated: string;
}

function getLocalStorageSafe(): Storage | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  return window.localStorage;
}

function readRawStorage(key: string): string | null {
  const ls = getLocalStorageSafe();
  if (!ls) return null;
  return ls.getItem(key);
}

function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPreferredDocumentType(): DocumentType | null {
  const ls = getLocalStorageSafe();
  if (!ls) return null;
  try {
    const raw = ls.getItem(PREFERRED_DOC_TYPE_KEY);
    if (isValidDocumentType(raw)) return raw;
    return null;
  } catch {
    return null;
  }
}

export function savePreferredDocumentType(docType: DocumentType): void {
  const ls = getLocalStorageSafe();
  if (!ls) return;
  try {
    if (isValidDocumentType(docType)) {
      ls.setItem(PREFERRED_DOC_TYPE_KEY, docType);
    }
  } catch (e) {
    console.warn('Unable to save preferred document type:', e);
  }
}

export function getPreferredCountry(): { countryCode: string | null; subRegionCode?: string } {
  const ls = getLocalStorageSafe();
  if (!ls) return { countryCode: null };
  try {
    const country = ls.getItem(PREFERRED_COUNTRY_KEY);
    const subRegion = ls.getItem(PREFERRED_SUBREGION_KEY) || undefined;
    return {
      countryCode: country ? country.trim().toUpperCase() : null,
      subRegionCode: subRegion,
    };
  } catch {
    return { countryCode: null };
  }
}

export function savePreferredCountry(countryCode: string, subRegionCode?: string): void {
  const ls = getLocalStorageSafe();
  if (!ls) return;
  try {
    ls.setItem(PREFERRED_COUNTRY_KEY, countryCode.trim().toUpperCase());
    if (subRegionCode) {
      ls.setItem(PREFERRED_SUBREGION_KEY, subRegionCode);
      ls.removeItem(`${SUBREGION_PROMPT_DISMISSED_PREFIX}${countryCode.trim().toUpperCase()}`);
    } else {
      ls.removeItem(PREFERRED_SUBREGION_KEY);
    }
  } catch (e) {
    console.warn('Unable to save preferred country:', e);
  }
}

export function isSubRegionPromptDismissed(countryCode: string): boolean {
  const ls = getLocalStorageSafe();
  if (!ls || !countryCode) return false;
  try {
    return ls.getItem(`${SUBREGION_PROMPT_DISMISSED_PREFIX}${countryCode.trim().toUpperCase()}`) === '1';
  } catch {
    return false;
  }
}

export function dismissSubRegionPrompt(countryCode: string): void {
  const ls = getLocalStorageSafe();
  if (!ls || !countryCode) return;
  try {
    ls.setItem(`${SUBREGION_PROMPT_DISMISSED_PREFIX}${countryCode.trim().toUpperCase()}`, '1');
  } catch {
    // Ignore storage errors
  }
}

export function getPreferredCurrency(): string | null {
  const ls = getLocalStorageSafe();
  if (!ls) return null;
  try {
    const raw = ls.getItem(PREFERRED_CURRENCY_KEY);
    if (!raw) return null;
    const upper = raw.trim().toUpperCase();
    return isSupportedCurrency(upper) ? upper : null;
  } catch {
    return null;
  }
}

export function savePreferredCurrency(currencyCode: string): void {
  const ls = getLocalStorageSafe();
  if (!ls) return;
  try {
    const upper = currencyCode.trim().toUpperCase();
    if (isSupportedCurrency(upper)) {
      ls.setItem(PREFERRED_CURRENCY_KEY, upper);
    }
  } catch (e) {
    console.warn('Unable to save preferred currency:', e);
  }
}

export function hasSavedCurrentQuote(): boolean {
  try {
    const raw = readRawStorage(CURRENT_QUOTE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed && parsed.id && parsed.items);
  } catch {
    return false;
  }
}

/**
 * Safe non-destructive normalization for existing saved documents that lack
 * newer optional country/taxMode/roundingMode fields. Preserves exact saved totals.
 */
export function migrateLoadedQuote(rawQuote: QuoteData): QuoteData {
  const normalizedType = getDocumentType(rawQuote);
  return {
    ...rawQuote,
    documentType: normalizedType,
    countryCode: rawQuote.countryCode || 'GENERIC',
    paperSize: rawQuote.paperSize || 'a4',
    dateFormat: rawQuote.dateFormat || 'YYYY-MM-DD',
    paymentTermsPreset: rawQuote.paymentTermsPreset || 'net_30',
    financials: {
      ...rawQuote.financials,
      taxMode: rawQuote.financials?.taxMode || 'exclusive',
      roundingMode: rawQuote.financials?.roundingMode || 'per-invoice',
    },
  };
}

export function createDefaultQuote(
  currencyCode: string = DEFAULT_CURRENCY_CODE,
  documentType: DocumentType = 'quotation',
  baseDate?: Date
): QuoteData {
  // Use deterministic dates when baseDate is omitted so SSR matches initial hydration.
  const today = baseDate ? formatIsoDate(baseDate) : '2026-11-24';
  const validDate = baseDate
    ? formatIsoDate(new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000))
    : '2026-12-24';
  const cfg = getDocumentTypeConfig(documentType);
  const isInvoice = isInvoiceStyleType(cfg.id);

  const defaultItems = [
    {
      id: 'item-1',
      description: 'Brand Identity & Design System',
      details: 'Comprehensive typography, color palette, logo lockups, and design tokens specification.',
      quantity: 1,
      unit: 'proj',
      rate: 1850,
      amount: 1850,
      isTaxable: true,
    },
    {
      id: 'item-2',
      description: 'Web Application Development',
      details: 'Responsive front-end implementation with high performance, accessibility, and modern framework integration.',
      quantity: 40,
      unit: 'hrs',
      rate: 85,
      amount: 3400,
      isTaxable: true,
    },
    {
      id: 'item-3',
      description: 'Cloud Infrastructure & Deployment Setup',
      details: 'CI/CD pipeline configuration, edge CDN routing, SSL certification, and monitoring.',
      quantity: 1,
      unit: 'setup',
      rate: 750,
      amount: 750,
      isTaxable: false,
    },
  ];

  const defaultFinancials = computeFinancials(
    defaultItems,
    'percentage',
    5,
    [{ id: 'tax-1', name: 'Tax / VAT', rate: 10, amount: 0 }],
    0,
    cfg.id === 'receipt' ? 6235 : isInvoice ? 1500 : 0,
    currencyCode || DEFAULT_CURRENCY_CODE
  );

  return {
    id: 'quote-' + Date.now(),
    documentType: cfg.id,
    lastUpdated: new Date().toISOString(),
    currency: currencyCode || DEFAULT_CURRENCY_CODE,
    language: 'en',
    countryCode: 'US',
    subRegionCode: 'US-CA',
    paperSize: 'letter',
    dateFormat: 'MM/DD/YYYY',
    paymentTermsPreset: 'net_30',
    meta: {
      title: cfg.defaultTitle,
      quoteNumber: `${cfg.numberPrefix}2026-01`,
      issueDate: today,
      validUntil: validDate,
      poNumber: 'PO-9842',
    },
    branding: {
      logoUrl: '',
      logoWidth: 150,
      logoAlignment: 'left',
      templateId: 'minimalist',
      accentColor: '#171717',
    },
    from: {
      name: 'Acme Studio & Labs',
      email: 'hello@acmestudio.design',
      phone: '+1 (555) 234-5678',
      address: '742 Evergreen Terrace, Suite 400',
      cityStateZip: 'San Francisco, CA 94107',
      taxId: '94-1234567',
    },
    to: {
      name: 'Nexus Horizon Corp',
      email: 'procurement@nexushorizon.io',
      phone: '+1 (555) 876-5432',
      address: '100 Innovation Way, Building 4',
      cityStateZip: 'Austin, TX 78701',
      taxId: '88-4920112',
      hasShippingAddress: cfg.features.defaultShipToOpen,
      shipToAddress: '',
    },
    items: defaultItems,
    financials: defaultFinancials,
    payment: {
      bankName: 'Silicon Valley National Bank',
      accountName: 'Acme Studio Design Inc.',
      accountNumber: '•••• •••• 9821',
      ibanSwift: 'SVNBUS33XXX',
      routingCode: '121000358',
      instantPayId: '',
      paymentLink: 'https://pay.acmestudio.design/q/001',
      notes: cfg.defaultNotes,
      terms: cfg.defaultTerms,
    },
    signature: {
      enabled: true,
      type: 'typed',
      typedName: 'Alex Morgan',
      signedDate: today,
      signerTitle: 'Head of Accounts',
      declarationText:
        cfg.id === 'invoice'
          ? TRANSLATIONS.en.invoicePaymentNotice
          : cfg.id === 'quotation'
            ? TRANSLATIONS.en.acceptanceNotice
            : cfg.defaultDeclaration,
    },
    typeDetails: {
      paymentMethod: cfg.id === 'receipt' ? 'Bank Transfer' : undefined,
      paymentDate: cfg.id === 'receipt' ? today : undefined,
      incoterms: cfg.id === 'commercial-invoice' ? 'DAP' : undefined,
    },
  };
}

export function saveCurrentQuote(quote: QuoteData): void {
  const ls = getLocalStorageSafe();
  if (!ls) return;
  try {
    ls.setItem(CURRENT_QUOTE_KEY, JSON.stringify(quote));
  } catch (e) {
    console.warn('Unable to save quote to localStorage:', e);
  }
}

export function loadCurrentQuote(): QuoteData {
  try {
    const raw = readRawStorage(CURRENT_QUOTE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.id && parsed.items) {
        return migrateLoadedQuote(parsed);
      }
    }
  } catch (e) {
    console.warn('Failed to parse quote from localStorage:', e);
  }
  return createDefaultQuote();
}

export function saveToHistory(quote: QuoteData): void {
  const ls = getLocalStorageSafe();
  if (!ls) return;
  try {
    const history = getHistoryList();
    const summary: SavedDraftSummary = {
      id: quote.id,
      documentType: getDocumentType(quote),
      quoteNumber: quote.meta.quoteNumber || 'Untitled',
      clientName: quote.to.name || 'Unnamed Client',
      total: quote.financials.total,
      currency: quote.currency,
      lastUpdated: new Date().toISOString(),
    };

    const filtered = history.filter((h) => h.id !== quote.id);
    const merged = [summary, ...filtered];
    const updated = merged.slice(0, MAX_HISTORY_DRAFTS);
    const evicted = merged.slice(MAX_HISTORY_DRAFTS);

    ls.setItem(HISTORY_LIST_KEY, JSON.stringify(updated));
    ls.setItem(`quote_draft_${quote.id}`, JSON.stringify(quote));
    for (const old of evicted) {
      ls.removeItem(`quote_draft_${old.id}`);
    }
  } catch (e) {
    console.warn('Failed to save to history:', e);
  }
}

export function getHistoryList(): SavedDraftSummary[] {
  try {
    const raw = readRawStorage(HISTORY_LIST_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => ({
          ...item,
          documentType: getDocumentType({ documentType: item?.documentType }),
        }));
      }
    }
  } catch (e) {
    console.warn('Failed to load history list:', e);
  }
  return [];
}

export function loadQuoteFromHistory(id: string): QuoteData | null {
  try {
    const raw = readRawStorage(`quote_draft_${id}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return migrateLoadedQuote(parsed);
    }
  } catch (e) {
    console.warn('Failed to load quote from history:', e);
  }
  return null;
}

export function deleteQuoteFromHistory(id: string): void {
  const ls = getLocalStorageSafe();
  if (!ls) return;
  try {
    const history = getHistoryList().filter((h) => h.id !== id);
    ls.setItem(HISTORY_LIST_KEY, JSON.stringify(history));
    ls.removeItem(`quote_draft_${id}`);
  } catch (e) {
    console.warn('Failed to delete quote from history:', e);
  }
}

function readNextDocNumbersMap(): Map<string, string> {
  const map = new Map<string, string>();
  try {
    const raw = readRawStorage(NEXT_DOC_NUMBERS_KEY);
    if (!raw) return map;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return map;
    for (const [k, v] of Object.entries(parsed)) {
      if (isValidDocumentType(k) && typeof v === 'string' && v.trim()) {
        map.set(k, v.trim());
      }
    }
  } catch {
    // Ignore storage errors
  }
  return map;
}

export function incrementDocumentNumber(currentNumber: string): string {
  const trimmed = currentNumber.trim();
  const match = trimmed.match(/^(.*?)(\d+)$/);
  if (!match) {
    return trimmed ? `${trimmed}-02` : 'DOC-2026-002';
  }
  const [, prefix, digits] = match;
  const nextVal = String(Number(digits) + 1).padStart(digits.length, '0');
  return `${prefix}${nextVal}`;
}

export function getNextDocumentNumber(docType: DocumentType, refDate?: Date): string {
  const saved = readNextDocNumbersMap().get(docType);
  if (saved) return saved;
  const cfg = getDocumentTypeConfig(docType);
  const year = (refDate ?? new Date()).getFullYear();
  return `${cfg.numberPrefix}${year}-001`;
}

export function setNextDocumentNumber(docType: DocumentType, nextNumber: string): void {
  const ls = getLocalStorageSafe();
  if (!ls) return;
  const map = readNextDocNumbersMap();
  const cleaned = nextNumber.trim();
  if (cleaned) {
    map.set(docType, cleaned);
  } else {
    map.delete(docType);
  }
  try {
    ls.setItem(NEXT_DOC_NUMBERS_KEY, JSON.stringify(Object.fromEntries(map)));
  } catch (e) {
    console.warn('Unable to save next document number:', e);
  }
}

export function advanceNextDocumentNumber(docType: DocumentType, usedNumber?: string): string {
  const basis = usedNumber && usedNumber.trim() ? usedNumber.trim() : getNextDocumentNumber(docType);
  const nextVal = incrementDocumentNumber(basis);
  setNextDocumentNumber(docType, nextVal);
  return nextVal;
}

export interface WorkspaceBackupPayload {
  backupVersion: 1;
  exportedAt: string;
  currentDraft: QuoteData | null;
  historySummaries: SavedDraftSummary[];
  drafts: QuoteData[];
  preferences: {
    countryCode: string | null;
    subRegionCode?: string;
    currency: string | null;
    documentType: DocumentType | null;
    nextDocNumbers: Array<[string, string]>;
  };
}

export function exportWorkspaceBackup(): WorkspaceBackupPayload {
  const currentDraft = hasSavedCurrentQuote() ? loadCurrentQuote() : null;
  const historySummaries = getHistoryList();
  const drafts: QuoteData[] = [];
  for (const item of historySummaries) {
    const loaded = loadQuoteFromHistory(item.id);
    if (loaded) drafts.push(loaded);
  }
  const preferred = getPreferredCountry();
  return {
    backupVersion: 1,
    exportedAt: new Date().toISOString(),
    currentDraft,
    historySummaries,
    drafts,
    preferences: {
      countryCode: preferred.countryCode,
      subRegionCode: preferred.subRegionCode,
      currency: getPreferredCurrency(),
      documentType: getPreferredDocumentType(),
      nextDocNumbers: Array.from(readNextDocNumbersMap().entries()),
    },
  };
}

function isQuoteLike(val: unknown): val is QuoteData {
  if (!val || typeof val !== 'object') return false;
  let hasId = false;
  let hasItems = false;
  for (const [k, v] of Object.entries(val)) {
    if (k === 'id' && typeof v === 'string' && v.length > 0) hasId = true;
    if (k === 'items' && Array.isArray(v)) hasItems = true;
  }
  return hasId && hasItems;
}

export function importWorkspaceBackup(rawJson: string):
  | { ok: true; restoredDrafts: number }
  | { ok: false; error: string } {
  const ls = getLocalStorageSafe();
  if (!ls) return { ok: false, error: 'Browser storage is unavailable.' };

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Backup file is not valid JSON.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Backup file has an unexpected structure.' };
  }

  let version: unknown;
  let currentDraftRaw: unknown;
  let draftsRaw: unknown;
  let preferencesRaw: unknown;

  for (const [k, v] of Object.entries(parsed)) {
    if (k === 'backupVersion') version = v;
    else if (k === 'currentDraft') currentDraftRaw = v;
    else if (k === 'drafts') draftsRaw = v;
    else if (k === 'preferences') preferencesRaw = v;
  }

  if (version !== 1) {
    return { ok: false, error: 'Unsupported backup version (expected backupVersion: 1).' };
  }

  let restoredDrafts = 0;

  if (isQuoteLike(currentDraftRaw)) {
    saveCurrentQuote(migrateLoadedQuote(currentDraftRaw));
    restoredDrafts += 1;
  }

  if (Array.isArray(draftsRaw)) {
    const validDrafts = draftsRaw.filter(isQuoteLike).slice(0, MAX_HISTORY_DRAFTS);
    const summaries: SavedDraftSummary[] = [];
    for (const draft of validDrafts) {
      const migrated = migrateLoadedQuote(draft);
      ls.setItem(`quote_draft_${migrated.id}`, JSON.stringify(migrated));
      summaries.push({
        id: migrated.id,
        documentType: getDocumentType(migrated),
        quoteNumber: migrated.meta?.quoteNumber || 'Untitled',
        clientName: migrated.to?.name || 'Unnamed Client',
        total: Number(migrated.financials?.total || 0),
        currency: migrated.currency || DEFAULT_CURRENCY_CODE,
        lastUpdated: migrated.lastUpdated || new Date().toISOString(),
      });
      restoredDrafts += 1;
    }
    if (summaries.length > 0) {
      ls.setItem(HISTORY_LIST_KEY, JSON.stringify(summaries));
    }
  }

  if (preferencesRaw && typeof preferencesRaw === 'object') {
    let prefCountry: string | null = null;
    let prefSub: string | undefined;
    for (const [k, v] of Object.entries(preferencesRaw)) {
      if (k === 'countryCode' && typeof v === 'string') prefCountry = v;
      else if (k === 'subRegionCode' && typeof v === 'string') prefSub = v;
      else if (k === 'currency' && typeof v === 'string') savePreferredCurrency(v);
      else if (k === 'documentType' && isValidDocumentType(v)) savePreferredDocumentType(v);
      else if (k === 'nextDocNumbers' && Array.isArray(v)) {
        for (const pair of v) {
          if (Array.isArray(pair) && pair.length >= 2 && isValidDocumentType(pair[0]) && typeof pair[1] === 'string') {
            setNextDocumentNumber(pair[0], pair[1]);
          }
        }
      }
    }
    if (prefCountry) {
      savePreferredCountry(prefCountry, prefSub);
    }
  }

  return { ok: true, restoredDrafts };
}
