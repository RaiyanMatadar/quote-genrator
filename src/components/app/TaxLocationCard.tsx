import React, { useState } from 'react';
import { Globe2, MapPin, Plus } from 'lucide-react';
import type { QuoteData } from '../../types/quote';
import type { CountryProfile } from '../../data/countries/types';
import { validateSoftTaxId } from '../../data/countries/types';
import type { CountrySource } from '../../hooks/useQuoteDocument';
import {
  getCountryTaxConfig,
  resolveTaxLocationUiState,
} from '../../utils/resolveCountryTaxConfig';
import type { TaxBadgeTone } from '../../utils/resolveCountryTaxConfig';

interface TaxLocationCardProps {
  quote: QuoteData;
  countryProfile: CountryProfile | null;
  countrySource?: CountrySource;
  onSubRegionChange: (subRegionCode: string) => void;
  onClientLocationChange: (selection: string) => void;
  onFallbackTaxChange: (taxName: string, taxRate: number) => void;
  onTaxIdChange: (party: 'from' | 'to', value: string) => void;
}

const BADGE_CLASSES: Record<TaxBadgeTone, string> = {
  positive:
    'bg-(--color-positive-soft) dark:bg-(--color-positive-soft-dark) text-(--color-positive) dark:text-(--color-positive-dark) border-(--color-positive-border) dark:border-(--color-positive-border-dark)',
  info: 'bg-(--color-link-soft) dark:bg-(--color-link)/15 text-(--color-link-deep) dark:text-(--color-link) border-(--color-link)/30',
  neutral:
    'bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)',
};

const cardSelect =
  'w-full min-w-0 min-h-10 md:min-h-9 px-2.5 py-1.5 text-sm md:text-xs rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/20 focus:outline-none';

const cardInput =
  'w-full min-w-0 min-h-10 md:min-h-9 px-2.5 py-1.5 text-sm md:text-xs rounded-lg border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) placeholder:text-(--color-body-warm)/70 dark:placeholder:text-(--color-body-dark)/65 focus:border-(--color-accent) focus:ring-2 focus:ring-(--color-accent)/20 focus:outline-none';

const fieldLabel =
  'text-[11px] font-medium text-(--color-body-warm) dark:text-(--color-body-dark) block mb-1';

