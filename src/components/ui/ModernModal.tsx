import React, { useEffect, useId, useRef } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { restoreFocus } from './focusUtils';
import { Button } from './Button';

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
      className="overlay-backdrop z-[60]"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`overlay-panel ${maxWidthClass} p-5 sm:p-6 gap-4 focus:outline-none`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-start gap-2.5">
            {icon ??
              (variant === 'danger' ? (
                <div className="w-8 h-8 rounded-full bg-danger-soft text-danger flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-surface-sunken text-fg-secondary flex items-center justify-center shrink-0">
                  <span className="font-bold text-xs" aria-hidden="true">!</span>
                </div>
              ))}
            <div>
              <h3 id={titleId} className="font-semibold text-base text-fg leading-tight">
                {title}
              </h3>
              {subtitle && <p className="text-xs text-fg-secondary mt-0.5">{subtitle}</p>}
            </div>
          </div>
          <Button variant="ghost" size="sm" iconOnly onClick={onCancel} aria-label="Close" className="-mr-2 -mt-1">
            <X className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>

        {description && <p className="text-sm text-fg-secondary leading-relaxed">{description}</p>}

        {children && <div className="overflow-y-auto overscroll-contain flex-1 pr-1">{children}</div>}

        <div className="pt-3 border-t border-line flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <Button variant={onConfirm ? 'ghost' : 'secondary'} size="sm" onClick={onCancel}>
            {cancelLabel}
          </Button>
          {onConfirm && (
            <Button variant={variant === 'danger' ? 'danger' : 'primary'} size="sm" onClick={onConfirm}>
              {confirmLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
