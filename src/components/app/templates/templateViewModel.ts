import type { Branding, QuoteData } from '../../../types/quote';
import type { TranslationDictionary } from '../../../data/translations';
import { getTranslation } from '../../../data/translations';
import { getDocumentType, getPaymentStatus } from '../../../utils/documentMode';
import type { PaymentStatusKey } from '../../../utils/documentMode';

export interface TemplateViewModel {
  t: TranslationDictionary;
  accent: string;
  logoMaxWidth: number;
  logoAlignment: Branding['logoAlignment'];
  isInvoice: boolean;
  defaultTitle: string;
  numberLabel: string;
  date2Label: string;
  toLabel: string;
  paymentStatus: PaymentStatusKey;
  paymentStatusLabel: string;
}

const PAYMENT_STATUS_KEY: Record<PaymentStatusKey, keyof Pick<TranslationDictionary, 'statusPaid' | 'statusPartiallyPaid' | 'statusUnpaid'>> = {
  paid: 'statusPaid',
  partially_paid: 'statusPartiallyPaid',
  unpaid: 'statusUnpaid',
};

export function deriveTemplateViewModel(
  quote: QuoteData,
  fallbackAccent: string = '#171717',
  logoScale: number = 0.48,
  maxLogoPx: number = 84
): TemplateViewModel {
  const t = getTranslation(quote.language);
  const accent = quote.branding.accentColor || fallbackAccent;
  const logoMaxWidth = Math.round(
    Math.min(maxLogoPx, Math.max(48, (quote.branding.logoWidth || 150) * logoScale))
  );
  const isInvoice = getDocumentType(quote) === 'invoice';
  const paymentStatus = getPaymentStatus(
    quote.financials.total,
    quote.financials.amountPaid,
    quote.financials.balanceDue
  );

  return {
    t,
    accent,
    logoMaxWidth,
    logoAlignment: quote.branding.logoAlignment || 'left',
    isInvoice,
    defaultTitle: isInvoice ? t.invoice : t.quotation,
    numberLabel: isInvoice ? t.invoiceNumber : t.quoteNumber,
    date2Label: isInvoice ? t.dueDate : t.validUntil,
    toLabel: isInvoice ? t.billTo : t.to,
    paymentStatus,
    paymentStatusLabel: t[PAYMENT_STATUS_KEY[paymentStatus]],
  };
}
