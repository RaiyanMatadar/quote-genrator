import React from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  ariaLabel?: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  role?: 'radiogroup' | 'group';
  ariaLabel: string;
  size?: 'xs' | 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SegmentedControlProps<string>['size']>, string> = {
  xs: 'min-h-7 px-2.5 py-0.5 text-[11px] rounded-md',
  sm: 'min-h-8 px-3 py-1 text-xs rounded-md',
  md: 'min-h-11 px-3.5 py-2 text-xs rounded-md',
};

/**
 * Reusable segmented pill/button control supporting `radiogroup` or `group`
 * semantics with consistent active ink highlight and tactile press feedback.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  role = 'group',
  ariaLabel,
  size = 'sm',
  fullWidth = false,
  className = '',
}: SegmentedControlProps<T>) {
  const isRadio = role === 'radiogroup';

  return (
    <div
      role={role}
      aria-label={ariaLabel}
      className={`inline-grid rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) p-0.5 gap-0.5 ${
        fullWidth ? 'w-full' : ''
      } ${className}`.trim()}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role={isRadio ? 'radio' : undefined}
            aria-checked={isRadio ? active : undefined}
            aria-pressed={isRadio ? undefined : active}
            aria-label={opt.ariaLabel}
            onClick={() => onChange(opt.value)}
            className={`inline-flex items-center justify-center gap-1.5 font-semibold whitespace-nowrap select-none cursor-pointer active:scale-[0.98] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] ${
              SIZE_CLASSES[size]
            } ${
              active
                ? 'bg-(--color-accent-soft) dark:bg-(--color-accent-soft-dark) text-(--color-accent) dark:text-(--color-accent-text-dark) ring-1 ring-(--color-accent)/25 dark:ring-(--color-accent-text-dark)/30'
                : 'text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark)'
            }`}
          >
            {opt.icon}
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
