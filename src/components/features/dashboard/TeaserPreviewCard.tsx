import React from 'react';
import { AnalysisReport } from '../../../types';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import { TriggerHighlighter } from '../analyzer/TriggerHighlighter';
import { useSettings } from '../../../context/SettingsContext';
import { Smartphone, ShieldAlert, AlertTriangle, ShieldCheck } from 'lucide-react';

interface TeaserPreviewCardProps {
  inputText: string;
  senderLabel: string;
  timeLabel: string;
  liveReport: AnalysisReport | null;
}

export const TeaserPreviewCard: React.FC<TeaserPreviewCardProps> = ({
  inputText,
  senderLabel,
  timeLabel,
  liveReport,
}) => {
  const { t } = useSettings();
  const activeRisk = liveReport?.riskLevel ?? 'LOW';

  return (
    <Card variant="surface" className="lg:col-span-5 space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-hairline flex-wrap">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              activeRisk === 'HIGH'
                ? 'bg-risk-high'
                : activeRisk === 'MEDIUM'
                  ? 'bg-risk-medium'
                  : 'bg-risk-low'
            }`}
            aria-hidden="true"
          />
          <h3 className="text-sm font-bold text-ink">{t('simulationTitle')}</h3>
        </div>
        <Badge riskLevel={activeRisk} />
      </div>

      <div className="rounded-control bg-surface-muted border border-hairline p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-ink-muted pb-1.5 border-b border-hairline gap-2">
          <span className="flex items-center gap-1.5 font-semibold text-ink-secondary truncate">
            <Smartphone className="w-3.5 h-3.5 text-ink-muted shrink-0" aria-hidden="true" />
            <span className="truncate">{senderLabel}</span>
          </span>
          <span className="shrink-0">{timeLabel}</span>
        </div>
        <TriggerHighlighter text={inputText} spans={liveReport?.triggerSpans ?? []} compact />
      </div>

      <div className="space-y-2">
        <span className="text-[11px] font-bold text-ink-muted uppercase tracking-wider block">
          {t('threatVectorHeading')}
        </span>

        {!liveReport ? (
          <p className="text-xs text-ink-muted p-3 rounded-control bg-surface-muted border border-hairline">
            {t('teaserMinLengthHint')}
          </p>
        ) : liveReport.detectedIndicators.length === 0 ? (
          <div className="p-3 rounded-control bg-risk-low-soft border border-risk-low-border flex items-start gap-2 text-xs text-risk-low-ink">
            <ShieldCheck className="w-4 h-4 text-risk-low shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t('noThreatsDetected')}</span>
          </div>
        ) : (
          <div className="space-y-2">
            {liveReport.detectedIndicators.slice(0, 3).map((ind) => {
              const isCrit = ind.severity === 'CRITICAL';
              return (
                <div
                  key={ind.id}
                  className="flex items-start gap-2.5 p-2.5 rounded-control bg-surface-muted border border-hairline text-xs"
                >
                  {isCrit ? (
                    <ShieldAlert className="w-4 h-4 text-risk-high shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-risk-medium shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="space-y-0.5 min-w-0">
                    <span className={`font-bold block ${isCrit ? 'text-risk-high-ink' : 'text-risk-medium-ink'}`}>
                      {ind.label}
                    </span>
                    <p className="text-[11px] text-ink-muted leading-relaxed">
                      {ind.educationalAdvice}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-hairline space-y-1.5">
        <div className="flex items-start justify-between gap-2 text-xs flex-wrap">
          <span className="font-semibold text-ink-muted">{t('verdictHeading')}</span>
          <span
            className={`font-bold ${
              activeRisk === 'HIGH'
                ? 'text-risk-high-ink'
                : activeRisk === 'MEDIUM'
                  ? 'text-risk-medium-ink'
                  : 'text-risk-low-ink'
            }`}
          >
            {activeRisk === 'HIGH' ? t('actionDontClick') : t('actionVerify')}
          </span>
        </div>
        <p className="text-[11px] text-ink-subtle leading-relaxed">{t('courierTip')}</p>
      </div>
    </Card>
  );
};
