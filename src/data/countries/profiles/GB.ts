import type { CountryProfile } from '../types';
import {
  baseCommercialChecklist,
  isTaxableDocument,
} from '../checklistHelpers';

const GB_PROFILE: CountryProfile = {
  code: 'GB',
  name: 'United Kingdom',
  status: 'verified',
  effectiveFrom: '2025-01-01',
  defaultCurrency: 'GBP',
  defaultLanguage: 'en',
  dateFormat: 'DD/MM/YYYY',
  paperSize: 'a4',
  addressHint: 'Street, Town/City, Postcode (e.g. London EC1A 1BB)',
  taxSystemName: 'UK VAT (HMRC)',
  taxIdLabel: 'VAT Registration Number',
  taxIdPlaceholder: 'GB123456789',
  taxIdPattern: String.raw`^(GB)?(\d{9}|\d{12}|GD\d{3}|HA\d{3})$`,
  taxIdFormatHint: 'GB + 9 or 12 digits (e.g. GB123456789)',
  defaultTaxMode: 'exclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [{ name: 'VAT (Standard)', rate: 20 }],
  taxRatePresets: [
    { id: 'gb-std', label: 'Standard rate (20%)', rate: 20, taxName: 'VAT' },
    { id: 'gb-red', label: 'Reduced rate (5%)', rate: 5, taxName: 'VAT (Reduced)' },
    { id: 'gb-zero', label: 'Zero rate (0%)', rate: 0, taxName: 'VAT (Zero-rated)', isExemptOrZero: true },
  ],
  supportsReverseCharge: true,
  reverseChargeWording: 'Reverse charge: Customer to account for VAT to HMRC.',
  supportsWithholding: false,
  localPaymentFields: {
    routingLabel: 'Sort Code',
    routingPlaceholder: 'e.g. 20-00-00',
    instantPayLabel: 'Faster Payments Ref',
    instantPayPlaceholder: 'Invoice #',
    showIban: true,
  },
  defaultTermsNote: 'UK VAT invoice issued within 30 days of tax point per HMRC VAT Guide 700.',
  sourceName: 'GOV.UK / HMRC VAT Rates & Invoices',
  sourceUrl: 'https://www.gov.uk/vat-record-keeping/vat-invoices',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'Simplified VAT invoices are permitted for retail/low-value supplies <= £250 incl. VAT.',
    'CIS domestic reverse charge for construction services has specific wording — verify locally.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
    if (isTaxableDocument(docType)) {
      list.push(
        {
          id: 'gb-vat-reg',
          label: 'Supplier UK VAT registration number',
          met: Boolean(quote.from.taxId.trim()),
          severity: 'required',
        },
        {
          id: 'gb-unit-price',
          label: 'Unit prices exclusive of VAT & VAT rate per item',
          met: quote.items.some((i) => i.description.trim().length > 0),
          severity: 'required',
        }
      );
      if (quote.financials.reverseCharge) {
        list.push({
          id: 'gb-rc-customer-vat',
          label: 'Customer VAT number for Reverse Charge',
          met: Boolean(quote.to.taxId.trim()),
          severity: 'recommended',
        });
      }
    }
    return list;
  },
};

export default GB_PROFILE;
