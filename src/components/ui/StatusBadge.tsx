import React from 'react';

export type StatusBadgeTone = 'positive' | 'info' | 'warning' | 'neutral' | 'accent';

interface StatusBadgeProps {
  children: React.ReactNode;
  tone?: StatusBadgeTone;
  id?: string;
  dot?: boolean;
  pulseDot?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<StatusBadgeTone, string> = {
  positive:
    'bg-(--color-positive-soft) dark:bg-(--color-positive-soft-dark) text-(--color-positive) dark:text-(--color-positive-dark) border-(--color-positive-border) dark:border-(--color-positive-border-dark)',
  info: 'bg-(--color-link-soft) dark:bg-(--color-link)/15 text-(--color-link-deep) dark:text-(--color-link) border-(--color-link)/30',
  warning:
    'bg-(--color-warning-soft) dark:bg-(--color-warning-soft-dark) text-(--color-warning-deep) dark:text-(--color-warning-dark) border-(--color-warning)/40',
  accent:
    'bg-(--color-accent)/10 dark:bg-(--color-accent-text-dark)/15 text-(--color-accent) dark:text-(--color-accent-text-dark) border-(--color-accent)/25 dark:border-(--color-accent-text-dark)/30',
  neutral:
    'bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)',
};

/**
 * Shared semantic status pill with accessible contrast across light and dark modes.
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  children,
  tone = 'neutral',
  id,
  dot = false,
  pulseDot = false,
  icon,
  className = '',
}) => {
  return (
    <span
      id={id}
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full bg-current shrink-0 ${
            pulseDot ? 'animate-pulse motion-reduce:animate-none' : ''
          }`}
          aria-hidden="true"
        />
      )}
      {icon}
      <span>{children}</span>
    </span>
  );
};
