
import type { DocumentType } from '../types/quote';
import { ALL_DOCUMENT_TYPES } from './documentTypes';
import { buildEditorTypeHref } from '../utils/documentSelection';

export interface NavBrandConfig {
  label: string;
  href: string;
  ariaLabel: string;
}

export interface NavGeneratorItem {
  id: DocumentType;
  label: string;
  shortLabel: string;
  description: string;
  categoryLabel: string;
  href: string;
  docType: DocumentType;
  hasDedicatedPage: boolean;
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  matchPath: string;
  matchHash?: string;
}

export interface NavPrimaryCtaConfig {
  label: string;
  href: string;
  docType: DocumentType;
}

export const NAV_BRAND: NavBrandConfig = {
  label: 'Quote Generator Free',
  href: '/',
  ariaLabel: 'Quote Generator Free - Home',
};

export const NAV_GENERATORS_DROPDOWN = {
  id: 'document-types',
  label: 'Document Types',
} as const;

export const NAV_GENERATOR_ITEMS: NavGeneratorItem[] =
  ALL_DOCUMENT_TYPES.map((dt) => ({
    id: dt.id,
    label: dt.label,
    shortLabel: dt.shortLabel,
    description: dt.description,
    categoryLabel: dt.categoryLabel,
    href: buildEditorTypeHref(dt.id),
    docType: dt.id,
    hasDedicatedPage: false,
  }));

export const NAV_LINKS: NavLinkItem[] = [
  {
    id: 'how-it-works',
    label: 'How It Works',
    href: '/#seo-overview',
    matchPath: '/',
    matchHash: '#seo-overview',
  },
  {
    id: 'faq',
    label: 'FAQ',
    href: '/#faq',
    matchPath: '/',
    matchHash: '#faq',
  },
  {
    id: 'about',
    label: 'About Us',
    href: '/about/',
    matchPath: '/about',
  },
  {
    id: 'contact',
    label: 'Contact Us',
    href: '/contact/',
    matchPath: '/contact',
  },
];

export const NAV_PRIMARY_CTA: NavPrimaryCtaConfig = {
  label: 'Create a Quote',
  href: buildEditorTypeHref('quote'),
  docType: 'quote',
};

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed || '/';
}

export function isNavLinkActive(
  link: NavLinkItem,
  currentPathname: string
): boolean {
  if (link.matchHash) return false;
  return normalizePathname(currentPathname) ===
    normalizePathname(link.matchPath);
}
