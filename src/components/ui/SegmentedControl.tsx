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
  xs: 'min-h-8 px-2.5 py-0.5 text-caption rounded-chip',
  sm: 'min-h-9 px-3 py-1 text-xs rounded-chip',
  md: 'min-h-11 px-3.5 py-2 text-sm rounded-chip',
};

/**
 * Segmented control with `radiogroup` or `group` semantics; the active segment is a raised surface.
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
      className={`inline-grid rounded-field border border-line bg-surface-sunken p-0.5 gap-0.5 ${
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
            className={`inline-flex items-center justify-center gap-1.5 font-semibold whitespace-nowrap select-none cursor-pointer active:scale-[0.97] motion-reduce:active:scale-100 transition-[background-color,color,box-shadow,transform] duration-(--dur-hover) ease-out ${
              SIZE_CLASSES[size]
            } ${
              active
                ? 'bg-surface text-primary shadow-raised'
                : 'text-fg-secondary hover:text-fg'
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
