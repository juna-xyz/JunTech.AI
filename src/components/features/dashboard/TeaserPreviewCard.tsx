import React from 'react';
import { Fingerprint, ShieldCheck } from 'lucide-react';
import type { AnalysisReport } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { Badge } from '../../ui/Badge';
import { TriggerHighlighter } from '../analyzer/TriggerHighlighter';
import { DASHBOARD_COPY } from './dashboardData';

interface TeaserPreviewCardProps {
  inputText: string;
  report: AnalysisReport;
}

export const TeaserPreviewCard: React.FC<TeaserPreviewCardProps> = ({ inputText, report }) => {
  const { language } = useSettings();
  const copy = DASHBOARD_COPY[language];

  return (
    <section aria-labelledby="teaser-evidence-heading" className="animate-cg-fade-up rounded-card border border-hairline bg-surface">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-hairline px-4 py-3.5 sm:px-5">
        <Fingerprint className="h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
        <h2 id="teaser-evidence-heading" className="mr-auto text-base font-semibold text-ink">{copy.evidenceTitle}</h2>
        <Badge riskLevel={report.riskLevel} />
      </header>

      <div className="space-y-3 px-4 py-4 sm:px-5">
        <p className="text-sm leading-relaxed text-ink-muted">
          {report.triggerSpans.length > 0 ? copy.evidenceHint : report.explanation}
        </p>
        <div
          role="region"
          tabIndex={0}
          aria-label={copy.inputLabel}
          className="max-h-[22rem] overflow-y-auto rounded-control focus-ring [overflow-wrap:anywhere]"
        >
          <TriggerHighlighter text={inputText} spans={report.triggerSpans} />
        </div>
      </div>

      <div className="flex items-start gap-2.5 border-t border-hairline px-4 py-4 text-sm leading-relaxed sm:px-5">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        <div>
          <h3 className="font-semibold text-ink">{copy.nextStep}</h3>
          <p className="mt-0.5 text-ink-secondary">{report.safeNextSteps[0]}</p>
        </div>
      </div>
    </section>
  );
};
