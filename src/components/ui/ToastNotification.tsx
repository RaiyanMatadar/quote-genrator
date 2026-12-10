import React from 'react';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ToastNotificationProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed top-[calc(4.25rem+env(safe-area-inset-top,0px))] left-4 right-4 sm:left-auto sm:right-4 lg:top-auto lg:bottom-20 lg:left-4 lg:right-auto z-[60] flex flex-col gap-2 sm:max-w-sm sm:w-full pointer-events-none no-print"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 p-3.5 rounded-xl border shadow-xl text-xs font-medium backdrop-blur-md ui-toast-enter ${
            toast.type === 'success'
              ? 'bg-neutral-900/90 dark:bg-white/95 text-white dark:text-neutral-900 border-neutral-800 dark:border-neutral-200'
              : toast.type === 'error'
              ? 'bg-red-600/95 text-white border-red-700'
              : 'bg-neutral-800/95 text-white border-neutral-700'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" aria-hidden="true" />}
            {toast.type === 'error' && <AlertTriangle className="w-4 h-4 text-white shrink-0" aria-hidden="true" />}
            <span className="leading-snug">{toast.text}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(toast.id)}
            className="p-1 opacity-75 hover:opacity-100 active:scale-[0.97] transition-[opacity,transform] duration-150 ease-[var(--ease-ui)] rounded"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
};
