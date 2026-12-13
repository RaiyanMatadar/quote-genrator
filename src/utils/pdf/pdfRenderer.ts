import type { jsPDF as JsPdfType } from 'jspdf';
import type { DocumentType, PaperSize } from '../../types/quote';
import type { PageSliceCss } from './domPaginator';

export interface PdfRenderOptions {
  quoteNumber?: string;
  documentType: DocumentType;
  fileName?: string;
  paperSize?: PaperSize;
  pageWidthMm: number;
  pageHeightMm: number;
  footerHeightMm: number;
  a4WidthPx: number;
  scale: number;
  brandName: string;
  brandLogoUrl: string;
  websiteUrl: string;
  defaultFilenamePrefix?: string;
  defaultNumberPrefix?: string;
}

async function loadBrandLogo(brandLogoUrl: string): Promise<string | null> {
  try {
    const response = await fetch(brandLogoUrl);
    if (!response.ok) return null;

    const blob = await response.blob();
    const dataUrl = await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });

    if (!dataUrl) return null;

    if (dataUrl.startsWith('data:image/svg+xml')) {
      return await new Promise<string | null>((resolve) => {
        const img = new Image();
        img.onload = () => {
          try {
            const size = 128;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(null);
              return;
            }
            ctx.drawImage(img, 0, 0, size, size);
            resolve(canvas.toDataURL('image/png'));
          } catch {
            resolve(null);
          }
        };
        img.onerror = () => resolve(null);
        img.src = dataUrl;
      });
    }

    return dataUrl;
  } catch {
    console.warn('Unable to load advertisement logo.');
    return null;
  }
}

