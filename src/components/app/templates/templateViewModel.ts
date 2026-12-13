import type {
  Branding,
  DateFormatStyle,
  DocumentType,
  PaperSize,
  QuoteData,
} from '../../../types/quote';
import type { TranslationDictionary } from '../../../data/translations';
import { getTranslation } from '../../../data/translations';
import { getDocumentType, getPaymentStatus } from '../../../utils/documentMode';
import type { PaymentStatusKey } from '../../../utils/documentMode';
import { getDocumentTypeConfig } from '../../../data/documentTypes';
import type { DocumentTypeConfig } from '../../../data/documentTypes';
import { EU_MEMBER_CODES } from '../../../data/countries/iso3166';
import { formatMoney } from '../../../utils/calculations';

export interface TypeMetaEntry {
  label: string;
  value: string;
}

export interface TemplateViewModel {
  t: TranslationDictionary;
  docType: DocumentType;
  docCfg: DocumentTypeConfig;
  accent: string;
  logoMaxWidth: number;
  logoAlignment: Branding['logoAlignment'];
  isInvoice: boolean;
  paperSize: PaperSize;
  pageWidthPx: number;
  pageMinHeightPx: number;
  defaultTitle: string;
  numberLabel: string;
  secondaryRefLabel: string;
  date1Label: string;
  date2Label: string;
  showSecondaryDate: boolean;
  formattedIssueDate: string;
  formattedSecondaryDate: string;
  fromLabel: string;
  toLabel: string;
  paymentStatus: PaymentStatusKey;
  paymentStatusLabel: string;
  stampText?: string;
  disclaimerText?: string;
  typeMetaEntries: TypeMetaEntry[];
  estimateRangeText?: string;
  routingLabel: string;
  instantPayLabel: string;
}

const COUNTRY_PAYMENT_LABELS: Record<string, { routing: string; instantPay: string }> = {
  US: { routing: 'ACH / Routing #', instantPay: 'Zelle / Handle' },
  CA: { routing: 'Transit / Inst. #', instantPay: 'Interac e-Transfer' },
  GB: { routing: 'Sort Code', instantPay: 'Faster Payments Ref' },
  EU: { routing: 'BIC / Bank Code', instantPay: 'Instant Pay' },
  IN: { routing: 'IFSC Code', instantPay: 'UPI ID' },
  AU: { routing: 'BSB Number', instantPay: 'PayID' },
  NZ: { routing: 'Bank Branch', instantPay: 'NZBN' },
  SG: { routing: 'Bank / Branch Code', instantPay: 'PayNow' },
  AE: { routing: 'Branch / Routing', instantPay: 'Instant Pay' },
  SA: { routing: 'BIC / Bank Code', instantPay: 'Instant Pay' },
  ZA: { routing: 'Branch Code', instantPay: 'Instant Pay' },
  GENERIC: { routing: 'Routing / Code', instantPay: 'Instant Pay' },
};

const PAYMENT_STATUS_KEY: Record<
  PaymentStatusKey,
  keyof Pick<TranslationDictionary, 'statusPaid' | 'statusPartiallyPaid' | 'statusUnpaid'>
> = {
  paid: 'statusPaid',
  partially_paid: 'statusPartiallyPaid',
  unpaid: 'statusUnpaid',
};

export function formatDocumentDate(
  isoDate: string | undefined,
  style: DateFormatStyle = 'YYYY-MM-DD'
): string {
  const raw = (isoDate || '').trim();
  if (!raw) return '';
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return raw;
  const [, yyyy, mm, dd] = match;
  if (style === 'MM/DD/YYYY') return `${mm}/${dd}/${yyyy}`;
  if (style === 'DD/MM/YYYY') return `${dd}/${mm}/${yyyy}`;
  return raw;
}

export function getPaperDimensionsPx(paperSize: PaperSize = 'a4'): {
  widthPx: number;
  heightPx: number;
} {
  return paperSize === 'letter'
    ? { widthPx: 816, heightPx: 1056 }
    : { widthPx: 794, heightPx: 1123 };
}

export function getPaperDimensionsMm(paperSize: PaperSize = 'a4'): {
  widthMm: number;
  heightMm: number;
} {
  return paperSize === 'letter'
    ? { widthMm: 215.9, heightMm: 279.4 }
    : { widthMm: 210, heightMm: 297 };
}

function resolveDefaultTitle(
  docType: DocumentType,
  cfg: DocumentTypeConfig,
  t: TranslationDictionary,
  lang: string
): string {
  if (lang === 'en') return cfg.defaultTitle;
  if (docType === 'quotation') return t.quotation;
  if (docType === 'quote') return t.quote;
  if (docType === 'invoice') return t.invoice;
  if (docType === 'estimate') return t.estimate;
  return cfg.defaultTitle;
}

