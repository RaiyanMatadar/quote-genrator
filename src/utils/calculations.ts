import type { LineItem, TaxItem, Financials } from '../types/quote';
import { getCurrency } from '../data/currencies';

const numberFormatterCache = new Map<string, Intl.NumberFormat>();

function getCurrencyFormatter(
  locale: string,
  currencyCode: string,
  decimals: number
): Intl.NumberFormat {
  const key = `${locale}|${currencyCode}|${decimals}`;
  let formatter = numberFormatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    numberFormatterCache.set(key, formatter);
  }
  return formatter;
}

export function getCurrencyDecimals(currencyCode?: string): number {
  if (!currencyCode) return 2;
  return getCurrency(currencyCode).decimalPlaces;
}

export function roundTo(num: number, decimals: number = 2): number {
  if (isNaN(num) || !isFinite(num)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round((num + Number.EPSILON) * factor) / factor;
}

export function calculateLineAmount(
  quantity: number,
  rate: number,
  currencyCode?: string
): number {
  const safeQ = Math.max(0, isNaN(quantity) ? 0 : quantity);
  const safeR = Math.max(0, isNaN(rate) ? 0 : rate);
  const decimals = getCurrencyDecimals(currencyCode);
  return roundTo(safeQ * safeR, decimals);
}

export function computeFinancials(
  items: LineItem[],
  discountType: 'percentage' | 'fixed',
  discountValue: number,
  taxes: TaxItem[],
  shipping: number,
  amountPaid: number,
  currencyCode?: string
): Financials {
  const decimals = getCurrencyDecimals(currencyCode);

  const subtotal = roundTo(
    items.reduce((sum, item) => sum + (isNaN(item.amount) ? 0 : item.amount || 0), 0),
    decimals
  );

  let discountAmount: number;
  if (discountType === 'percentage') {
    const safePercent = Math.min(100, Math.max(0, discountValue || 0));
    discountAmount = roundTo(subtotal * (safePercent / 100), decimals);
  } else {
    discountAmount = roundTo(Math.min(subtotal, Math.max(0, discountValue || 0)), decimals);
  }

  const hasTaxableFlagging = items.some((i) => i.isTaxable !== undefined);
  let taxableSubtotal = subtotal;
  if (hasTaxableFlagging && items.some((i) => !i.isTaxable)) {
    const rawTaxableItemsSum = items
      .filter((i) => i.isTaxable)
      .reduce((sum, i) => sum + (i.amount || 0), 0);
    const proportion = subtotal > 0 ? rawTaxableItemsSum / subtotal : 0;
    taxableSubtotal = Math.max(0, rawTaxableItemsSum - discountAmount * proportion);
  } else {
    taxableSubtotal = Math.max(0, subtotal - discountAmount);
  }

  const calculatedTaxes: TaxItem[] = (taxes || []).map((tax) => {
    const rate = Math.max(0, tax.rate || 0);
    const amount = roundTo(taxableSubtotal * (rate / 100), decimals);
    return {
      ...tax,
      amount,
    };
  });

  const totalTaxAmount = roundTo(
    calculatedTaxes.reduce((sum, t) => sum + t.amount, 0),
    decimals
  );

  const safeShipping = Math.max(0, shipping || 0);
  const total = roundTo(
    Math.max(0, subtotal - discountAmount + totalTaxAmount + safeShipping),
    decimals
  );

  const safePaid = Math.max(0, amountPaid || 0);
  const balanceDue = roundTo(Math.max(0, total - safePaid), decimals);

  return {
    subtotal,
    discountType,
    discountValue: discountValue || 0,
    discountAmount,
    taxes: calculatedTaxes,
    shipping: safeShipping,
    total,
    amountPaid: safePaid,
    balanceDue,
  };
}

export function formatMoney(amount: number, currencyCode: string): string {
  const currency = getCurrency(currencyCode);
  const raw = isNaN(amount) || !isFinite(amount) ? 0 : amount;
  const safeAmount = raw === 0 ? 0 : raw;
  const numberLocale = currency.locale || 'en-US';

  try {
    return getCurrencyFormatter(
      numberLocale,
      currency.code,
      currency.decimalPlaces
    ).format(safeAmount);
  } catch {
    const sign = safeAmount < 0 ? '-' : '';
    const absAmount = Math.abs(safeAmount);
    try {
      const formattedNumber = new Intl.NumberFormat(numberLocale, {
        minimumFractionDigits: currency.decimalPlaces,
        maximumFractionDigits: currency.decimalPlaces,
      }).format(absAmount);
      return currency.symbolPosition === 'suffix'
        ? `${sign}${formattedNumber} ${currency.symbol}`
        : `${sign}${currency.symbol}${formattedNumber}`;
    } catch {
      const fixed = absAmount.toFixed(currency.decimalPlaces);
      return currency.symbolPosition === 'suffix'
        ? `${sign}${fixed} ${currency.symbol}`
        : `${sign}${currency.symbol}${fixed}`;
    }
  }
}
