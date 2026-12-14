import type { QuoteData } from '../types/quote';
import type { SavedDraftSummary } from '../utils/storage';

export declare const DEMO_LOGO_DATA_URL: string;

export declare const DEMO_SAMPLE: {
  countryCode: 'US';
  currency: 'USD';
  currencySymbol: '$';
  paperSize: 'letter';
  dateFormat: 'MM/DD/YYYY';
  templateId: 'minimalist';
  accentColor: string;
  issueDate: string;
  validUntil: string;
  poNumber: string;
  numbers: {
    invoice: string;
    quotation: string;
    estimate: string;
    receipt: string;
  };
  from: {
    name: string;
    email: string;
    phone: string;
    address: string;
    cityStateZip: string;
    taxId: string;
  };
  to: {
    name: string;
    email: string;
    phone: string;
    address: string;
    cityStateZip: string;
    taxId: string;
  };
  items: Array<{
    id: string;
    description: string;
    details: string;
    quantity: number;
    unit: string;
    rate: number;
    amount: number;
    isTaxable: boolean;
  }>;
  payment: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    ibanSwift: string;
    routingCode: string;
    instantPayId: string;
    paymentLink: string;
    notes: string;
    terms: string;
  };
  signature: {
    enabled: boolean;
    type: 'typed';
    typedName: string;
    signedDate: string;
    signerTitle: string;
    declarationText: string;
  };
};

export declare function buildVideoInitialDraft(): QuoteData;

export declare function buildHowItWorksDrafts(): {
  activeInvoice: QuoteData;
  savedQuote: QuoteData;
  savedReceipt: QuoteData;
  historyList: SavedDraftSummary[];
};
