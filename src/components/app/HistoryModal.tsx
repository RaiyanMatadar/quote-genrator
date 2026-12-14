import React, { useRef, useState } from 'react';
import { History, FileText, ArrowRight, Trash2, Clock, Download, Upload } from 'lucide-react';
import type { SavedDraftSummary } from '../../utils/storage';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import { formatMoney } from '../../utils/calculations';
import { ModernModal } from '../ui/ModernModal';

interface HistoryModalProps {
  isOpen: boolean;
  isInvoice: boolean;
  docLabel?: string;
  activeQuoteId: string;
  drafts: SavedDraftSummary[];
  ui: SiteUiDictionary;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
  onExportBackup?: () => string;
  onImportBackup?: (rawJson: string) => { ok: boolean; error?: string; restoredDrafts?: number };
  onClose: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  isInvoice,
  docLabel,
  activeQuoteId,
  drafts,
  ui,
  onRestore,
  onDelete,
  onExportBackup,
  onImportBackup,
  onClose,
}) => {
  const docNoun = docLabel ? docLabel.toLowerCase() : isInvoice ? 'invoice' : 'document';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [backupMessage, setBackupMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );

  const handleExportClick = () => {
    if (!onExportBackup) return;
    const json = onExportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10);
    anchor.href = url;
    anchor.download = `quote-generator-backup-${dateTag}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setBackupMessage({ kind: 'ok', text: 'Backup downloaded as JSON.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onImportBackup) return;
    try {
      const text = await file.text();
      const res = onImportBackup(text);
      if (res.ok) {
        setBackupMessage({
          kind: 'ok',
          text: `Restored ${res.restoredDrafts ?? 0} draft snapshot${res.restoredDrafts === 1 ? '' : 's'}.`,
        });
      } else {
        setBackupMessage({ kind: 'err', text: res.error || 'Unable to import backup.' });
      }
    } catch {
      setBackupMessage({ kind: 'err', text: 'Could not read the selected JSON file.' });
    }
  };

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
        {(onExportBackup || onImportBackup) && (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-1 border-b border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)">
            <span className="text-[11px] font-medium text-(--color-body-warm) dark:text-(--color-body-dark)">
              Device Backup (JSON)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {onExportBackup && (
                <button
                  type="button"
                  id="backup-export-btn"
                  onClick={handleExportClick}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark) cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export backup</span>
                </button>
              )}
              {onImportBackup && (
                <>
                  <input
                    ref={fileInputRef}
                    id="backup-import-input"
                    type="file"
                    accept="application/json,.json"
                    onChange={(e) => {
                      void handleImportFile(e);
                    }}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    id="backup-import-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark) cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Import backup</span>
                  </button>
                </>
              )}
            </div>
            {backupMessage && (
              <p
                role="status"
                className={`w-full text-[11px] font-medium ${
                  backupMessage.kind === 'ok'
                    ? 'text-(--color-positive) dark:text-(--color-positive-dark)'
                    : 'text-(--color-error-deep) dark:text-(--color-error-text-dark)'
                }`}
              >
                {backupMessage.text}
              </p>
            )}
          </div>
        )}
        {drafts.length === 0 ? (
          <div className="py-12 text-center space-y-2.5">
            <div className="w-11 h-11 mx-auto rounded-full bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) flex items-center justify-center text-(--color-body-warm) dark:text-(--color-body-dark)">
              <History className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark)">
              {docLabel
                ? `No saved ${docNoun} drafts found`
                : ui.noDrafts || 'No saved document drafts found'}
            </p>
            <p className="text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) max-w-xs mx-auto leading-relaxed">
              Your {docNoun} drafts are automatically saved here as you work, download, or create new documents.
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
                          : draft.documentType === 'quote' || draft.documentType === 'quotation'
                            ? ui.openQuote
                            : 'Open Draft'}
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
