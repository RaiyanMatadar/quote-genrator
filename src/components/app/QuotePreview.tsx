import React, { useState, useEffect, useRef } from 'react';
import type { QuoteData } from '../../types/quote';
import { QuoteDocumentView } from './templates/QuoteDocumentView';
import { ZoomIn, ZoomOut, Maximize2, Expand, Printer } from 'lucide-react';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import type { PdfExportStatus } from '../../hooks/usePdfExport';
import { DownloadPdfButton } from './DownloadPdfButton';
import { PostDownloadBar } from './PostDownloadBar';
import { getPaperDimensionsPx } from './templates/templateViewModel';

interface QuotePreviewProps {
  quote: QuoteData;
  ui: SiteUiDictionary;
  isInvoice: boolean;
  printTargetRef: React.RefObject<HTMLDivElement | null>;
  exportStatus: PdfExportStatus;
  hasDownloaded: boolean;
  lastDownloadedFilename: string | null;
  onOpenFullViewer: () => void;
  onDownloadPdf: () => void;
  onCreateAnother: () => void;
  onSwitchType: () => void;
  onDismissPostDownload: () => void;
}

function computeFitZoom(containerWidth: number, paperWidthPx: number, maxZoom: number = 1): number {
  const padding = containerWidth < 640 ? 20 : 48;
  const availableWidth = containerWidth - padding;
  const zoom = Math.max(0.25, Math.min(maxZoom, availableWidth / paperWidthPx));
  return Number(zoom.toFixed(2));
}

