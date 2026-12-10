import React, { useState, useEffect, useRef } from 'react';
import type { QuoteData } from '../../types/quote';
import { QuoteDocumentView } from './templates/QuoteDocumentView';
import { ZoomIn, ZoomOut, Maximize2, Expand, Printer } from 'lucide-react';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import type { PdfExportStatus } from '../../hooks/usePdfExport';
import { DownloadPdfButton } from './DownloadPdfButton';
import { PostDownloadBar } from './PostDownloadBar';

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

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

function computeFitZoom(containerWidth: number, maxZoom: number = 1): number {
  const padding = containerWidth < 640 ? 16 : 32;
  const availableWidth = containerWidth - padding;
  const zoom = Math.max(0.25, Math.min(maxZoom, availableWidth / A4_WIDTH_PX));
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
  const [zoomLevel, setZoomLevel] = useState<number>(0.85);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const autoScale = () => {
      const containerW = el.clientWidth;
      if (containerW <= 0) return;

      const padding = containerW < 640 ? 16 : 32;
      if (containerW - padding < A4_WIDTH_PX) {
        setZoomLevel(computeFitZoom(containerW, 1));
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
  }, []);

  const handleFitWidth = () => {
    if (containerRef.current) {
      setZoomLevel(computeFitZoom(containerRef.current.clientWidth, 1.2));
    }
  };

  const effectiveWidth = Math.round(A4_WIDTH_PX * zoomLevel);
  const effectiveHeight = Math.round(A4_HEIGHT_PX * zoomLevel);

  return (
    <div className="flex flex-col lg:max-h-[calc(100vh-6rem)] bg-neutral-100 dark:bg-neutral-900/60 rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-xs transition-colors">
      {/* Preview Header & Controls */}
      <div className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 no-print">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span className="text-xs font-mono font-medium text-neutral-600 dark:text-neutral-300 uppercase tracking-wider whitespace-nowrap">
            {ui.livePreview}
          </span>
          <span className="text-[11px] bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 px-2 py-0.5 rounded font-mono tabular-nums shrink-0">
            {Math.round(zoomLevel * 100)}%
          </span>
        </div>

        {/* Viewport Zoom & Full-Page Viewer Controls */}
        <div className="flex items-center gap-0.5 sm:gap-1 xl:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.max(0.35, Number((z - 0.1).toFixed(2))))}
            title={ui.zoomOut}
            aria-label={ui.zoomOut}
            className="p-1.5 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)]"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleFitWidth}
            title={ui.fitWidth}
            aria-label={ui.fitWidth}
            className="p-1.5 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)]"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.min(1.3, Number((z + 0.1).toFixed(2))))}
            title={ui.zoomIn}
            aria-label={ui.zoomIn}
            className="p-1.5 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)]"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-4 bg-neutral-200 dark:bg-neutral-700 mx-0.5 sm:mx-1" />

          {/* Dedicated Full-Page Google Drive Style Viewer Button */}
          <button
            type="button"
            onClick={onOpenFullViewer}
            title="Open Dedicated Full-Screen PDF Viewer"
            aria-label="Open Dedicated Full-Screen PDF Viewer"
            className="px-2 xl:px-2.5 py-1 text-xs font-semibold text-neutral-800 dark:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-md flex items-center gap-1.5 shrink-0 whitespace-nowrap active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[var(--ease-ui)] shadow-2xs"
          >
            <Expand className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline lg:hidden xl:inline">Full Viewer</span>
          </button>
        </div>
      </div>

      {/* Preview Viewport Canvas */}
      <div
        ref={containerRef}
        className="flex-1 min-h-[320px] lg:min-h-0 overflow-x-auto overflow-y-auto overscroll-contain p-2 sm:p-6 flex items-start justify-center max-w-full relative group"
      >
        {/* Desktop Hover Expand Action */}
        <button
          type="button"
          onClick={onOpenFullViewer}
          aria-label="Open Dedicated Full-Screen PDF Viewer"
          className="hidden lg:flex items-center gap-1.5 absolute top-4 right-4 z-20 px-3 py-1.5 rounded-full bg-neutral-900/85 dark:bg-white/90 text-white dark:text-neutral-900 text-[11px] font-mono font-medium opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-[opacity,transform,background-color] duration-150 ease-[var(--ease-ui)] shadow-md backdrop-blur-xs cursor-pointer active:scale-[0.97]"
        >
          <Expand className="w-3 h-3" aria-hidden="true" />
          <span>Click to Open Full Viewer</span>
        </button>

        {/* Scaled A4 Document Container */}
        <div
          style={{
            width: `${effectiveWidth}px`,
            height: `${effectiveHeight}px`,
            position: 'relative'
          }}
          className="shadow-xl rounded-sm print-sheet shrink-0 transition-[box-shadow] duration-150 ease-[var(--ease-ui)] group-hover:ring-2 lg:group-hover:ring-neutral-400/50 dark:lg:group-hover:ring-neutral-600/50 mx-auto"
        >
          <div
            id="quotation-print-target"
            ref={printTargetRef}
            style={{
              width: `${A4_WIDTH_PX}px`,
              minWidth: `${A4_WIDTH_PX}px`,
              maxWidth: `${A4_WIDTH_PX}px`,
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
      <div className="bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 p-3 sm:p-4 space-y-3 no-print">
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
            className="h-11 sm:h-12 px-3.5 rounded-full border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700 active:scale-[0.98] text-xs font-medium inline-flex items-center justify-center gap-1.5 shrink-0 transition-[background-color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">{ui.btnPrint}</span>
          </button>
        </div>

        {!hasDownloaded && (
          <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 text-center">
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
