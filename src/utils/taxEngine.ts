import type {
  Financials,
  LineItem,
  RoundingMode,
  SupplyScope,
  TaxItem,
  TaxMode,
} from '../types/quote';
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
  if (Number.isNaN(num) || !Number.isFinite(num)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round((num + Number.EPSILON) * factor) / factor;
}

export function calculateLineAmount(
  quantity: number,
  rate: number,
  currencyCode?: string
): number {
  const safeQ = Math.max(0, Number.isNaN(quantity) ? 0 : quantity);
  const safeR = Math.max(0, Number.isNaN(rate) ? 0 : rate);
  const decimals = getCurrencyDecimals(currencyCode);
  return roundTo(safeQ * safeR, decimals);
}

export interface TaxEngineOptions {
  taxMode?: TaxMode;
  roundingMode?: RoundingMode;
  reverseCharge?: boolean;
  withholdingRate?: number;
  lateFee?: number;
}

/**
 * Splits or converts a single GST rate for India into intra-state (CGST + SGST)
 * or inter-state (IGST), preserving existing tax labels for other countries.
 */
export function buildIndiaGstRows(
  totalGstRate: number,
  supplyScope: SupplyScope
): TaxItem[] {
  const safeRate = Math.max(0, totalGstRate || 0);
  if (supplyScope === 'intra') {
    const half = roundTo(safeRate / 2, 2);
    return [
      { id: 'tax-cgst', name: 'CGST', rate: half, amount: 0 },
      { id: 'tax-sgst', name: 'SGST', rate: half, amount: 0 },
    ];
  }
  return [{ id: 'tax-igst', name: 'IGST', rate: safeRate, amount: 0 }];
}

function getEffectiveLineRate(
  item: LineItem,
  taxes: TaxItem[],
  usePerLineOverride: boolean
): number {
  if (item.taxExempt || item.isTaxable === false) return 0;
  if (usePerLineOverride && typeof item.taxRate === 'number' && Number.isFinite(item.taxRate)) {
    return Math.max(0, item.taxRate);
  }
  return taxes.reduce((sum, t) => sum + Math.max(0, t.rate || 0), 0);
}

/**
 * Pure financial calculation engine supporting:
 * - Discount before tax (percentage or fixed)
 * - Tax-exclusive and tax-inclusive pricing
 * - Per-line vs per-invoice rounding
 * - Multiple tax rates per line (item.taxRate) and exempt lines
 * - Compound taxes (isCompound)
 * - Reverse charge (zero tax billed)
 * - Withholding tax (TDS / WHT) and late fees
 */
