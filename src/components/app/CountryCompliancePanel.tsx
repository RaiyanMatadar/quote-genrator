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
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';
import type { StatusBadgeTone } from '../ui/StatusBadge';

interface CountryCompliancePanelProps {
  quote: QuoteData;
  docType: DocumentType;
  countryProfile: CountryProfile | null;
}

export const CountryCompliancePanel: React.FC<CountryCompliancePanelProps> = React.memo(
  ({ quote, docType, countryProfile }) => {
    if (!countryProfile) {
      return (
        <SectionCard
          ariaLabel="Country requirements loading"
          className="text-xs text-(--color-body-warm) dark:text-(--color-body-dark)"
        >
          Loading country invoicing rules...
        </SectionCard>
      );
    }

    const checklist = countryProfile.evaluateChecklist(quote, docType);
    const missingCount = checklist.filter((c) => !c.met).length;
    const taxIdValid = validateSoftTaxId(
      quote.from.taxId,
      countryProfile.taxIdPattern
    );
    const typeGuidance = countryProfile.documentTypeGuidance?.[docType];
    const statusBadge: { label: string; tone: StatusBadgeTone } =
      countryProfile.status === 'verified'
        ? { label: 'Verified rules', tone: 'positive' }
        : countryProfile.status === 'secondary'
          ? { label: 'Verify locally', tone: 'warning' }
          : { label: 'Manual tax entry · Unverified', tone: 'neutral' };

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
      <SectionCard
        as="aside"
        noPrint
        ariaLabel={`Requirements for ${countryProfile.name}`}
        className="w-full min-w-0 max-w-full overflow-hidden space-y-3 text-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 min-w-0">
          <div className="flex items-start sm:items-center gap-2 min-w-0">
            <span
              className="w-1 h-4 rounded-full bg-(--color-accent) dark:bg-(--color-accent-text-dark) shrink-0 mt-0.5 sm:mt-0"
              aria-hidden="true"
            />
            <ShieldCheck
              className="w-4 h-4 text-(--color-accent) dark:text-(--color-accent-text-dark) shrink-0 mt-0.5 sm:mt-0"
              aria-hidden="true"
            />
            <h3 className="font-semibold text-xs text-(--color-ink-warm) dark:text-(--color-ink-dark) break-words min-w-0">
              Requirements for {countryProfile.name}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <StatusBadge
              tone={statusBadge.tone}
              dot={statusBadge.tone === 'positive'}
              className="max-w-full whitespace-normal text-left"
            >
              {statusBadge.label}
            </StatusBadge>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono break-words max-w-full bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)">
              {countryProfile.taxSystemName}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase shrink-0 bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft)">
              {quote.paperSize || countryProfile.paperSize}
            </span>
          </div>
        </div>

        {countryProfile.status === 'unverified' && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card)/50 dark:bg-(--color-surface-card-dark)/50 px-3 py-2 text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) min-w-0"
          >
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="min-w-0 break-words">
              Statutory tax rules for {countryProfile.name} are not verified yet. Currency ({countryProfile.defaultCurrency}) and formatting are applied; enter tax rows manually below.
            </span>
          </div>
        )}

        {countryProfile.eInvoicingMandatory && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-(--color-warning)/40 bg-(--color-warning-soft) dark:bg-(--color-warning-soft-dark) px-3 py-2 text-[11px] text-(--color-warning-deep) dark:text-(--color-warning-dark) min-w-0"
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="min-w-0 break-words">
              <strong>E-invoicing notice:</strong> A PDF alone may not be a legally valid tax invoice here. {countryProfile.eInvoicingNote || ''}
            </span>
          </div>
        )}

        {!taxIdValid && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-(--color-warning)/40 bg-(--color-warning-soft) dark:bg-(--color-warning-soft-dark) px-3 py-2 text-[11px] text-(--color-warning-deep) dark:text-(--color-warning-dark) min-w-0"
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="min-w-0 break-words">
              Your {countryProfile.taxIdLabel} does not match the typical format ({countryProfile.taxIdFormatHint}). Export is still allowed.
            </span>
          </div>
        )}

        {typeGuidance && (
          <div className="flex items-start gap-2 rounded-xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) bg-(--color-surface-card)/50 dark:bg-(--color-surface-card-dark)/50 px-3 py-2 text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) min-w-0">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="min-w-0 break-words">{typeGuidance}</span>
          </div>
        )}

        <ul className="space-y-2 list-none p-0 m-0">
          {checklist.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-1.5 sm:gap-2 text-[11px] leading-snug min-w-0"
            >
              <div className="flex items-start gap-2 min-w-0 flex-1">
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
                <div className="min-w-0 flex-1">
                  <span
                    className={`break-words ${
                      item.met
                        ? 'text-(--color-body-warm) dark:text-(--color-body-dark)'
                        : 'font-medium text-(--color-ink-warm) dark:text-(--color-ink-dark)'
                    }`}
                  >
                    {item.label}
                  </span>
                  {!item.met && item.hint && (
                    <p className="text-[10px] text-(--color-body-warm)/90 dark:text-(--color-body-dark)/90 mt-0.5 break-words">
                      {item.hint}
                    </p>
                  )}
                </div>
              </div>

              {item.verifyLocally && (
                <span className="self-start ml-5 sm:ml-0 shrink-0 px-1.5 py-0.5 rounded-full text-[9px] font-mono border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) text-(--color-body-warm) dark:text-(--color-body-dark)">
                  Verify locally
                </span>
              )}
            </li>
          ))}
        </ul>

        <details className="pt-2 border-t border-(--color-hairline-warm)/70 dark:border-(--color-hairline-dark-soft) text-[11px] min-w-0">
          <summary className="cursor-pointer font-medium text-(--color-body-warm) dark:text-(--color-body-dark) hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark) select-none break-words">
            {missingCount > 0
              ? `${missingCount} item${missingCount === 1 ? '' : 's'} to double-check · Official source & notes`
              : 'All checks look good · Official source & notes'}
          </summary>
          <div className="mt-2 space-y-1.5 text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) min-w-0">
            {countryProfile.verifyLocallyNotes.map((note, idx) => (
              <p key={idx} className="leading-relaxed break-words">
                • {note}
              </p>
            ))}
            <p className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] break-words min-w-0">
              <span>Source:</span>
              <a
                href={displaySourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline break-all sm:break-words text-(--color-accent) dark:text-(--color-accent-text-dark)"
              >
                <span>{displaySourceName}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
              <span className="break-words">
                · Effective {displayEffectiveFrom} · Verified {displayLastVerified}
              </span>
            </p>
          </div>
        </details>

        <p className="text-[10px] text-(--color-body-warm)/85 dark:text-(--color-body-dark)/85 leading-snug pt-1 border-t border-(--color-hairline-warm)/60 dark:border-(--color-hairline-dark-faint) break-words">
          Guidance only, not tax or legal advice. Confirm with your local tax authority or accountant.
        </p>
      </SectionCard>
    );
  }
);

CountryCompliancePanel.displayName = 'CountryCompliancePanel';