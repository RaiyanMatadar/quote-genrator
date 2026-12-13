import { buildEditorTypeHref } from '../utils/documentSelection';

export type QuickStartDocType =
  | 'invoice'
  | 'quote'
  | 'estimate'
  | 'receipt'
  | 'purchase-order'
  | 'credit-note';

export interface QuickStartItem {
  id: string;
  situationLabel: string;
  title: string;
  description: string;
  documentType: QuickStartDocType;
  /** Inline SVG path markup rendered inside a consistent 20x20 stroke="currentColor" stroke-width="1.75" viewBox */
  iconPaths: string;
  /** Future dedicated route path (e.g. '/invoice-generator/'). Used only when `routeReady` is true. */
  href: string;
  /**
   * Routing switch for future dedicated tool pages:
   * Flip `routeReady: true` once the matching page exists under `src/pages/`.
   * While `false`, `resolveQuickStartHref()` routes safely to `/#editor`.
   */
  routeReady: boolean;
}

/** Shared desaturated per-type tint CSS custom properties (light & dark via global.css) */
export const DOC_TYPE_TINTS: Record<QuickStartDocType, { bg: string; border: string }> = {
  invoice: { bg: 'var(--tint-invoice-bg)', border: 'var(--tint-invoice-border)' },
  quote: { bg: 'var(--tint-quote-bg)', border: 'var(--tint-quote-border)' },
  estimate: { bg: 'var(--tint-estimate-bg)', border: 'var(--tint-estimate-border)' },
  receipt: { bg: 'var(--tint-receipt-bg)', border: 'var(--tint-receipt-border)' },
  'purchase-order': { bg: 'var(--tint-po-bg)', border: 'var(--tint-po-border)' },
  'credit-note': { bg: 'var(--tint-credit-bg)', border: 'var(--tint-credit-border)' },
};

export const GENERATOR_FALLBACK_HREF = '/#editor';

/**
 * Single switchable constant for the "My Documents" destination.
 * Update `MY_DOCUMENTS_HREF` (e.g. to '/my-documents/') once the dedicated page exists.
 */
export const MY_DOCUMENTS_HREF = '/#editor';

export function resolveQuickStartHref(
  item: Pick<QuickStartItem, 'href' | 'routeReady' | 'documentType'>
): string {
  // Flip `routeReady: true` on an item in QUICK_STARTS once its dedicated route is built.
  return item.routeReady ? item.href : buildEditorTypeHref(item.documentType);
}

export function resolveDraftHref(routeReady = false, dedicatedHref = GENERATOR_FALLBACK_HREF): string {
  return routeReady ? dedicatedHref : GENERATOR_FALLBACK_HREF;
}

export const QUICK_STARTS: QuickStartItem[] = [
  {
    id: 'invoice',
    situationLabel: 'Freelancers',
    title: 'Get paid',
    description: 'Invoice with your logo and taxes.',
    documentType: 'invoice',
    iconPaths:
      '<path stroke-linecap="round" stroke-linejoin="round" d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline stroke-linecap="round" stroke-linejoin="round" points="14 2 14 8 20 8" /><line stroke-linecap="round" x1="8" y1="13" x2="16" y2="13" /><line stroke-linecap="round" x1="8" y1="17" x2="13" y2="17" />',
    href: '/invoice-generator/',
    routeReady: false,
  },
  {
    id: 'quote',
    situationLabel: 'Sales',
    title: 'Send a price',
    description: 'A quote clients can say yes to.',
    documentType: 'quote',
    iconPaths:
      '<path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /><line stroke-linecap="round" x1="8" y1="9" x2="16" y2="9" /><line stroke-linecap="round" x1="8" y1="13" x2="12" y2="13" />',
    href: '/quote-generator/',
    routeReady: false,
  },
  {
    id: 'estimate',
    situationLabel: 'Before the job',
    title: 'Rough estimate',
    description: 'Ballpark numbers before work starts.',
    documentType: 'estimate',
    iconPaths:
      '<rect x="4" y="2" width="16" height="20" rx="2" stroke-linecap="round" stroke-linejoin="round" /><line stroke-linecap="round" x1="8" y1="6" x2="16" y2="6" /><line stroke-linecap="round" x1="8" y1="11" x2="10" y2="11" /><line stroke-linecap="round" x1="14" y1="11" x2="16" y2="11" /><line stroke-linecap="round" x1="8" y1="15" x2="10" y2="15" /><line stroke-linecap="round" x1="14" y1="15" x2="16" y2="15" />',
    href: '/estimate-generator/',
    routeReady: false,
  },
  {
    id: 'receipt',
    situationLabel: 'After payment',
    title: "Prove it's paid",
    description: 'Receipt for cash, card or transfer.',
    documentType: 'receipt',
    iconPaths:
      '<path stroke-linecap="round" stroke-linejoin="round" d="M4 3h16v18l-2.5-1.5L15 21l-3-1.5L9 21l-2.5-1.5L4 21V3z" /><path stroke-linecap="round" stroke-linejoin="round" d="M8.5 11.5l2.2 2.2 4.8-4.8" />',
    href: '/receipt-generator/',
    routeReady: false,
  },
  {
    id: 'purchase-order',
    situationLabel: 'Buying',
    title: 'Order supplies',
    description: 'Purchase order for your supplier.',
    documentType: 'purchase-order',
    iconPaths:
      '<path stroke-linecap="round" stroke-linejoin="round" d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line stroke-linecap="round" x1="3" y1="6" x2="21" y2="6" /><path stroke-linecap="round" stroke-linejoin="round" d="M16 10a4 4 0 0 1-8 0" />',
    href: '/purchase-order-generator/',
    routeReady: false,
  },
  {
    id: 'credit-note',
    situationLabel: 'Billing',
    title: 'Fix a mistake',
    description: 'Credit note against an earlier invoice.',
    documentType: 'credit-note',
    iconPaths:
      '<path stroke-linecap="round" stroke-linejoin="round" d="M3 12a9 9 0 1 0 3-6.7L3 8" /><polyline stroke-linecap="round" stroke-linejoin="round" points="3 3 3 8 8 8" /><line stroke-linecap="round" x1="9" y1="12" x2="15" y2="12" />',
    href: '/credit-note-generator/',
    routeReady: false,
  },
];
