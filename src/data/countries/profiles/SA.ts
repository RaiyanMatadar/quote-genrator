import type { CountryProfile } from '../types';
import {
  baseCommercialChecklist,
  isTaxableDocument,
  titleIncludesTaxInvoice,
} from '../checklistHelpers';

const SA_PROFILE: CountryProfile = {
  code: 'SA',
  name: 'Saudi Arabia',
  status: 'verified',
  effectiveFrom: '2025-01-01',
  eInvoicingMandatory: true,
  eInvoicingNote: 'ZATCA Fatoora Phase 1/2 mandates Arabic fields and QR/XML clearance for KSA VAT-registered businesses; a PDF alone without ZATCA QR/XML is not a compliant VAT e-invoice.',
  defaultCurrency: 'SAR',
  defaultLanguage: 'ar',
  dateFormat: 'DD/MM/YYYY',
  paperSize: 'a4',
  addressHint: 'Building No., Street, District, City, Postal Code, KSA',
  taxSystemName: 'VAT (ZATCA — 15%)',
  taxIdLabel: 'VAT Reg. No. (15-digit TRN)',
  taxIdPlaceholder: '300000000000003',
  taxIdPattern: String.raw`^3\d{13}3$`,
  taxIdFormatHint: '15 digits starting with 3 and ending with 3',
  defaultTaxMode: 'exclusive',
  defaultRoundingMode: 'per-invoice',
  defaultTaxes: [{ name: 'VAT', rate: 15 }],
  taxRatePresets: [
    { id: 'sa-vat', label: 'Standard VAT (15%)', rate: 15, taxName: 'VAT' },
    { id: 'sa-zero', label: 'Zero-rated / Exempt (0%)', rate: 0, taxName: 'VAT (0%)', isExemptOrZero: true },
  ],
  supportsReverseCharge: true,
  reverseChargeWording: 'Reverse charge — recipient accounts for VAT under KSA VAT Law.',
  supportsWithholding: true,
  withholdingLabel: 'Withholding Tax (WHT %)',
  formalTaxInvoiceTitle: 'TAX INVOICE',
  localPaymentFields: {
    routingLabel: 'Bank Code / BIC',
    routingPlaceholder: 'e.g. RJHISARI',
    showIban: true,
  },
  defaultTermsNote:
    'KSA 15% VAT applied. Standard B2B invoices require buyer & seller 15-digit VAT numbers.',
  sourceName: 'ZATCA (Zakat, Tax and Customs Authority)',
  sourceUrl: 'https://zatca.gov.sa/en/E-Invoicing/Pages/default.aspx',
  lastVerified: '2026-12-12',
  verifyLocallyNotes: [
    'ZATCA e-invoicing (Fatoora Phase 1 & 2) mandates Arabic text, QR codes, and XML clearance/reporting for KSA VAT-registered taxpayers — verify locally.',
    'Non-SAR invoices must show SAR conversion using the Saudi Central Bank rate.',
  ],
  evaluateChecklist: (quote, docType) => {
    const list = baseCommercialChecklist(quote, docType);
    if (isTaxableDocument(docType)) {
      list.push(
        {
          id: 'sa-title',
          label: 'Displays "Tax Invoice" (Arabic required legally)',
          met: docType !== 'tax-invoice' ? true : titleIncludesTaxInvoice(quote),
          severity: docType === 'tax-invoice' ? 'required' : 'recommended',
          verifyLocally: true,
        },
        {
          id: 'sa-seller-trn',
          label: 'Supplier 15-digit ZATCA VAT Number (3...3)',
          met: Boolean(quote.from.taxId.trim()),
          severity: 'required',
        },
        {
          id: 'sa-buyer-trn',
          label: 'Buyer 15-digit VAT Number (Standard B2B invoice)',
          met: Boolean(quote.to.taxId.trim()),
          severity: 'recommended',
        },
        {
          id: 'sa-zatca-qr',
          label: 'ZATCA e-invoicing QR / Fatoora clearance (if VAT registered)',
          met: false,
          severity: 'recommended',
          verifyLocally: true,
          hint: 'This client-side PDF tool does not generate ZATCA Phase 2 cryptographic QR/XML.',
        }
      );
    }
    return list;
  },
};

export default SA_PROFILE;
