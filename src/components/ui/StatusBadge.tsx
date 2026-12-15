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
  positive: 'bg-primary-soft text-primary border-primary/30',
  accent: 'bg-primary-soft text-primary border-primary/30',
  info: 'bg-surface-sunken text-fg border-line-strong',
  warning: 'bg-caution-soft text-caution border-caution/40',
  neutral: 'bg-surface-sunken text-fg-secondary border-line',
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
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-chip text-caption font-semibold border whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`.trim()}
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
