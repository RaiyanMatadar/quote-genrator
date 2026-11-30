
import { trackPdfDownload } from './analytics';

const BRAND_NAME = 'Quote Generator Free';
const BRAND_LOGO_URL = '/logo.svg';

const getWebsiteUrl = () => 'https://quotegeneratorfree.com';

async function loadLogo(): Promise<string | null> {
  try {
    const response = await fetch(BRAND_LOGO_URL);

    if (!response.ok) return null;

    const blob = await response.blob();

    const dataUrl = await new Promise<string | null>((resolve) => {
      const reader = new FileReader();

      reader.onload = () => {
        resolve(typeof reader.result === 'string' ? reader.result : null);
      };

      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });

    if (!dataUrl) return null;

    // jsPDF.addImage requires raster formats (PNG/JPEG/WEBP), so rasterize SVG to PNG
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

export async function downloadQuotePDF(
  elementId: string,
  quoteNumber: string = '001',
  documentType: 'quotation' | 'invoice' = 'quotation'
): Promise<void> {
  if (typeof window === 'undefined') return;

  const targetElement = document.getElementById(elementId);

  if (!targetElement) {
    throw new Error(
      `Quotation element with id "${elementId}" not found.`
    );
  }

  // A4 configuration
  const PAGE_WIDTH_MM = 210;
  const PAGE_HEIGHT_MM = 297;

  const FOOTER_HEIGHT_MM = 12;
  const CONTENT_HEIGHT_MM = PAGE_HEIGHT_MM - FOOTER_HEIGHT_MM;

  const A4_WIDTH_PX = 794;
  const SCALE = 2;

  const websiteUrl = getWebsiteUrl();

  // Load dependencies
  const [
    jspdfModule,
    html2canvasModule,
    confettiModule
  ] = await Promise.all([
    import('jspdf'),
    import('html2canvas-pro').catch(() => import('html2canvas')),
    import('canvas-confetti')
  ]);

  const jsPDF =
    (jspdfModule as any).jsPDF ||
    (jspdfModule as any).default ||
    jspdfModule;

  const html2canvas =
    (html2canvasModule as any).default ||
    (html2canvasModule as any).html2canvas ||
    html2canvasModule;

  const confetti =
    (confettiModule as any).default ||
    confettiModule;

  if (typeof jsPDF !== 'function') {
    throw new Error('jsPDF failed to initialize.');
  }

  const logoData = await loadLogo();

  // Create isolated rendering container
  const cloneWrapper = document.createElement('div');

  Object.assign(cloneWrapper.style, {
    position: 'fixed',
    left: '-99999px',
    top: '0',
    width: `${A4_WIDTH_PX}px`,
    background: '#ffffff',
    zIndex: '-9999',
    transform: 'none'
  });

  const clonedTarget = targetElement.cloneNode(true) as HTMLElement;

  Object.assign(clonedTarget.style, {
    display: 'block',
    transform: 'none',
    width: `${A4_WIDTH_PX}px`,
    maxWidth: `${A4_WIDTH_PX}px`,
    minWidth: `${A4_WIDTH_PX}px`,
    boxSizing: 'border-box',
    backgroundColor: '#ffffff'
  });

  // Remove template footer; exporter adds its own footer.
  clonedTarget.querySelectorAll('.pdf-footer').forEach((el) => {
    el.remove();
  });

  // Normalize unsupported OKLCH colors
  try {
    const helperCanvas = document.createElement('canvas');
    const helperCtx = helperCanvas.getContext('2d');

    if (helperCtx) {
      const colorProps = [
        'color',
        'backgroundColor',
        'borderColor',
        'borderTopColor',
        'borderBottomColor',
        'borderLeftColor',
        'borderRightColor',
        'outlineColor',
        'fill',
        'stroke'
      ];

      const elements = [
        clonedTarget,
        ...Array.from(clonedTarget.querySelectorAll('*'))
      ] as HTMLElement[];

      for (const el of elements) {
        const computed = window.getComputedStyle(el);

        for (const prop of colorProps) {
          const value = (computed as any)[prop];

          if (
            typeof value === 'string' &&
            value.includes('oklch')
          ) {
            try {
              helperCtx.fillStyle = '#000000';
              helperCtx.fillStyle = value;
              (el.style as any)[prop] = helperCtx.fillStyle;
            } catch {
              // Ignore unsupported colors.
            }
          }
        }

        if (
          computed.boxShadow &&
          computed.boxShadow.includes('oklch')
        ) {
          el.style.boxShadow = 'none';
        }
      }
    }
  } catch (error) {
    console.warn('Color normalization warning:', error);
  }

  cloneWrapper.appendChild(clonedTarget);
  document.body.appendChild(cloneWrapper);

  try {
    // Wait for images
    const images = Array.from(
      clonedTarget.querySelectorAll('img')
    );

    await Promise.all(
      images.map((img) => {
        if (img.complete) return Promise.resolve();

        return new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
      })
    );

    // Wait for layout
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });

    const PAGE_CONTENT_CSS_PX = (CONTENT_HEIGHT_MM / PAGE_WIDTH_MM) * A4_WIDTH_PX;
    const SAFE_BOTTOM_GAP_CSS_PX = 26;
    const CONT_TOP_GAP_CSS_PX = 22;
    const PAGE1_USABLE_CSS_PX = PAGE_CONTENT_CSS_PX - SAFE_BOTTOM_GAP_CSS_PX;

    const templateRoot = clonedTarget.firstElementChild as HTMLElement | null;
    if (templateRoot) {
      templateRoot.style.minHeight = '0';
      templateRoot.style.height = 'auto';
      templateRoot.style.justifyContent = 'flex-start';
    }

    const waitFrame = () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });

    await waitFrame();

    const getRelRect = (el: Element) => {
      const rootTop = clonedTarget.getBoundingClientRect().top;
      const r = el.getBoundingClientRect();
      return {
        top: r.top - rootTop,
        bottom: r.bottom - rootTop,
        height: r.height
      };
    };

    const getContentBottomCss = (): number => {
      const blocks = Array.from(
        clonedTarget.querySelectorAll('[data-pdf-block], table')
      );
      if (blocks.length === 0) {
        return clonedTarget.getBoundingClientRect().height;
      }
      let maxBottom = 0;
      for (const el of blocks) {
        const b = getRelRect(el).bottom;
        if (b > maxBottom) maxBottom = b;
      }
      return Math.min(clonedTarget.getBoundingClientRect().height, maxBottom + 4);
    };

    // Slight spacing tightening pass so near-1-page quotes fit cleanly on page 1
    const initialBottom = getContentBottomCss();
    if (initialBottom > PAGE1_USABLE_CSS_PX && initialBottom <= PAGE1_USABLE_CSS_PX * 1.15) {
      const savedStyles: Array<{ el: HTMLElement; cssText: string }> = [];
      const saveAndSet = (el: HTMLElement, fn: () => void) => {
        savedStyles.push({ el, cssText: el.style.cssText });
        fn();
      };

      if (templateRoot) {
        saveAndSet(templateRoot, () => {
          templateRoot.style.padding = '22px 34px';
        });
      }
      clonedTarget.querySelectorAll('th, td').forEach((cell) => {
        const htmlCell = cell as HTMLElement;
        saveAndSet(htmlCell, () => {
          htmlCell.style.paddingTop = '5px';
          htmlCell.style.paddingBottom = '5px';
        });
      });
      clonedTarget.querySelectorAll('[data-pdf-block]').forEach((blk) => {
        const htmlBlk = blk as HTMLElement;
        const kind = htmlBlk.getAttribute('data-pdf-block');
        if (kind === 'header') {
          saveAndSet(htmlBlk, () => {
            htmlBlk.style.paddingBottom = '8px';
            htmlBlk.style.marginBottom = '6px';
          });
        } else if (kind === 'parties') {
          saveAndSet(htmlBlk, () => {
            htmlBlk.style.paddingTop = '10px';
            htmlBlk.style.paddingBottom = '10px';
            htmlBlk.style.marginBottom = '6px';
          });
        } else if (kind === 'payment' || kind === 'totals') {
          saveAndSet(htmlBlk, () => {
            htmlBlk.style.padding = '8px 10px';
          });
        } else if (kind === 'signature') {
          saveAndSet(htmlBlk, () => {
            htmlBlk.style.paddingTop = '10px';
          });
        } else if (kind === 'doc-meta') {
          saveAndSet(htmlBlk, () => {
            htmlBlk.style.paddingTop = '8px';
            htmlBlk.style.marginTop = '6px';
          });
        }
      });
      // Also tighten vertical padding on direct section wrappers inside templateRoot
      if (templateRoot) {
        templateRoot.querySelectorAll(':scope > div > div').forEach((child) => {
          const htmlChild = child as HTMLElement;
          if (!htmlChild.hasAttribute('data-pdf-block')) {
            const pt = parseFloat(window.getComputedStyle(htmlChild).paddingTop) || 0;
            const pb = parseFloat(window.getComputedStyle(htmlChild).paddingBottom) || 0;
            if (pt > 10 || pb > 10) {
              saveAndSet(htmlChild, () => {
                if (pt > 10) htmlChild.style.paddingTop = '8px';
                if (pb > 10) htmlChild.style.paddingBottom = '8px';
              });
            }
          }
        });
      }

      await waitFrame();
      if (getContentBottomCss() > PAGE1_USABLE_CSS_PX) {
        for (const s of savedStyles) {
          s.el.style.cssText = s.cssText;
        }
        await waitFrame();
      }
    }

    // Track added marginTop adjustments so we can reset/rebalance cleanly
    const addedMargins = new Map<HTMLElement, number>();
    const setAddedMarginTop = (el: HTMLElement, extraPx: number) => {
      const prevExtra = addedMargins.get(el) || 0;
      const baseMargin = (parseFloat(window.getComputedStyle(el).marginTop) || 0) - prevExtra;
      el.style.marginTop = `${Math.max(0, baseMargin + extraPx)}px`;
      addedMargins.set(el, extraPx);
    };
    const clearAddedMarginTop = (el: HTMLElement) => {
      const prevExtra = addedMargins.get(el);
      if (prevExtra !== undefined) {
        const current = parseFloat(window.getComputedStyle(el).marginTop) || 0;
        el.style.marginTop = `${Math.max(0, current - prevExtra)}px`;
        addedMargins.delete(el);
      }
    };

    interface PageSliceCss {
      start: number;
      end: number;
      maxEnd: number;
      topPad: number;
      repeatHeader: boolean;
    }

    const tableEl = clonedTarget.querySelector('table');
    const theadEl = tableEl?.querySelector('thead') || null;
    const notesEl = clonedTarget.querySelector('[data-pdf-block="notes"]') as HTMLElement | null;
    const termsEl = clonedTarget.querySelector('[data-pdf-block="terms"]') as HTMLElement | null;
    const paymentEl = clonedTarget.querySelector('[data-pdf-block="payment"]') as HTMLElement | null;
    const totalsEl = clonedTarget.querySelector('[data-pdf-block="totals"]') as HTMLElement | null;
    const signatureEl = clonedTarget.querySelector('[data-pdf-block="signature"]') as HTMLElement | null;
    const docMetaEl = clonedTarget.querySelector('[data-pdf-block="doc-meta"]') as HTMLElement | null;

    const postTableBlocks = [notesEl, termsEl, paymentEl, totalsEl, signatureEl, docMetaEl].filter(
      (el): el is HTMLElement => Boolean(el)
    );
    const contentOnlyPostBlocks = [notesEl, termsEl, paymentEl, totalsEl].filter(
      (el): el is HTMLElement => Boolean(el)
    );

    const buildPagesCss = async (forcedEarlyTableBreakRow?: HTMLTableRowElement | null): Promise<PageSliceCss[]> => {
      await waitFrame();
      const pagesCss: PageSliceCss[] = [];
      let currentPos = 0;
      let pageIndex = 0;
      const headerH = theadEl ? getRelRect(theadEl).height : 0;

      while (pageIndex < 50) {
        const totalBottom = getContentBottomCss();
        if (currentPos >= totalBottom - 1) break;

        const topPad = pageIndex === 0 ? 0 : CONT_TOP_GAP_CSS_PX;
        const tRect = tableEl ? getRelRect(tableEl) : null;
        const continuesTable = Boolean(
          tRect && theadEl && currentPos > tRect.top + headerH + 1 && currentPos < tRect.bottom - 1
        );
        const repHeader = continuesTable ? headerH : 0;
        const capacity = PAGE_CONTENT_CSS_PX - topPad - repHeader - SAFE_BOTTOM_GAP_CSS_PX;
        const maxEnd = currentPos + capacity;

        if (totalBottom <= maxEnd) {
          pagesCss.push({
            start: currentPos,
            end: totalBottom,
            maxEnd,
            topPad,
            repeatHeader: continuesTable
          });
          break;
        }

        const rowEls = tableEl ? Array.from(tableEl.querySelectorAll('tbody tr')) : [];
        let pageEnd = maxEnd;

        if (tRect && maxEnd <= tRect.bottom + 2 && rowEls.length > 0) {
          // Break cleanly between table rows without splitting any row
          let chosenRow: HTMLTableRowElement | null = null;
          for (const row of rowEls) {
            const rr = getRelRect(row);
            if (rr.bottom > maxEnd) {
              chosenRow = row;
              break;
            }
          }
          if (
            forcedEarlyTableBreakRow &&
            tRect.bottom <= maxEnd + 200 &&
            getRelRect(forcedEarlyTableBreakRow).top > currentPos + repHeader + 24 &&
            getRelRect(forcedEarlyTableBreakRow).top < maxEnd
          ) {
            chosenRow = forcedEarlyTableBreakRow;
          }
          if (chosenRow) {
            const cr = getRelRect(chosenRow);
            if (cr.top > currentPos + repHeader + 20) {
              pageEnd = cr.top;
            }
          }
        } else {
          // Post-table blocks: push any straddling block cleanly onto the next page
          const fullPageCap = PAGE_CONTENT_CSS_PX - CONT_TOP_GAP_CSS_PX - SAFE_BOTTOM_GAP_CSS_PX;
          const pushedInPass: Array<{ blk: HTMLElement; baseTop: number }> = [];
          for (const blk of postTableBlocks) {
            const br = getRelRect(blk);
            if (
              br.top < maxEnd - 1 &&
              br.bottom > maxEnd &&
              br.top > currentPos + 12 &&
              br.height <= fullPageCap
            ) {
              const prevExtra = addedMargins.get(blk) || 0;
              pushedInPass.push({ blk, baseTop: br.top - prevExtra });
              setAddedMarginTop(blk, prevExtra + (maxEnd - br.top + 4));
            }
          }
          if (pushedInPass.length > 0) {
            await waitFrame();
          }
          // Snap pageEnd to just after the last block ending before maxEnd
          let lastSafeBottom = tRect && tRect.bottom <= maxEnd ? tRect.bottom : currentPos;
          for (const blk of postTableBlocks) {
            const br = getRelRect(blk);
            if (br.bottom <= maxEnd + 1 && br.bottom > lastSafeBottom) {
              lastSafeBottom = br.bottom;
            }
          }
          if (lastSafeBottom > currentPos + 12) {
            pageEnd = Math.min(maxEnd, lastSafeBottom + 2);
          }
          // Tighten pushed blocks so they start right after pageEnd (no extra top gap on next page)
          if (pushedInPass.length > 0) {
            for (const { blk } of pushedInPass) {
              clearAddedMarginTop(blk);
            }
            await waitFrame();
            for (const { blk } of pushedInPass) {
              const naturalTop = getRelRect(blk).top;
              if (naturalTop < pageEnd + 2) {
                setAddedMarginTop(blk, pageEnd + 2 - naturalTop);
              }
            }
            await waitFrame();
          }
        }

        if (pageEnd <= currentPos + 4) {
          pageEnd = Math.min(totalBottom, maxEnd);
        }

        pagesCss.push({
          start: currentPos,
          end: pageEnd,
          maxEnd,
          topPad,
          repeatHeader: continuesTable
        });
        currentPos = pageEnd;
        pageIndex++;
      }

      return pagesCss;
    };

    let pagesCss = await buildPagesCss();

    // Prevent signature / doc-meta from sitting alone or fragmenting on the last page
    for (let attempt = 0; attempt < 4 && pagesCss.length >= 2; attempt++) {
      const lastPage = pagesCss[pagesCss.length - 1];
      const prevPage = pagesCss[pagesCss.length - 2];

      const rowsOnLast = tableEl
        ? Array.from(tableEl.querySelectorAll('tbody tr')).some((r) => {
            const rr = getRelRect(r);
            return rr.top >= lastPage.start - 2 && rr.bottom <= lastPage.end + 2;
          })
        : false;

      const contentBlocksOnLast = contentOnlyPostBlocks.some((blk) => {
        const br = getRelRect(blk);
        return br.top >= lastPage.start - 2 && br.bottom <= lastPage.end + 2;
      });

      const sigOnLast = signatureEl ? getRelRect(signatureEl).top >= lastPage.start - 2 : false;
      const sigOnPrev = signatureEl
        ? getRelRect(signatureEl).bottom <= prevPage.end + 2 && getRelRect(signatureEl).top >= prevPage.start - 2
        : false;
      const metaOnLast = docMetaEl ? getRelRect(docMetaEl).top >= lastPage.start - 2 : false;

      if (sigOnPrev && metaOnLast && !rowsOnLast && !contentBlocksOnLast && signatureEl) {
        // Doc meta spilled alone after signature: pull signature onto lastPage with doc meta
        const sr = getRelRect(signatureEl);
        const prevExtra = addedMargins.get(signatureEl) || 0;
        setAddedMarginTop(signatureEl, prevExtra + (prevPage.maxEnd - sr.top + 4));
        pagesCss = await buildPagesCss();
        continue;
      }

      if ((sigOnLast || metaOnLast) && !rowsOnLast && !contentBlocksOnLast) {
        // Signature (and/or doc-meta) is alone on the last page: pull the preceding block with it
        const blocksOnPrev = contentOnlyPostBlocks
          .map((blk) => ({ blk, rect: getRelRect(blk) }))
          .filter(({ rect }) => rect.top >= prevPage.start + 8 && rect.bottom <= prevPage.end + 2)
          .sort((a, b) => b.rect.bottom - a.rect.bottom);

        if (blocksOnPrev.length > 0) {
          const pull = blocksOnPrev[0];
          if (signatureEl) clearAddedMarginTop(signatureEl);
          if (docMetaEl) clearAddedMarginTop(docMetaEl);
          const prevExtra = addedMargins.get(pull.blk) || 0;
          setAddedMarginTop(pull.blk, prevExtra + (prevPage.maxEnd - pull.rect.top + 4));
          pagesCss = await buildPagesCss();
          continue;
        }

        // If prevPage ended with table rows, pull the last 2 rows onto lastPage
        if (tableEl) {
          const rowsOnPrev = Array.from(tableEl.querySelectorAll('tbody tr')).filter((r) => {
            const rr = getRelRect(r);
            return rr.top >= prevPage.start - 2 && rr.bottom <= prevPage.end + 2;
          });
          if (rowsOnPrev.length >= 4) {
            if (signatureEl) clearAddedMarginTop(signatureEl);
            if (docMetaEl) clearAddedMarginTop(docMetaEl);
            const earlyRow = rowsOnPrev[rowsOnPrev.length - 2] as HTMLTableRowElement;
            pagesCss = await buildPagesCss(earlyRow);
            continue;
          }
        }
      }

      break;
    }

    // Capture full quotation after DOM page-break adjustments
    const canvas = await html2canvas(clonedTarget, {
      scale: SCALE,
      useCORS: true,
      allowTaint: false,
      logging: false,
      backgroundColor: '#ffffff',
      width: A4_WIDTH_PX,
      windowWidth: A4_WIDTH_PX
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    // =========================================
    // TABLE HEADER EXTRACTION
    // =========================================

    const rootRect = clonedTarget.getBoundingClientRect();
    const canvasScale = canvas.width / A4_WIDTH_PX;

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

    // =========================================
    // PAGE CALCULATION (CANVAS COORDINATES)
    // =========================================

    const contentHeightPx = (CONTENT_HEIGHT_MM / PAGE_WIDTH_MM) * canvas.width;
    const totalHeightPx = canvas.height;

    const pages = pagesCss.map((p) => ({
      start: Math.max(0, Math.round(p.start * canvasScale)),
      end: Math.min(totalHeightPx, Math.round(p.end * canvasScale)),
      topPad: Math.round(p.topPad * canvasScale),
      repeatHeader: p.repeatHeader
    })).filter((p) => p.end > p.start + 4);

    if (pages.length === 0) {
      pages.push({
        start: 0,
        end: totalHeightPx,
        topPad: 0,
        repeatHeader: false
      });
    }

    // =========================================
    // GENERATE EACH PAGE
    // =========================================

    for (let i = 0; i < pages.length; i++) {
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }

      const page = pages[i];
      const repeatedHeaderHeight = page.repeatHeader && tableHeaderCanvas ? headerHeight : 0;
      const sourceHeight = Math.min(page.end - page.start, totalHeightPx - page.start);

      // A4 page canvas with reserved footer area
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvas.width;
      pageCanvas.height = Math.ceil(contentHeightPx);

      const ctx = pageCanvas.getContext('2d');
      if (!ctx) {
        throw new Error('Unable to create PDF page canvas.');
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

      // Repeat table header on continuing pages below top margin.
      if (page.repeatHeader && tableHeaderCanvas) {
        ctx.drawImage(tableHeaderCanvas, 0, page.topPad);
      }

      // Draw page content below top margin & repeated table header.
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

      // Convert page to image
      const imageData = pageCanvas.toDataURL(
        'image/jpeg',
        0.96
      );

      pdf.addImage(
        imageData,
        'JPEG',
        0,
        0,
        PAGE_WIDTH_MM,
        CONTENT_HEIGHT_MM,
        undefined,
        'FAST'
      );

      // =========================================
      // ADVERTISEMENT FOOTER
      // =========================================

      const footerTop = CONTENT_HEIGHT_MM;

      // Footer background
      pdf.setFillColor(248, 250, 252);

      pdf.rect(
        0,
        footerTop,
        PAGE_WIDTH_MM,
        FOOTER_HEIGHT_MM,
        'F'
      );

      // Footer top border
      pdf.setDrawColor(229, 231, 235);
      pdf.setLineWidth(0.2);

      pdf.line(
        12,
        footerTop,
        198,
        footerTop
      );

      // LEFT: LOGO
      const logoX = 13;
      const logoY = 288;
      const logoSize = 6;

      if (logoData) {
        try {
          const format = logoData.startsWith('data:image/png')
            ? 'PNG'
            : logoData.startsWith('data:image/webp')
              ? 'WEBP'
              : 'JPEG';

          pdf.addImage(
            logoData,
            format,
            logoX,
            logoY,
            logoSize,
            logoSize,
            undefined,
            'FAST'
          );
        } catch {
          // Continue without logo.
        }
      }

      // LEFT: BRAND NAME
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.setTextColor(45, 45, 45);

      pdf.text(
        BRAND_NAME,
        logoX + 9,
        292
      );

      // CENTER: PAGE NUMBER
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7);
      pdf.setTextColor(130, 130, 130);

      pdf.text(
        `Page ${i + 1} of ${pages.length}`,
        105,
        292,
        { align: 'center' }
      );

      // RIGHT: WEBSITE URL
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.setTextColor(37, 99, 235);

      const websiteText = websiteUrl.replace(
        /^https?:\/\//,
        ''
      );

      pdf.text(
        websiteText,
        197,
        292,
        { align: 'right' }
      );

      // Website underline
      const linkWidth = pdf.getTextWidth(websiteText);

      pdf.setDrawColor(37, 99, 235);
      pdf.setLineWidth(0.15);

      pdf.line(
        197 - linkWidth,
        293,
        197,
        293
      );

      // Clickable website
      pdf.link(
        197 - linkWidth,
        287,
        linkWidth,
        7,
        { url: websiteUrl }
      );
    }

    // =========================================
    // DOWNLOAD PDF
    // =========================================

    const prefix = documentType === 'invoice' ? 'Invoice' : 'Quotation';
    const fallbackNum = documentType === 'invoice' ? 'INV-2026-01' : 'QUO-2026-01';
    const cleanNumber = (quoteNumber || fallbackNum)
      .trim()
      .replace(/[^a-zA-Z0-9_\-\.]/g, '_');

    pdf.save(`${prefix}-${cleanNumber}.pdf`);
    trackPdfDownload(documentType);

    // Confetti
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: [
          '#0070f3',
          '#171717',
          '#50e3c2',
          '#7928ca'
        ]
      });
    } catch {
      // Decorative only.
    }

  } finally {
    if (cloneWrapper.parentNode) {
      cloneWrapper.parentNode.removeChild(cloneWrapper);
    }
  }
}

// =========================================
// PRINT
// =========================================

export function printQuote(): void {
  if (typeof window !== 'undefined') {
    window.print();
  }
}
