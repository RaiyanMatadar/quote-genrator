import type { DocumentType, QuoteData } from '../types/quote';
import { getTranslation, TRANSLATIONS } from '../data/translations';

export type PaymentStatusKey = 'unpaid' | 'partially_paid' | 'paid';

export function getDocumentType(quote: Pick<QuoteData, 'documentType'>): DocumentType {
  return quote.documentType === 'invoice' ? 'invoice' : 'quotation';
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
  ...Object.values(TRANSLATIONS).flatMap((d) => [
    d.quote.toUpperCase(),
    d.quotation.toUpperCase(),
    d.invoice.toUpperCase()
  ])
]);

const DEFAULT_STATEMENTS = new Set<string>([
  'By signing above, the client confirms acceptance of the scope of work, fees, and terms outlined in this quotation.',
  ...Object.values(TRANSLATIONS).flatMap((d) => [d.acceptanceNotice, d.invoicePaymentNotice])
]);

export function switchQuoteDocumentType(quote: QuoteData, nextType: DocumentType): QuoteData {
  const currentType = getDocumentType(quote);
  if (currentType === nextType) return quote;

  const t = getTranslation(quote.language);
  const nextIsInvoice = nextType === 'invoice';

  // Preserve custom titles; update default titles
  const curTitle = (quote.meta.title || '').trim();
  const nextTitle =
    !curTitle || DEFAULT_TITLES.has(curTitle.toUpperCase())
      ? nextIsInvoice
        ? t.invoice
        : t.quotation
      : quote.meta.title;

  // Preserve custom numbers; swap standard QUO-/Q-/INV- prefixes
  const curNum = (quote.meta.quoteNumber || '').trim();
  let nextNumber = curNum;
  if (!curNum) {
    nextNumber = nextIsInvoice ? 'INV-2026-01' : 'QUO-2026-01';
  } else if (nextIsInvoice && /^(QUO|Q)-/i.test(curNum)) {
    nextNumber = curNum.replace(/^(QUO|Q)-/i, 'INV-');
  } else if (!nextIsInvoice && /^INV-/i.test(curNum)) {
    nextNumber = curNum.replace(/^INV-/i, 'QUO-');
  }

  // Preserve custom declaration text; swap default acceptance vs payment notice
  const curStmt = (quote.signature.declarationText || '').trim();
  const nextStmt =
    !curStmt || DEFAULT_STATEMENTS.has(curStmt)
      ? nextIsInvoice
        ? t.invoicePaymentNotice
        : t.acceptanceNotice
      : quote.signature.declarationText;

  return {
    ...quote,
    documentType: nextType,
    meta: {
      ...quote.meta,
      title: nextTitle,
      quoteNumber: nextNumber
    },
    signature: {
      ...quote.signature,
      declarationText: nextStmt
    }
  };
}
