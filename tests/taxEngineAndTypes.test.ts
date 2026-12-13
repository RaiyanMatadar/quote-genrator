import { describe, expect, it } from 'vitest';
import type { LineItem, QuoteData } from '../src/types/quote';
import {
  buildIndiaGstRows,
  calculateFinancials,
  calculateLineAmount,
  roundTo,
} from '../src/utils/taxEngine';
import {
  ALL_DOCUMENT_TYPES,
  DOCUMENT_TYPE_REGISTRY,
  isValidDocumentType,
} from '../src/data/documentTypes';
import { CATALOG_ITEMS, resolveCatalogHref } from '../src/data/catalog';
import { QUICK_STARTS, resolveQuickStartHref } from '../src/data/quickStarts';
import {
  getHiddenSpecificFieldsOnSwitch,
  switchQuoteDocumentType,
} from '../src/utils/documentMode';
import { createDefaultQuote, migrateLoadedQuote } from '../src/utils/storage';
import {
  COUNTRY_SUMMARIES,
  detectCountryFromLocaleAndTimezone,
  loadCountryProfile,
} from '../src/data/countries/index';
import { validateSoftTaxId } from '../src/data/countries/types';

function makeItem(
  id: string,
  rate: number,
  quantity = 1,
  opts: Partial<LineItem> = {}
): LineItem {
  return {
    id,
    description: `Item ${id}`,
    details: '',
    quantity,
    unit: 'hrs',
    rate,
    amount: calculateLineAmount(quantity, rate),
    isTaxable: true,
    ...opts,
  };
}

describe('Tax & Totals Engine', () => {
  it('applies discount before tax proportionally across taxable lines', () => {
    const items = [makeItem('1', 100, 1), makeItem('2', 100, 1, { isTaxable: false })];
    const res = calculateFinancials(
      items,
      'percentage',
      10,
      [{ id: 't1', name: 'VAT', rate: 20, amount: 0 }],
      15,
      0,
      'USD'
    );
    expect(res.subtotal).toBe(200);
    expect(res.discountAmount).toBe(20);
    // Taxable item 100 receives 10% discount -> 90; 20% of 90 = 18
    expect(res.taxableSubtotal).toBe(90);
    expect(res.taxes[0].amount).toBe(18);
    expect(res.total).toBe(213); // 200 - 20 + 18 + 15
    expect(res.balanceDue).toBe(213);
  });

  it('extracts ex-tax base cleanly in tax-inclusive mode', () => {
    const items = [makeItem('1', 120, 1)];
    const res = calculateFinancials(
      items,
      'percentage',
      0,
      [{ id: 'vat', name: 'VAT', rate: 20, amount: 0 }],
      0,
      0,
      'GBP',
      { taxMode: 'inclusive' }
    );
    expect(res.taxableSubtotal).toBe(100);
    expect(res.taxes[0].amount).toBe(20);
    expect(res.total).toBe(120);
  });

  it('distinguishes per-line vs per-invoice rounding on odd fractional taxes', () => {
    const items = [
      makeItem('1', 10.05, 1),
      makeItem('2', 10.05, 1),
      makeItem('3', 10.05, 1),
    ];
    const tax = [{ id: 't1', name: 'Sales Tax', rate: 8.25, amount: 0 }];
    const perLine = calculateFinancials(items, 'percentage', 0, tax, 0, 0, 'USD', {
      roundingMode: 'per-line',
    });
    const perInvoice = calculateFinancials(items, 'percentage', 0, tax, 0, 0, 'USD', {
      roundingMode: 'per-invoice',
    });
    // Per line: roundTo(10.05 * 0.0825, 2) = 0.83 * 3 = 2.49
    // Per invoice: roundTo(30.15 * 0.0825, 2) = roundTo(2.487375, 2) = 2.49; test 0.015 case:
    expect(perLine.taxes[0].amount).toBe(2.49);
    expect(perInvoice.taxes[0].amount).toBe(2.49);

    const splitItems = [makeItem('a', 1.07, 1), makeItem('b', 1.07, 1)];
    const splitRate = [{ id: 't', name: 'Tax', rate: 5, amount: 0 }];
    // 1.07 * 0.05 = 0.0535 -> per-line rounds each to 0.05 (sum 0.10)
    // 2.14 * 0.05 = 0.107 -> per-invoice rounds sum to 0.11
    const resLine = calculateFinancials(splitItems, 'percentage', 0, splitRate, 0, 0, 'USD', {
      roundingMode: 'per-line',
    });
    const resInv = calculateFinancials(splitItems, 'percentage', 0, splitRate, 0, 0, 'USD', {
      roundingMode: 'per-invoice',
    });
    expect(resLine.taxes[0].amount).toBe(0.1);
    expect(resInv.taxes[0].amount).toBe(0.11);
  });

  it('supports compound taxes (tax-on-tax)', () => {
    const items = [makeItem('1', 1000, 1)];
    const res = calculateFinancials(
      items,
      'percentage',
      0,
      [
        { id: 'gst', name: 'Federal Tax', rate: 5, amount: 0 },
        { id: 'pst', name: 'Compound Provincial Tax', rate: 10, amount: 0, isCompound: true },
      ],
      0,
      0,
      'CAD'
    );
    expect(res.taxes[0].amount).toBe(50);
    // Compound 10% applies on (1000 + 50) = 105
    expect(res.taxes[1].amount).toBe(105);
    expect(res.total).toBe(1155);
  });

  it('supports per-line tax rates and tax-exempt lines', () => {
    const items = [
      makeItem('std', 100, 1, { taxRate: 20 }),
      makeItem('red', 100, 1, { taxRate: 5 }),
      makeItem('ex', 100, 1, { taxExempt: true, taxRate: 20 }),
    ];
    const res = calculateFinancials(
      items,
      'percentage',
      0,
      [{ id: 'vat', name: 'VAT', rate: 20, amount: 0 }],
      0,
      0,
      'GBP'
    );
    expect(res.taxes[0].amount).toBe(25);
    expect(res.total).toBe(325);
  });

  it('zeros tax under reverse charge and deducts withholding tax from payable balance', () => {
    const items = [makeItem('1', 1000, 1)];
    const rc = calculateFinancials(
      items,
      'percentage',
      0,
      [{ id: 'vat', name: 'EU VAT', rate: 19, amount: 0 }],
      0,
      0,
      'EUR',
      { reverseCharge: true }
    );
    expect(rc.taxes[0].amount).toBe(0);
    expect(rc.total).toBe(1000);

    const wht = calculateFinancials(
      items,
      'percentage',
      0,
      buildIndiaGstRows(18, 'intra'),
      0,
      200,
      'INR',
      { withholdingRate: 10, lateFee: 50 }
    );
    expect(wht.taxes[0].amount).toBe(90); // CGST 9%
    expect(wht.taxes[1].amount).toBe(90); // SGST 9%
    expect(wht.total).toBe(1230); // 1000 + 180 GST + 50 late fee
    expect(wht.withholdingAmount).toBe(100); // 10% TDS of 1000 base
    expect(wht.balanceDue).toBe(930); // 1230 - 100 WHT - 200 paid
  });
});