export async function renderPdfDocument(
  clonedTarget: HTMLElement,
  pagesCss: PageSliceCss[],
  options: PdfRenderOptions
): Promise<void> {
  const [jspdfModule, html2canvasFn, logoData] = await Promise.all([
    import('jspdf'),
    import('html2canvas-pro')
      .then((m) => m.default)
      .catch(async () => (await import('html2canvas')).default),
    loadBrandLogo(options.brandLogoUrl),
  ]);

  const JsPDFCtor: typeof JsPdfType = jspdfModule.jsPDF;

  const canvas = await html2canvasFn(clonedTarget, {
    scale: options.scale,
    useCORS: true,
    allowTaint: false,
    logging: false,
    backgroundColor: '#ffffff',
    width: options.a4WidthPx,
    windowWidth: options.a4WidthPx,
  });

  const paperFormat: PaperSize = options.paperSize === 'letter' ? 'letter' : 'a4';
  const pdf = new JsPDFCtor({
    orientation: 'portrait',
    unit: 'mm',
    format: paperFormat,
    compress: true,
  });

  const tableEl = clonedTarget.querySelector('table');
  const theadEl = tableEl?.querySelector('thead') || null;
  const rootRect = clonedTarget.getBoundingClientRect();
  const canvasScale = canvas.width / options.a4WidthPx;

  let headerTop = -1;
  let headerHeight = 0;

  if (tableEl && theadEl) {
    const headerRect = theadEl.getBoundingClientRect();
    headerTop = (headerRect.top - rootRect.top) * canvasScale;
    headerHeight = headerRect.height * canvasScale;
  }

  let tableHeaderCanvas: HTMLCanvasElement | null = null;
  if (tableEl && headerHeight > 0 && headerTop >= 0) {
    tableHeaderCanvas = document.createElement('canvas');
    tableHeaderCanvas.width = canvas.width;
    tableHeaderCanvas.height = Math.ceil(headerHeight);
    const headerCtx = tableHeaderCanvas.getContext('2d');
    if (headerCtx) {
      headerCtx.drawImage(
        canvas,
        0,
        Math.round(headerTop),
        canvas.width,
        Math.ceil(headerHeight),
        0,
        0,
        canvas.width,
        Math.ceil(headerHeight)
      );
    } else {
      tableHeaderCanvas = null;
    }
  }

  const contentHeightMm = options.pageHeightMm - options.footerHeightMm;
  const contentHeightPx = (contentHeightMm / options.pageWidthMm) * canvas.width;
  const totalHeightPx = canvas.height;

  const pages = pagesCss
    .map((p) => ({
      start: Math.max(0, Math.round(p.start * canvasScale)),
      end: Math.min(totalHeightPx, Math.round(p.end * canvasScale)),
      topPad: Math.round(p.topPad * canvasScale),
      repeatHeader: p.repeatHeader,
    }))
    .filter((p) => p.end > p.start + 4);

  if (pages.length === 0) {
    pages.push({
      start: 0,
      end: totalHeightPx,
      topPad: 0,
      repeatHeader: false,
    });
  }

  for (let i = 0; i < pages.length; i++) {
    if (i > 0) {
      pdf.addPage(paperFormat, 'portrait');
    }

    const page = pages[i];
    const repeatedHeaderHeight = page.repeatHeader && tableHeaderCanvas ? headerHeight : 0;
    const sourceHeight = Math.min(page.end - page.start, totalHeightPx - page.start);

    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = canvas.width;
    pageCanvas.height = Math.ceil(contentHeightPx);

    const ctx = pageCanvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to create PDF page canvas.');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

    if (page.repeatHeader && tableHeaderCanvas) {
      ctx.drawImage(tableHeaderCanvas, 0, page.topPad);
    }

    if (sourceHeight > 0) {
      ctx.drawImage(
        canvas,
        0,
        page.start,
        canvas.width,
        Math.ceil(sourceHeight),
        0,
        Math.round(page.topPad + repeatedHeaderHeight),
        canvas.width,
        Math.ceil(sourceHeight)
      );
    }

    const imageData = pageCanvas.toDataURL('image/jpeg', 0.96);
    pdf.addImage(imageData, 'JPEG', 0, 0, options.pageWidthMm, contentHeightMm, undefined, 'FAST');

    // Promotional PDF Footer
    const footerTop = contentHeightMm;
    const rightEdgeMm = options.pageWidthMm - 13;
    const textBaselineY = footerTop + 7;
    pdf.setFillColor(248, 250, 252);
    pdf.rect(0, footerTop, options.pageWidthMm, options.footerHeightMm, 'F');

    pdf.setDrawColor(229, 231, 235);
    pdf.setLineWidth(0.2);
    pdf.line(12, footerTop, options.pageWidthMm - 12, footerTop);

    const logoX = 13;
    const logoY = footerTop + 3;
    const logoSize = 6;
    if (logoData) {
      try {
        const format = logoData.startsWith('data:image/png')
          ? 'PNG'
          : logoData.startsWith('data:image/webp')
            ? 'WEBP'
            : 'JPEG';
        pdf.addImage(logoData, format, logoX, logoY, logoSize, logoSize, undefined, 'FAST');
      } catch {
        // Continue without logo.
      }
    }

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(45, 45, 45);
    pdf.text(options.brandName, logoX + 9, textBaselineY);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(130, 130, 130);
    pdf.text(`Page ${i + 1} of ${pages.length}`, options.pageWidthMm / 2, textBaselineY, { align: 'center' });

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(37, 99, 235);
    const websiteText = options.websiteUrl.replace(/^https?:\/\//, '');
    pdf.text(websiteText, rightEdgeMm, textBaselineY, { align: 'right' });

    const linkWidth = pdf.getTextWidth(websiteText);
    pdf.setDrawColor(37, 99, 235);
    pdf.setLineWidth(0.15);
    pdf.line(rightEdgeMm - linkWidth, footerTop + 8, rightEdgeMm, footerTop + 8);
    pdf.link(rightEdgeMm - linkWidth, footerTop + 2, linkWidth, 7, { url: options.websiteUrl });
  }

  const prefix = options.defaultFilenamePrefix || (options.documentType === 'invoice' ? 'Invoice' : 'Quote');
  const fallbackPrefix = options.defaultNumberPrefix || (options.documentType === 'invoice' ? 'INV-' : 'QUO-');
  const fallbackNum = `${fallbackPrefix}2026-01`;
  const cleanNumber = (options.quoteNumber || fallbackNum).trim().replace(/[^a-zA-Z0-9_.-]/g, '_');
  const resolvedFilename = options.fileName?.trim() || `${prefix}-${cleanNumber}.pdf`;

  pdf.save(resolvedFilename);
}
