export interface Currency {
  code: string;
  name: string;
  symbol: string;
  symbolPosition: 'prefix' | 'suffix';
  decimalPlaces: number;
  locale: string;
}

export const POPULAR_CURRENCIES = [
  'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'INR', 'CHF', 'SGD', 'AED', 'CNY'
];

export const ALL_CURRENCIES: Currency[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-US' },
  { code: 'EUR', name: 'Euro', symbol: '€', symbolPosition: 'suffix', decimalPlaces: 2, locale: 'en-IE' },
  { code: 'GBP', name: 'British Pound', symbol: '£', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-GB' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-CA' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'AU$', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-AU' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', symbolPosition: 'prefix', decimalPlaces: 0, locale: 'ja-JP' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-IN' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-US' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'SG$', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-SG' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-AE' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'zh-CN' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-US' },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'MX$', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'es-MX' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', symbolPosition: 'suffix', decimalPlaces: 2, locale: 'en-US' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', symbolPosition: 'suffix', decimalPlaces: 2, locale: 'en-US' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', symbolPosition: 'suffix', decimalPlaces: 2, locale: 'en-US' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-NZ' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-ZA' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-US' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-US' },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', symbolPosition: 'suffix', decimalPlaces: 2, locale: 'en-US' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', symbolPosition: 'prefix', decimalPlaces: 0, locale: 'ko-KR' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-HK' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-MY' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'th-TH' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', symbolPosition: 'prefix', decimalPlaces: 0, locale: 'en-US' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-PH' },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', symbolPosition: 'suffix', decimalPlaces: 0, locale: 'en-US' },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč', symbolPosition: 'suffix', decimalPlaces: 2, locale: 'en-US' },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', symbolPosition: 'suffix', decimalPlaces: 0, locale: 'en-US' },
  { code: 'ILS', name: 'Israeli New Shekel', symbol: '₪', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'he-IL' },
  { code: 'CLP', name: 'Chilean Peso', symbol: 'CLP$', symbolPosition: 'prefix', decimalPlaces: 0, locale: 'en-US' },
  { code: 'COP', name: 'Colombian Peso', symbol: 'COL$', symbolPosition: 'prefix', decimalPlaces: 0, locale: 'en-US' },
  { code: 'EGP', name: 'Egyptian Pound', symbol: 'E£', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-EG' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-NG' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-PK' },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-US' },
  { code: 'QAR', name: 'Qatari Riyal', symbol: 'QR', symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-QA' },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'KD', symbolPosition: 'prefix', decimalPlaces: 3, locale: 'en-KW' },
  { code: 'OMR', name: 'Omani Rial', symbol: 'OMR', symbolPosition: 'prefix', decimalPlaces: 3, locale: 'en-OM' }
];

export function getCurrency(code: string): Currency {
  const found = ALL_CURRENCIES.find(c => c.code.toUpperCase() === code.toUpperCase());
  return found || { code, name: code, symbol: code, symbolPosition: 'prefix', decimalPlaces: 2, locale: 'en-US' };
}
