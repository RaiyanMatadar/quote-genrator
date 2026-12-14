import React, { useEffect, useId, useRef } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { restoreFocus } from './focusUtils';

interface ModernModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'default';
  icon?: React.ReactNode;
  maxWidthClass?: string;
  onConfirm?: () => void;
  onCancel: () => void;
  children?: React.ReactNode;
}

export const ModernModal: React.FC<ModernModalProps> = ({
  isOpen,
  title,
  subtitle,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  icon,
  maxWidthClass = 'max-w-sm',
  onConfirm,
  onCancel,
  children,
}) => {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement;
    panelRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      restoreFocus(previouslyFocused);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onCancel}
      className="fixed inset-0 z-[60] bg-[#0F172A]/60 dark:bg-black/70 flex items-center justify-center p-4 ui-backdrop-enter"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`bg-(--color-sheet) dark:bg-(--color-sheet-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-xl p-5 sm:p-6 ${maxWidthClass} w-full shadow-lift space-y-4 max-h-[85vh] flex flex-col ui-panel-enter focus:outline-none`}
      >
        <div className="flex items-start justify-between border-b border-(--color-hairline-warm) dark:border-(--color-hairline-dark) pb-3">
          <div className="flex items-start gap-2.5">
            {icon ??
              (variant === 'danger' ? (
                <div className="w-8 h-8 rounded-full bg-(--color-error)/15 dark:bg-(--color-error-text-dark)/15 text-(--color-error) dark:text-(--color-error-text-dark) flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) flex items-center justify-center shrink-0">
                  <span className="font-bold text-xs">!</span>
                </div>
              ))}
            <div>
              <h3 id={titleId} className="font-semibold text-sm sm:text-base text-(--color-ink-warm) dark:text-(--color-ink-dark) leading-tight">
                {title}
              </h3>
              {subtitle && (
                <p className="text-xs text-(--color-body-warm) dark:text-(--color-body-dark) mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) p-1.5 rounded-lg hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark) transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {description && (
          <p className="text-xs text-(--color-body-warm) dark:text-(--color-body-dark) leading-relaxed pl-1">
            {description}
          </p>
        )}

        {children && <div className="overflow-y-auto overscroll-contain flex-1 pr-1">{children}</div>}

        <div className="pt-2 border-t border-(--color-hairline-warm) dark:border-(--color-hairline-dark) flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className={
              onConfirm
                ? 'min-h-9 px-3.5 py-1.5 text-xs font-medium text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) hover:bg-(--color-surface-card) dark:hover:bg-(--color-surface-card-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-lg active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer'
                : 'min-h-9 px-4 py-1.5 text-xs font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) hover:bg-(--color-hairline-warm)/70 dark:hover:bg-(--color-hairline-dark) rounded-lg active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer'
            }
          >
            {cancelLabel}
          </button>
          {onConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              className={`min-h-9 px-4 py-1.5 text-xs font-semibold rounded-lg active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[var(--ease-ui)] shadow-whisper cursor-pointer ${
                variant === 'danger'
                  ? 'bg-(--color-error-deep) hover:bg-(--color-error) text-(--color-accent-ink)'
                  : 'bg-(--color-accent) hover:bg-(--color-accent-hover) text-(--color-accent-ink)'
              }`}
            >
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
