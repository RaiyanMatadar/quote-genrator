import React from 'react';

interface SectionCardProps {
  children: React.ReactNode;
  id?: string;
  as?: 'section' | 'div' | 'aside';
  ariaLabel?: string;
  className?: string;
  noPrint?: boolean;
}

/**
 * Shared warm-editorial card container with consistent surface, hairline border,
 * concentric radius, and subtle whisper elevation.
 */
export const SectionCard: React.FC<SectionCardProps> = ({
  children,
  id,
  as = 'div',
  ariaLabel,
  className = '',
  noPrint = false,
}) => {
  const Tag = as;
  return (
    <Tag
      id={id}
      aria-label={ariaLabel}
      className={`min-w-0 rounded-xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) bg-(--color-sheet) dark:bg-(--color-sheet-dark) p-3.5 sm:p-4 shadow-[var(--shadow-card)] transition-colors ${
        noPrint ? 'no-print ' : ''
      }${className}`.trim()}
    >
      {children}
    </Tag>
  );
};
