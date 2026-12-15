import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { restoreFocus } from './focusUtils';
import { Button } from './Button';

interface SheetProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  subtitle?: string;
  icon?: React.ReactNode;
  footer?: React.ReactNode;
  closeLabel?: string;
  maxWidthClass?: string;
}

/** Bottom sheet under 640px, centred dialog above. Escape, backdrop click and the close button dismiss it. */
export const Sheet: React.FC<SheetProps> = ({
  isOpen,
  title,
  onClose,
  children,
  subtitle,
  icon,
  footer,
  closeLabel = 'Close',
  maxWidthClass = 'max-w-sm',
}) => {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement;
    panelRef.current?.focus({ preventScroll: true });
    return () => restoreFocus(previouslyFocused);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && !e.defaultPrevented) {
      e.stopPropagation();
      onClose();
    }
  };

  return (
    <div role="presentation" onClick={onClose} className="overlay-backdrop z-[60] no-print">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        onClick={(e) => e.stopPropagation()}
        className={`overlay-panel ${maxWidthClass} p-5 sm:p-6 gap-4 focus:outline-none`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-start gap-2.5 min-w-0">
            {icon}
            <div className="min-w-0">
              <h3 id={titleId} className="font-semibold text-base text-fg leading-tight">
                {title}
              </h3>
              {subtitle && <p className="text-xs text-fg-secondary mt-0.5">{subtitle}</p>}
            </div>
          </div>
          <Button variant="ghost" size="sm" iconOnly onClick={onClose} aria-label={closeLabel} className="-me-2 -mt-1">
            <X className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="overflow-y-auto overscroll-contain flex-1 min-h-0 -mx-1 px-1">{children}</div>

        {footer && (
          <div className="pt-3 border-t border-line flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
