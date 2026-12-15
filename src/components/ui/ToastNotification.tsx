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
      className="fixed top-[calc(4.25rem+env(safe-area-inset-top,0px))] left-4 right-4 sm:left-auto sm:right-4 lg:top-auto lg:bottom-4 lg:left-4 lg:right-auto z-[60] flex flex-col gap-2 sm:max-w-sm sm:w-full pointer-events-none no-print"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 p-3.5 rounded-field border bg-surface shadow-overlay text-sm font-medium ui-toast-enter ${
            toast.type === 'error' ? 'border-danger/60 text-danger' : 'border-line text-fg'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />}
            {toast.type === 'error' && <AlertTriangle className="w-4 h-4 text-danger shrink-0" aria-hidden="true" />}
            <span className="leading-snug">{toast.text}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(toast.id)}
            className="btn btn-ghost btn-sm btn-icon -my-1.5 -me-1.5"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
};
