import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from './Button';
import { Sheet } from './Sheet';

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
  const defaultIcon =
    variant === 'danger' ? (
      <div className="w-8 h-8 rounded-full bg-danger-soft text-danger flex items-center justify-center shrink-0">
        <AlertCircle className="w-4 h-4" aria-hidden="true" />
      </div>
    ) : (
      <div className="w-8 h-8 rounded-full bg-surface-sunken text-fg-secondary flex items-center justify-center shrink-0">
        <span className="font-bold text-xs" aria-hidden="true">!</span>
      </div>
    );

  return (
    <Sheet
      isOpen={isOpen}
      title={title}
      subtitle={subtitle}
      icon={icon ?? defaultIcon}
      maxWidthClass={maxWidthClass}
      onClose={onCancel}
      footer={
        <>
          <Button variant={onConfirm ? 'ghost' : 'secondary'} size="sm" onClick={onCancel}>
            {cancelLabel}
          </Button>
          {onConfirm && (
            <Button variant={variant === 'danger' ? 'danger' : 'primary'} size="sm" onClick={onConfirm}>
              {confirmLabel}
            </Button>
          )}
        </>
      }
    >
      {description && <p className="text-sm text-fg-secondary leading-relaxed">{description}</p>}
      {children}
    </Sheet>
  );
};
