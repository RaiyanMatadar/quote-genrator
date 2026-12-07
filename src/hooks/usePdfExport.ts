import { useCallback, useState } from 'react';
import type React from 'react';
import type { DocumentType, QuoteData } from '../types/quote';
import { exportDocumentPdf } from '../utils/pdfExporter';
import { getDocumentType } from '../utils/documentMode';

interface UsePdfExportOptions {
  quote: QuoteData;
  targetRef: React.RefObject<HTMLElement | null>;
  onBeforeExport?: (quote: QuoteData) => void;
  onExportSuccess?: (quoteId: string, docType: DocumentType) => void;
  onNotify?: (text: string, type: 'success' | 'error' | 'info') => void;
}

export function usePdfExport({
  quote,
  targetRef,
  onBeforeExport,
  onExportSuccess,
  onNotify,
}: UsePdfExportOptions) {
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadPdf = useCallback(async () => {
    const targetElement = targetRef.current;
    if (!targetElement) {
      onNotify?.('Preview is not ready yet. Please try again.', 'error');
      return;
    }

    setIsExporting(true);
    try {
      const docType = getDocumentType(quote);
      onBeforeExport?.(quote);

      await exportDocumentPdf(targetElement, {
        quoteNumber: quote.meta.quoteNumber,
        documentType: docType,
      });

      onExportSuccess?.(quote.id, docType);
      onNotify?.('PDF downloaded successfully!', 'success');

      try {
        const confettiModule = await import('canvas-confetti');
        const confetti = confettiModule.default;
        if (typeof confetti === 'function') {
          void confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.8 },
            colors: ['#0070f3', '#171717', '#50e3c2', '#7928ca'],
          });
        }
      } catch {
        // Confetti is optional visual feedback.
      }
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : 'Please use Print button';
      if (onNotify) {
        onNotify(`Download failed: ${msg}`, 'error');
      } else {
        alert(`Unable to download PDF: ${msg}`);
      }
    } finally {
      setIsExporting(false);
    }
  }, [quote, targetRef, onBeforeExport, onExportSuccess, onNotify]);

  return {
    isExporting,
    handleDownloadPdf,
  };
}
