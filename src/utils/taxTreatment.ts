import type {
  QuoteData,
  SupplyScope,
  TaxItem,
  TaxRulesSnapshot,
  TaxTreatment,
} from '../types/quote';
import type { CountryProfile } from '../data/countries/types';
import { EU_MEMBER_CODES } from '../data/countries/iso3166';
import { buildIndiaGstRows } from './taxEngine';

export interface CrossBorderResolutionInput {
  sellerCountryCode: string;
  sellerSubRegionCode?: string;
  clientCountryCode?: string;
  placeOfSupplyCode?: string;
  supplyScope?: SupplyScope;
  requestedTreatment?: TaxTreatment;
  sellerProfile: CountryProfile;
  baseDomesticTaxes: Array<{ name: string; rate: number; isCompound?: boolean }>;
}

export interface CrossBorderResolutionResult {
  taxTreatment: TaxTreatment;
  effectiveTaxes: TaxItem[];
  reverseCharge: boolean;
  supplyScope?: SupplyScope;
  treatmentNote?: string;
}

/**
 * Pure tax-treatment resolver using seller country, client country, and place of supply.
 * - Domestic: applies domestic / state / India intra-vs-inter GST rules.
 * - Cross-border / Export: asks user to choose (`needs-user-choice`) unless user explicitly picked
 *   export zero-rate (0%), reverse charge (0%), or seller domestic tax — never silently assumes zero-rate.
 */
export function resolveCrossBorderTreatment(
  input: CrossBorderResolutionInput
): CrossBorderResolutionResult {
  const seller = (input.sellerCountryCode || 'GENERIC').trim().toUpperCase();
  const client = (input.clientCountryCode || seller).trim().toUpperCase();
  const isDomestic = !input.clientCountryCode || seller === client || client === 'GENERIC';

  if (isDomestic) {
    let supplyScope: SupplyScope | undefined = input.supplyScope;
    let rawTaxes = input.baseDomesticTaxes;

    if (seller === 'IN' && input.sellerProfile.supportsSupplyScope) {
      // Auto-derive intra vs inter if placeOfSupplyCode differs from sellerSubRegionCode
      if (
        input.placeOfSupplyCode &&
        input.sellerSubRegionCode &&
        input.placeOfSupplyCode.startsWith('IN-') &&
        input.sellerSubRegionCode.startsWith('IN-')
      ) {
        supplyScope = input.placeOfSupplyCode === input.sellerSubRegionCode ? 'intra' : 'inter';
      }
      const effectiveScope: SupplyScope = supplyScope === 'inter' ? 'inter' : 'intra';
      supplyScope = effectiveScope;
      const hasKnownRates =
        rawTaxes.length > 0 &&
        rawTaxes.every((t) => typeof t.rate === 'number' && Number.isFinite(t.rate));
      if (hasKnownRates) {
        const combinedRate = rawTaxes.reduce((sum, t) => sum + t.rate, 0);
        rawTaxes = buildIndiaGstRows(combinedRate, effectiveScope).map((t) => ({
          name: t.name,
          rate: t.rate,
        }));
      } else {
        rawTaxes = [];
      }
    } else if (seller === 'CA' && input.placeOfSupplyCode) {
      const clientProv = input.sellerProfile.subRegions?.find(
        (sr) => sr.code === input.placeOfSupplyCode
      );
      if (clientProv) {
        rawTaxes = clientProv.taxes;
      }
    } else if (
      seller === 'US' &&
      input.placeOfSupplyCode &&
      input.sellerSubRegionCode &&
      input.placeOfSupplyCode !== input.sellerSubRegionCode
    ) {
      // Out-of-state US sale: check nexus locally, default 0%
      rawTaxes = [{ name: 'Out-of-state Sales Tax (Check Nexus)', rate: 0 }];
    }

    return {
      taxTreatment: 'domestic',
      effectiveTaxes: rawTaxes.map((t, idx) => ({
        id: `tax-${seller.toLowerCase()}-${idx + 1}`,
        name: t.name,
        rate: t.rate,
        amount: 0,
        isCompound: Boolean(t.isCompound),
      })),
      reverseCharge: false,
      supplyScope,
    };
  }

  const bothEu =
    EU_MEMBER_CODES.has(seller) && (client === 'EU_B2B' || EU_MEMBER_CODES.has(client));
  const chosen = input.requestedTreatment;

  if (chosen === 'intra-eu-reverse-charge' || chosen === 'cross-border-reverse-charge') {
    return {
      taxTreatment: bothEu ? 'intra-eu-reverse-charge' : 'cross-border-reverse-charge',
      effectiveTaxes: [
        {
          id: `tax-${seller.toLowerCase()}-rc`,
          name: bothEu ? 'Intra-EU Reverse Charge (0%)' : 'Reverse Charge (0%)',
          rate: 0,
          amount: 0,
        },
      ],
      reverseCharge: true,
      treatmentNote: bothEu
        ? 'Intra-EU B2B reverse charge — recipient accounts for VAT (EU VAT Directive Art. 196 / 138).'
        : input.sellerProfile.reverseChargeWording || 'Reverse charge — recipient accounts for VAT/GST locally.',
    };
  }

  if (chosen === 'cross-border-export-zero-rated') {
    return {
      taxTreatment: 'cross-border-export-zero-rated',
      effectiveTaxes: [
        {
          id: `tax-${seller.toLowerCase()}-export`,
          name: 'Export Zero-Rated (0%)',
          rate: 0,
          amount: 0,
        },
      ],
      reverseCharge: false,
      treatmentNote:
        'Cross-border export zero-rated (0%) — confirm export proof / statutory conditions locally.',
    };
  }

  if (chosen === 'cross-border-seller-tax') {
    return {
      taxTreatment: 'cross-border-seller-tax',
      effectiveTaxes: input.baseDomesticTaxes.map((t, idx) => ({
        id: `tax-${seller.toLowerCase()}-${idx + 1}`,
        name: t.name,
        rate: t.rate,
        amount: 0,
        isCompound: Boolean(t.isCompound),
      })),
      reverseCharge: false,
      treatmentNote: `Seller domestic rate charged on cross-border supply (${seller} → ${client}). Verify destination/OSS rules locally.`,
    };
  }

  // Seller !== Client and user hasn't picked a cross-border treatment yet:
  // Ask the user rather than silently zero-rating or assuming.
  return {
    taxTreatment: 'needs-user-choice',
    effectiveTaxes: input.baseDomesticTaxes.map((t, idx) => ({
      id: `tax-${seller.toLowerCase()}-${idx + 1}`,
      name: t.name,
      rate: t.rate,
      amount: 0,
      isCompound: Boolean(t.isCompound),
    })),
    reverseCharge: false,
    treatmentNote: bothEu
      ? `Cross-border EU supply (${seller} → ${client}): choose Intra-EU B2B Reverse Charge (0%) or local/OSS VAT.`
      : `Cross-border supply (${seller} → ${client}): choose Export Zero-Rated (0%), Reverse Charge, or Domestic Tax — verify goods/services rules locally.`,
  };
}