describe('Document Type Registry & Legacy Compatibility', () => {
  it('covers all 11 document types, catalog items, and quick-starts with deep-link URLs', () => {
    for (const dt of ALL_DOCUMENT_TYPES) {
      expect(dt.previewVariant).toBeTruthy();
      expect(dt.totalsRows).toBeDefined();
      expect(dt.relations).toBeDefined();
      expect(dt.lineItemColumns).toBeDefined();
    }
    expect(ALL_DOCUMENT_TYPES).toHaveLength(11);
    for (const item of QUICK_STARTS) {
      expect(isValidDocumentType(item.documentType)).toBe(true);
      const href = resolveQuickStartHref(item);
      expect(href).toContain(`type=${item.documentType}`);
      expect(href).toContain('#editor');
    }
    for (const item of CATALOG_ITEMS) {
      expect(isValidDocumentType(item.editorType)).toBe(true);
      expect(DOCUMENT_TYPE_REGISTRY[item.editorType]).toBeDefined();
      const href = resolveCatalogHref(item);
      expect(href).toContain(`type=${item.editorType}`);
      expect(href).toContain('#editor');
    }
  });

  it('preserves shared fields across switches and warns when type-specific fields would hide', () => {
    const cn = createDefaultQuote('USD', 'credit-note');
    cn.from.name = 'Nordic Studio AB';
    cn.to.name = 'Client Corp';
    cn.typeDetails = {
      originalInvoiceNumber: 'INV-2026-88',
      adjustmentReason: 'Damaged shipment',
    };

    const hidden = getHiddenSpecificFieldsOnSwitch(cn, 'invoice');
    expect(hidden).toContain('Original Invoice #');
    expect(hidden).toContain('Adjustment / Overdue Reason');

    const switched = switchQuoteDocumentType(cn, 'purchase-order');
    expect(switched.documentType).toBe('purchase-order');
    expect(switched.from.name).toBe('Nordic Studio AB');
    expect(switched.to.name).toBe('Client Corp');
    expect(switched.meta.quoteNumber).toMatch(/^PO-/);
  });

  it('migrates legacy saved drafts without altering previously computed totals', () => {
    const base = createDefaultQuote('USD', 'quotation');
    const legacy: QuoteData = {
      ...base,
      documentType: 'quotation',
      countryCode: undefined,
      paperSize: undefined,
      financials: {
        ...base.financials,
        taxMode: undefined,
        roundingMode: undefined,
      },
    };

    const migrated = migrateLoadedQuote(legacy);
    expect(migrated.countryCode).toBe('GENERIC');
    expect(migrated.financials.taxMode).toBe('exclusive');
    expect(migrated.financials.roundingMode).toBe('per-invoice');
    const recomputed = calculateFinancials(
      migrated.items,
      migrated.financials.discountType,
      migrated.financials.discountValue,
      migrated.financials.taxes,
      migrated.financials.shipping,
      migrated.financials.amountPaid,
      migrated.currency,
      {
        taxMode: migrated.financials.taxMode,
        roundingMode: migrated.financials.roundingMode,
      }
    );
    expect(recomputed.total).toBe(legacy.financials.total);
  });
});