export const QuotePreview: React.FC<QuotePreviewProps> = React.memo(({
  quote,
  ui,
  isInvoice,
  printTargetRef,
  exportStatus,
  hasDownloaded,
  lastDownloadedFilename,
  onOpenFullViewer,
  onDownloadPdf,
  onCreateAnother,
  onSwitchType,
  onDismissPostDownload,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const paper = getPaperDimensionsPx(quote.paperSize);
  const paperWidthPx = paper.widthPx;
  const paperHeightPx = paper.heightPx;
  const [zoomLevel, setZoomLevel] = useState<number>(0.85);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const autoScale = () => {
      const containerW = el.clientWidth;
      if (containerW <= 0) return;

      const padding = containerW < 640 ? 20 : 48;
      if (containerW - padding < paperWidthPx) {
        setZoomLevel(computeFitZoom(containerW, paperWidthPx, 1));
      } else {
        setZoomLevel(0.85);
      }
    };

    autoScale();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(autoScale);
      ro.observe(el);
    }

    window.addEventListener('resize', autoScale);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', autoScale);
    };
  }, [paperWidthPx]);

  const handleFitWidth = () => {
    if (containerRef.current) {
      setZoomLevel(computeFitZoom(containerRef.current.clientWidth, paperWidthPx, 1.2));
    }
  };

  const effectiveWidth = Math.round(paperWidthPx * zoomLevel);
  const effectiveHeight = Math.round(paperHeightPx * zoomLevel);

  return (
    <div className="flex flex-col lg:max-h-[calc(100vh-6rem)] bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) rounded-xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) overflow-hidden shadow-[var(--shadow-card)] transition-colors">
      {/* Preview Header & Controls */}
      <div className="bg-(--color-sheet) dark:bg-(--color-sheet-dark) border-b border-(--color-hairline-warm) dark:border-(--color-hairline-dark) px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 no-print">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span className="text-xs font-mono font-medium text-(--color-body-warm) dark:text-(--color-body-dark) uppercase tracking-wider whitespace-nowrap">
            {ui.livePreview}
          </span>
          <span className="text-[11px] bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) px-2 py-0.5 rounded-md font-mono tabular-nums shrink-0">
            {Math.round(zoomLevel * 100)}%
          </span>
          <span className="hidden sm:inline-block text-[10px] bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-muted-warm) dark:text-(--color-muted-dark) px-2 py-0.5 rounded-md font-mono uppercase tracking-wider shrink-0">
            {quote.paperSize === 'letter' ? 'Letter' : 'A4'}
          </span>
        </div>

        {/* Viewport Zoom & Full-Page Viewer Controls */}
        <div className="flex items-center gap-0.5 sm:gap-1 xl:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.max(0.35, Number((z - 0.1).toFixed(2))))}
            title={ui.zoomOut}
            aria-label={ui.zoomOut}
            className="p-2 text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) rounded-lg hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark) active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleFitWidth}
            title={ui.fitWidth}
            aria-label={ui.fitWidth}
            className="p-2 text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) rounded-lg hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark) active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.min(1.3, Number((z + 0.1).toFixed(2))))}
            title={ui.zoomIn}
            aria-label={ui.zoomIn}
            className="p-2 text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) rounded-lg hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark) active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-4 bg-(--color-hairline-warm) dark:bg-(--color-hairline-dark-soft) mx-0.5 sm:mx-1" />

          {/* Dedicated Full-Page Google Drive Style Viewer Button */}
          <button
            type="button"
            onClick={onOpenFullViewer}
            title="Open Dedicated Full-Screen PDF Viewer"
            aria-label="Full Viewer"
            className="min-h-8 px-3 py-1 text-xs font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) hover:bg-(--color-hairline-warm)/70 dark:hover:bg-(--color-paper-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-lg flex items-center gap-1.5 shrink-0 whitespace-nowrap active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[var(--ease-ui)] shadow-whisper cursor-pointer"
          >
            <Expand className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline lg:hidden xl:inline">Full Viewer</span>
          </button>
        </div>
      </div>

      {/* Preview Viewport Canvas */}
      <div
        ref={containerRef}
        className="flex-1 min-h-[320px] lg:min-h-0 overflow-x-auto overflow-y-auto overscroll-contain p-3.5 sm:p-5 bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) flex items-start justify-center max-w-full relative group"
      >
        {/* Desktop Hover Expand Action */}
        <button
          type="button"
          onClick={onOpenFullViewer}
          aria-label="Open Dedicated Full-Screen PDF Viewer"
          className="hidden lg:flex items-center gap-1.5 absolute top-4 right-4 z-20 px-3 py-1.5 rounded-lg bg-(--color-ink-warm) dark:bg-(--color-ink-dark) text-(--color-sheet) dark:text-(--color-ink-warm) text-[11px] font-mono font-medium opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-[opacity,transform,background-color] duration-150 ease-[var(--ease-ui)] shadow-lift cursor-pointer active:scale-[0.97]"
        >
          <Expand className="w-3 h-3" aria-hidden="true" />
          <span>Click to Open Full Viewer</span>
        </button>

        {/* Scaled A4 Document Container (strictly light paper) */}
        <div
          style={{
            width: `${effectiveWidth}px`,
            height: `${effectiveHeight}px`,
            position: 'relative',
            colorScheme: 'light',
          }}
          className="bg-white text-[#0F172A] shadow-[var(--shadow-paper)] ring-1 ring-[#0F172A]/8 rounded-[3px] print-sheet shrink-0 transition-[box-shadow] duration-150 ease-[var(--ease-ui)] group-hover:ring-2 lg:group-hover:ring-(--color-accent)/30 mx-auto"
        >
          <div
            id="quotation-print-target"
            ref={printTargetRef}
            style={{
              width: `${paperWidthPx}px`,
              minWidth: `${paperWidthPx}px`,
              maxWidth: `${paperWidthPx}px`,
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'top left',
              position: 'absolute',
              top: 0,
              left: 0
            }}
          >
            <QuoteDocumentView quote={quote} />
          </div>
        </div>
      </div>

      {/* Prominent Sticky Export Action Footer */}
      <div className="bg-(--color-sheet) dark:bg-(--color-sheet-dark) border-t border-(--color-hairline-warm) dark:border-(--color-hairline-dark) p-3 sm:p-4 space-y-3 no-print">
        <div className="flex items-center gap-2">
          <DownloadPdfButton
            exportStatus={exportStatus}
            ui={ui}
            onClick={onDownloadPdf}
            size="lg"
            className="flex-1 min-w-0"
          />
          <button
            type="button"
            onClick={() => window.print()}
            title={ui.btnPrint}
            aria-label={ui.btnPrint}
            className="h-11 sm:h-12 px-3.5 rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) hover:bg-(--color-hairline-warm)/70 dark:hover:bg-(--color-paper-dark) text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) active:scale-[0.98] text-xs font-medium inline-flex items-center justify-center gap-1.5 shrink-0 transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">{ui.btnPrint}</span>
          </button>
        </div>

        {!hasDownloaded && (
          <p className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) text-center">
            {ui.noSignupInstantHint || 'Instant download · No sign-up required'}
          </p>
        )}

        {hasDownloaded && (
          <PostDownloadBar
            isInvoice={isInvoice}
            isExporting={exportStatus === 'generating'}
            fileName={lastDownloadedFilename}
            ui={ui}
            onDownloadAgain={onDownloadPdf}
            onCreateAnother={onCreateAnother}
            onSwitchType={onSwitchType}
            onDismiss={onDismissPostDownload}
          />
        )}
      </div>
    </div>
  );
});

QuotePreview.displayName = 'QuotePreview';
