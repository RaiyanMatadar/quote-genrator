import React, { useEffect, useRef } from 'react';
import type { QuoteData } from '../../types/quote';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import { QuoteDocumentView } from './templates/QuoteDocumentView';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Printer,
  X,
  FileText,
  Move,
} from 'lucide-react';
import type { PdfExportStatus } from '../../hooks/usePdfExport';
import { DownloadPdfButton } from './DownloadPdfButton';
import { PostDownloadBar } from './PostDownloadBar';
import { usePanZoomViewport } from '../../hooks/usePanZoomViewport';
import { getDocumentType, isInvoiceStyleType } from '../../utils/documentMode';
import { getDocumentTypeConfig } from '../../data/documentTypes';
import { getPaperDimensionsPx } from './templates/templateViewModel';
import { restoreFocus } from '../ui/focusUtils';

interface PdfViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  quote: QuoteData;
  ui: SiteUiDictionary;
  exportStatus: PdfExportStatus;
  hasDownloaded: boolean;
  lastDownloadedFilename: string | null;
  onDownloadPdf: () => void;
  onCreateAnother: () => void;
  onSwitchType: () => void;
  onDismissPostDownload: () => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = React.memo(({
  isOpen,
  onClose,
  quote,
  ui,
  exportStatus,
  hasDownloaded,
  lastDownloadedFilename,
  onDownloadPdf,
  onCreateAnother,
  onSwitchType,
  onDismissPostDownload,
}) => {
  const docType = getDocumentType(quote);
  const docCfg = getDocumentTypeConfig(docType);
  const isInvoice = isInvoiceStyleType(docType);
  const paper = getPaperDimensionsPx(quote.paperSize);
  const paperWidthPx = paper.widthPx;
  const paperHeightPx = paper.heightPx;

  const {
    viewportRef,
    docRef,
    scale,
    fitScale,
    pan,
    isDragging,
    isTransitioning,
    resetToFit,
    zoomBy,
    viewportHandlers,
  } = usePanZoomViewport({
    isOpen,
    a4WidthPx: paperWidthPx,
    a4HeightPx: paperHeightPx,
  });

  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    modalRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomBy(0.2);
      } else if (e.key === '-') {
        e.preventDefault();
        zoomBy(-0.2);
      } else if (e.key === '0') {
        e.preventDefault();
        resetToFit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      restoreFocus(previouslyFocused);
    };
  }, [isOpen, onClose, resetToFit, zoomBy]);

  if (!isOpen) return null;

  const isZoomedIn = scale > fitScale * 1.05;

  return (
    <div
      ref={modalRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Full-Page PDF Viewer"
      className="fixed inset-0 z-50 bg-(--color-viewer-shell)/95 backdrop-blur-md flex flex-col text-(--color-ink-dark) ui-backdrop-enter focus:outline-none"
    >
      {/* Top Bar */}
      <header
        className="min-h-14 bg-(--color-viewer-panel) border-b border-(--color-hairline-dark) px-3 sm:px-6 flex items-center justify-between gap-2 shrink-0 z-30 shadow-lift"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            title="Close viewer (Esc)"
            aria-label={ui.close || 'Close PDF viewer'}
            className="p-2 text-(--color-body-dark) hover:text-(--color-ink-dark) hover:bg-(--color-ink-dark)/10 rounded-full transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <div className="p-1.5 rounded-lg bg-(--color-viewer-chip) text-(--color-body-dark) shrink-0">
              <FileText className="w-4 h-4" />
            </div>

            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-semibold truncate leading-tight">
                {quote.meta.quoteNumber || 'Quotation'}
              </h2>

              <p className="text-[10px] text-(--color-body-dark) font-mono truncate">
                {quote.meta.title || docCfg.defaultTitle} · {quote.to.name || 'Client Draft'}
              </p>
            </div>
          </div>
        </div>

        {/* Desktop Zoom Controls */}
        <div className="hidden md:flex items-center gap-1 bg-(--color-viewer-chip) border border-(--color-hairline-dark) px-3 py-1 rounded-full text-xs">
          <button
            type="button"
            onClick={() => zoomBy(-0.15)}
            title="Zoom out (-)"
            aria-label={ui.zoomOut || 'Zoom out'}
            className="p-1 text-(--color-body-dark) hover:text-(--color-ink-dark) hover:bg-(--color-ink-dark)/10 active:scale-[0.97] rounded-full transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span className="w-14 text-center font-mono tabular-nums text-[11px] font-semibold text-(--color-ink-dark)">
            {Math.round(scale * 100)}%
          </span>

          <button
            type="button"
            onClick={() => zoomBy(0.15)}
            title="Zoom in (+)"
            aria-label={ui.zoomIn || 'Zoom in'}
            className="p-1 text-(--color-body-dark) hover:text-(--color-ink-dark) hover:bg-(--color-ink-dark)/10 active:scale-[0.97] rounded-full transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <div className="w-px h-3.5 bg-(--color-hairline-dark-strong) mx-1" />

          <button
            type="button"
            onClick={resetToFit}
            title="Reset zoom (0)"
            className="px-2 py-0.5 text-[11px] font-mono text-(--color-body-dark) hover:text-(--color-ink-dark) hover:bg-(--color-ink-dark)/10 active:scale-[0.97] rounded-full transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Fit</span>
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            title={ui.btnPrint || 'Print'}
            aria-label={ui.btnPrint || 'Print'}
            className="p-2 text-(--color-body-dark) hover:text-(--color-ink-dark) hover:bg-(--color-ink-dark)/10 active:scale-[0.97] rounded-full transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>

          <DownloadPdfButton
            exportStatus={exportStatus}
            ui={ui}
            onClick={onDownloadPdf}
            size="sm"
            hideLabelOnXs
          />
        </div>
      </header>

      {/* Main Viewer Canvas */}
      <main
        ref={viewportRef}
        {...viewportHandlers}
        style={{ touchAction: 'none' }}
        className={`flex-1 relative overflow-hidden bg-(--color-viewer-canvas) select-none ${
          isDragging ? 'cursor-grabbing' : isZoomedIn ? 'cursor-grab' : 'cursor-zoom-in'
        }`}
      >
        {/* Mobile Controls */}
        <div
          className="md:hidden fixed left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-(--color-viewer-shell)/90 backdrop-blur-md border border-(--color-hairline-dark) shadow-lift text-xs"
          style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => zoomBy(-0.15)}
            aria-label={ui.zoomOut || 'Zoom out'}
            className="p-1.5 text-(--color-body-dark) hover:text-(--color-ink-dark) active:scale-[0.97] transition-[color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span className="w-12 text-center font-mono tabular-nums text-[11px] font-bold">
            {Math.round(scale * 100)}%
          </span>

          <button
            type="button"
            onClick={() => zoomBy(0.15)}
            aria-label={ui.zoomIn || 'Zoom in'}
            className="p-1.5 text-(--color-body-dark) hover:text-(--color-ink-dark) active:scale-[0.97] transition-[color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <div className="w-px h-3.5 bg-(--color-hairline-dark-strong) mx-0.5" />

          <button
            type="button"
            onClick={resetToFit}
            className="px-2.5 py-1 text-[11px] font-mono bg-(--color-ink-dark)/10 hover:bg-(--color-ink-dark)/20 text-(--color-ink-dark) rounded-full transition-colors cursor-pointer"
          >
            Fit
          </button>

          <div className="w-px h-3.5 bg-(--color-hairline-dark-strong) mx-0.5" />

          <button
            type="button"
            onClick={onClose}
            aria-label={ui.close || 'Close PDF viewer'}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-(--color-ink-dark) bg-(--color-viewer-chip) hover:bg-(--color-hairline-dark-soft) border border-(--color-hairline-dark-soft) rounded-full transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{ui.close || 'Close'}</span>
          </button>
        </div>

        {/* Desktop Interaction Hint */}
        <div className="hidden lg:flex items-center gap-3 absolute bottom-5 right-5 z-20 px-4 py-2.5 rounded-xl bg-(--color-viewer-shell)/80 text-(--color-body-dark) text-[11px] pointer-events-none backdrop-blur-md border border-(--color-hairline-dark) shadow-lift">
          <span className="flex items-center gap-1.5">
            <ZoomIn className="w-3.5 h-3.5 text-(--color-ink-dark)" />
            Click to zoom
          </span>
          <span className="text-(--color-hairline-dark-strong)">|</span>
          <span className="flex items-center gap-1.5">
            <Move className="w-3.5 h-3.5 text-(--color-ink-dark)" />
            Drag to pan
          </span>
          <span className="text-(--color-hairline-dark-strong)">|</span>
          <span>Two-finger scroll</span>
          <span className="text-(--color-hairline-dark-strong)">|</span>
          <span className="font-semibold text-(--color-ink-dark)">Esc to close</span>
        </div>

        {/* Post-Download Next-Step Bar inside Full Viewer */}
        {hasDownloaded && (
          <div
            className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:inset-x-auto md:bottom-5 md:left-1/2 md:-translate-x-1/2 md:w-[26rem] lg:top-[4.5rem] lg:right-5 lg:bottom-auto lg:left-auto lg:translate-x-0 z-30"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <PostDownloadBar
              isInvoice={isInvoice}
              isExporting={exportStatus === 'generating'}
              fileName={lastDownloadedFilename}
              ui={ui}
              variant="dark-modal"
              onDownloadAgain={onDownloadPdf}
              onCreateAnother={() => {
                onCreateAnother();
                onClose();
              }}
              onSwitchType={() => {
                onSwitchType();
                onClose();
              }}
              onDismiss={onDismissPostDownload}
            />
          </div>
        )}

        {/* PDF Document */}
        <div
          ref={docRef}
          onDragStart={(e) => e.preventDefault()}
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0px) scale(${scale})`,
            transformOrigin: '0 0',
            transition: isTransitioning ? 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
            width: `${paperWidthPx}px`,
            minWidth: `${paperWidthPx}px`,
            maxWidth: `${paperWidthPx}px`,
            position: 'absolute',
            top: 0,
            left: 0,
            colorScheme: 'light',
          }}
          className="bg-white text-[#171717] shadow-lift rounded-sm"
        >
          <QuoteDocumentView quote={quote} />
        </div>
      </main>
    </div>
  );
});

PdfViewerModal.displayName = 'PdfViewerModal';
