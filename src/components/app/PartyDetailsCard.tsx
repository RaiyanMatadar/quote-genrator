import React from 'react';
import type { SiteUiDictionary } from '../../data/uiTranslations';

export interface PartyFields {
  name: string;
  email: string;
  phone: string;
  address: string;
  cityStateZip: string;
  taxId: string;
  hasShippingAddress?: boolean;
  shipToAddress?: string;
}

interface PartyDetailsCardProps {
  kind: 'from' | 'to';
  title: string;
  icon: React.ReactNode;
  namePlaceholder: string;
  ui: SiteUiDictionary;
  party: PartyFields;
  nameError?: string;
  onFieldChange: (field: keyof PartyFields, value: string | boolean) => void;
}

const inputBase =
  'w-full min-w-0 text-xs px-2.5 py-1.5 border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) rounded-xl placeholder:text-(--color-body-warm)/75 dark:placeholder:text-(--color-body-dark)/70 transition-colors focus:border-(--color-ink-warm) dark:focus:border-(--color-body-dark)';

export const PartyDetailsCard: React.FC<PartyDetailsCardProps> = ({
  kind,
  title,
  icon,
  namePlaceholder,
  ui,
  party,
  nameError,
  onFieldChange,
}) => {
  const ariaPrefix = kind === 'from' ? 'Your' : 'Client';
  const nameInputId = `party-${kind}-name`;
  const nameErrorId = `party-${kind}-name-error`;

  return (
    <div className="min-w-0 bg-(--color-sheet) dark:bg-(--color-sheet-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-2xl p-3 sm:p-4 shadow-whisper space-y-2 sm:space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark) font-medium flex items-center gap-1.5 min-w-0">
          {icon}
          <span className="truncate">{title}</span>
        </span>
        {kind === 'to' && (
          <label className="inline-flex items-center gap-1.5 min-h-[24px] px-1 text-[10px] sm:text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={Boolean(party.hasShippingAddress)}
              onChange={(e) => onFieldChange('hasShippingAddress', e.target.checked)}
              className="rounded border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) accent-(--color-accent) w-4 h-4"
            />
            <span>{ui.shipToToggle}</span>
          </label>
        )}
      </div>

      <div>
        <input
          id={nameInputId}
          type="text"
          aria-label={namePlaceholder}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? nameErrorId : undefined}
          placeholder={namePlaceholder}
          value={party.name}
          onChange={(e) => onFieldChange('name', e.target.value)}
          className={`w-full min-w-0 font-semibold text-xs sm:text-sm px-2.5 sm:px-3 py-1.5 border bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) placeholder:text-(--color-body-warm)/75 dark:placeholder:text-(--color-body-dark)/70 rounded-xl transition-colors ${
            nameError
              ? 'border-(--color-error) ring-2 ring-(--color-error)/20 dark:border-(--color-error-text-dark) dark:ring-(--color-error-text-dark)/20 focus:border-(--color-error)'
              : 'border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) focus:border-(--color-ink-warm) dark:focus:border-(--color-body-dark)'
          }`}
        />
        {nameError && (
          <p id={nameErrorId} role="alert" className="text-[11px] font-medium text-(--color-error-deep) dark:text-(--color-error-text-dark) mt-1">
            {nameError}
          </p>
        )}
      </div>
      <input
        type="email"
        aria-label={`${ariaPrefix} ${ui.emailPlaceholder}`}
        placeholder={ui.emailPlaceholder}
        value={party.email}
        onChange={(e) => onFieldChange('email', e.target.value)}
        className={inputBase}
      />
      <input
        type="tel"
        aria-label={`${ariaPrefix} ${ui.phonePlaceholder}`}
        placeholder={ui.phonePlaceholder}
        value={party.phone}
        onChange={(e) => onFieldChange('phone', e.target.value)}
        className={inputBase}
      />
      <input
        type="text"
        aria-label={`${ariaPrefix} ${ui.addressPlaceholder}`}
        placeholder={ui.addressPlaceholder}
        value={party.address}
        onChange={(e) => onFieldChange('address', e.target.value)}
        className={inputBase}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input
          type="text"
          aria-label={`${ariaPrefix} ${ui.cityZipPlaceholder}`}
          placeholder={ui.cityZipPlaceholder}
          value={party.cityStateZip}
          onChange={(e) => onFieldChange('cityStateZip', e.target.value)}
          className={inputBase}
        />
        <input
          type="text"
          aria-label={`${ariaPrefix} ${ui.taxIdPlaceholder}`}
          placeholder={ui.taxIdPlaceholder}
          value={party.taxId}
          onChange={(e) => onFieldChange('taxId', e.target.value)}
          className={`${inputBase} font-mono`}
        />
      </div>

      {kind === 'to' && party.hasShippingAddress && (
        <div className="pt-2 border-t border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)">
          <label
            htmlFor="ship-to-address"
            className="text-[10px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) uppercase block mb-1"
          >
            {ui.shippingDestination}
          </label>
          <textarea
            id="ship-to-address"
            rows={2}
            placeholder="Specific site or delivery address..."
            value={party.shipToAddress || ''}
            onChange={(e) => onFieldChange('shipToAddress', e.target.value)}
            className={`${inputBase} resize-none`}
          />
        </div>
      )}
    </div>
  );
};
