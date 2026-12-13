import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Info,
  ShieldCheck,
} from 'lucide-react';
import type { DocumentType, QuoteData } from '../../types/quote';
import type { CountryProfile } from '../../data/countries/types';
import { validateSoftTaxId } from '../../data/countries/types';

interface CountryCompliancePanelProps {
  quote: QuoteData;
  docType: DocumentType;
  countryProfile: CountryProfile | null;
}

export const CountryCompliancePanel: React.FC<CountryCompliancePanelProps> = React.memo(
  ({ quote, docType, countryProfile }) => {
    if (!countryProfile) {
      return (
        <div
          aria-label="Country requirements loading"
          className="bg-(--color-sheet) dark:bg-(--color-sheet-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-2xl p-4 shadow-whisper text-xs text-(--color-body-warm) dark:text-(--color-body-dark)"
        >
          Loading country invoicing rules...
        </div>
      );
    }

    const checklist = countryProfile.evaluateChecklist(quote, docType);
    const missingCount = checklist.filter((c) => !c.met).length;
    const taxIdValid = validateSoftTaxId(
      quote.from.taxId,
      countryProfile.taxIdPattern
    );
    const typeGuidance = countryProfile.documentTypeGuidance?.[docType];
    const statusBadge =
      countryProfile.status === 'verified'
        ? {
            label: 'Verified rules',
            className:
              'bg-(--color-positive-soft) dark:bg-(--color-positive-soft-dark) text-(--color-positive) dark:text-(--color-positive-dark) border-(--color-positive-border) dark:border-(--color-positive-border-dark)',
          }
        : countryProfile.status === 'secondary'
          ? {
              label: 'Verify locally',
              className:
                'bg-(--color-warning-soft) dark:bg-(--color-warning-soft-dark) text-(--color-warning-deep) dark:text-(--color-warning-dark) border-(--color-warning)/40',
            }
          : {
              label: 'Manual tax entry · Unverified',
              className:
                'bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)',
            };

    const snapshotMatchesCountry =
      quote.taxRulesSnapshot?.sellerCountryCode === countryProfile.code;
    const displaySourceUrl =
      snapshotMatchesCountry && quote.taxRulesSnapshot?.sourceUrl
        ? quote.taxRulesSnapshot.sourceUrl
        : countryProfile.sourceUrl;
    const displaySourceName =
      snapshotMatchesCountry && quote.taxRulesSnapshot?.sourceName
        ? quote.taxRulesSnapshot.sourceName
        : countryProfile.sourceName;
    const displayEffectiveFrom =
      snapshotMatchesCountry && quote.taxRulesSnapshot?.effectiveFrom
        ? quote.taxRulesSnapshot.effectiveFrom
        : countryProfile.effectiveFrom;
    const displayLastVerified =
      snapshotMatchesCountry && quote.taxRulesSnapshot?.lastVerified
        ? quote.taxRulesSnapshot.lastVerified
        : countryProfile.lastVerified;

    return (
      <aside
        aria-label={`Requirements for ${countryProfile.name}`}
        className="bg-(--color-sheet) dark:bg-(--color-sheet-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-2xl p-4 shadow-whisper space-y-3 text-xs no-print"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck
              className="w-4 h-4 text-(--color-accent) dark:text-(--color-accent-text-dark) shrink-0"
              aria-hidden="true"
            />
            <h3 className="font-semibold text-xs text-(--color-ink-warm) dark:text-(--color-ink-dark) truncate">
              Requirements for {countryProfile.name}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusBadge.className}`}>
              {statusBadge.label}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)">
              {countryProfile.taxSystemName}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)">
              {quote.paperSize || countryProfile.paperSize}
            </span>
          </div>
        </div>

        {countryProfile.status === 'unverified' && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card)/50 dark:bg-(--color-surface-card-dark)/50 px-3 py-2 text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark)"
          >
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Statutory tax rules for {countryProfile.name} are not verified yet. Currency ({countryProfile.defaultCurrency}) and formatting are applied; enter tax rows manually below.
            </span>
          </div>
        )}

        {countryProfile.eInvoicingMandatory && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-(--color-warning)/40 bg-(--color-warning-soft) dark:bg-(--color-warning-soft-dark) px-3 py-2 text-[11px] text-(--color-warning-deep) dark:text-(--color-warning-dark)"
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>E-invoicing notice:</strong> A PDF alone may not be a legally valid tax invoice here. {countryProfile.eInvoicingNote || ''}
            </span>
          </div>
        )}

        {!taxIdValid && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-(--color-warning)/40 bg-(--color-warning-soft) dark:bg-(--color-warning-soft-dark) px-3 py-2 text-[11px] text-(--color-warning-deep) dark:text-(--color-warning-dark)"
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Your {countryProfile.taxIdLabel} does not match the typical format ({countryProfile.taxIdFormatHint}). Export is still allowed.
            </span>
          </div>
        )}

        {typeGuidance && (
          <div className="flex items-start gap-2 rounded-xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card)/50 dark:bg-(--color-surface-card-dark)/50 px-3 py-2 text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark)">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{typeGuidance}</span>
          </div>
        )}

        <ul className="space-y-1.5 list-none p-0 m-0">
          {checklist.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-2 text-[11px] leading-snug"
            >
              <div className="flex items-start gap-2 min-w-0">
                {item.met ? (
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-(--color-positive) dark:text-(--color-positive-dark) shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="w-3.5 h-3.5 text-(--color-warning-deep) dark:text-(--color-warning-dark) shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0">
                  <span
                    className={
                      item.met
                        ? 'text-(--color-body-warm) dark:text-(--color-body-dark)'
                        : 'font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark)'
                    }
                  >
                    {item.label}
                  </span>
                  {!item.met && item.hint && (
                    <p className="text-[10px] text-(--color-body-warm)/90 dark:text-(--color-body-dark)/90 mt-0.5">
                      {item.hint}
                    </p>
                  )}
                </div>
              </div>

              {item.verifyLocally && (
                <span className="shrink-0 px-1.5 py-0.5 rounded-full text-[9px] font-mono border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) text-(--color-body-warm) dark:text-(--color-body-dark)">
                  Verify locally
                </span>
              )}
            </li>
          ))}
        </ul>

        <details className="pt-2 border-t border-(--color-hairline-warm)/70 dark:border-(--color-hairline-dark-soft) text-[11px]">
          <summary className="cursor-pointer font-medium text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) select-none">
            {missingCount > 0
              ? `${missingCount} item${missingCount === 1 ? '' : 's'} to double-check · Official source & notes`
              : 'All checks look good · Official source & notes'}
          </summary>
          <div className="mt-2 space-y-1.5 text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark)">
            {countryProfile.verifyLocallyNotes.map((note, idx) => (
              <p key={idx} className="leading-relaxed">
                • {note}
              </p>
            ))}
            <p className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px]">
              <span>Source:</span>
              <a
                href={displaySourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline text-(--color-accent) dark:text-(--color-accent-text-dark)"
              >
                <span>{displaySourceName}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <span>· Effective {displayEffectiveFrom} · Verified {displayLastVerified}</span>
            </p>
          </div>
        </details>

        <p className="text-[10px] text-(--color-body-warm)/85 dark:text-(--color-body-dark)/85 leading-snug pt-1 border-t border-(--color-hairline-warm)/60 dark:border-(--color-hairline-dark-faint)">
          Guidance only, not tax or legal advice. Confirm with your local tax authority or accountant.
        </p>
      </aside>
    );
  }
);

CountryCompliancePanel.displayName = 'CountryCompliancePanel';