/**
 * Builds an immutable snapshot of active rules and rates on a saved document
 * so future profile updates never alter saved quotes/invoices.
 */
export function buildTaxRulesSnapshot(
  quote: QuoteData,
  profile: CountryProfile
): TaxRulesSnapshot {
  const seller = (quote.countryCode || profile.code).toUpperCase();
  const client = (quote.clientCountryCode || seller).toUpperCase();
  const taxMode = quote.financials.taxMode === 'inclusive' ? 'inclusive' : 'exclusive';
  const roundingMode = quote.financials.roundingMode === 'per-line' ? 'per-line' : 'per-invoice';

  return {
    snapshotVersion: 1,
    capturedAt: new Date().toISOString(),
    sellerCountryCode: seller,
    sellerSubRegionCode: quote.subRegionCode,
    clientCountryCode: client,
    placeOfSupplyCode: quote.placeOfSupplyCode,
    taxTreatment: quote.taxTreatment || (seller === client ? 'domestic' : 'needs-user-choice'),
    countryStatus: profile.status,
    taxSystemName: profile.taxSystemName,
    sourceName: profile.sourceName,
    sourceUrl: profile.sourceUrl,
    lastVerified: profile.lastVerified,
    effectiveFrom: profile.effectiveFrom,
    eInvoicingMandatory: profile.eInvoicingMandatory,
    eInvoicingNote: profile.eInvoicingNote,
    taxMode,
    roundingMode,
    reverseCharge: Boolean(quote.financials.reverseCharge),
    taxesApplied: (quote.financials.taxes || []).map((t) => ({
      name: t.name,
      rate: t.rate,
      isCompound: Boolean(t.isCompound),
    })),
  };
}

const VALID_INDIA_GST_STATE_CODES = new Set([
  '01', '02', '03', '04', '05', '06', '07', '08', '09', '10',
  '11', '12', '13', '14', '15', '16', '17', '18', '19', '20',
  '21', '22', '23', '24', '26', '27', '29', '30', '31', '32',
  '33', '34', '35', '36', '37', '38', '97',
]);

/**
 * Extracts official 2-digit CBIC India GST state/UT sub-region code (e.g. `IN-27`)
 * from a GSTIN prefix without eagerly importing the full India country profile bundle.
 */
export function resolveIndiaSubRegionFromGstin(gstin: string | undefined): string | null {
  const clean = (gstin || '').trim();
  if (!/^\d{2}/.test(clean)) return null;
  const prefix = clean.slice(0, 2);
  return VALID_INDIA_GST_STATE_CODES.has(prefix) ? `IN-${prefix}` : null;
}
