import React from 'react';
import { AnalysisReport } from '../../../types';
import { Card } from '../../ui/Card';
import { useSettings } from '../../../context/SettingsContext';
import { BrainCircuit, Info, ShieldCheck } from 'lucide-react';

interface LocalFallbackExplanationCardProps {
  report: AnalysisReport;
}

export const LocalFallbackExplanationCard: React.FC<LocalFallbackExplanationCardProps> = ({
  report,
}) => {
  const { t, language } = useSettings();

  return (
    <Card variant="surface" className="border-hairline-strong space-y-3.5">
      <div className="flex items-center justify-between pb-2.5 border-b border-hairline flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
          <span className="text-xs font-bold text-ink">{t('localExplanationTitle')}</span>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-badge bg-surface-muted text-ink-muted border border-hairline">
          {t('localExplanationBadge')}
        </span>
      </div>

      <div className="flex items-start gap-2 px-3 py-2 rounded-control bg-surface-muted border border-hairline text-[11px] text-ink-muted">
        <Info className="w-3.5 h-3.5 shrink-0 text-ink-muted mt-0.5" aria-hidden="true" />
        <span>{t('localExplanationSubtitle')}</span>
      </div>

      <div className="space-y-1">
        <span className="text-[11px] font-bold text-ink-muted uppercase tracking-wider block">
          {t('localSummaryLabel')}
        </span>
        <p className="text-xs font-bold text-ink">{report.summaryHeading}</p>
        <p className="text-xs text-ink-secondary leading-relaxed">{report.explanation}</p>
      </div>

      {report.detectedTactics.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-hairline">
          <span className="text-[11px] font-bold text-ink-muted uppercase tracking-wider block">
            {t('localTacticsLabel')} ({report.detectedTactics.length})
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {report.detectedTactics.map((tactic) => (
              <div
                key={tactic.type}
                className="p-2.5 rounded-control bg-surface-muted border border-hairline space-y-1"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      tactic.severity === 'CRITICAL' ? 'bg-risk-high' : 'bg-risk-medium'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-bold text-ink">
                    {language === 'en' ? tactic.titleEn : tactic.titleId}
                  </span>
                </div>
                <p className="text-[11px] text-ink-muted leading-relaxed">
                  {language === 'en' ? tactic.explanationEn : tactic.explanationId}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-1.5 pt-2 border-t border-hairline">
        <span className="text-[11px] font-bold text-ink-muted uppercase tracking-wider block">
          {t('localSafetyLabel')}
        </span>
        <ul className="space-y-1">
          {report.safeNextSteps.slice(0, 3).map((step, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-ink-secondary">
              <ShieldCheck className="w-3.5 h-3.5 text-risk-low shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
};
