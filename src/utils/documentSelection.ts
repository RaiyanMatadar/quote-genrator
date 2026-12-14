import type { DocumentType } from '../types/quote';

export function buildDocumentPageHref(docType: DocumentType): string {
  return `/${encodeURIComponent(docType)}-generator/`;
}

export function buildEditorTypeHref(docType: DocumentType): string {
  return `/${encodeURIComponent(docType)}-generator/#editor`;
}
