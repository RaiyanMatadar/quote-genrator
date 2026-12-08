import currencyCodesData from 'currency-codes';
import countryToCurrency from 'country-to-currency';

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  symbolPosition: 'prefix' | 'suffix';
  decimalPlaces: number;
  locale: string;
  isRtl?: boolean;
  countries: string[];
  searchText: string;
}

export const POPULAR_CURRENCIES: string[] = [
  'USD',
  'EUR',
  'GBP',
  'INR',
  'CAD',
  'AUD',
  'JPY',
  'CHF',
  'AED',
  'SAR',
  'ZAR',
  'SGD',
  'CNY',
];

// Non-circulating ISO 4217 codes (precious metals, bond units, funds, test/no-currency codes)
const NON_CIRCULATING_CODES = new Set([
  'XAG',
  'XAU',
  'XBA',
  'XBB',
  'XBC',
  'XBD',
  'XDR',
  'XPD',
  'XPT',
  'XSU',
  'XTS',
  'XUA',
  'XXX',
  'BOV',
  'CHE',
  'CHW',
  'CLF',
  'COU',
  'MXV',
  'USN',
  'UYI',
  'UYW',
  'CUC',
  'SVC',
]);

// Canonical home country for multi-country or widely shared currencies
const CANONICAL_COUNTRY: Record<string, string> = {
  USD: 'US',
  EUR: 'IE',
  GBP: 'GB',
  AUD: 'AU',
  NZD: 'NZ',
  CHF: 'CH',
  INR: 'IN',
  ZAR: 'ZA',
  AED: 'AE',
  SAR: 'SA',
  CAD: 'CA',
  JPY: 'JP',
  CNY: 'CN',
  SGD: 'SG',
  HKD: 'HK',
  XOF: 'SN',
  XAF: 'CM',
  XCD: 'AG',
  XPF: 'PF',
  DKK: 'DK',
  NOK: 'NO',
  MAD: 'MA',
  ILS: 'IL',
  RUB: 'RU',
  TRY: 'TR',
  ANG: 'CW',
  XCG: 'CW',
};

// Formatting locales chosen for accurate symbols, separators, and Western/Latin digits (-u-nu-latn)
const LOCALE_OVERRIDES: Record<string, string> = {
  AED: 'ar-AE-u-nu-latn',
  SAR: 'ar-SA-u-nu-latn',
  QAR: 'ar-QA-u-nu-latn',
  KWD: 'ar-KW-u-nu-latn',
  OMR: 'ar-OM-u-nu-latn',
  BHD: 'ar-BH-u-nu-latn',
  JOD: 'ar-JO-u-nu-latn',
  TND: 'ar-TN-u-nu-latn',
  IQD: 'ar-IQ-u-nu-latn',
  DZD: 'ar-DZ-u-nu-latn',
  LYD: 'ar-LY-u-nu-latn',
  MAD: 'ar-MA-u-nu-latn',
  SDG: 'ar-SD-u-nu-latn',
  YER: 'ar-YE-u-nu-latn',
  LBP: 'ar-LB-u-nu-latn',
  SYP: 'ar-SY-u-nu-latn',
  EGP: 'ar-EG-u-nu-latn',
  MRU: 'ar-MR-u-nu-latn',
  IRR: 'fa-IR-u-nu-latn',
  AFN: 'fa-AF-u-nu-latn',
  CHF: 'de-CH',
  BRL: 'pt-BR',
  PLN: 'pl-PL',
  SEK: 'sv-SE',
  NOK: 'nb-NO',
  DKK: 'da-DK',
  CZK: 'cs-CZ',
  HUF: 'hu-HU',
  TRY: 'tr-TR',
  RON: 'ro-RO',
  BGN: 'bg-BG',
  ISK: 'is-IS',
  RUB: 'ru-RU',
  UAH: 'uk-UA',
  ILS: 'he-IL',
  KRW: 'ko-KR',
  THB: 'th-TH',
  VND: 'vi-VN',
  IDR: 'id-ID',
  CNY: 'zh-CN',
  TWD: 'zh-TW',
  KES: 'sw-KE',
  TZS: 'sw-TZ',
  PEN: 'es-PE',
  PAB: 'es-PA',
  VES: 'es-VE',
  MXN: 'es-MX',
  ARS: 'es-AR',
  CLP: 'es-CL',
  COP: 'es-CO',
  UYU: 'es-UY',
  ALL: 'sq-AL',
  RSD: 'sr-Latn-RS',
  MKD: 'mk-MK',
  BYN: 'be-BY',
  MDL: 'ro-MD',
  UZS: 'uz-Latn-UZ',
  ETB: 'am-ET',
  KZT: 'kk-KZ',
  GEL: 'ka-GE',
  AMD: 'hy-AM',
  AZN: 'az-Latn-AZ',
  MNT: 'mn-MN',
  KHR: 'km-KH-u-nu-latn',
  LAK: 'lo-LA-u-nu-latn',
  MMK: 'my-MM-u-nu-latn',
  NPR: 'ne-NP-u-nu-latn',
  LKR: 'si-LK',
  XOF: 'fr-SN',
  XAF: 'fr-CM',
  XPF: 'fr-PF',
};

const RTL_CURRENCY_CODES = new Set([
  'AED',
  'SAR',
  'QAR',
  'KWD',
  'OMR',
  'BHD',
  'JOD',
  'TND',
  'IQD',
  'DZD',
  'LYD',
  'MAD',
  'SDG',
  'YER',
  'LBP',
  'SYP',
  'EGP',
  'MRU',
  'IRR',
  'AFN',
  'ILS',
]);

