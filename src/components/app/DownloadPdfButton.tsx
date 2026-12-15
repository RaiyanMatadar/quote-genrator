import React from 'react';
import { CheckCircle2, Download } from 'lucide-react';
import { Button } from '../ui/Button';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import type { PdfExportStatus } from '../../hooks/usePdfExport';

interface DownloadPdfButtonProps {
  exportStatus: PdfExportStatus;
  ui: Pick<SiteUiDictionary, 'btnDownloadPdf' | 'generatingPdf' | 'pdfDownloaded'>;
  onClick: () => void;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  hideLabelOnXs?: boolean;
  className?: string;
}

export const DownloadPdfButton: React.FC<DownloadPdfButtonProps> = ({
  exportStatus,
  ui,
  onClick,
  size = 'md',
  fullWidth = false,
  hideLabelOnXs = false,
  className = '',
}) => {
  const isGenerating = exportStatus === 'generating';
  const isSuccess = exportStatus === 'success';

  const label = isGenerating
    ? ui.generatingPdf || 'Generating PDF...'
    : isSuccess
      ? ui.pdfDownloaded || 'PDF Downloaded!'
      : ui.btnDownloadPdf || 'Download PDF';

  const iconClass = size === 'sm' ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0';

  return (
    <Button
      size={size}
      block={fullWidth}
      loading={isGenerating}
      icon={isSuccess ? <CheckCircle2 className={iconClass} aria-hidden="true" /> : <Download className={iconClass} aria-hidden="true" />}
      onClick={onClick}
      aria-label={label}
      className={className}
    >
      <span className={hideLabelOnXs ? 'hidden sm:inline truncate' : 'truncate'}>{label}</span>
    </Button>
  );
};
