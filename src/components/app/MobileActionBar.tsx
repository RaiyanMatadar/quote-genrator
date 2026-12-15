import React from 'react';
import { Edit3, Eye } from 'lucide-react';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import type { PdfExportStatus } from '../../hooks/usePdfExport';
import { DownloadPdfButton } from './DownloadPdfButton';
import { buttonClass } from '../ui/Button';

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
    <div className="lg:hidden fixed inset-x-0 bottom-0 z-50 no-print border-t border-line bg-surface/95 backdrop-blur-sm pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-md mx-auto px-3 py-2 grid grid-cols-2 gap-2">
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
          className={buttonClass({ variant: 'secondary', block: true, className: 'min-w-0 px-3' })}
        >
          {isEditor ? (
            <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Edit3 className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span className="min-w-0 truncate">
            {isEditor
              ? ui.livePreview || 'Preview'
              : isInvoice ? ui.tabEditInvoice : ui.tabEdit}
          </span>
        </button>

        <DownloadPdfButton
          exportStatus={exportStatus}
          ui={ui}
          onClick={onDownloadPdf}
          fullWidth
          className="min-w-0 px-3"
        />
      </div>
    </div>
  );
});

MobileActionBar.displayName = 'MobileActionBar';