describe('Country Profiles, State Splits & Locale/Timezone Detection', () => {
  it('falls back to GENERIC cleanly when timezone and languages are unknown', () => {
    const unknownDetected = detectCountryFromLocaleAndTimezone({
      timeZone: 'Etc/Unknown',
      languages: [],
    });
    expect(unknownDetected.countryCode).toBe('GENERIC');
    expect(unknownDetected.method).toBe('generic');

    const hostDetected = detectCountryFromLocaleAndTimezone();
    expect(COUNTRY_SUMMARIES.some((c) => c.code === hostDetected.countryCode)).toBe(true);
  });

  it('loads core & regional country profiles cleanly with source metadata and realistic tax math', async () => {
    expect(COUNTRY_SUMMARIES.length).toBeGreaterThanOrEqual(250);

    const sampleItems = [makeItem('srv', 1000, 1)];
    const spotCodes = ['AU', 'US', 'GB', 'IN', 'DE', 'CA', 'SA', 'JP', 'KW', 'GENERIC'];
    for (const code of spotCodes) {
      const profile = await loadCountryProfile(code);
      expect(profile.code).toBe(code);
      if (profile.status !== 'unverified') {
        expect(profile.sourceUrl).toMatch(/^https?:\/\//);
        expect(profile.lastVerified).toBeTruthy();
        expect(profile.effectiveFrom).toBeTruthy();
      }

      const taxes = profile.defaultTaxes.map((t, idx) => ({
        id: `tx-${idx}`,
        name: t.name,
        rate: t.rate,
        amount: 0,
        isCompound: t.isCompound,
      }));
      const financials = calculateFinancials(
        sampleItems,
        'percentage',
        0,
        taxes,
        0,
        0,
        profile.defaultCurrency,
        {
          taxMode: profile.defaultTaxMode,
          roundingMode: profile.defaultRoundingMode,
        }
      );

      if (profile.code === 'AU') {
        // 1000 AUD GST-inclusive -> 1000 / 1.1 = 909.09 base, 90.91 GST, 1000 total
        expect(financials.total).toBe(1000);
        expect(roundTo(financials.taxes[0].amount, 2)).toBe(90.91);
      } else if (profile.code === 'US') {
        // US federal level has no national sales tax; user chooses a state explicitly
        expect(profile.defaultTaxes).toHaveLength(0);
        const ca = profile.subRegions?.find((s) => s.code === 'US-CA');
        expect(ca?.taxes[0].rate).toBe(7.25);
        expect(financials.total).toBe(1000);
      } else if (profile.code === 'GB') {
        expect(financials.total).toBe(1200);
      } else if (profile.code === 'IN') {
        expect(financials.taxes).toHaveLength(2);
        expect(financials.total).toBe(1180);
      } else if (profile.code === 'DE') {
        expect(financials.total).toBe(1190);
      } else if (profile.code === 'GENERIC') {
        // Unverified / Generic profile never invents a default tax rate
        expect(financials.total).toBe(1000);
      } else {
        expect(financials.total).toBeGreaterThanOrEqual(1000);
      }
    }
  });

  it('models Canada provincial splits accurately (NS 14% HST & QC 5% + 9.975% non-compound QST)', async () => {
    const ca = await loadCountryProfile('CA');
    const ns = ca.subRegions?.find((s) => s.code === 'CA-NS');
    const qc = ca.subRegions?.find((s) => s.code === 'CA-QC');
    expect(ns?.taxes[0].rate).toBe(14);
    expect(qc?.taxes).toHaveLength(2);

    const qcFin = calculateFinancials(
      [makeItem('1', 1000, 1)],
      'percentage',
      0,
      (qc?.taxes || []).map((t, i) => ({
        id: `qc-${i}`,
        name: t.name,
        rate: t.rate,
        amount: 0,
        isCompound: t.isCompound,
      })),
      0,
      0,
      'CAD'
    );
    expect(qcFin.taxes[0].amount).toBe(50);
    expect(qcFin.taxes[1].amount).toBe(99.75);
    expect(qcFin.total).toBe(1149.75);
  });

  it('performs soft tax ID validation for key jurisdictions', async () => {
    const inProfile = await loadCountryProfile('IN');
    expect(validateSoftTaxId('27ABCDE1234F1Z5', inProfile.taxIdPattern)).toBe(true);
    expect(validateSoftTaxId('INVALID', inProfile.taxIdPattern)).toBe(false);

    const gbProfile = await loadCountryProfile('GB');
    expect(validateSoftTaxId('GB123456789', gbProfile.taxIdPattern)).toBe(true);
  });
});