export const TaxLocationCard: React.FC<TaxLocationCardProps> = React.memo(
  ({
    quote,
    countryProfile,
    countrySource,
    onSubRegionChange,
    onClientLocationChange,
    onFallbackTaxChange,
    onTaxIdChange,
  }) => {
    const [manualTaxIdExpanded, setManualTaxIdExpanded] = useState(false);

    const config = getCountryTaxConfig(quote.countryCode, countryProfile);
    const uiState = resolveTaxLocationUiState(config, quote);

    const showTaxIdInputs = manualTaxIdExpanded || uiState.isEuReverseCharge;

    const sellerTaxIdWarning =
      countryProfile &&
      quote.from.taxId.trim() &&
      !validateSoftTaxId(quote.from.taxId, countryProfile.taxIdPattern)
        ? `Expected format: ${countryProfile.taxIdFormatHint}`
        : null;

    const headerSubject =
      config.engine === 'universal-fallback' ? config.countryName : config.taxSystemName;

    const activeFallbackTax = quote.financials.taxes[0];
    const fallbackName = activeFallbackTax?.name || config.taxRateName;
    const fallbackRate = activeFallbackTax?.rate ?? 0;

    const focusCountryPicker = () => {
      const el = document.getElementById('country-region-select');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
    };

    return (
      <section
        id="tax-location-card"
        aria-label={`Tax & Location (${headerSubject})`}
        className="bg-(--color-sheet) dark:bg-(--color-sheet-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-xl p-3 md:p-4 space-y-3"
      >
        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {config.engine === 'split-subnational' ? (
              <MapPin
                className="w-4 h-4 text-(--color-accent) dark:text-(--color-accent-text-dark) shrink-0"
                aria-hidden="true"
              />
            ) : (
              <Globe2
                className="w-4 h-4 text-(--color-accent) dark:text-(--color-accent-text-dark) shrink-0"
                aria-hidden="true"
              />
            )}
            <h3 className="text-xs sm:text-[13px] font-semibold text-(--color-ink-warm) dark:text-(--color-ink-dark) break-words">
              Tax &amp; Location ({headerSubject})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(countrySource === 'timezone' || countrySource === 'language') && (
              <button
                type="button"
                id="country-detection-change-btn"
                onClick={focusCountryPicker}
                className="text-[11px] font-medium text-(--color-accent) dark:text-(--color-accent-text-dark) hover:underline cursor-pointer"
              >
                Detected {config.countryName} · Change
              </button>
            )}
            {config.countryCode === 'GENERIC' && (
              <button
                type="button"
                id="country-detection-change-btn"
                onClick={focusCountryPicker}
                className="text-[11px] font-medium text-(--color-warning-deep) dark:text-(--color-warning-dark) hover:underline cursor-pointer"
              >
                Pick a country
              </button>
            )}
            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-(--color-surface-card)/70 dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)">
              {config.behaviorPill}
            </span>
          </div>
        </div>

        {/* Dynamic Engine Controls */}
        {config.engine === 'split-subnational' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
            <div className="min-w-0">
              <label htmlFor="subregion-select" className={fieldLabel}>
                Your {config.subRegionLabel}
              </label>
              <select
                id="subregion-select"
                value={quote.subRegionCode || ''}
                onChange={(e) => onSubRegionChange(e.target.value)}
                className={cardSelect}
              >
                <option value="">Select your {config.subRegionUnitNoun}...</option>
                {config.subRegions.map((sr) => (
                  <option key={sr.code} value={sr.code}>
                    {sr.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="client-location-select" className={fieldLabel}>
                Client&apos;s {config.subRegionLabel} / Country
              </label>
              <select
                id="client-location-select"
                value={uiState.clientLocationValue}
                onChange={(e) => onClientLocationChange(e.target.value)}
                className={cardSelect}
              >
                <option value="SAME_SUBREGION">Same {config.subRegionUnitNoun}</option>
                {config.subRegions.map((sr) => (
                  <option key={sr.code} value={sr.code}>
                    {sr.name}
                  </option>
                ))}
                <option value="INTERNATIONAL">International (Export)</option>
              </select>
            </div>
          </div>
        )}

        {config.engine === 'eu-vat-bloc' && (
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-2.5 items-end">
            <div className="min-w-0">
              <label htmlFor="client-location-select" className={fieldLabel}>
                Client Location
              </label>
              <select
                id="client-location-select"
                value={uiState.clientLocationValue}
                onChange={(e) => onClientLocationChange(e.target.value)}
                className={cardSelect}
              >
                <option value="DOMESTIC">Domestic ({config.countryName})</option>
                <option value="EU_B2B">Another EU Country (B2B)</option>
                <option value="INTERNATIONAL">Outside EU (Export)</option>
              </select>
            </div>
          </div>
        )}

        {config.engine === 'standard-national' && (
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-2.5 items-end">
            <div className="min-w-0">
              <label htmlFor="client-location-select" className={fieldLabel}>
                Client Location
              </label>
              <select
                id="client-location-select"
                value={uiState.clientLocationValue}
                onChange={(e) => onClientLocationChange(e.target.value)}
                className={cardSelect}
              >
                <option value="DOMESTIC">Domestic ({config.countryName})</option>
                <option value="INTERNATIONAL">International (Export)</option>
              </select>
            </div>
          </div>
        )}

        {config.engine === 'universal-fallback' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
            <div className="min-w-0">
              <label htmlFor="client-location-select" className={fieldLabel}>
                Client Location
              </label>
              <select
                id="client-location-select"
                value={uiState.clientLocationValue}
                onChange={(e) => onClientLocationChange(e.target.value)}
                className={cardSelect}
              >
                <option value="DOMESTIC">Domestic ({config.countryName})</option>
                <option value="INTERNATIONAL">International (Export)</option>
              </select>
            </div>

            {!uiState.isExport && (
              <>
                <div className="min-w-0">
                  <label htmlFor="fallback-tax-name" className={fieldLabel}>
                    Tax Name
                  </label>
                  <input
                    id="fallback-tax-name"
                    type="text"
                    value={fallbackName}
                    placeholder="Tax / VAT"
                    onChange={(e) => onFallbackTaxChange(e.target.value, fallbackRate)}
                    className={cardInput}
                  />
                </div>
                <div className="min-w-0">
                  <label htmlFor="fallback-tax-rate" className={fieldLabel}>
                    Tax Rate (%)
                  </label>
                  <input
                    id="fallback-tax-rate"
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={fallbackRate}
                    onChange={(e) =>
                      onFallbackTaxChange(
                        fallbackName,
                        Math.max(0, Math.min(100, Number(e.target.value) || 0))
                      )
                    }
                    className={`${cardInput} font-mono tabular-nums`}
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* Active Rule Badge & Progressive Disclosure for Tax IDs */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span
            id="tax-location-rule-badge"
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${BADGE_CLASSES[uiState.badge.tone]}`}
          >
            {uiState.badge.text}
          </span>

          {!showTaxIdInputs && (
            <button
              type="button"
              id="toggle-tax-id-btn"
              onClick={() => setManualTaxIdExpanded(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-(--color-accent) dark:text-(--color-accent-text-dark) hover:underline cursor-pointer py-1"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add {config.taxIdLabel} (Optional)</span>
            </button>
          )}
        </div>

        {showTaxIdInputs && (
          <div className="pt-2.5 border-t border-(--color-hairline-warm)/70 dark:border-(--color-hairline-dark-soft) space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="min-w-0">
                <label htmlFor="from-tax-id" className={fieldLabel}>
                  Your {config.taxIdLabel}
                </label>
                <input
                  id="from-tax-id"
                  type="text"
                  aria-label={`Your ${config.taxIdLabel}`}
                  placeholder={config.taxIdPlaceholder}
                  value={quote.from.taxId}
                  onChange={(e) => onTaxIdChange('from', e.target.value)}
                  className={`${cardInput} font-mono`}
                />
                {sellerTaxIdWarning && (
                  <p className="text-[10px] text-(--color-warning-deep) dark:text-(--color-warning-dark) mt-1">
                    {sellerTaxIdWarning}
                  </p>
                )}
              </div>

              <div className="min-w-0">
                <label htmlFor="to-tax-id" className={fieldLabel}>
                  Client&apos;s {config.taxIdLabel}
                  {uiState.isEuReverseCharge ? ' (Recommended for Reverse Charge)' : ''}
                </label>
                <input
                  id="to-tax-id"
                  type="text"
                  aria-label={`Client's ${config.taxIdLabel}`}
                  placeholder={config.taxIdPlaceholder}
                  value={quote.to.taxId}
                  onChange={(e) => onTaxIdChange('to', e.target.value)}
                  className={`${cardInput} font-mono`}
                />
              </div>
            </div>

            {!uiState.isEuReverseCharge && (
              <button
                type="button"
                onClick={() => setManualTaxIdExpanded(false)}
                className="text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) hover:underline cursor-pointer"
              >
                Hide {config.taxIdLabel} fields
              </button>
            )}
          </div>
        )}
      </section>
    );
  }
);

TaxLocationCard.displayName = 'TaxLocationCard';
