import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';
import type { DocumentType, QuoteData } from '../types/quote';
import { exportDocumentPdf } from '../utils/pdfExporter';
import { getDocumentType } from '../utils/documentMode';
import { buildPdfFilename } from '../utils/pdfValidation';

export type PdfExportStatus = 'idle' | 'generating' | 'success';

interface UsePdfExportOptions {
  quote: QuoteData;
  targetRef: React.RefObject<HTMLElement | null>;
  validateBeforeExport?: () => boolean;
  onBeforeExport?: (quote: QuoteData) => void;
  onExportSuccess?: (quoteId: string, docType: DocumentType) => void;
  onNotify?: (text: string, type: 'success' | 'error' | 'info') => void;
}

const SUCCESS_BADGE_DURATION_MS = 3200;

export function usePdfExport({
  quote,
  targetRef,
  validateBeforeExport,
  onBeforeExport,
  onExportSuccess,
  onNotify,
}: UsePdfExportOptions) {
  const [exportState, setExportState] = useState<{ docId: string; status: PdfExportStatus }>({
    docId: quote.id,
    status: 'idle',
  });
  const [downloadedInfo, setDownloadedInfo] = useState<{ docId: string; fileName: string } | null>(
    null
  );

  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isExportingRef = useRef<boolean>(false);

  const clearSuccessTimer = useCallback(() => {
    if (successTimerRef.current) {
      clearTimeout(successTimerRef.current);
      successTimerRef.current = null;
    }
  }, []);

  const resetExportFeedback = useCallback(() => {
    clearSuccessTimer();
    setExportState({ docId: quote.id, status: 'idle' });
    setDownloadedInfo(null);
  }, [clearSuccessTimer, quote.id]);

  const dismissPostDownload = useCallback(() => {
    setDownloadedInfo(null);
  }, []);

  useEffect(() => {
    return () => {
      clearSuccessTimer();
    };
  }, [clearSuccessTimer]);

  const exportStatus: PdfExportStatus =
    exportState.docId === quote.id ? exportState.status : 'idle';
  const hasDownloaded = downloadedInfo?.docId === quote.id;
  const lastDownloadedFilename = hasDownloaded ? downloadedInfo.fileName : null;

  const handleDownloadPdf = useCallback(async () => {
    if (isExportingRef.current) {
      return;
    }

    if (validateBeforeExport && !validateBeforeExport()) {
      return;
    }

    const targetElement = targetRef.current;
    if (!targetElement) {
      onNotify?.('Preview is not ready yet. Please try again.', 'error');
      return;
    }

    clearSuccessTimer();
    isExportingRef.current = true;
    const activeDocId = quote.id;
    setExportState({ docId: activeDocId, status: 'generating' });

    try {
      const docType = getDocumentType(quote);
      const fileName = buildPdfFilename(quote);
      onBeforeExport?.(quote);

      await exportDocumentPdf(targetElement, {
        quoteNumber: quote.meta.quoteNumber,
        documentType: docType,
        fileName,
        paperSize: quote.paperSize === 'letter' ? 'letter' : 'a4',
      });

      onExportSuccess?.(activeDocId, docType);
      setDownloadedInfo({ docId: activeDocId, fileName });
      setExportState({ docId: activeDocId, status: 'success' });
      onNotify?.(`PDF downloaded successfully! (${fileName})`, 'success');

      successTimerRef.current = setTimeout(() => {
        setExportState((prev) =>
          prev.docId === activeDocId ? { docId: activeDocId, status: 'idle' } : prev
        );
        successTimerRef.current = null;
      }, SUCCESS_BADGE_DURATION_MS);

      try {
        const confettiModule = await import('canvas-confetti');
        const confetti = confettiModule.default;
        if (typeof confetti === 'function') {
          void confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.8 },
            colors: ['#B84A27', '#D96B43', '#384C37', '#181614'],
          });
        }
      } catch {
        // Confetti is optional visual feedback.
      }
    } catch (err: unknown) {
      console.error(err);
      setExportState({ docId: activeDocId, status: 'idle' });
      const msg = err instanceof Error ? err.message : 'Please use Print button';
      if (onNotify) {
        onNotify(`Download failed: ${msg}`, 'error');
      } else {
        alert(`Unable to download PDF: ${msg}`);
      }
    } finally {
      isExportingRef.current = false;
    }
  }, [
    quote,
    targetRef,
    validateBeforeExport,
    onBeforeExport,
    onExportSuccess,
    onNotify,
    clearSuccessTimer,
  ]);

  return {
    isExporting: exportStatus === 'generating',
    exportStatus,
    hasDownloaded,
    lastDownloadedFilename,
    handleDownloadPdf,
    dismissPostDownload,
    resetExportFeedback,
  };
}
