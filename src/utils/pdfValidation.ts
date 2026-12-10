import type { SiteUiDictionary } from '../data/uiTranslations';
import type { QuoteData } from '../types/quote';
import { getDocumentType } from './documentMode';

export type ValidationFieldKey = 'quoteNumber' | 'fromName' | 'toName' | 'items';

export interface PdfValidationIssue {
  field: ValidationFieldKey;
  elementId: string;
  fallbackElementId?: string;
  message: string;
}

export type ValidationErrorsMap = Partial<Record<ValidationFieldKey, string>>;

function sanitizeFilenameSegment(value: string | undefined, maxLength: number = 40): string {
  if (!value) return '';
  return value
    .trim()
    .replace(/[^a-zA-Z0-9_.-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[-_.]+|[-_.]+$/g, '')
    .slice(0, maxLength)
    .replace(/[-_.]+$/g, '');
}

/**
 * Builds a descriptive, OS-safe PDF filename such as
 * `Quote-Acme-Corp-2026-11-24.pdf` or `Invoice-INV-2026-01.pdf`.
 */
export function buildPdfFilename(quote: QuoteData): string {
  const isInvoice = getDocumentType(quote) === 'invoice';
  const rawDate = (quote.meta.issueDate || '').trim() || new Date().toISOString().slice(0, 10);
  const cleanDate = sanitizeFilenameSegment(rawDate, 16) || new Date().toISOString().slice(0, 10);
  const cleanNumber = sanitizeFilenameSegment(quote.meta.quoteNumber, 32);
  const cleanClient = sanitizeFilenameSegment(quote.to.name, 40);

  if (isInvoice) {
    if (cleanNumber) return `Invoice-${cleanNumber}.pdf`;
    if (cleanClient) return `Invoice-${cleanClient}-${cleanDate}.pdf`;
    return `Invoice-${cleanDate}.pdf`;
  }

  if (cleanClient) return `Quote-${cleanClient}-${cleanDate}.pdf`;
  if (cleanNumber) return `Quote-${cleanNumber}-${cleanDate}.pdf`;
  return `Quote-${cleanDate}.pdf`;
}

/**
 * Validates only critical fields needed for a valid quote/invoice PDF.
 * Optional sections (logo, notes, terms, taxes, PO#, bank details, signature) never block export.
 */
export function validateQuoteForPdf(
  quote: QuoteData,
  ui: Pick<
    SiteUiDictionary,
    'missingDocNumber' | 'missingBusinessName' | 'missingClientName' | 'missingLineItem'
  >
): PdfValidationIssue[] {
  const issues: PdfValidationIssue[] = [];

  if (!quote.meta.quoteNumber.trim()) {
    issues.push({
      field: 'quoteNumber',
      elementId: 'doc-number',
      message: ui.missingDocNumber,
    });
  }

  if (!quote.from.name.trim()) {
    issues.push({
      field: 'fromName',
      elementId: 'party-from-name',
      message: ui.missingBusinessName,
    });
  }

  if (!quote.to.name.trim()) {
    issues.push({
      field: 'toName',
      elementId: 'party-to-name',
      message: ui.missingClientName,
    });
  }

  const hasValidItem = quote.items.some((item) => item.description.trim().length > 0);
  if (!hasValidItem) {
    issues.push({
      field: 'items',
      elementId: 'line-item-0-description',
      fallbackElementId: 'mobile-line-item-0-description',
      message: ui.missingLineItem,
    });
  }

  return issues;
}
