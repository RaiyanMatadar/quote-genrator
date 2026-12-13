import type { Financials, LineItem, TaxItem } from '../types/quote';
import {
  calculateFinancials,
  calculateLineAmount,
  formatMoney,
  getCurrencyDecimals,
  roundTo,
} from './taxEngine';
import type { TaxEngineOptions } from './taxEngine';

export {
  calculateLineAmount,
  formatMoney,
  getCurrencyDecimals,
  roundTo,
};

export function computeFinancials(
  items: LineItem[],
  discountType: 'percentage' | 'fixed',
  discountValue: number,
  taxes: TaxItem[],
  shipping: number,
  amountPaid: number,
  currencyCode?: string,
  options?: TaxEngineOptions
): Financials {
  return calculateFinancials(
    items,
    discountType,
    discountValue,
    taxes,
    shipping,
    amountPaid,
    currencyCode,
    options
  );
}
