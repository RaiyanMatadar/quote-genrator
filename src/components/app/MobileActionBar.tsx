import React from 'react';
import { Edit3, Eye } from 'lucide-react';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import type { PdfExportStatus } from '../../hooks/usePdfExport';
import { DownloadPdfButton } from './DownloadPdfButton';

interface MobileActionBarProps {
  activeTab: 'editor' | 'preview';
  isInvoice: boolean;
  isModalOpen: boolean;
  visible: boolean;
  exportStatus: PdfExportStatus;
  ui: Pick<
    SiteUiDictionary,
    'livePreview' | 'tabEdit' | 'tabEditInvoice' | 'btnDownloadPdf' | 'generatingPdf' | 'pdfDownloaded'
  >;
  onSwitchToEdit: () => void;
  onOpenPreview: () => void;
  onDownloadPdf: () => void;
}

export const MobileActionBar: React.FC<MobileActionBarProps> = React.memo(({
  activeTab,
  isInvoice,
  isModalOpen,
  visible,
  exportStatus,
  ui,
  onSwitchToEdit,
  onOpenPreview,
  onDownloadPdf,
}) => {
  if (!visible) return null;

  return (
    <div
      className="lg:hidden fixed bottom-0 left-0 right-0 w-full z-50 m-0 border-t border-(--color-hairline-warm) dark:border-(--color-hairline-dark) bg-(--color-sheet)/95 dark:bg-(--color-sheet-dark)/95 backdrop-blur-md shadow-[0_-6px_20px_-6px_rgba(24,22,20,0.08)] dark:shadow-[0_-6px_20px_-6px_rgba(0,0,0,0.45)] pb-[env(safe-area-inset-bottom)] no-print"
    >
      <div className="max-w-xl mx-auto px-3 py-2.5 flex items-center gap-2">
        {activeTab === 'editor' ? (
          <button
            type="button"
            onClick={onOpenPreview}
            aria-label={ui.livePreview || 'Live Preview'}
            aria-haspopup="dialog"
            aria-expanded={isModalOpen}
            className="h-11 px-4 rounded-full border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) hover:bg-(--color-hairline-warm)/60 dark:hover:bg-(--color-hairline-dark) active:scale-[0.98] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-[background-color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{ui.livePreview || 'Preview'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onSwitchToEdit}
            className="h-11 px-4 rounded-full border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) hover:bg-(--color-hairline-warm)/60 dark:hover:bg-(--color-hairline-dark) active:scale-[0.98] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-[background-color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
          >
            <Edit3 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isInvoice ? ui.tabEditInvoice : ui.tabEdit}</span>
          </button>
        )}

        <DownloadPdfButton
          exportStatus={exportStatus}
          ui={ui}
          onClick={onDownloadPdf}
          size="lg"
          className="flex-1 min-w-0 h-11"
        />
      </div>
    </div>
  );
});

MobileActionBar.displayName = 'MobileActionBar';
