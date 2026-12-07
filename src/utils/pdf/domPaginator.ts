export interface PageSliceCss {
  start: number;
  end: number;
  maxEnd: number;
  topPad: number;
  repeatHeader: boolean;
}

const SAFE_BOTTOM_GAP_CSS_PX = 26;
const CONT_TOP_GAP_CSS_PX = 22;

function waitFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function getRelRect(root: HTMLElement, el: Element) {
  const rootTop = root.getBoundingClientRect().top;
  const r = el.getBoundingClientRect();
  return {
    top: r.top - rootTop,
    bottom: r.bottom - rootTop,
    height: r.height,
  };
}

function getContentBottomCss(root: HTMLElement): number {
  const blocks = Array.from(root.querySelectorAll('[data-pdf-block], table'));
  if (blocks.length === 0) {
    return root.getBoundingClientRect().height;
  }
  let maxBottom = 0;
  for (const el of blocks) {
    const b = getRelRect(root, el).bottom;
    if (b > maxBottom) maxBottom = b;
  }
  return Math.min(root.getBoundingClientRect().height, maxBottom + 4);
}

/**
 * Gently tightens spacing if content overflows page 1 by <= 15%, reverting if it still spans 2+ pages.
 */
async function tightenNearOnePage(
  clonedTarget: HTMLElement,
  templateRoot: HTMLElement | null,
  page1UsableCssPx: number
): Promise<void> {
  const initialBottom = getContentBottomCss(clonedTarget);
  if (initialBottom <= page1UsableCssPx || initialBottom > page1UsableCssPx * 1.15) {
    return;
  }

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

  clonedTarget.querySelectorAll<HTMLElement>('th, td').forEach((cell) => {
    saveAndSet(cell, () => {
      cell.style.paddingTop = '5px';
      cell.style.paddingBottom = '5px';
    });
  });

  clonedTarget.querySelectorAll<HTMLElement>('[data-pdf-block]').forEach((blk) => {
    const kind = blk.getAttribute('data-pdf-block');
    if (kind === 'header') {
      saveAndSet(blk, () => {
        blk.style.paddingBottom = '8px';
        blk.style.marginBottom = '6px';
      });
    } else if (kind === 'parties') {
      saveAndSet(blk, () => {
        blk.style.paddingTop = '10px';
        blk.style.paddingBottom = '10px';
        blk.style.marginBottom = '6px';
      });
    } else if (kind === 'payment' || kind === 'totals') {
      saveAndSet(blk, () => {
        blk.style.padding = '8px 10px';
      });
    } else if (kind === 'signature') {
      saveAndSet(blk, () => {
        blk.style.paddingTop = '10px';
      });
    } else if (kind === 'doc-meta') {
      saveAndSet(blk, () => {
        blk.style.paddingTop = '8px';
        blk.style.marginTop = '6px';
      });
    }
  });

  if (templateRoot) {
    templateRoot.querySelectorAll<HTMLElement>(':scope > div > div').forEach((child) => {
      if (!child.hasAttribute('data-pdf-block')) {
        const pt = parseFloat(window.getComputedStyle(child).paddingTop) || 0;
        const pb = parseFloat(window.getComputedStyle(child).paddingBottom) || 0;
        if (pt > 10 || pb > 10) {
          saveAndSet(child, () => {
            if (pt > 10) child.style.paddingTop = '8px';
            if (pb > 10) child.style.paddingBottom = '8px';
          });
        }
      }
    });
  }

  await waitFrame();
  if (getContentBottomCss(clonedTarget) > page1UsableCssPx) {
    for (const s of savedStyles) {
      s.el.style.cssText = s.cssText;
    }
    await waitFrame();
  }
}

/**
 * Computes clean CSS-pixel page slices across table rows and `[data-pdf-block]` sections,
 * preventing split rows and orphaned signature/meta blocks.
 */
