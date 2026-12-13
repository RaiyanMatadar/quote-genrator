import type { DocumentType, PaperSize } from '../types/quote';
import { getDocumentTypeConfig } from '../data/documentTypes';
import { getPaperDimensionsMm, getPaperDimensionsPx } from '../components/app/templates/templateViewModel';
import { normalizeOklchColors } from './pdf/colorNormalizer';
import { paginateClonedDocument } from './pdf/domPaginator';
import { renderPdfDocument } from './pdf/pdfRenderer';

const BRAND_NAME = 'Quote Generator Free';
const BRAND_LOGO_URL = '/logo.svg';
const WEBSITE_URL = 'https://quotegeneratorfree.com';

const FOOTER_HEIGHT_MM = 12;
const SCALE = 2;

export interface ExportPdfOptions {
  quoteNumber?: string;
  documentType?: DocumentType;
  fileName?: string;
  paperSize?: PaperSize;
}

/**
 * Exports a rendered A4 document element to a paginated PDF file using an isolated offscreen clone.
 */
export async function exportDocumentPdf(
  targetElement: HTMLElement,
  options: ExportPdfOptions = {}
): Promise<void> {
  const paperSize: PaperSize = options.paperSize === 'letter' ? 'letter' : 'a4';
  const { widthMm: pageWidthMm, heightMm: pageHeightMm } = getPaperDimensionsMm(paperSize);
  const contentHeightMm = pageHeightMm - FOOTER_HEIGHT_MM;
  const { widthPx: pageWidthPx } = getPaperDimensionsPx(paperSize);
  const docType = options.documentType || 'quotation';
  const docCfg = getDocumentTypeConfig(docType);
  if (typeof window === 'undefined') return;

  const cloneWrapper = document.createElement('div');
  Object.assign(cloneWrapper.style, {
    position: 'fixed',
    left: '-99999px',
    top: '0',
    width: `${pageWidthPx}px`,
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
    width: `${pageWidthPx}px`,
    maxWidth: `${pageWidthPx}px`,
    minWidth: `${pageWidthPx}px`,
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
  });

  normalizeOklchColors(clonedTarget);

  cloneWrapper.appendChild(clonedTarget);
  document.body.appendChild(cloneWrapper);

  try {
    if (document.fonts && 'ready' in document.fonts) {
      await document.fonts.ready;
    }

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

    const pageContentCssPx = (contentHeightMm / pageWidthMm) * pageWidthPx;
    const pagesCss = await paginateClonedDocument(clonedTarget, pageContentCssPx);

    await renderPdfDocument(clonedTarget, pagesCss, {
      quoteNumber: options.quoteNumber,
      documentType: docType,
      fileName: options.fileName,
      paperSize,
      pageWidthMm,
      pageHeightMm,
      footerHeightMm: FOOTER_HEIGHT_MM,
      a4WidthPx: pageWidthPx,
      scale: SCALE,
      brandName: BRAND_NAME,
      defaultFilenamePrefix: docCfg.filenamePrefix,
      defaultNumberPrefix: docCfg.numberPrefix,
      brandLogoUrl: BRAND_LOGO_URL,
      websiteUrl: WEBSITE_URL,
    });
  } finally {
    if (cloneWrapper.parentNode) {
      cloneWrapper.parentNode.removeChild(cloneWrapper);
    }
  }
}
