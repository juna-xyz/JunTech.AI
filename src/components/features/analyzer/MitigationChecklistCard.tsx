import React from 'react';
import { Card } from '../../ui/Card';
import { useSettings } from '../../../context/SettingsContext';
import { Lightbulb, CheckSquare, Square, Info } from 'lucide-react';

interface MitigationChecklistCardProps {
  explanation: string;
  safeNextSteps: string[];
  detectionBoundaryNote: string;
  completedSteps: Record<number, boolean>;
  onToggleStep: (idx: number) => void;
}

export const MitigationChecklistCard: React.FC<MitigationChecklistCardProps> = ({
  explanation,
  safeNextSteps,
  detectionBoundaryNote,
  completedSteps,
  onToggleStep,
}) => {
  const { t, language } = useSettings();
  const doneCount = Object.values(completedSteps).filter(Boolean).length;

  return (
    <div className="space-y-5">
      <Card className="space-y-2.5">
        <div className="flex items-center gap-2 pb-2 border-b border-hairline">
          <Lightbulb className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
          <h3 className="text-xs font-bold text-ink uppercase tracking-wider">
            {t('whyDangerousTitle')}
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">{explanation}</p>
      </Card>

      <Card className="space-y-3.5">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-hairline flex-wrap">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-risk-low shrink-0" aria-hidden="true" />
            <h3 className="text-xs font-bold text-ink uppercase tracking-wider">
              {t('mitigationProtocolTitle')}
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-accent bg-accent-soft px-2 py-0.5 rounded-badge border border-accent-border">
            {doneCount} {language === 'en' ? 'of' : 'dari'} {safeNextSteps.length} {t('securedOf')}
          </span>
        </div>

        <div className="space-y-2">
          {safeNextSteps.map((step, idx) => {
            const isDone = Boolean(completedSteps[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onToggleStep(idx)}
                aria-pressed={isDone}
                className={`w-full min-h-[44px] text-left p-3 rounded-control border text-xs flex items-start gap-3 transition-colors cursor-pointer focus-ring ${
                  isDone
                    ? 'border-risk-low-border bg-risk-low-soft text-ink-muted line-through'
                    : 'border-hairline bg-surface-muted hover:bg-surface-elevated text-ink-secondary'
                }`}
              >
                <span className="shrink-0 mt-0.5" aria-hidden="true">
                  {isDone ? (
                    <CheckSquare className="w-4 h-4 text-risk-low" />
                  ) : (
                    <Square className="w-4 h-4 text-ink-subtle" />
                  )}
                </span>
                <span className="leading-relaxed">{step}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <div className="p-3.5 rounded-control bg-surface-muted text-xs text-ink-muted flex items-start gap-2.5 border border-hairline">
        <Info className="w-4 h-4 text-brand shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">{detectionBoundaryNote}</p>
      </div>
    </div>
  );
};