const SYMBOL_OVERRIDES: Record<string, string> = {
  AED: 'د.إ',
  SAR: 'ر.س',
  QAR: 'ر.ق',
  KWD: 'د.ك',
  OMR: 'ر.ع',
  BHD: 'د.ب',
  JOD: 'د.أ',
  TND: 'د.ت',
  IQD: 'د.ع',
  DZD: 'د.ج',
  LYD: 'د.ل',
  MAD: 'د.م',
  YER: 'ر.ي',
  SDG: 'ج.س',
  XCG: 'Cg',
};

const EXTRA_SEARCH_ALIASES: Record<string, string> = {
  PKR: '₨ rs rupee',
  INR: '₹ rs rupee',
  AED: 'د.إ aed dirham uae dubai',
  SAR: 'ر.س sar riyal saudi',
  ZAR: 'r rand south africa',
  EUR: '€ euro europe',
  GBP: '£ pound sterling uk britain',
  USD: '$ dollar us usa america',
  JPY: '¥ ￥ yen japan',
  CNY: '¥ ￥ yuan rmb renminbi china',
  CHF: 'chf franc swiss switzerland',
  BDT: '৳ taka bangladesh',
};

const CURRENCY_TO_PRIMARY_COUNTRY: Record<string, string> = { ...CANONICAL_COUNTRY };
for (const [country, currency] of Object.entries(countryToCurrency)) {
  if (typeof currency === 'string' && !CURRENCY_TO_PRIMARY_COUNTRY[currency]) {
    CURRENCY_TO_PRIMARY_COUNTRY[currency] = country;
  }
}

const currencyDisplayNames = (() => {
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      return new Intl.DisplayNames(['en'], { type: 'currency' });
    }
  } catch {
    // Ignore if Intl.DisplayNames is unavailable
  }
  return null;
})();

function deriveCurrencyMetadata(
  code: string,
  isoName: string,
  digits: number,
  countries: string[]
): Currency {
  const upperCode = code.toUpperCase();
  const primaryCountry = CURRENCY_TO_PRIMARY_COUNTRY[upperCode];
  const locale =
    LOCALE_OVERRIDES[upperCode] ||
    (primaryCountry ? `en-${primaryCountry}-u-nu-latn` : 'en-US');

  let friendlyName = isoName.trim();
  try {
    const intlName = currencyDisplayNames?.of(upperCode);
    if (intlName && intlName.toUpperCase() !== upperCode) {
      friendlyName = intlName;
    }
  } catch {
    // Keep ISO name fallback
  }

  let symbol = SYMBOL_OVERRIDES[upperCode] || upperCode;
  let symbolPosition: 'prefix' | 'suffix' = 'prefix';

  try {
    const nf = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: upperCode,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    const parts = nf.formatToParts(1234.56);
    const currencyPartIdx = parts.findIndex((p) => p.type === 'currency');
    const numberPartIdx = parts.findIndex((p) => p.type === 'integer');
    if (currencyPartIdx !== -1) {
      if (!SYMBOL_OVERRIDES[upperCode]) {
        const extracted = parts[currencyPartIdx].value.trim();
        if (extracted) {
          symbol = extracted;
        }
      }
      if (numberPartIdx !== -1 && currencyPartIdx > numberPartIdx) {
        symbolPosition = 'suffix';
      }
    }
  } catch {
    // Keep fallback symbol & prefix position
  }

  const cleanCountries = (countries || []).map((c) => c.trim()).filter(Boolean);
  const aliasExtra = EXTRA_SEARCH_ALIASES[upperCode] || '';
  const searchText = [
    upperCode,
    friendlyName,
    isoName,
    symbol,
    aliasExtra,
    ...cleanCountries,
  ]
    .join(' ')
    .toLowerCase();

  return {
    code: upperCode,
    name: friendlyName,
    symbol,
    symbolPosition,
    decimalPlaces: Number.isFinite(digits) ? digits : 2,
    locale,
    isRtl: RTL_CURRENCY_CODES.has(upperCode),
    countries: cleanCountries,
    searchText,
  };
}

function buildAllCurrencies(): Currency[] {
  const rawRecords = Array.isArray(currencyCodesData?.data) ? currencyCodesData.data : [];
  const byCode = new Map<string, Currency>();

  for (const record of rawRecords) {
    const upperCode = record.code?.trim().toUpperCase();
    if (!upperCode || NON_CIRCULATING_CODES.has(upperCode)) continue;
    if (byCode.has(upperCode)) continue;
    byCode.set(
      upperCode,
      deriveCurrencyMetadata(upperCode, record.currency, record.digits, record.countries)
    );
  }

  // Ensure Caribbean Guilder (XCG, adopted by CW & SX in 2025) is present
  if (!byCode.has('XCG')) {
    byCode.set(
      'XCG',
      deriveCurrencyMetadata('XCG', 'Caribbean Guilder', 2, [
        'Curaçao',
        'Sint Maarten (Dutch Part)',
      ])
    );
  }

  return Array.from(byCode.values()).sort((a, b) => a.code.localeCompare(b.code));
}

export const ALL_CURRENCIES: Currency[] = buildAllCurrencies();

const CURRENCY_MAP = new Map<string, Currency>(
  ALL_CURRENCIES.map((c) => [c.code.toUpperCase(), c])
);

export function isSupportedCurrency(code: string | null | undefined): boolean {
  if (!code) return false;
  return CURRENCY_MAP.has(code.trim().toUpperCase());
}

export function getCurrency(code: string): Currency {
  const upper = (code || '').trim().toUpperCase();
  const found = CURRENCY_MAP.get(upper);
  if (found) return found;
  const fallback = upper || 'USD';
  return {
    code: fallback,
    name: fallback,
    symbol: fallback,
    symbolPosition: 'prefix',
    decimalPlaces: 2,
    locale: 'en-US',
    countries: [],
    searchText: fallback.toLowerCase(),
  };
}
