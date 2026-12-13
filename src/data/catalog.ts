import type { QuickStartDocType } from './quickStarts';
import type { DocumentType } from '../types/quote';
import { buildEditorTypeHref } from '../utils/documentSelection';

export type CatalogGroupId =
  | 'invoices'
  | 'quotes-and-estimates'
  | 'money-received'
  | 'buying'
  | 'corrections';

export interface CatalogVariant {
  id: string;
  label: string;
  /** Future dedicated route path (e.g. '/freelance-invoice-generator/'). */
  href: string;
  /** Document type loaded into the editor when routeReady is false */
  editorType?: DocumentType;
  /**
   * Flip `routeReady: true` once the dedicated tool page exists under `src/pages/`.
   * SEO NOTE: Every future route must have its own unique <title>, meta description,
   * and 150+ words of original helpful explanation so it is not thin content.
   */
  routeReady: boolean;
}

export interface CatalogStageSample {
  /** Paper document header title (e.g. "INVOICE", "PROFORMA", "RECEIPT") */
  sheetHeader: string;
  /** Sample document number (e.g. "INV-014") */
  sheetNumber: string;
  /** Label above client/recipient (e.g. "Bill to", "Supplier", "Received from") */
  partyLabel: string;
  /** Realistic sample party name */
  partyName: string;
  /** Two concise sample line items shown on the paper preview stage */
  lines: Array<{ label: string; amount: string }>;
  /** Total row caption (e.g. "Balance due", "Estimated total", "Paid") */
  totalLabel: string;
  /** Sample formatted total */
  totalAmount: string;
  /** Optional stamp pill on the paper (e.g. "PAID", "VALID UNTIL DEC 24") */
  stamp?: string;
}

export interface CatalogItem {
  id: string;
  groupId: CatalogGroupId;
  groupTitle: string;
  title: string;
  /** Primary button wording for the preview stage and mobile accordion (e.g. "Make an Invoice") */
  actionLabel: string;
  /** Plain one-sentence explanation answering what it is and when to use it (<= 14 words). */
  plainDescription: string;
  documentType: QuickStartDocType;
  /** Exact registry DocumentType loaded into QuoteApp */
  editorType: DocumentType;
  /** Consistent 20x20 inline SVG path markup rendered with stroke="currentColor" stroke-width="1.75". */
  iconPaths: string;
  /** Everyday search synonyms matched alongside title and description. */
  searchKeywords: string[];
  variants?: CatalogVariant[];
  /** Future dedicated route path (e.g. '/proforma-invoice-generator/'). */
  href: string;
  /**
   * Routing switch for future dedicated tool pages:
   * Flip `routeReady: true` once the matching page exists under `src/pages/`.
   * While `false`, `resolveCatalogHref()` routes cleanly to `/#editor` with no 404s.
   */
  routeReady: boolean;
  /** Authentic paper preview stage sample fields */
  stageSample: CatalogStageSample;
}

export interface CatalogGroup {
  id: CatalogGroupId;
  title: string;
  items: CatalogItem[];
}

export interface CatalogHelperQuestion {
  id: string;
  question: string;
  resultLabel: string;
  targetCardId: string;
}

export function resolveCatalogHref(
  item: Pick<CatalogItem, 'href' | 'routeReady' | 'editorType'>
): string {
  // Flip `routeReady: true` once a dedicated route with unique SEO content is built.
  return item.routeReady ? item.href : buildEditorTypeHref(item.editorType);
}

export function resolveCatalogVariantHref(
  variant: Pick<CatalogVariant, 'href' | 'routeReady' | 'editorType'>,
  fallbackType: DocumentType = 'invoice'
): string {
  return variant.routeReady
    ? variant.href
    : buildEditorTypeHref(variant.editorType ?? fallbackType);
}

