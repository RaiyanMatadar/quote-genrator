import React from 'react';
import { Eye } from 'lucide-react';

interface MobilePreviewButtonProps {
  label: string;
  ariaLabel: string;
  isModalOpen: boolean;
  visible: boolean;
  onOpen: () => void;
}

export const MobilePreviewButton: React.FC<MobilePreviewButtonProps> = React.memo(({
  label,
  ariaLabel,
  isModalOpen,
  visible,
  onOpen
}) => {
  if (!visible) return null;

  return (
    <div
      className="md:hidden fixed inset-x-0 z-30 flex justify-center px-4 pointer-events-none no-print"
      style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={ariaLabel || label}
        aria-haspopup="dialog"
        aria-expanded={isModalOpen}
        className="pointer-events-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-100 active:scale-[0.97] text-xs font-semibold shadow-xl shadow-black/20 dark:shadow-black/40 ring-1 ring-white/15 dark:ring-neutral-900/10 transition-[background-color,transform] duration-150 ease-[var(--ease-ui)]"
      >
        <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>
    </div>
  );
});

MobilePreviewButton.displayName = 'MobilePreviewButton';
