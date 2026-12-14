import type { DocumentType, DocumentTypeDetails, QuoteData } from '../types/quote';
import { getTranslation, TRANSLATIONS } from '../data/translations';
import {
  ALL_DOCUMENT_TYPES,
  getDocumentTypeConfig,
  isDefaultDocumentTitle,
  normalizeDocumentType,
  rewriteDocumentNumberPrefix,
} from '../data/documentTypes';
import { computeFinancials } from './calculations';

export type PaymentStatusKey = 'unpaid' | 'partially_paid' | 'paid';

export function getDocumentType(quote: Pick<QuoteData, 'documentType'>): DocumentType {
  return normalizeDocumentType(quote.documentType);
}

export function isInvoiceStyleType(docType: DocumentType): boolean {
  return (
    docType === 'invoice' ||
    docType === 'tax-invoice' ||
    docType === 'proforma-invoice' ||
    docType === 'commercial-invoice' ||
    docType === 'payment-reminder'
  );
}

export function getPaymentStatus(
  total: number,
  amountPaid: number,
  balanceDue: number
): PaymentStatusKey {
  const paid = Math.max(0, amountPaid || 0);
  if (paid <= 0) return 'unpaid';
  if (balanceDue <= 0 || paid >= total) return 'paid';
  return 'partially_paid';
}

const DEFAULT_TITLES = new Set<string>([
  'QUOTE',
  'QUOTATION',
  'INVOICE',
  'ESTIMATE',
  'PROPOSAL',
  ...Object.values(TRANSLATIONS).flatMap((d) => [
    d.quote.toUpperCase(),
    d.quotation.toUpperCase(),
    d.invoice.toUpperCase(),
    d.estimate.toUpperCase(),
  ]),
]);

const DEFAULT_STATEMENTS = new Set<string>([
  'By signing above, the client confirms acceptance of the scope of work, fees, and terms outlined in this quotation.',
  ...ALL_DOCUMENT_TYPES.map((d) => d.defaultDeclaration),
  ...Object.values(TRANSLATIONS).flatMap((d) => [d.acceptanceNotice, d.invoicePaymentNotice]),
]);

const DEFAULT_NOTES = new Set<string>([
  'Thank you for considering Acme Studio! We are excited about the prospect of partnering on this initiative.',
  ...ALL_DOCUMENT_TYPES.map((d) => d.defaultNotes),
]);

const DEFAULT_TERMS = new Set<string>([
  '• Quote valid for 30 calendar days from issue date.\n• 30% advance deposit required prior to project kickoff.\n• Deliverables will be released upon full settlement of balance due.',
  ...ALL_DOCUMENT_TYPES.map((d) => d.defaultTerms),
]);

function resolveDefaultTitleForLanguage(
  nextType: DocumentType,
  language: string
): string {
  const cfg = getDocumentTypeConfig(nextType);
  const t = getTranslation(language);
  if (nextType === 'quotation') return t.quotation;
  if (nextType === 'quote') return t.quote;
  if (nextType === 'invoice') return t.invoice;
  if (nextType === 'estimate') return t.estimate;
  return cfg.defaultTitle;
}

export function switchQuoteDocumentType(quote: QuoteData, nextType: DocumentType): QuoteData {
  const currentType = getDocumentType(quote);
  if (currentType === nextType) return quote;

  const cfg = getDocumentTypeConfig(nextType);
  const t = getTranslation(quote.language);

  const curTitle = (quote.meta.title || '').trim();
  const nextTitle =
    !curTitle ||
    DEFAULT_TITLES.has(curTitle.toUpperCase()) ||
    isDefaultDocumentTitle(curTitle)
      ? resolveDefaultTitleForLanguage(nextType, quote.language)
      : quote.meta.title;

  const nextNumber = rewriteDocumentNumberPrefix(quote.meta.quoteNumber, nextType);

  const curStmt = (quote.signature.declarationText || '').trim();
  let nextStmt = quote.signature.declarationText;
  if (!curStmt || DEFAULT_STATEMENTS.has(curStmt)) {
    if (nextType === 'invoice') nextStmt = t.invoicePaymentNotice;
    else if (nextType === 'quotation') nextStmt = t.acceptanceNotice;
    else nextStmt = cfg.defaultDeclaration;
  }

  const curNotes = (quote.payment.notes || '').trim();
  const nextNotes = !curNotes || DEFAULT_NOTES.has(curNotes) ? cfg.defaultNotes : quote.payment.notes;

  const curTerms = (quote.payment.terms || '').trim();
  const nextTerms = !curTerms || DEFAULT_TERMS.has(curTerms) ? cfg.defaultTerms : quote.payment.terms;

  const nextHasShipping =
    cfg.features.defaultShipToOpen ? true : quote.to.hasShippingAddress;

  // For receipts, default amountPaid to full total if not yet recorded
  let nextFinancials = quote.financials;
  if (nextType === 'receipt' && quote.financials.amountPaid === 0 && quote.financials.total > 0) {
    nextFinancials = computeFinancials(
      quote.items,
      quote.financials.discountType,
      quote.financials.discountValue,
      quote.financials.taxes,
      quote.financials.shipping,
      quote.financials.total,
      quote.currency,
      {
        taxMode: quote.financials.taxMode,
        roundingMode: quote.financials.roundingMode,
        reverseCharge: quote.financials.reverseCharge,
        withholdingRate: quote.financials.withholdingRate,
        lateFee: quote.financials.lateFee,
      }
    );
  }

  const nextDetails: DocumentTypeDetails = {
    ...(quote.typeDetails || {}),
  };
  if (nextType === 'receipt' && !nextDetails.paymentDate) {
    nextDetails.paymentDate = quote.meta.issueDate;
  }
  if (nextType === 'receipt' && !nextDetails.paymentMethod) {
    nextDetails.paymentMethod = 'Bank Transfer';
  }
  if (nextType === 'commercial-invoice' && !nextDetails.incoterms) {
    nextDetails.incoterms = 'DAP';
  }

  return {
    ...quote,
    documentType: nextType,
    meta: {
      ...quote.meta,
      title: nextTitle,
      quoteNumber: nextNumber,
    },
    to: {
      ...quote.to,
      hasShippingAddress: nextHasShipping,
    },
    financials: nextFinancials,
    payment: {
      ...quote.payment,
      notes: nextNotes,
      terms: nextTerms,
    },
    signature: {
      ...quote.signature,
      declarationText: nextStmt,
    },
    typeDetails: nextDetails,
  };
}
