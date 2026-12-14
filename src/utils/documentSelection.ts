import type { DocumentType } from '../types/quote';
import { isValidDocumentType } from '../data/documentTypes';

export const SELECT_DOCUMENT_TYPE_EVENT = 'quote-select-document-type';
export const PREFERRED_DOC_TYPE_KEY = 'quote_preferred_document_type';

export interface DocumentSelectionDetail {
  documentType: DocumentType;
  scrollToEditor?: boolean;
  focusFirstField?: boolean;
}

interface PendingWindow extends Window {
  __PENDING_DOC_TYPE__?: DocumentSelectionDetail | null;
}

export function buildDocumentPageHref(docType: DocumentType): string {
  return `/${encodeURIComponent(docType)}-generator/`;
}

export function buildEditorTypeHref(docType: DocumentType): string {
  return `/${encodeURIComponent(docType)}-generator/#editor`;
}

export function parseDocumentTypeFromLocation(): DocumentType | null {
  if (typeof window === 'undefined') return null;

  try {
    const searchParams = new URLSearchParams(window.location.search);
    const fromSearch = searchParams.get('type');
    if (isValidDocumentType(fromSearch)) {
      return fromSearch;
    }

    const hash = window.location.hash || '';
    const qIdx = hash.indexOf('?');
    if (qIdx >= 0) {
      const hashParams = new URLSearchParams(hash.slice(qIdx + 1));
      const fromHash = hashParams.get('type');
      if (isValidDocumentType(fromHash)) {
        return fromHash;
      }
    }
  } catch {
    // Ignore malformed URLs
  }

  return null;
}

export function syncUrlWithDocumentType(
  docType: DocumentType,
  mode: 'push' | 'replace' = 'push'
): void {
  if (typeof window === 'undefined' || !window.history) return;
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('type', docType);
    if (!url.hash || url.hash.startsWith('#editor')) {
      url.hash = '#editor';
    }
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl === currentUrl) return;
    if (mode === 'replace') {
      window.history.replaceState({ documentType: docType }, '', nextUrl);
    } else {
      window.history.pushState({ documentType: docType }, '', nextUrl);
    }
  } catch {
    // Ignore history API errors
  }
}

export function scrollEditorIntoView(): void {
  if (typeof window === 'undefined') return;
  const editorEl = document.getElementById('editor');
  if (!editorEl) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  editorEl.scrollIntoView({
    behavior: reduced ? 'auto' : 'smooth',
    block: 'start',
  });
}

export function focusFirstEditorField(attemptsRemaining: number = 12): void {
  if (typeof document === 'undefined') return;
  const candidates = [
    document.getElementById('doc-title'),
    document.getElementById('doc-number'),
    document.getElementById('party-from-name'),
  ];
  const visibleTarget = candidates.find((el) => el && el.offsetParent !== null);
  if (visibleTarget && typeof visibleTarget.focus === 'function') {
    visibleTarget.focus({ preventScroll: true });
    return;
  }
  if (attemptsRemaining > 0 && typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      focusFirstEditorField(attemptsRemaining - 1);
    });
  }
}

export function focusEditorContainer(): void {
  scrollEditorIntoView();
  focusFirstEditorField();
}

export function triggerDocumentTypeSelection(
  docType: DocumentType,
  options: {
    scrollToEditor?: boolean;
    focusFirstField?: boolean;
    historyMode?: 'push' | 'replace' | 'none';
  } = {}
): void {
  if (typeof window === 'undefined') return;
  const {
    scrollToEditor = true,
    focusFirstField = true,
    historyMode = 'push',
  } = options;

  try {
    localStorage.setItem(PREFERRED_DOC_TYPE_KEY, docType);
  } catch {
    // Ignore storage errors
  }

  if (historyMode !== 'none') {
    syncUrlWithDocumentType(docType, historyMode);
  }

  const detail: DocumentSelectionDetail = {
    documentType: docType,
    scrollToEditor,
    focusFirstField,
  };

  (window as PendingWindow).__PENDING_DOC_TYPE__ = detail;
  window.dispatchEvent(
    new CustomEvent<DocumentSelectionDetail>(SELECT_DOCUMENT_TYPE_EVENT, {
      detail,
    })
  );

  if (scrollToEditor) {
    scrollEditorIntoView();
  }
}

export function consumePendingDocumentType(): DocumentSelectionDetail | null {
  if (typeof window === 'undefined') return null;
  const win = window as PendingWindow;
  const pending = win.__PENDING_DOC_TYPE__ ?? null;
  win.__PENDING_DOC_TYPE__ = null;
  return pending;
}
