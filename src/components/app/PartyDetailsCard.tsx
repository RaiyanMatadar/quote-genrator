
import React from 'react';
import type { SiteUiDictionary } from '../../data/uiTranslations';
import { SectionCard } from '../ui/SectionCard';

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
  taxIdLabel?: string;
  taxIdPlaceholder?: string;
  addressPlaceholder?: string;
  taxIdSoftWarning?: string | null;
  hideTaxId?: boolean;
  ui: SiteUiDictionary;
  party: PartyFields;
  nameError?: string;
  onFieldChange: (field: keyof PartyFields, value: string | boolean) => void;
}

const inputBase =
  'w-full min-w-0 min-h-10 sm:h-9 px-2.5 text-base sm:text-[13px] border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card)/60 dark:bg-(--color-surface-card-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) rounded-lg placeholder:text-(--color-muted-warm) dark:placeholder:text-(--color-body-dark)/75 transition-colors focus:outline-none focus:bg-(--color-sheet) dark:focus:bg-(--color-sheet-dark) focus:border-(--color-accent) dark:focus:border-(--color-accent-text-dark) focus:ring-2 focus:ring-(--color-accent)/15';

export const PartyDetailsCard: React.FC<PartyDetailsCardProps> = ({
  kind,
  title,
  icon,
  namePlaceholder,
  taxIdLabel,
  taxIdPlaceholder,
  addressPlaceholder,
  taxIdSoftWarning,
  hideTaxId,
  ui,
  party,
  nameError,
  onFieldChange,
}) => {
  const ariaPrefix = kind === 'from' ? 'Your' : 'Client';
  const nameInputId = `party-${kind}-name`;
  const nameErrorId = `party-${kind}-name-error`;

  const taxPlaceholder = taxIdPlaceholder
    ? `${taxIdLabel ? `${taxIdLabel}: ` : ''}${taxIdPlaceholder}`
    : ui.taxIdPlaceholder;

  return (
    <SectionCard
      as="section"
      ariaLabel={title}
      className="min-w-0 p-3 sm:p-3.5"
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1 h-4 rounded-full bg-(--color-accent) dark:bg-(--color-accent-text-dark) shrink-0" aria-hidden="true" />
          <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-(--color-accent-soft) dark:bg-(--color-hairline-dark-soft)/40 text-(--color-accent) dark:text-(--color-accent-text-dark) border border-(--color-accent)/15 dark:border-transparent shrink-0">
            {icon}
          </span>

          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) truncate">
              {title}
            </h3>
          </div>
        </div>

        {kind === 'to' && (
          <label className="inline-flex items-center gap-1.5 text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={Boolean(party.hasShippingAddress)}
              onChange={(e) =>
                onFieldChange('hasShippingAddress', e.target.checked)
              }
              className="w-3.5 h-3.5 rounded accent-(--color-accent) cursor-pointer"
            />
            <span>{ui.shipToToggle}</span>
          </label>
        )}
      </div>

      {/* Party Information */}
      <div className="space-y-2">

        {/* Name */}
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
            className={`w-full min-w-0 h-9 px-2.5 text-base sm:text-[13px] font-semibold border text-(--color-ink-warm) dark:text-(--color-ink-dark) placeholder:text-(--color-body-warm)/70 dark:placeholder:text-(--color-body-dark)/65 rounded-xl transition-colors focus:outline-none focus:ring-2 ${nameError
                ? 'border-(--color-error) bg-(--color-error)/5 ring-(--color-error)/20 focus:border-(--color-error)'
                : 'border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card)/45 dark:bg-(--color-surface-card-dark) focus:bg-(--color-sheet) dark:focus:bg-(--color-sheet-dark) focus:border-(--color-accent) focus:ring-(--color-accent)/15'
              }`}
          />

          {nameError && (
            <p
              id={nameErrorId}
              role="alert"
              className="text-[11px] font-medium text-(--color-error-deep) dark:text-(--color-error-text-dark) mt-1"
            >
              {nameError}
            </p>
          )}
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
        </div>

        {/* Address */}
        <input
          type="text"
          aria-label={`${ariaPrefix} ${ui.addressPlaceholder}`}
          placeholder={ui.addressPlaceholder}
          value={party.address}
          onChange={(e) => onFieldChange('address', e.target.value)}
          className={inputBase}
        />


        {/* City & Optional Tax ID */}
        <div className={hideTaxId ? 'grid grid-cols-1 gap-2' : 'grid grid-cols-1 sm:grid-cols-2 gap-2'}>
          <input
            type="text"
            aria-label={`${ariaPrefix} ${addressPlaceholder || ui.cityZipPlaceholder}`}
            placeholder={addressPlaceholder || ui.cityZipPlaceholder}
            value={party.cityStateZip}
            onChange={(e) =>
              onFieldChange('cityStateZip', e.target.value)
            }
            className={inputBase}
          />

          {!hideTaxId && (
            <input
              type="text"
              aria-label={`${ariaPrefix} ${taxIdLabel || ui.taxIdPlaceholder}`}
              placeholder={taxPlaceholder}
              value={party.taxId}
              onChange={(e) => onFieldChange('taxId', e.target.value)}
              className={`${inputBase} font-mono`}
            />
          )}

          {/* Full-width Tax ID Warning */}
          {!hideTaxId && taxIdSoftWarning && (
            <p className="col-span-1 sm:col-span-2 w-full text-[10px] text-(--color-warning-deep) dark:text-(--color-warning-dark) leading-snug">
              {taxIdSoftWarning}
            </p>
          )}
        </div>

      </div>

      {/* Shipping Address */}
      {kind === 'to' && party.hasShippingAddress && (
        <div className="mt-3 pt-3 border-t border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)">
          <label
            htmlFor="ship-to-address"
            className="text-[10px] font-medium text-(--color-body-warm) dark:text-(--color-body-dark) uppercase tracking-wide block mb-1.5"
          >
            {ui.shippingDestination}
          </label>

          <textarea
            id="ship-to-address"
            rows={2}
            placeholder="Specific site or delivery address..."
            value={party.shipToAddress || ''}
            onChange={(e) =>
              onFieldChange('shipToAddress', e.target.value)
            }
            className={`${inputBase} h-auto min-h-[64px] py-2 resize-y`}
          />
        </div>
      )}
    </SectionCard>
  );
};
