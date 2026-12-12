import React from 'react';
import { ArrowLeftRight, CheckCircle2, FilePlus2, RotateCw, X } from 'lucide-react';
import type { SiteUiDictionary } from '../../data/uiTranslations';

interface PostDownloadBarProps {
  isInvoice: boolean;
  isExporting: boolean;
  fileName: string | null;
  ui: Pick<
    SiteUiDictionary,
    | 'pdfDownloaded'
    | 'downloadAgain'
    | 'createAnotherQuote'
    | 'createAnotherInvoice'
    | 'switchToInvoice'
    | 'switchToQuote'
    | 'close'
  >;
  variant?: 'default' | 'dark-modal';
  onDownloadAgain: () => void;
  onCreateAnother: () => void;
  onSwitchType: () => void;
  onDismiss: () => void;
}

export const PostDownloadBar: React.FC<PostDownloadBarProps> = ({
  isInvoice,
  isExporting,
  fileName,
  ui,
  variant = 'default',
  onDownloadAgain,
  onCreateAnother,
  onSwitchType,
  onDismiss,
}) => {
  const isDarkModal = variant === 'dark-modal';
  const createAnotherLabel = isInvoice
    ? ui.createAnotherInvoice || 'Create Another Invoice'
    : ui.createAnotherQuote || 'Create Another Quote';
  const switchLabel = isInvoice
    ? ui.switchToQuote || 'Switch to Quote'
    : ui.switchToInvoice || 'Switch to Invoice';

  return (
    <div
      role="region"
      aria-label={ui.pdfDownloaded || 'PDF Downloaded!'}
      className={`rounded-2xl border px-3.5 py-3 text-xs ui-panel-enter no-print ${
        isDarkModal
          ? 'bg-(--color-viewer-panel)/95 border-(--color-hairline-dark) text-(--color-ink-dark) shadow-lift backdrop-blur-md'
          : 'bg-(--color-sheet) dark:bg-(--color-sheet-dark) border-(--color-hairline-warm) dark:border-(--color-hairline-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) shadow-lift'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <CheckCircle2
            className="w-4 h-4 shrink-0 text-(--color-accent) dark:text-(--color-accent-text-dark)"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-semibold text-xs leading-tight">
              {ui.pdfDownloaded || 'PDF Downloaded!'}
            </p>
            {fileName && (
              <p
                className={`text-[11px] font-mono truncate mt-0.5 ${
                  isDarkModal ? 'text-(--color-body-dark)' : 'text-(--color-body-warm) dark:text-(--color-body-dark)'
                }`}
              >
                {fileName}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={ui.close || 'Close'}
          className={`p-1 rounded-full transition-colors shrink-0 cursor-pointer ${
            isDarkModal
              ? 'text-(--color-body-dark) hover:text-(--color-ink-dark) hover:bg-(--color-ink-dark)/10'
              : 'text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark)'
          }`}
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onDownloadAgain}
          disabled={isExporting}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-semibold border active:scale-[0.98] disabled:opacity-50 transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
            isDarkModal
              ? 'bg-(--color-sheet) text-(--color-ink-warm) border-transparent hover:bg-(--color-hairline-warm)/60'
              : 'bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark)'
          }`}
        >
          <RotateCw className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>{ui.downloadAgain || 'Download Again'}</span>
        </button>

        <button
          type="button"
          onClick={onCreateAnother}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium border active:scale-[0.98] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
            isDarkModal
              ? 'bg-(--color-viewer-chip) text-(--color-ink-dark) border-(--color-hairline-dark-soft) hover:bg-(--color-hairline-dark-soft)'
              : 'bg-(--color-surface-card)/80 dark:bg-(--color-surface-card-dark)/80 text-(--color-body-warm) dark:text-(--color-body-dark) border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark)'
          }`}
        >
          <FilePlus2 className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>{createAnotherLabel}</span>
        </button>

        <button
          type="button"
          onClick={onSwitchType}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium border active:scale-[0.98] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
            isDarkModal
              ? 'bg-(--color-viewer-chip) text-(--color-ink-dark) border-(--color-hairline-dark-soft) hover:bg-(--color-hairline-dark-soft)'
              : 'bg-(--color-surface-card)/80 dark:bg-(--color-surface-card-dark)/80 text-(--color-body-warm) dark:text-(--color-body-dark) border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark)'
          }`}
        >
          <ArrowLeftRight className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>{switchLabel}</span>
        </button>
      </div>
    </div>
  );
};
