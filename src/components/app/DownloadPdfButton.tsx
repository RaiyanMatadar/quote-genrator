import React from 'react';
import { CheckCircle2, Download, Loader2 } from 'lucide-react';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import type { PdfExportStatus } from '../../hooks/usePdfExport';

interface DownloadPdfButtonProps {
  exportStatus: PdfExportStatus;
  ui: Pick<SiteUiDictionary, 'btnDownloadPdf' | 'generatingPdf' | 'pdfDownloaded'>;
  onClick: () => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'inverted';
  fullWidth?: boolean;
  hideLabelOnXs?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<DownloadPdfButtonProps['size']>, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5',
  md: 'h-10 px-4 sm:px-5 text-xs sm:text-sm gap-2',
  lg: 'h-11 sm:h-12 px-5 sm:px-6 text-sm gap-2',
};

const ICON_SIZE_CLASSES: Record<NonNullable<DownloadPdfButtonProps['size']>, string> = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-4 h-4',
};

export const DownloadPdfButton: React.FC<DownloadPdfButtonProps> = ({
  exportStatus,
  ui,
  onClick,
  size = 'md',
  variant = 'default',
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

  const colorClasses = isSuccess
    ? 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
    : variant === 'inverted'
      ? 'bg-white text-neutral-900 hover:bg-neutral-100 shadow-md'
      : 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-100 shadow-md shadow-neutral-900/15 dark:shadow-black/30 ring-1 ring-neutral-900/10 dark:ring-white/20';

  const iconClass = ICON_SIZE_CLASSES[size];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isGenerating}
      aria-busy={isGenerating}
      aria-label={label}
      className={`inline-flex items-center justify-center rounded-full font-semibold tracking-tight enabled:active:scale-[0.98] disabled:opacity-75 disabled:cursor-wait transition-[background-color,color,transform,box-shadow] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
        SIZE_CLASSES[size]
      } ${colorClasses} ${fullWidth ? 'w-full' : ''} ${className}`.trim()}
    >
      {isGenerating ? (
        <Loader2 className={`${iconClass} shrink-0 animate-spin motion-reduce:animate-none`} aria-hidden="true" />
      ) : isSuccess ? (
        <CheckCircle2 className={`${iconClass} shrink-0`} aria-hidden="true" />
      ) : (
        <Download className={`${iconClass} shrink-0`} aria-hidden="true" />
      )}
      <span className={hideLabelOnXs ? 'hidden sm:inline truncate' : 'truncate'}>{label}</span>
    </button>
  );
};