export async function paginateClonedDocument(
  clonedTarget: HTMLElement,
  pageContentCssPx: number
): Promise<PageSliceCss[]> {
  const page1UsableCssPx = pageContentCssPx - SAFE_BOTTOM_GAP_CSS_PX;

  const templateRoot = clonedTarget.querySelector<HTMLElement>(':scope > *');
  if (templateRoot) {
    templateRoot.style.minHeight = '0';
    templateRoot.style.height = 'auto';
    templateRoot.style.justifyContent = 'flex-start';
  }

  await waitFrame();
  await tightenNearOnePage(clonedTarget, templateRoot, page1UsableCssPx);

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

  const tableEl = clonedTarget.querySelector('table');
  const theadEl = tableEl?.querySelector('thead') || null;
  const notesEl = clonedTarget.querySelector<HTMLElement>('[data-pdf-block="notes"]');
  const termsEl = clonedTarget.querySelector<HTMLElement>('[data-pdf-block="terms"]');
  const paymentEl = clonedTarget.querySelector<HTMLElement>('[data-pdf-block="payment"]');
  const totalsEl = clonedTarget.querySelector<HTMLElement>('[data-pdf-block="totals"]');
  const signatureEl = clonedTarget.querySelector<HTMLElement>('[data-pdf-block="signature"]');
  const docMetaEl = clonedTarget.querySelector<HTMLElement>('[data-pdf-block="doc-meta"]');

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
    const headerH = theadEl ? getRelRect(clonedTarget, theadEl).height : 0;

    while (pageIndex < 50) {
      const totalBottom = getContentBottomCss(clonedTarget);
      if (currentPos >= totalBottom - 1) break;

      const topPad = pageIndex === 0 ? 0 : CONT_TOP_GAP_CSS_PX;
      const tRect = tableEl ? getRelRect(clonedTarget, tableEl) : null;
      const continuesTable = Boolean(
        tRect && theadEl && currentPos > tRect.top + headerH + 1 && currentPos < tRect.bottom - 1
      );
      const repHeader = continuesTable ? headerH : 0;
      const capacity = pageContentCssPx - topPad - repHeader - SAFE_BOTTOM_GAP_CSS_PX;
      const maxEnd = currentPos + capacity;

      if (totalBottom <= maxEnd) {
        pagesCss.push({
          start: currentPos,
          end: totalBottom,
          maxEnd,
          topPad,
          repeatHeader: continuesTable,
        });
        break;
      }

      const rowEls = tableEl ? Array.from(tableEl.querySelectorAll<HTMLTableRowElement>('tbody tr')) : [];
      let pageEnd = maxEnd;

      if (tRect && maxEnd <= tRect.bottom + 2 && rowEls.length > 0) {
        let chosenRow: HTMLTableRowElement | null = null;
        for (const row of rowEls) {
          const rr = getRelRect(clonedTarget, row);
          if (rr.bottom > maxEnd) {
            chosenRow = row;
            break;
          }
        }
        if (
          forcedEarlyTableBreakRow &&
          tRect.bottom <= maxEnd + 200 &&
          getRelRect(clonedTarget, forcedEarlyTableBreakRow).top > currentPos + repHeader + 24 &&
          getRelRect(clonedTarget, forcedEarlyTableBreakRow).top < maxEnd
        ) {
          chosenRow = forcedEarlyTableBreakRow;
        }
        if (chosenRow) {
          const cr = getRelRect(clonedTarget, chosenRow);
          if (cr.top > currentPos + repHeader + 20) {
            pageEnd = cr.top;
          }
        }
      } else {
        const fullPageCap = pageContentCssPx - CONT_TOP_GAP_CSS_PX - SAFE_BOTTOM_GAP_CSS_PX;
        const pushedInPass: Array<{ blk: HTMLElement; baseTop: number }> = [];
        for (const blk of postTableBlocks) {
          const br = getRelRect(clonedTarget, blk);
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
        let lastSafeBottom = tRect && tRect.bottom <= maxEnd ? tRect.bottom : currentPos;
        for (const blk of postTableBlocks) {
          const br = getRelRect(clonedTarget, blk);
          if (br.bottom <= maxEnd + 1 && br.bottom > lastSafeBottom) {
            lastSafeBottom = br.bottom;
          }
        }
        if (lastSafeBottom > currentPos + 12) {
          pageEnd = Math.min(maxEnd, lastSafeBottom + 2);
        }
        if (pushedInPass.length > 0) {
          for (const { blk } of pushedInPass) {
            clearAddedMarginTop(blk);
          }
          await waitFrame();
          for (const { blk } of pushedInPass) {
            const naturalTop = getRelRect(clonedTarget, blk).top;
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
        repeatHeader: continuesTable,
      });
      currentPos = pageEnd;
      pageIndex++;
    }

    return pagesCss;
  };

  let pagesCss = await buildPagesCss();

  // Prevent signature / doc-meta from sitting alone on the final page
  for (let attempt = 0; attempt < 4 && pagesCss.length >= 2; attempt++) {
    const lastPage = pagesCss[pagesCss.length - 1];
    const prevPage = pagesCss[pagesCss.length - 2];

    const rowsOnLast = tableEl
      ? Array.from(tableEl.querySelectorAll('tbody tr')).some((r) => {
          const rr = getRelRect(clonedTarget, r);
          return rr.top >= lastPage.start - 2 && rr.bottom <= lastPage.end + 2;
        })
      : false;

    const contentBlocksOnLast = contentOnlyPostBlocks.some((blk) => {
      const br = getRelRect(clonedTarget, blk);
      return br.top >= lastPage.start - 2 && br.bottom <= lastPage.end + 2;
    });

    const sigOnLast = signatureEl ? getRelRect(clonedTarget, signatureEl).top >= lastPage.start - 2 : false;
    const sigOnPrev = signatureEl
      ? getRelRect(clonedTarget, signatureEl).bottom <= prevPage.end + 2 &&
        getRelRect(clonedTarget, signatureEl).top >= prevPage.start - 2
      : false;
    const metaOnLast = docMetaEl ? getRelRect(clonedTarget, docMetaEl).top >= lastPage.start - 2 : false;

    if (sigOnPrev && metaOnLast && !rowsOnLast && !contentBlocksOnLast && signatureEl) {
      const sr = getRelRect(clonedTarget, signatureEl);
      const prevExtra = addedMargins.get(signatureEl) || 0;
      setAddedMarginTop(signatureEl, prevExtra + (prevPage.maxEnd - sr.top + 4));
      pagesCss = await buildPagesCss();
      continue;
    }

    if ((sigOnLast || metaOnLast) && !rowsOnLast && !contentBlocksOnLast) {
      const blocksOnPrev = contentOnlyPostBlocks
        .map((blk) => ({ blk, rect: getRelRect(clonedTarget, blk) }))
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

      if (tableEl) {
        const rowsOnPrev = Array.from(tableEl.querySelectorAll<HTMLTableRowElement>('tbody tr')).filter((r) => {
          const rr = getRelRect(clonedTarget, r);
          return rr.top >= prevPage.start - 2 && rr.bottom <= prevPage.end + 2;
        });
        if (rowsOnPrev.length >= 4) {
          if (signatureEl) clearAddedMarginTop(signatureEl);
          if (docMetaEl) clearAddedMarginTop(docMetaEl);
          const earlyRow = rowsOnPrev[rowsOnPrev.length - 2];
          pagesCss = await buildPagesCss(earlyRow);
          continue;
        }
      }
    }

    break;
  }

  return pagesCss;
}
