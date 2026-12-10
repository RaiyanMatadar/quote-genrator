import type { DocumentType } from '../types/quote';

export type AnalyticsEventName =
  | 'quote_created'
  | 'invoice_created'
  | 'pdf_download'
  | 'logo_uploaded';

export type DocumentCreationMethod =
  | 'edit'
  | 'type_switch'
  | 'new_document'
  | 'download';

type EventParams = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const trackedDocumentCreations = new Set<string>();

function getDocumentCreationKey(docId: string, docType: DocumentType): string {
  return `${docId}:${docType === 'invoice' ? 'invoice' : 'quotation'}`;
}

/**
 * Sends a privacy-safe GA4 custom event via gtag.js (or pushes directly to window.dataLayer)
 * without PII or document contents.
 */
export function trackEvent(eventName: AnalyticsEventName, params?: EventParams): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    if (typeof window.gtag === 'function') {
      if (params && Object.keys(params).length > 0) {
        window.gtag('event', eventName, params);
      } else {
        window.gtag('event', eventName);
      }
      return;
    }

    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: eventName,
        ...params,
      });
    }
  } catch {
    // Analytics must never disrupt app functionality.
  }
}

/**
 * Marks a loaded or restored draft so it does not falsely trigger a creation event on restore.
 */
export function markDocumentCreationKnown(docId: string, docType: DocumentType): void {
  if (!docId) return;
  trackedDocumentCreations.add(getDocumentCreationKey(docId, docType));
}

/**
 * Fires quote_created or invoice_created at most once per document ID and type.
 */
export function trackDocumentCreatedOnce(
  docId: string,
  docType: DocumentType,
  method: DocumentCreationMethod
): void {
  if (!docId) return;
  const normalizedType: DocumentType = docType === 'invoice' ? 'invoice' : 'quotation';
  const key = getDocumentCreationKey(docId, normalizedType);
  if (trackedDocumentCreations.has(key)) {
    return;
  }
  trackedDocumentCreations.add(key);

  trackEvent(normalizedType === 'invoice' ? 'invoice_created' : 'quote_created', {
    document_type: normalizedType,
    method
  });
}

/**
 * Fires pdf_download after a PDF export succeeds with document_type ('quote' or 'invoice').
 */
export function trackPdfDownload(docType: DocumentType): void {
  const trackedType = docType === 'invoice' ? 'invoice' : 'quote';
  trackEvent('pdf_download', {
    document_type: trackedType
  });
}

/**
 * Fires logo_uploaded after a company logo image is processed and applied.
 */
export function trackLogoUploaded(format: string): void {
  const safeFormat = (format || 'image').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) || 'image';
  trackEvent('logo_uploaded', {
    file_format: safeFormat
  });
}
