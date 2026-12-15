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
 * Shared flat card surface (`.card`) used for every editor section.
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
      className={`card min-w-0 p-4 ${
        noPrint ? 'no-print ' : ''
      }${className}`.trim()}
    >
      {children}
    </Tag>
  );
};
