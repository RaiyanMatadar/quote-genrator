import type { DocumentType } from '../types/quote';
import { normalizeOklchColors } from './pdf/colorNormalizer';
import { paginateClonedDocument } from './pdf/domPaginator';
import { renderPdfDocument } from './pdf/pdfRenderer';

const BRAND_NAME = 'Quote Generator Free';
const BRAND_LOGO_URL = '/logo.svg';
const WEBSITE_URL = 'https://quotegeneratorfree.com';

const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;
const FOOTER_HEIGHT_MM = 12;
const CONTENT_HEIGHT_MM = PAGE_HEIGHT_MM - FOOTER_HEIGHT_MM;
const A4_WIDTH_PX = 794;
const SCALE = 2;

export interface ExportPdfOptions {
  quoteNumber?: string;
  documentType?: DocumentType;
  fileName?: string;
}

/**
 * Exports a rendered A4 document element to a paginated PDF file using an isolated offscreen clone.
 */
export async function exportDocumentPdf(
  targetElement: HTMLElement,
  options: ExportPdfOptions = {}
): Promise<void> {
  if (typeof window === 'undefined') return;

  const cloneWrapper = document.createElement('div');
  Object.assign(cloneWrapper.style, {
    position: 'fixed',
    left: '-99999px',
    top: '0',
    width: `${A4_WIDTH_PX}px`,
    background: '#ffffff',
    zIndex: '-9999',
    transform: 'none',
  });

  const clonedNode = targetElement.cloneNode(true);
  const isHtmlElement = (node: Node): node is HTMLElement =>
    node.nodeType === Node.ELEMENT_NODE && 'style' in node;
  if (!isHtmlElement(clonedNode)) {
    throw new Error('Failed to clone document element.');
  }
  const clonedTarget = clonedNode;
  Object.assign(clonedTarget.style, {
    display: 'block',
    transform: 'none',
    width: `${A4_WIDTH_PX}px`,
    maxWidth: `${A4_WIDTH_PX}px`,
    minWidth: `${A4_WIDTH_PX}px`,
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
  });

  normalizeOklchColors(clonedTarget);

  cloneWrapper.appendChild(clonedTarget);
  document.body.appendChild(cloneWrapper);

  try {
    const images = Array.from(clonedTarget.querySelectorAll('img'));
    await Promise.all(
      images.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
      })
    );

    const pageContentCssPx = (CONTENT_HEIGHT_MM / PAGE_WIDTH_MM) * A4_WIDTH_PX;
    const pagesCss = await paginateClonedDocument(clonedTarget, pageContentCssPx);

    await renderPdfDocument(clonedTarget, pagesCss, {
      quoteNumber: options.quoteNumber,
      documentType: options.documentType === 'invoice' ? 'invoice' : 'quotation',
      fileName: options.fileName,
      pageWidthMm: PAGE_WIDTH_MM,
      pageHeightMm: PAGE_HEIGHT_MM,
      footerHeightMm: FOOTER_HEIGHT_MM,
      a4WidthPx: A4_WIDTH_PX,
      scale: SCALE,
      brandName: BRAND_NAME,
      brandLogoUrl: BRAND_LOGO_URL,
      websiteUrl: WEBSITE_URL,
    });
  } finally {
    if (cloneWrapper.parentNode) {
      cloneWrapper.parentNode.removeChild(cloneWrapper);
    }
  }
}
