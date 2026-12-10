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
      className={`rounded-xl border px-3.5 py-3 text-xs ui-panel-enter no-print ${
        isDarkModal
          ? 'bg-neutral-900/95 border-emerald-500/30 text-neutral-100 shadow-2xl backdrop-blur-md'
          : 'bg-emerald-50/80 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/60 text-neutral-900 dark:text-neutral-100'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <CheckCircle2
            className={`w-4 h-4 shrink-0 ${
              isDarkModal ? 'text-emerald-400' : 'text-emerald-600 dark:text-emerald-400'
            }`}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-semibold text-xs leading-tight">
              {ui.pdfDownloaded || 'PDF Downloaded!'}
            </p>
            {fileName && (
              <p
                className={`text-[11px] font-mono truncate mt-0.5 ${
                  isDarkModal ? 'text-neutral-400' : 'text-neutral-600 dark:text-neutral-400'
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
          className={`p-1 rounded-md transition-colors shrink-0 ${
            isDarkModal
              ? 'text-neutral-400 hover:text-white hover:bg-white/10'
              : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40'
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
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-semibold border active:scale-[0.98] disabled:opacity-50 transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
            isDarkModal
              ? 'bg-white text-neutral-900 border-transparent hover:bg-neutral-100'
              : 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100/60 dark:hover:bg-neutral-800'
          }`}
        >
          <RotateCw className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>{ui.downloadAgain || 'Download Again'}</span>
        </button>

        <button
          type="button"
          onClick={onCreateAnother}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium border active:scale-[0.98] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
            isDarkModal
              ? 'bg-white/10 text-white border-white/15 hover:bg-white/20'
              : 'bg-white/80 dark:bg-neutral-900/80 text-neutral-700 dark:text-neutral-200 border-neutral-200 dark:border-neutral-700 hover:bg-white dark:hover:bg-neutral-800'
          }`}
        >
          <FilePlus2 className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>{createAnotherLabel}</span>
        </button>

        <button
          type="button"
          onClick={onSwitchType}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium border active:scale-[0.98] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
            isDarkModal
              ? 'bg-white/10 text-white border-white/15 hover:bg-white/20'
              : 'bg-white/80 dark:bg-neutral-900/80 text-neutral-700 dark:text-neutral-200 border-neutral-200 dark:border-neutral-700 hover:bg-white dark:hover:bg-neutral-800'
          }`}
        >
          <ArrowLeftRight className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>{switchLabel}</span>
        </button>
      </div>
    </div>
  );
};
