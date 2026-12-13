import type { CountryProfile } from '../types';
import {
  baseCommercialChecklist,
  isTaxableDocument,
} from '../checklistHelpers';

const EU_PROFILE: CountryProfile = {
  code: 'EU',
  name: 'European Union',
  defaultCurrency: 'EUR',
  defaultLanguage: 'en',
  dateFormat: 'DD/MM/YYYY',
  paperSize: 'a4',
  addressHint: 'Street, Postal Code, City, Member State',
  taxSystemName: 'EU VAT (Directive 2006/112/EC)',
  taxIdLabel: 'EU VAT Identification Number',
  taxIdPlaceholder: 'DE123456789',
  taxIdPattern: '^[A-Z]{2}[A-Z0-9]{2,13}$',
  taxIdFormatHint: '2-letter country prefix + VAT digits (e.g. DE123456789, FR12345678901)',
  defaultTaxMode: 'exclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [{ name: 'VAT (DE Standard)', rate: 19 }],
  taxRatePresets: [
    { id: 'eu-de', label: 'Germany Standard (19%)', rate: 19, taxName: 'MwSt / VAT' },
    { id: 'eu-fr', label: 'France Standard (20%)', rate: 20, taxName: 'TVA / VAT' },
    { id: 'eu-nl', label: 'Netherlands / Spain (21%)', rate: 21, taxName: 'VAT' },
    { id: 'eu-it', label: 'Italy Standard (22%)', rate: 22, taxName: 'IVA / VAT' },
    { id: 'eu-pl', label: 'Poland / Ireland (23%)', rate: 23, taxName: 'VAT' },
    { id: 'eu-rc', label: 'Intra-EU / Zero / Exempt (0%)', rate: 0, taxName: 'VAT (0%)', isExemptOrZero: true },
  ],
  subRegionLabel: 'Member State Preset',
  defaultSubRegionCode: 'EU-DE',
  subRegions: [
    { code: 'EU-DE', name: 'Germany — 19% VAT', taxes: [{ name: 'USt / VAT', rate: 19 }] },
    { code: 'EU-FR', name: 'France — 20% VAT', taxes: [{ name: 'TVA / VAT', rate: 20 }] },
    { code: 'EU-NL', name: 'Netherlands — 21% VAT', taxes: [{ name: 'BTW / VAT', rate: 21 }] },
    { code: 'EU-ES', name: 'Spain — 21% VAT', taxes: [{ name: 'IVA / VAT', rate: 21 }] },
    { code: 'EU-IT', name: 'Italy — 22% VAT', taxes: [{ name: 'IVA / VAT', rate: 22 }] },
    { code: 'EU-PL', name: 'Poland — 23% VAT', taxes: [{ name: 'PTU / VAT', rate: 23 }] },
    { code: 'EU-IE', name: 'Ireland — 23% VAT', taxes: [{ name: 'VAT', rate: 23 }] },
    { code: 'EU-AT', name: 'Austria — 20% VAT', taxes: [{ name: 'USt / VAT', rate: 20 }] },
    { code: 'EU-BE', name: 'Belgium — 21% VAT', taxes: [{ name: 'BTW / TVA', rate: 21 }] },
    { code: 'EU-SE', name: 'Sweden — 25% VAT', taxes: [{ name: 'Moms / VAT', rate: 25 }] },
    { code: 'EU-PT', name: 'Portugal — 23% VAT', taxes: [{ name: 'IVA / VAT', rate: 23 }] },
  ],
  supportsReverseCharge: true,
  reverseChargeWording:
    'Reverse charge — customer accounts for VAT (Art. 196 / Art. 138, EU VAT Directive 2006/112/EC).',
  supportsWithholding: false,
  localPaymentFields: {
    routingLabel: 'BIC / Routing',
    routingPlaceholder: 'e.g. DEUTDEFFXXX',
    instantPayLabel: 'SEPA Instant Reference',
    instantPayPlaceholder: 'Invoice #',
    showIban: true,
  },
  defaultTermsNote:
    'Issued under EU VAT Directive 2006/112/EC Art. 226. Verify customer VAT ID via VIES for B2B reverse charge.',
  sourceName: 'European Commission — Taxation & Customs Union',
  sourceUrl: 'https://taxation-customs.ec.europa.eu/taxation/vat/vat-directive/vat-invoicing-rules_en',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'National e-invoicing (B2G / B2B e.g. Italy SDI, France, Germany XRechnung) mandates vary by Member State — verify locally.',
    'Reduced/super-reduced VAT rates apply to specific goods/services in each Member State.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
    if (isTaxableDocument(docType)) {
      list.push({
        id: 'eu-supplier-vat',
        label: 'Supplier EU VAT Identification Number (Art. 226)',
        met: Boolean(quote.from.taxId.trim()),
        severity: 'required',
      });
      if (quote.financials.reverseCharge) {
        list.push({
          id: 'eu-buyer-vat-vies',
          label: 'Customer EU VAT ID required for cross-border Reverse Charge',
          met: Boolean(quote.to.taxId.trim()),
          severity: 'required',
          verifyLocally: true,
          hint: 'Verify customer VAT ID on EU VIES before applying reverse charge.',
        });
      }
    }
    return list;
  },
};

export default EU_PROFILE;