export const CATALOG_GROUPS: CatalogGroup[] = [
  {
    id: 'invoices',
    title: 'Invoices',
    items: [
      {
        id: 'cat-invoice',
        groupId: 'invoices',
        groupTitle: 'Invoices',
        title: 'Invoice',
        actionLabel: 'Make an Invoice',
        plainDescription: 'A bill you send after the work is done, asking to be paid.',
        documentType: 'invoice',
        editorType: 'invoice',
        searchKeywords: ['bill', 'payment due', 'charge', 'freelancer', 'shop', 'services', 'get paid'],
        iconPaths:
          '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="13" y2="17" />',
        variants: [
          { id: 'var-freelancer', label: 'Freelancer', href: '/freelance-invoice-generator/', routeReady: false },
          { id: 'var-small-shop', label: 'Small shop', href: '/retail-invoice-generator/', routeReady: false },
          { id: 'var-services', label: 'Services', href: '/service-invoice-generator/', routeReady: false },
        ],
        href: '/invoice-generator/',
        routeReady: false,
        stageSample: {
          sheetHeader: 'INVOICE',
          sheetNumber: 'INV-014',
          partyLabel: 'Bill to',
          partyName: 'Harborline Logistics',
          lines: [
            { label: 'Kitchen cabinet fitting', amount: '$1,850' },
            { label: 'Hardware & sealants', amount: '$350' },
          ],
          totalLabel: 'Balance due',
          totalAmount: '$2,200',
          stamp: 'DUE ON RECEIPT',
        },
      },
      {
        id: 'cat-proforma-invoice',
        groupId: 'invoices',
        groupTitle: 'Invoices',
        title: 'Proforma invoice',
        actionLabel: 'Make a Proforma invoice',
        plainDescription: 'A bill sent before work begins so both sides agree on price.',
        documentType: 'invoice',
        editorType: 'proforma-invoice',
        searchKeywords: ['bill', 'advance bill', 'before work', 'pre-work', 'deposit', 'upfront'],
        iconPaths:
          '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><path d="M9 14h6" /><path d="M12 11v6" />',
        href: '/proforma-invoice-generator/',
        routeReady: false,
        stageSample: {
          sheetHeader: 'PROFORMA',
          sheetNumber: 'PRO-008',
          partyLabel: 'Prepared for',
          partyName: 'Cedar & Pine Builders',
          lines: [
            { label: 'Custom oak shelving (12 units)', amount: '$2,400' },
            { label: 'Site delivery & setup', amount: '$300' },
          ],
          totalLabel: 'Agreed price',
          totalAmount: '$2,700',
          stamp: 'PRE-WORK',
        },
      },
      {
        id: 'cat-tax-invoice',
        groupId: 'invoices',
        groupTitle: 'Invoices',
        title: 'Tax invoice',
        actionLabel: 'Make a Tax invoice',
        plainDescription: 'An invoice that shows sales tax, VAT, or GST lines clearly.',
        documentType: 'invoice',
        editorType: 'tax-invoice',
        searchKeywords: ['bill', 'vat', 'gst', 'sales tax', 'tax', 'business tax'],
        iconPaths:
          '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><line x1="9" y1="17" x2="15" y2="11" /><circle cx="9.5" cy="11.5" r="0.75" /><circle cx="14.5" cy="16.5" r="0.75" />',
        href: '/tax-invoice-generator/',
        routeReady: false,
        stageSample: {
          sheetHeader: 'TAX INVOICE',
          sheetNumber: 'TAX-209',
          partyLabel: 'Bill to',
          partyName: 'Northside Bakery Co.',
          lines: [
            { label: 'Monthly bookkeeping review', amount: '$800' },
            { label: 'Sales tax / VAT (10%)', amount: '$80' },
          ],
          totalLabel: 'Total incl. tax',
          totalAmount: '$880',
          stamp: 'TAX INCLUDED',
        },
      },
      {
        id: 'cat-commercial-invoice',
        groupId: 'invoices',
        groupTitle: 'Invoices',
        title: 'Commercial invoice',
        actionLabel: 'Make a Commercial invoice',
        plainDescription: 'A shipping bill you include when sending goods to another country.',
        documentType: 'invoice',
        editorType: 'commercial-invoice',
        searchKeywords: ['bill', 'export', 'customs', 'shipping', 'international', 'goods', 'abroad'],
        iconPaths:
          '<circle cx="12" cy="12" r="9" /><line x1="3.6" y1="9" x2="20.4" y2="9" /><line x1="3.6" y1="15" x2="20.4" y2="15" /><path d="M11.5 3a17 17 0 0 0 0 18" /><path d="M12.5 3a17 17 0 0 1 0 18" />',
        href: '/commercial-invoice-generator/',
        routeReady: false,
        stageSample: {
          sheetHeader: 'COMMERCIAL',
          sheetNumber: 'EXP-412',
          partyLabel: 'Consignee',
          partyName: 'Nordic Imports GmbH',
          lines: [
            { label: 'Ceramic mugs (200 boxes)', amount: '$3,100' },
            { label: 'Air freight & crating', amount: '$420' },
          ],
          totalLabel: 'Declared value',
          totalAmount: '$3,520',
          stamp: 'EXPORT / CUSTOMS',
        },
      },
    ],
  },
  {
    id: 'quotes-and-estimates',
    title: 'Quotes and estimates',
    items: [
      {
        id: 'cat-quote',
        groupId: 'quotes-and-estimates',
        groupTitle: 'Quotes and estimates',
        title: 'Quote',
        actionLabel: 'Make a Quote',
        plainDescription: 'A firm price you send before a job so clients can agree.',
        documentType: 'quote',
        editorType: 'quote',
        searchKeywords: ['price', 'offer', 'fixed price', 'proposal', 'bid', 'agree'],
        iconPaths:
          '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /><line x1="8" y1="9" x2="16" y2="9" /><line x1="8" y1="13" x2="12" y2="13" />',
        variants: [
          { id: 'var-quote', label: 'Quote', href: '/quote-generator/', editorType: 'quote', routeReady: false },
          { id: 'var-estimate', label: 'Estimate', href: '/estimate-generator/', editorType: 'estimate', routeReady: false },
          { id: 'var-quotation', label: 'Quotation', href: '/quotation-generator/', editorType: 'quotation', routeReady: false },
        ],
        href: '/quote-generator/',
        routeReady: false,
        stageSample: {
          sheetHeader: 'QUOTE',
          sheetNumber: 'QUO-031',
          partyLabel: 'Prepared for',
          partyName: 'Oakridge Dental Clinic',
          lines: [
            { label: 'Waiting room repainting', amount: '$1,250' },
            { label: 'Low-odor matte paint', amount: '$240' },
          ],
          totalLabel: 'Quoted price',
          totalAmount: '$1,490',
          stamp: 'VALID 30 DAYS',
        },
      },
      {
        id: 'cat-estimate',
        groupId: 'quotes-and-estimates',
        groupTitle: 'Quotes and estimates',
        title: 'Estimate',
        actionLabel: 'Make an Estimate',
        plainDescription: 'A rough cost guess you share before you know exact hours.',
        documentType: 'estimate',
        editorType: 'estimate',
        searchKeywords: ['price', 'ballpark', 'rough cost', 'guess', 'budget', 'before job'],
        iconPaths:
          '<rect x="4" y="2" width="16" height="20" rx="2" /><line x1="8" y1="6" x2="16" y2="6" /><line x1="8" y1="11" x2="10" y2="11" /><line x1="14" y1="11" x2="16" y2="11" /><line x1="8" y1="15" x2="10" y2="15" /><line x1="14" y1="15" x2="16" y2="15" />',
        href: '/estimate-generator/',
        routeReady: false,
        stageSample: {
          sheetHeader: 'ESTIMATE',
          sheetNumber: 'EST-104',
          partyLabel: 'For',
          partyName: 'Maple Street Roof Repair',
          lines: [
            { label: 'Expected labor (14–18 hrs)', amount: '$1,120' },
            { label: 'Replacement tiles & flashing', amount: '$680' },
          ],
          totalLabel: 'Estimated range',
          totalAmount: '$1.8k – $2.2k',
          stamp: 'APPROXIMATE',
        },
      },
      {
        id: 'cat-quotation',
        groupId: 'quotes-and-estimates',
        groupTitle: 'Quotes and estimates',
        title: 'Quotation',
        actionLabel: 'Make a Quotation',
        plainDescription: 'A formal price list for the exact goods or work needed.',
        documentType: 'quote',
        editorType: 'quotation',
        searchKeywords: ['price', 'price list', 'formal quote', 'tender', 'bid', 'proposal'],
        iconPaths:
          '<path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" />',
        href: '/quotation-generator/',
        routeReady: false,
        stageSample: {
          sheetHeader: 'QUOTATION',
          sheetNumber: 'QTN-088',
          partyLabel: 'Attention',
          partyName: 'Bayside Community Center',
          lines: [
            { label: 'Audio system upgrade', amount: '$2,950' },
            { label: 'Two-day staff training', amount: '$450' },
          ],
          totalLabel: 'Fixed total',
          totalAmount: '$3,400',
          stamp: 'VALID UNTIL DEC 24',
        },
      },
    ],
  },
  {
    id: 'money-received',
    title: 'Money received',
    items: [
      {
        id: 'cat-receipt',
        groupId: 'money-received',
        groupTitle: 'Money received',
        title: 'Receipt',
        actionLabel: 'Make a Receipt',
        plainDescription: 'Proof you give someone showing they already paid you in full.',
        documentType: 'receipt',
        editorType: 'receipt',
        searchKeywords: ['paid', 'proof of payment', 'cash', 'card', 'transfer', 'settled'],
        iconPaths:
          '<path d="M4 3h16v18l-2.5-1.5L15 21l-3-1.5L9 21l-2.5-1.5L4 21V3z" /><path d="M8.5 11.5l2.2 2.2 4.8-4.8" />',
        href: '/receipt-generator/',
        routeReady: false,
        stageSample: {
          sheetHeader: 'RECEIPT',
          sheetNumber: 'REC-319',
          partyLabel: 'Received from',
          partyName: 'Greenleaf Garden Care',
          lines: [
            { label: 'Autumn patio stonework', amount: '$640' },
            { label: 'Paid via bank transfer', amount: '$200' },
          ],
          totalLabel: 'Paid in full',
          totalAmount: '$840',
          stamp: 'PAID',
        },
      },
    ],
  },
  {
    id: 'buying',
    title: 'Buying',
    items: [
      {
        id: 'cat-purchase-order',
        groupId: 'buying',
        groupTitle: 'Buying',
        title: 'Purchase order',
        actionLabel: 'Make a Purchase order',
        plainDescription: 'A written order you send a supplier to buy stock or supplies.',
        documentType: 'purchase-order',
        editorType: 'purchase-order',
        searchKeywords: ['order', 'buy', 'supplier', 'vendor', 'supplies', 'stock', 'po'],
        iconPaths:
          '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" />',
        href: '/purchase-order-generator/',
        routeReady: false,
        stageSample: {
          sheetHeader: 'PO #409',
          sheetNumber: 'PO-409',
          partyLabel: 'Vendor',
          partyName: 'Pacific Paper & Print Supply',
          lines: [
            { label: 'Recycled A4 reams (40 boxes)', amount: '$960' },
            { label: 'Packing tape & labels', amount: '$140' },
          ],
          totalLabel: 'Order total',
          totalAmount: '$1,100',
          stamp: 'APPROVED ORDER',
        },
      },
    ],
  },
  {
    id: 'corrections',
    title: 'Corrections',
    items: [
      {
        id: 'cat-credit-note',
        groupId: 'corrections',
        groupTitle: 'Corrections',
        title: 'Credit note',
        actionLabel: 'Make a Credit note',
        plainDescription: 'A note that lowers or cancels part of an earlier invoice.',
        documentType: 'credit-note',
        editorType: 'credit-note',
        searchKeywords: ['refund', 'fix', 'cancel bill', 'discount', 'mistake', 'credit memo'],
        iconPaths:
          '<path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><polyline points="3 3 3 8 8 8" /><line x1="9" y1="12" x2="15" y2="12" />',
        href: '/credit-note-generator/',
        routeReady: false,
        stageSample: {
          sheetHeader: 'CREDIT NOTE',
          sheetNumber: 'CN-042',
          partyLabel: 'Credit for',
          partyName: 'Harborline Logistics (Ref: INV-011)',
          lines: [
            { label: 'Returned unused cables (6 pcs)', amount: '-$320' },
            { label: 'Late-delivery adjustment', amount: '-$100' },
          ],
          totalLabel: 'Total credit',
          totalAmount: '-$420',
          stamp: 'ADJUSTMENT',
        },
      },
      {
        id: 'cat-payment-reminder',
        groupId: 'corrections',
        groupTitle: 'Corrections',
        title: 'Payment reminder',
        actionLabel: 'Make a Payment reminder',
        plainDescription: 'A polite note reminding a client that an invoice is overdue.',
        documentType: 'credit-note',
        editorType: 'payment-reminder',
        searchKeywords: ['overdue', 'late', 'unpaid', 'follow up', 'chase bill', 'paid', 'reminder'],
        iconPaths:
          '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />',
        href: '/payment-reminder-generator/',
        routeReady: false,
        stageSample: {
          sheetHeader: 'REMINDER',
          sheetNumber: 'INV-007',
          partyLabel: 'Friendly note for',
          partyName: 'Westbrook Carpentry',
          lines: [
            { label: 'Invoice INV-007 (due 7 days ago)', amount: '$1,200' },
            { label: 'Late fee applied', amount: '$0' },
          ],
          totalLabel: 'Still open',
          totalAmount: '$1,200',
          stamp: 'GENTLE REMINDER',
        },
      },
    ],
  },
];

export const CATALOG_ITEMS: CatalogItem[] = CATALOG_GROUPS.flatMap((group) => group.items);

export const HELPER_QUESTIONS: CatalogHelperQuestion[] = [
  {
    id: 'help-money',
    question: 'Do you want to ask for money?',
    resultLabel: 'Try Invoice',
    targetCardId: 'cat-invoice',
  },
  {
    id: 'help-price',
    question: 'Do you want to give a price first?',
    resultLabel: 'Try Quote',
    targetCardId: 'cat-quote',
  },
  {
    id: 'help-paid',
    question: 'Did someone just pay you?',
    resultLabel: 'Try Receipt',
    targetCardId: 'cat-receipt',
  },
];