export function calculateFinancials(
  items: LineItem[],
  discountType: 'percentage' | 'fixed',
  discountValue: number,
  taxes: TaxItem[],
  shipping: number,
  amountPaid: number,
  currencyCode?: string,
  options: TaxEngineOptions = {}
): Financials {
  const decimals = getCurrencyDecimals(currencyCode);
  const taxMode: TaxMode = options.taxMode === 'inclusive' ? 'inclusive' : 'exclusive';
  const roundingMode: RoundingMode =
    options.roundingMode === 'per-line' ? 'per-line' : 'per-invoice';
  const reverseCharge = Boolean(options.reverseCharge);
  const safeWithholdingRate = Math.min(100, Math.max(0, options.withholdingRate || 0));
  const safeLateFee = roundTo(Math.max(0, options.lateFee || 0), decimals);
  const safeShipping = roundTo(Math.max(0, shipping || 0), decimals);
  const safePaid = roundTo(Math.max(0, amountPaid || 0), decimals);

  const subtotal = roundTo(
    items.reduce((sum, item) => sum + (Number.isNaN(item.amount) ? 0 : item.amount || 0), 0),
    decimals
  );

  let discountAmount: number;
  if (discountType === 'percentage') {
    const safePercent = Math.min(100, Math.max(0, discountValue || 0));
    discountAmount = roundTo(subtotal * (safePercent / 100), decimals);
  } else {
    discountAmount = roundTo(Math.min(subtotal, Math.max(0, discountValue || 0)), decimals);
  }

  const inputTaxes = taxes || [];
  const hasLineRateOverrides = items.some(
    (it) => typeof it.taxRate === 'number' && Number.isFinite(it.taxRate)
  );
  const discountRatio = subtotal > 0 ? Math.max(0, (subtotal - discountAmount) / subtotal) : 1;

  // Compute each item's post-discount gross/net amount
  const lineBases = items.map((item) => {
    const raw = Math.max(0, Number.isNaN(item.amount) ? 0 : item.amount || 0);
    const afterDiscount = raw * discountRatio;
    const isTaxable = item.taxExempt ? false : item.isTaxable !== false;
    return {
      item,
      afterDiscount,
      isTaxable,
    };
  });

  if (reverseCharge) {
    const zeroTaxes: TaxItem[] = inputTaxes.map((t) => ({ ...t, amount: 0 }));
    const taxableSubtotal = roundTo(
      lineBases.filter((l) => l.isTaxable).reduce((s, l) => s + l.afterDiscount, 0),
      decimals
    );
    const total = roundTo(
      Math.max(0, subtotal - discountAmount + safeShipping + safeLateFee),
      decimals
    );
    const netForWithholding = Math.max(0, subtotal - discountAmount);
    const withholdingAmount =
      safeWithholdingRate > 0
        ? roundTo(netForWithholding * (safeWithholdingRate / 100), decimals)
        : 0;
    const payableAfterWht = roundTo(Math.max(0, total - withholdingAmount), decimals);
    const balanceDue = roundTo(Math.max(0, payableAfterWht - safePaid), decimals);

    return {
      subtotal,
      discountType,
      discountValue: discountValue || 0,
      discountAmount,
      taxes: zeroTaxes,
      shipping: safeShipping,
      total,
      amountPaid: safePaid,
      balanceDue,
      taxMode,
      roundingMode,
      reverseCharge: true,
      withholdingRate: safeWithholdingRate,
      withholdingAmount,
      lateFee: safeLateFee,
      taxableSubtotal,
      taxTotal: 0,
    };
  }

  let calculatedTaxes: TaxItem[];
  let taxableSubtotal: number;
  let totalTaxAmount: number;

  if (taxMode === 'inclusive') {
    // In tax-inclusive mode, entered line amounts include tax.
    // Extract ex-tax base and tax share per tax row.
    const nonCompoundTaxes = inputTaxes.filter((t) => !t.isCompound);
    const compoundTaxes = inputTaxes.filter((t) => Boolean(t.isCompound));

    let totalExtractedNet = 0;
    const taxAccum = new Map<string, number>();
    for (const t of inputTaxes) {
      taxAccum.set(t.id, 0);
    }

    for (const lb of lineBases) {
      if (!lb.isTaxable) continue;
      if (hasLineRateOverrides && typeof lb.item.taxRate === 'number' && inputTaxes.length > 0) {
        const rate = Math.max(0, lb.item.taxRate);
        const net = lb.afterDiscount / (1 + rate / 100);
        const taxVal = lb.afterDiscount - net;
        totalExtractedNet += net;
        const primaryId = inputTaxes[0].id;
        const roundedTax = roundingMode === 'per-line' ? roundTo(taxVal, decimals) : taxVal;
        taxAccum.set(primaryId, (taxAccum.get(primaryId) ?? 0) + roundedTax);
      } else {
        const baseSumRate = nonCompoundTaxes.reduce((s, t) => s + Math.max(0, t.rate || 0), 0);
        const compoundFactor = compoundTaxes.reduce(
          (acc, t) => acc * (1 + Math.max(0, t.rate || 0) / 100),
          1
        );
        const grossFactor = (1 + baseSumRate / 100) * compoundFactor;
        const net = grossFactor > 0 ? lb.afterDiscount / grossFactor : lb.afterDiscount;
        totalExtractedNet += net;

        let nonCompoundTaxSum = 0;
        for (const t of nonCompoundTaxes) {
          const r = Math.max(0, t.rate || 0);
          const amt = net * (r / 100);
          nonCompoundTaxSum += amt;
          const add = roundingMode === 'per-line' ? roundTo(amt, decimals) : amt;
          taxAccum.set(t.id, (taxAccum.get(t.id) ?? 0) + add);
        }
        let runningBase = net + nonCompoundTaxSum;
        for (const t of compoundTaxes) {
          const r = Math.max(0, t.rate || 0);
          const amt = runningBase * (r / 100);
          runningBase += amt;
          const add = roundingMode === 'per-line' ? roundTo(amt, decimals) : amt;
          taxAccum.set(t.id, (taxAccum.get(t.id) ?? 0) + add);
        }
      }
    }

    taxableSubtotal = roundTo(totalExtractedNet, decimals);
    calculatedTaxes = inputTaxes.map((t) => ({
      ...t,
      amount: roundTo(taxAccum.get(t.id) ?? 0, decimals),
    }));
    totalTaxAmount = roundTo(
      calculatedTaxes.reduce((s, t) => s + t.amount, 0),
      decimals
    );

    const total = roundTo(
      Math.max(0, subtotal - discountAmount + safeShipping + safeLateFee),
      decimals
    );
    const nonTaxableNet = lineBases
      .filter((l) => !l.isTaxable)
      .reduce((s, l) => s + l.afterDiscount, 0);
    const netForWithholding = roundTo(totalExtractedNet + nonTaxableNet, decimals);
    const withholdingAmount =
      safeWithholdingRate > 0
        ? roundTo(netForWithholding * (safeWithholdingRate / 100), decimals)
        : 0;
    const payableAfterWht = roundTo(Math.max(0, total - withholdingAmount), decimals);
    const balanceDue = roundTo(Math.max(0, payableAfterWht - safePaid), decimals);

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
      taxMode,
      roundingMode,
      reverseCharge: false,
      withholdingRate: safeWithholdingRate,
      withholdingAmount,
      lateFee: safeLateFee,
      taxableSubtotal,
      taxTotal: totalTaxAmount,
    };
  }

  // Tax-exclusive mode
  const rawTaxableSum = lineBases
    .filter((l) => l.isTaxable)
    .reduce((s, l) => s + l.afterDiscount, 0);
  taxableSubtotal = roundTo(Math.max(0, rawTaxableSum), decimals);

  // If items have explicit per-line tax rates and there is at least one tax row,
  // compute primary tax bucket using per-line overrides while preserving extra compound/secondary rows.
  const nonCompoundTaxes = inputTaxes.filter((t) => !t.isCompound);
  const compoundTaxes = inputTaxes.filter((t) => Boolean(t.isCompound));

  const nonCompoundResults: TaxItem[] = nonCompoundTaxes.map((tax, idx) => {
    const useOverride = idx === 0 && hasLineRateOverrides;
    if (roundingMode === 'per-line' || useOverride) {
      const summed = lineBases.reduce((acc, lb) => {
        if (!lb.isTaxable) return acc;
        const effRate =
          useOverride && typeof lb.item.taxRate === 'number'
            ? Math.max(0, lb.item.taxRate)
            : Math.max(0, tax.rate || 0);
        const lineTax = lb.afterDiscount * (effRate / 100);
        return acc + (roundingMode === 'per-line' ? roundTo(lineTax, decimals) : lineTax);
      }, 0);
      return {
        ...tax,
        amount: roundTo(summed, decimals),
      };
    }

    const rate = Math.max(0, tax.rate || 0);
    return {
      ...tax,
      amount: roundTo(rawTaxableSum * (rate / 100), decimals),
    };
  });

  // If items carry per-line rates even when inputTaxes is empty, synthesize a Tax row?
  // Only calculate against inputTaxes; if inputTaxes has items and compoundTaxes exist, chain them:
  let runningCompoundBase =
    rawTaxableSum + nonCompoundResults.reduce((s, t) => s + t.amount, 0);

  const compoundResults: TaxItem[] = compoundTaxes.map((tax) => {
    const rate = Math.max(0, tax.rate || 0);
    const amount = roundTo(runningCompoundBase * (rate / 100), decimals);
    runningCompoundBase += amount;
    return {
      ...tax,
      amount,
    };
  });

  // Preserve original tax row order
  const resultById = new Map<string, TaxItem>();
  for (const r of [...nonCompoundResults, ...compoundResults]) {
    resultById.set(r.id, r);
  }
  calculatedTaxes = inputTaxes.map((t) => resultById.get(t.id) ?? { ...t, amount: 0 });

  totalTaxAmount = roundTo(
    calculatedTaxes.reduce((sum, t) => sum + t.amount, 0),
    decimals
  );

  const total = roundTo(
    Math.max(0, subtotal - discountAmount + totalTaxAmount + safeShipping + safeLateFee),
    decimals
  );
  const netForWithholding = Math.max(0, subtotal - discountAmount);
  const withholdingAmount =
    safeWithholdingRate > 0
      ? roundTo(netForWithholding * (safeWithholdingRate / 100), decimals)
      : 0;
  const payableAfterWht = roundTo(Math.max(0, total - withholdingAmount), decimals);
  const balanceDue = roundTo(Math.max(0, payableAfterWht - safePaid), decimals);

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
    taxMode,
    roundingMode,
    reverseCharge: false,
    withholdingRate: safeWithholdingRate,
    withholdingAmount,
    lateFee: safeLateFee,
    taxableSubtotal,
    taxTotal: totalTaxAmount,
  };
}

export function computeSingleLineTaxPreview(
  item: LineItem,
  taxes: TaxItem[],
  taxMode: TaxMode,
  currencyCode?: string
): number {
  const decimals = getCurrencyDecimals(currencyCode);
  const rate = getEffectiveLineRate(item, taxes, true);
  if (rate <= 0) return 0;
  if (taxMode === 'inclusive') {
    const net = item.amount / (1 + rate / 100);
    return roundTo(item.amount - net, decimals);
  }
  return roundTo(item.amount * (rate / 100), decimals);
}

export function formatMoney(amount: number, currencyCode: string): string {
  const currency = getCurrency(currencyCode);
  const numericAmount = typeof amount === 'number' ? amount : Number(amount);
  const raw = !Number.isFinite(numericAmount) ? 0 : numericAmount;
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
