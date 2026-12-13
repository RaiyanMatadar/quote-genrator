import { COUNTRY_TO_CURRENCY } from '../countryCurrencies';
import type { DateFormatStyle, PaperSize } from '../../types/quote';

/**
 * All 249 officially assigned ISO 3166-1 alpha-2 country & territory codes,
 * plus user-assigned XK (Kosovo).
 */
export const ISO_3166_1_CODES: readonly string[] = [
  'AD', 'AE', 'AF', 'AG', 'AI', 'AL', 'AM', 'AO', 'AQ', 'AR', 'AS', 'AT', 'AU', 'AW', 'AX', 'AZ',
  'BA', 'BB', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BJ', 'BL', 'BM', 'BN', 'BO', 'BQ', 'BR', 'BS',
  'BT', 'BV', 'BW', 'BY', 'BZ', 'CA', 'CC', 'CD', 'CF', 'CG', 'CH', 'CI', 'CK', 'CL', 'CM', 'CN',
  'CO', 'CR', 'CU', 'CV', 'CW', 'CX', 'CY', 'CZ', 'DE', 'DJ', 'DK', 'DM', 'DO', 'DZ', 'EC', 'EE',
  'EG', 'EH', 'ER', 'ES', 'ET', 'FI', 'FJ', 'FK', 'FM', 'FO', 'FR', 'GA', 'GB', 'GD', 'GE', 'GF',
  'GG', 'GH', 'GI', 'GL', 'GM', 'GN', 'GP', 'GQ', 'GR', 'GS', 'GT', 'GU', 'GW', 'GY', 'HK', 'HM',
  'HN', 'HR', 'HT', 'HU', 'ID', 'IE', 'IL', 'IM', 'IN', 'IO', 'IQ', 'IR', 'IS', 'IT', 'JE', 'JM',
  'JO', 'JP', 'KE', 'KG', 'KH', 'KI', 'KM', 'KN', 'KP', 'KR', 'KW', 'KY', 'KZ', 'LA', 'LB', 'LC',
  'LI', 'LK', 'LR', 'LS', 'LT', 'LU', 'LV', 'LY', 'MA', 'MC', 'MD', 'ME', 'MF', 'MG', 'MH', 'MK',
  'ML', 'MM', 'MN', 'MO', 'MP', 'MQ', 'MR', 'MS', 'MT', 'MU', 'MV', 'MW', 'MX', 'MY', 'MZ', 'NA',
  'NC', 'NE', 'NF', 'NG', 'NI', 'NL', 'NO', 'NP', 'NR', 'NU', 'NZ', 'OM', 'PA', 'PE', 'PF', 'PG',
  'PH', 'PK', 'PL', 'PM', 'PN', 'PR', 'PS', 'PT', 'PW', 'PY', 'QA', 'RE', 'RO', 'RS', 'RU', 'RW',
  'SA', 'SB', 'SC', 'SD', 'SE', 'SG', 'SH', 'SI', 'SJ', 'SK', 'SL', 'SM', 'SN', 'SO', 'SR', 'SS',
  'ST', 'SV', 'SX', 'SY', 'SZ', 'TC', 'TD', 'TF', 'TG', 'TH', 'TJ', 'TK', 'TL', 'TM', 'TN', 'TO',
  'TR', 'TT', 'TV', 'TW', 'TZ', 'UA', 'UG', 'UM', 'US', 'UY', 'UZ', 'VA', 'VC', 'VE', 'VG', 'VI',
  'VN', 'VU', 'WF', 'WS', 'YE', 'YT', 'ZA', 'ZM', 'ZW',
];

export const ALL_SUPPORTED_REGION_CODES: readonly string[] = [
  ...ISO_3166_1_CODES,
  'XK',
];

export const EU_MEMBER_CODES = new Set<string>([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
  'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
  'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
]);

// Countries & territories where US Letter is the primary business paper size
const LETTER_PAPER_COUNTRIES = new Set<string>([
  'US', 'CA', 'MX', 'BZ', 'CR', 'DO', 'GT', 'HN', 'NI', 'PA', 'PR', 'SV', 'PH', 'CO', 'CL', 'VE',
]);

// Countries where MM/DD/YYYY is the common commercial date order
const MDY_DATE_COUNTRIES = new Set<string>([
  'US', 'AS', 'GU', 'MP', 'PR', 'UM', 'VI', 'FM', 'MH', 'PW', 'PH', 'PA',
]);

// Countries where YYYY-MM-DD (ISO order) is standard commercial usage
const YMD_DATE_COUNTRIES = new Set<string>([
  'CA', 'CN', 'JP', 'KR', 'TW', 'HU', 'LT', 'SE', 'ZA', 'MN', 'KP', 'BT',
]);

const CURRENCY_OVERRIDES: Record<string, string> = {
  CW: 'XCG',
  SX: 'XCG',
  XK: 'EUR',
  PS: 'ILS',
  AQ: 'USD',
  GS: 'GBP',
  HM: 'AUD',
  TF: 'EUR',
  PN: 'NZD',
};

const displayNamesCache = new Map<string, Intl.DisplayNames>();

function getRegionDisplayNames(locale: string): Intl.DisplayNames | null {
  const key = locale || 'en';
  let instance = displayNamesCache.get(key);
  if (!instance && typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
    try {
      instance = new Intl.DisplayNames([key, 'en'], { type: 'region' });
      displayNamesCache.set(key, instance);
    } catch {
      return null;
    }
  }
  return instance ?? null;
}

export function getCountryDisplayName(code: string, locale: string = 'en'): string {
  const upper = code.trim().toUpperCase();
  if (upper === 'GENERIC') return 'Generic / Other';
  const dn = getRegionDisplayNames(locale);
  if (dn) {
    try {
      const label = dn.of(upper);
      if (label && label !== upper && label !== 'Unknown Region') {
        return label;
      }
    } catch {
      // Fallback to code
    }
  }
  return upper;
}

export function getCurrencyForIsoCountry(code: string): string {
  const upper = code.trim().toUpperCase();
  if (CURRENCY_OVERRIDES[upper]) return CURRENCY_OVERRIDES[upper];
  const fromPkg = COUNTRY_TO_CURRENCY[upper];
  if (typeof fromPkg === 'string' && fromPkg.length === 3) {
    return fromPkg.toUpperCase();
  }
  return 'USD';
}

export function getRegionalLayoutDefaults(code: string): {
  paperSize: PaperSize;
  dateFormat: DateFormatStyle;
  addressHint: string;
} {
  const upper = code.trim().toUpperCase();
  const paperSize: PaperSize = LETTER_PAPER_COUNTRIES.has(upper) ? 'letter' : 'a4';
  const dateFormat: DateFormatStyle = MDY_DATE_COUNTRIES.has(upper)
    ? 'MM/DD/YYYY'
    : YMD_DATE_COUNTRIES.has(upper)
      ? 'YYYY-MM-DD'
      : 'DD/MM/YYYY';
  return {
    paperSize,
    dateFormat,
    addressHint: `Street, City, Postal Code, ${getCountryDisplayName(upper)}`,
  };
}