export function deriveTemplateViewModel(
  quote: QuoteData,
  fallbackAccent: string = '#171717',
  logoScale: number = 0.48,
  maxLogoPx: number = 84
): TemplateViewModel {
  const lang = quote.language || 'en';
  const t = getTranslation(lang);
  const docType = getDocumentType(quote);
  const docCfg = getDocumentTypeConfig(docType);
  const accent = quote.branding.accentColor || fallbackAccent;
  const logoMaxWidth = Math.round(
    Math.min(maxLogoPx, Math.max(48, (quote.branding.logoWidth || 150) * logoScale))
  );
  const paperSize: PaperSize = quote.paperSize === 'letter' ? 'letter' : 'a4';
  const { widthPx, heightPx } = getPaperDimensionsPx(paperSize);
  const dateStyle: DateFormatStyle = quote.dateFormat || 'YYYY-MM-DD';

  const paymentStatus = getPaymentStatus(
    quote.financials.total,
    quote.financials.amountPaid,
    quote.financials.balanceDue
  );

  const isEn = lang === 'en';
  const numberLabel = isEn
    ? docCfg.numberLabel
    : docCfg.quickStartType === 'invoice'
      ? t.invoiceNumber
      : t.quoteNumber;
  const date1Label = isEn ? docCfg.dateFields.issueLabel : t.date;
  const date2Label = isEn
    ? docCfg.dateFields.secondaryLabel
    : docCfg.quickStartType === 'invoice'
      ? t.dueDate
      : t.validUntil;
  const fromLabel = isEn ? docCfg.partyLabels.fromLabel.split(' (')[0] : t.from;
  const toLabel = isEn
    ? docCfg.partyLabels.toLabel.split(' (')[0]
    : docCfg.quickStartType === 'invoice'
      ? t.billTo
      : t.to;

  const details = quote.typeDetails;
  const typeMetaEntries: TypeMetaEntry[] = [];
  if (docCfg.features.showInvoiceReference && details?.originalInvoiceNumber) {
    typeMetaEntries.push({
      label: docCfg.secondaryRefLabel,
      value: details.originalInvoiceNumber,
    });
  }
  if (docCfg.features.showInvoiceReference && details?.adjustmentReason) {
    typeMetaEntries.push({
      label: docType === 'payment-reminder' ? 'Notice' : 'Reason',
      value: details.adjustmentReason,
    });
  }
  if (docType === 'payment-reminder' && typeof details?.daysOverdue === 'number') {
    typeMetaEntries.push({
      label: 'Overdue',
      value: `${details.daysOverdue} days`,
    });
  }
  if (docCfg.features.showPaymentMethod && details?.paymentMethod) {
    typeMetaEntries.push({
      label: 'Payment Method',
      value: details.paymentMethod,
    });
  }
  if (docCfg.features.showPaymentMethod && details?.paymentDate) {
    typeMetaEntries.push({
      label: 'Paid On',
      value: formatDocumentDate(details.paymentDate, dateStyle),
    });
  }
  if (docCfg.features.showDeliveryDate && details?.deliveryDate) {
    typeMetaEntries.push({
      label: 'Expected Delivery',
      value: formatDocumentDate(details.deliveryDate, dateStyle),
    });
  }
  if (docCfg.features.showDeliveryDate && details?.requisitionNumber) {
    typeMetaEntries.push({
      label: 'Requisition #',
      value: details.requisitionNumber,
    });
  }
  if (docCfg.features.showCustomsFields) {
    if (details?.incoterms) {
      typeMetaEntries.push({ label: 'Incoterms', value: details.incoterms });
    }
    if (details?.originCountry) {
      typeMetaEntries.push({ label: 'Origin', value: details.originCountry });
    }
    if (details?.shipmentWeight) {
      typeMetaEntries.push({ label: 'Weight', value: details.shipmentWeight });
    }
  }

  let disclaimerText = docCfg.disclaimer;
  if (quote.financials.reverseCharge) {
    const rcNote =
      quote.taxTreatment === 'intra-eu-reverse-charge'
        ? 'Intra-EU B2B reverse charge — recipient accounts for VAT.'
        : 'Reverse charge — recipient accounts for VAT/GST.';
    disclaimerText = disclaimerText ? `${disclaimerText} ${rcNote}` : rcNote;
  } else if (quote.taxTreatment === 'cross-border-export-zero-rated') {
    const expNote = 'Export zero-rated (0%). Confirm export rules locally.';
    disclaimerText = disclaimerText ? `${disclaimerText} ${expNote}` : expNote;
  }

  let estimateRangeText: string | undefined;
  if (docCfg.features.showEstimateRange && details?.showEstimateRange) {
    const low =
      typeof details.estimateLow === 'number' && details.estimateLow > 0
        ? details.estimateLow
        : Math.round(quote.financials.total * 0.9);
    const high =
      typeof details.estimateHigh === 'number' && details.estimateHigh > 0
        ? details.estimateHigh
        : Math.round(quote.financials.total * 1.15);
    estimateRangeText = `${formatMoney(low, quote.currency)} – ${formatMoney(high, quote.currency)}`;
  }

  const upperCountry = (quote.countryCode || 'GENERIC').toUpperCase();
  const payLabels =
    COUNTRY_PAYMENT_LABELS[upperCountry] ??
    (EU_MEMBER_CODES.has(upperCountry) ? COUNTRY_PAYMENT_LABELS.EU : COUNTRY_PAYMENT_LABELS.GENERIC);

  return {
    t,
    docType,
    docCfg,
    accent,
    logoMaxWidth,
    logoAlignment: quote.branding.logoAlignment || 'left',
    isInvoice: docCfg.features.showPaymentInstructions || docCfg.features.showAmountPaid,
    paperSize,
    pageWidthPx: widthPx,
    pageMinHeightPx: heightPx,
    defaultTitle: resolveDefaultTitle(docType, docCfg, t, lang),
    numberLabel,
    secondaryRefLabel: isEn ? docCfg.secondaryRefLabel : t.poNumber,
    date1Label,
    date2Label,
    showSecondaryDate: docCfg.dateFields.showSecondaryDate,
    formattedIssueDate: formatDocumentDate(quote.meta.issueDate, dateStyle),
    formattedSecondaryDate: formatDocumentDate(quote.meta.validUntil, dateStyle),
    fromLabel,
    toLabel,
    paymentStatus,
    paymentStatusLabel: t[PAYMENT_STATUS_KEY[paymentStatus]],
    stampText: docCfg.stamp,
    disclaimerText,
    typeMetaEntries,
    estimateRangeText,
    routingLabel: payLabels.routing,
    instantPayLabel: payLabels.instantPay,
  };
}
