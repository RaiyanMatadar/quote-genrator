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
      icon={<History className="w-4 h-4 text-neutral-900 dark:text-white mt-0.5 shrink-0" />}
      maxWidthClass="max-w-lg"
      cancelLabel={ui.close || 'Close'}
      onCancel={onClose}
    >
      <div className="space-y-2.5">
        {drafts.length === 0 ? (
          <div className="py-12 text-center space-y-2.5">
            <div className="w-11 h-11 mx-auto rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-400 dark:text-neutral-500">
              <History className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {ui.noDrafts || 'No saved quotations found'}
            </p>
            <p className="text-[11px] text-neutral-600 dark:text-neutral-400 max-w-xs mx-auto leading-relaxed">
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
                    ? 'bg-neutral-50/90 dark:bg-neutral-800/90 border-neutral-900 dark:border-white shadow-xs ring-1 ring-neutral-900/10 dark:ring-white/20'
                    : 'bg-white dark:bg-neutral-900/80 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 hover:shadow-md hover:bg-neutral-50/60 dark:hover:bg-neutral-800/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onRestore(draft.id)}
                  className="flex-1 min-w-0 p-3.5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-l-xl cursor-pointer active:scale-[0.99] transition-transform duration-150 ease-[var(--ease-ui)]"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 group-hover:bg-neutral-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-neutral-900 transition-colors shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-neutral-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {draft.quoteNumber}
                        </span>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            {ui.activeDraft || 'Active'}
                          </span>
                        )}
                      </div>
                      <p className="text-neutral-600 dark:text-neutral-300 text-[11px] font-medium truncate max-w-[200px] sm:max-w-[240px]">
                        {draft.clientName || 'Unnamed Client'}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-neutral-500 dark:text-neutral-400 pt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{formattedDate}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-neutral-100 dark:border-neutral-800/80">
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] text-neutral-400 uppercase tracking-wider block font-mono">
                        Total
                      </span>
                      <span className="font-mono tabular-nums font-bold text-xs sm:text-sm text-neutral-950 dark:text-white">
                        {formatMoney(Number(draft.total || 0), draft.currency)}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 group-hover:bg-neutral-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-neutral-900 transition-[background-color,color] duration-150">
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
                    className="p-2 text-neutral-500 dark:text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)]"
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
