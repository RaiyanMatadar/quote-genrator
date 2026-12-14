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
    'livePreview' | 'tabEdit' | 'tabEditInvoice' |
    'btnDownloadPdf' | 'generatingPdf' | 'pdfDownloaded'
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

  const isEditor = activeTab === 'editor';

  return (
    <div
      className="
        lg:hidden fixed inset-x-0 bottom-0 z-50
        w-full max-w-full overflow-hidden no-print
        border-t border-(--color-hairline-warm)
        dark:border-(--color-hairline-dark)
        bg-(--color-sheet)/95
        dark:bg-(--color-sheet-dark)/95
        backdrop-blur-lg
        pb-[env(safe-area-inset-bottom)]
      "
    >
      <div
        className="
          max-w-sm mx-auto w-full min-w-0 box-border
          px-3
          py-1 min-[360px]:py-1.5
          grid grid-cols-2 items-center gap-1.5
        "
      >
        {/* Edit / Preview */}
        <button
          type="button"
          onClick={isEditor ? onOpenPreview : onSwitchToEdit}
          aria-label={
            isEditor
              ? ui.livePreview || 'Live Preview'
              : isInvoice ? ui.tabEditInvoice : ui.tabEdit
          }
          aria-haspopup={isEditor ? 'dialog' : undefined}
          aria-expanded={isEditor ? isModalOpen : undefined}
          className="
            h-7 min-[360px]:h-9
            w-full min-w-0
            px-2 min-[360px]:px-3
            rounded-full
            border border-(--color-hairline-warm)
            dark:border-(--color-hairline-dark-soft)
            bg-(--color-surface-card)
            dark:bg-(--color-surface-card-dark)
            text-(--color-ink-warm)
            dark:text-(--color-ink-dark)
            text-[clamp(9px,3.1vw,12px)] whitespace-nowrap
            leading-none font-semibold
            inline-flex items-center justify-center
            gap-1
            active:scale-[0.97]
            transition-transform duration-150
            overflow-hidden
          "
        >
          {isEditor ? (
            <Eye className="w-2.5 h-2.5 min-[360px]:w-3.5 min-[360px]:h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Edit3 className="w-2.5 h-2.5 min-[360px]:w-3.5 min-[360px]:h-3.5 shrink-0" aria-hidden="true" />
          )}

          <span className="min-w-0 truncate py-0.5">
            {isEditor
              ? ui.livePreview || 'Preview'
              : isInvoice ? ui.tabEditInvoice : ui.tabEdit}
          </span>
        </button>

        {/* Download PDF */}
        <div className="min-w-0 overflow-hidden">
          <DownloadPdfButton
            exportStatus={exportStatus}
            ui={ui}
            onClick={onDownloadPdf}
            size="lg"
            className="
              w-full! min-w-0! max-w-full!
              m-0! box-border
              h-7! min-[360px]:h-9!
              min-h-0!
              px-2! min-[360px]:px-3!
              py-0!
              gap-1!
              text-[clamp(9px,3.1vw,12px)]! whitespace-nowrap!
              leading-none!
              rounded-full!
              overflow-hidden
              [&_svg]:w-2.5! [&_svg]:h-2.5!
              min-[360px]:[&_svg]:w-3.5! min-[360px]:[&_svg]:h-3.5!
              [&_svg]:shrink-0
              [&_span]:min-w-0 [&_span]:truncate [&_span]:py-0.5
            "
          />
        </div>
      </div>
    </div>
  );
});

MobileActionBar.displayName = 'MobileActionBar';