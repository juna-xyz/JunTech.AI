import React from 'react';
import { GeminiCallStatus, GeminiExplanation } from '../../../services/analyzer/geminiClient';
import { Card } from '../../ui/Card';
import { useSettings } from '../../../context/SettingsContext';
import { Sparkles, ChevronDown, ChevronUp, Info, ShieldCheck } from 'lucide-react';

interface AiResultCardProps {
  aiResult: GeminiExplanation;
  aiStatus: GeminiCallStatus;
  aiPanelOpen: boolean;
  cooldownSeconds: number;
  onTogglePanel: () => void;
  onRegenerate: () => void;
  onReset: () => void;
}

export const AiResultCard: React.FC<AiResultCardProps> = ({
  aiResult,
  aiStatus,
  aiPanelOpen,
  cooldownSeconds,
  onTogglePanel,
  onRegenerate,
  onReset,
}) => {
  const { t } = useSettings();
  const isRegenerateBlocked = cooldownSeconds > 0 || aiStatus === 'loading';

  return (
    <Card variant="surface" className="border-hairline-strong space-y-3.5">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-hairline flex-wrap">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
          <span className="text-xs font-bold text-ink">{t('aiResultHeader')}</span>
          {aiStatus === 'error' && (
            <span className="text-xs text-risk-medium-ink font-semibold bg-risk-medium-soft px-1.5 py-0.5 rounded border border-risk-medium-border">
              {t('aiPrevResultBadge')}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onTogglePanel}
          className="-my-2.5 -mr-2 grid size-11 shrink-0 place-items-center rounded-control hover:bg-surface-elevated transition-colors cursor-pointer focus-ring"
          aria-label={aiPanelOpen ? t('aiHide') : t('aiShow')}
          aria-expanded={aiPanelOpen}
        >
          {aiPanelOpen ? (
            <ChevronUp className="w-4 h-4 text-ink-muted" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-ink-muted" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="flex items-start gap-2 px-3 py-2 rounded-control bg-surface-muted border border-hairline text-xs text-ink-muted">
        <Info className="w-3.5 h-3.5 shrink-0 text-ink-muted mt-0.5" aria-hidden="true" />
        <span>{t('aiDisclaimer')}</span>
      </div>

      {aiPanelOpen && (
        <div className="space-y-3">
          <div className="space-y-1">
            <span className="text-xs font-bold text-ink-muted uppercase tracking-wider block">
              {t('aiSummaryLabel')}
            </span>
            <p className="text-xs sm:text-sm text-ink font-medium leading-relaxed">
              {aiResult.summary}
            </p>
          </div>

          {aiResult.indicators.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-ink-muted uppercase tracking-wider block">
                {t('aiIndicatorsLabel')}
              </span>
              <ul className="space-y-1">
                {aiResult.indicators.map((ind, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-ink-secondary">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-ink-subtle shrink-0" aria-hidden="true" />
                    <span className="leading-relaxed">{ind}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-1">
            <span className="text-xs font-bold text-ink-muted uppercase tracking-wider block">
              {t('aiExplanationLabel')}
            </span>
            <p className="text-xs text-ink-secondary leading-relaxed">{aiResult.explanation}</p>
          </div>

          {aiResult.recommendations.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-ink-muted uppercase tracking-wider block">
                {t('aiRecommendationsLabel')}
              </span>
              <ul className="space-y-1">
                {aiResult.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-ink-secondary">
                    <ShieldCheck className="w-3.5 h-3.5 text-risk-low shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-relaxed">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-2 border-t border-hairline flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              disabled={isRegenerateBlocked}
              onClick={onRegenerate}
              className={`min-h-11 text-xs inline-flex items-center gap-1.5 font-semibold focus-ring rounded ${
                isRegenerateBlocked
                  ? 'text-ink-muted opacity-50 cursor-not-allowed'
                  : 'text-accent hover:underline cursor-pointer'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {cooldownSeconds > 0
                  ? t('retryInCooldown').replace('{seconds}', String(cooldownSeconds))
                  : t('reAnalyzeAi')}
              </span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="min-h-11 px-2 text-xs text-ink-muted hover:text-ink transition-colors cursor-pointer focus-ring rounded"
            >
              {t('aiClose')}
            </button>
          </div>
        </div>
      )}
    </Card>
  );
};
