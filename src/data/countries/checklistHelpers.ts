import type { DocumentType, QuoteData } from '../../types/quote';
import type { ChecklistItemResult } from './types';

export function isInvoiceFamily(docType: DocumentType): boolean {
  return (
    docType === 'invoice' ||
    docType === 'tax-invoice' ||
    docType === 'commercial-invoice'
  );
}

export function isTaxableDocument(docType: DocumentType): boolean {
  return docType === 'invoice' || docType === 'tax-invoice' || docType === 'credit-note';
}

export function hasSellerNameAndAddress(quote: QuoteData): boolean {
  return Boolean(
    quote.from.name.trim() &&
      (quote.from.address.trim() || quote.from.cityStateZip.trim())
  );
}

export function hasBuyerNameAndAddress(quote: QuoteData): boolean {
  return Boolean(
    quote.to.name.trim() &&
      (quote.to.address.trim() || quote.to.cityStateZip.trim())
  );
}

export function hasValidNumberAndDate(quote: QuoteData): boolean {
  return Boolean(quote.meta.quoteNumber.trim() && quote.meta.issueDate.trim());
}

export function hasPositiveTotal(quote: QuoteData): boolean {
  return quote.financials.total > 0;
}

export function titleIncludesTaxInvoice(quote: QuoteData): boolean {
  const title = (quote.meta.title || '').trim().toUpperCase();
  return title.includes('TAX INVOICE') || title.includes('VAT INVOICE');
}

export function baseCommercialChecklist(
  quote: QuoteData,
  docType: DocumentType
): ChecklistItemResult[] {
  const items: ChecklistItemResult[] = [
    {
      id: 'unique-number',
      label: 'Unique sequential document number & issue date',
      met: hasValidNumberAndDate(quote),
      severity: 'required',
    },
    {
      id: 'seller-details',
      label: 'Supplier business name & address',
      met: hasSellerNameAndAddress(quote),
      severity: 'required',
    },
    {
      id: 'buyer-details',
      label: 'Customer name & address',
      met: hasBuyerNameAndAddress(quote),
      severity: isInvoiceFamily(docType) ? 'required' : 'recommended',
    },
  ];
  return items;
}
