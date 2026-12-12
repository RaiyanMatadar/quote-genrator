import React from 'react';
import { History, FileText, ArrowRight, Trash2, Clock } from 'lucide-react';
import type { SavedDraftSummary } from '../../utils/storage';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import { formatMoney } from '../../utils/calculations';
import { ModernModal } from '../ui/ModernModal';

interface HistoryModalProps {
  isOpen: boolean;
  isInvoice: boolean;
  activeQuoteId: string;
  drafts: SavedDraftSummary[];
  ui: SiteUiDictionary;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  isInvoice,
  activeQuoteId,
  drafts,
  ui,
  onRestore,
  onDelete,
  onClose,
}) => {
  return (
    <ModernModal
      isOpen={isOpen}
      title={isInvoice ? ui.savedInvoicesTitle : ui.savedDraftsTitle}
      subtitle={isInvoice ? ui.savedInvoicesSubtitle : ui.savedDraftsSubtitle}
      icon={<History className="w-4 h-4 text-(--color-accent) dark:text-(--color-accent-text-dark) mt-0.5 shrink-0" />}
      maxWidthClass="max-w-lg"
      cancelLabel={ui.close || 'Close'}
      onCancel={onClose}
    >
      <div className="space-y-2.5">
        {drafts.length === 0 ? (
          <div className="py-12 text-center space-y-2.5">
            <div className="w-11 h-11 mx-auto rounded-full bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) flex items-center justify-center text-(--color-body-warm) dark:text-(--color-body-dark)">
              <History className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark)">
              {ui.noDrafts || 'No saved quotations found'}
            </p>
            <p className="text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) max-w-xs mx-auto leading-relaxed">
              Quotations are automatically saved here as you work, download, or create new quotes.
            </p>
          </div>
        ) : (
          drafts.map((draft) => {
            const isActive = draft.id === activeQuoteId;
            const formattedDate = new Date(draft.lastUpdated).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div
                key={draft.id}
                className={`group flex items-stretch rounded-xl border transition-[background-color,border-color,box-shadow] duration-150 ease-[var(--ease-ui)] ${
                  isActive
                    ? 'bg-(--color-surface-card)/70 dark:bg-(--color-surface-card-dark) border-(--color-accent) dark:border-(--color-accent-text-dark) shadow-whisper'
                    : 'bg-(--color-sheet) dark:bg-(--color-sheet-dark) border-(--color-hairline-warm) dark:border-(--color-hairline-dark) hover:border-(--color-hairline-warm-strong) dark:hover:border-(--color-hairline-dark-strong) hover:shadow-whisper hover:bg-(--color-surface-card)/40 dark:hover:bg-(--color-surface-card-dark)/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onRestore(draft.id)}
                  className="flex-1 min-w-0 p-3.5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-l-xl cursor-pointer active:scale-[0.99] transition-transform duration-150 ease-[var(--ease-ui)]"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) group-hover:bg-(--color-accent) group-hover:text-(--color-accent-ink) transition-colors shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-(--color-ink-warm) dark:text-(--color-ink-dark) group-hover:text-(--color-accent) dark:group-hover:text-(--color-accent-text-dark) transition-colors">
                          {draft.quoteNumber}
                        </span>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-(--color-positive-soft) text-(--color-positive) dark:bg-(--color-positive-soft-dark) dark:text-(--color-positive-dark) border border-(--color-positive-border) dark:border-(--color-positive-border-dark) shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-(--color-positive) dark:bg-(--color-positive-dark) animate-pulse" />
                            {ui.activeDraft || 'Active'}
                          </span>
                        )}
                      </div>
                      <p className="text-(--color-body-warm) dark:text-(--color-body-dark) text-[11px] font-medium truncate max-w-[200px] sm:max-w-[240px]">
                        {draft.clientName || 'Unnamed Client'}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-(--color-body-warm)/80 dark:text-(--color-body-dark)/80 pt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{formattedDate}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-(--color-hairline-warm)/70 dark:border-(--color-hairline-dark-soft)">
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] text-(--color-body-warm)/80 dark:text-(--color-body-dark)/80 uppercase tracking-wider block font-mono">
                        Total
                      </span>
                      <span className="font-mono tabular-nums font-bold text-xs sm:text-sm text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                        {formatMoney(Number(draft.total || 0), draft.currency)}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) group-hover:bg-(--color-ink-warm) group-hover:text-(--color-sheet) dark:group-hover:bg-(--color-ink-dark) dark:group-hover:text-(--color-ink-warm) transition-[background-color,color] duration-150">
                      {isActive
                        ? 'Current'
                        : draft.documentType === 'invoice'
                          ? ui.openInvoice
                          : ui.openQuote}
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-150" />
                    </span>
                  </div>
                </button>
                <div className="flex items-end sm:items-center p-2.5 pl-0">
                  <button
                    type="button"
                    title={ui.deleteDraft || 'Delete draft'}
                    aria-label={ui.deleteDraft || 'Delete draft'}
                    onClick={() => onDelete(draft.id)}
                    className="p-2 text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-error-deep) dark:hover:text-(--color-error-text-dark) hover:bg-(--color-error)/10 rounded-full active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </ModernModal>
  );
};
