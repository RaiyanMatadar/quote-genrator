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
  'w-full min-w-0 text-xs px-2 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md focus:border-neutral-900';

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
    <div className="min-w-0 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-2.5 sm:p-4 shadow-xs space-y-2 sm:space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-medium flex items-center gap-1.5 min-w-0">
          {icon}
          <span className="truncate">{title}</span>
        </span>
        {kind === 'to' && (
          <label className="inline-flex items-center gap-1.5 min-h-[24px] px-1 text-[10px] sm:text-[11px] text-neutral-500 dark:text-neutral-400 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={Boolean(party.hasShippingAddress)}
              onChange={(e) => onFieldChange('hasShippingAddress', e.target.checked)}
              className="rounded border-neutral-300 dark:border-neutral-700 text-neutral-900 w-4 h-4"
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
          className={`w-full min-w-0 font-semibold text-xs sm:text-sm px-2 sm:px-3 py-1.5 border bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md transition-colors ${
            nameError
              ? 'border-amber-500 ring-2 ring-amber-500/20 dark:border-amber-400 dark:ring-amber-400/20 focus:border-amber-600'
              : 'border-neutral-200 dark:border-neutral-700 focus:border-neutral-900'
          }`}
        />
        {nameError && (
          <p id={nameErrorId} role="alert" className="text-[11px] font-medium text-amber-700 dark:text-amber-300 mt-1">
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
        <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
          <label
            htmlFor="ship-to-address"
            className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 uppercase block mb-1"
          >
            {ui.shippingDestination}
          </label>
          <textarea
            id="ship-to-address"
            rows={2}
            placeholder="Specific site or delivery address..."
            value={party.shipToAddress || ''}
            onChange={(e) => onFieldChange('shipToAddress', e.target.value)}
            className="w-full min-w-0 text-xs px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-md"
          />
        </div>
      )}
    </div>
  );
};
