import React from 'react';
import { DetectedTactic, ObservableIndicator, SocialEngineeringTacticType } from '../../../types';
import { Card } from '../../ui/Card';
import { useSettings } from '../../../context/SettingsContext';
import {
  ShieldAlert,
  ShieldCheck,
  Clock,
  KeyRound,
  FileCode,
  Gift,
  Building,
  AlertTriangle,
  Lock,
  BrainCircuit,
} from 'lucide-react';

interface TacticsAndIndicatorsSectionProps {
  indicators: ObservableIndicator[];
  tactics: DetectedTactic[];
}

export const TacticsAndIndicatorsSection: React.FC<TacticsAndIndicatorsSectionProps> = ({
  indicators,
  tactics,
}) => {
  const { t, language } = useSettings();

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'URGENCY':
        return <Clock className="w-4 h-4 text-risk-medium shrink-0" aria-hidden="true" />;
      case 'CREDENTIAL':
        return <KeyRound className="w-4 h-4 text-risk-high shrink-0" aria-hidden="true" />;
      case 'MALICIOUS_LINK':
        return <FileCode className="w-4 h-4 text-risk-high shrink-0" aria-hidden="true" />;
      case 'FINANCIAL_LURE':
        return <Gift className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />;
      case 'IMPERSONATION':
        return <Building className="w-4 h-4 text-risk-medium shrink-0" aria-hidden="true" />;
      case 'SECRECY':
        return <Lock className="w-4 h-4 text-risk-high shrink-0" aria-hidden="true" />;
      default:
        return <ShieldAlert className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />;
    }
  };

  const getTacticIcon = (type: SocialEngineeringTacticType) => {
    switch (type) {
      case 'URGENCY':
        return <Clock className="w-4 h-4 text-risk-medium shrink-0" aria-hidden="true" />;
      case 'AUTHORITY_IMPERSONATION':
        return <Building className="w-4 h-4 text-risk-high shrink-0" aria-hidden="true" />;
      case 'FEAR':
        return <AlertTriangle className="w-4 h-4 text-risk-high shrink-0" aria-hidden="true" />;
      case 'REWARD_BAIT':
        return <Gift className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />;
      case 'SECRECY':
        return <Lock className="w-4 h-4 text-risk-high shrink-0" aria-hidden="true" />;
      default:
        return <ShieldAlert className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <div className="space-y-5">
      {/* Observed Indicators */}
      <Card className="space-y-3.5">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-hairline flex-wrap">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
            <h3 className="text-base font-semibold text-ink">
              {t('socialIndicatorsTitle')} ({indicators.length})
            </h3>
          </div>
        </div>

        {indicators.length === 0 ? (
          <div className="p-3.5 rounded-control bg-risk-low-soft border border-risk-low-border flex items-start gap-2.5 text-sm text-risk-low-ink">
            <ShieldCheck className="w-4 h-4 text-risk-low shrink-0 mt-0.5" aria-hidden="true" />
            <span className="leading-relaxed">{t('cleanMessageNote')}</span>
          </div>
        ) : (
          <ul className="divide-y divide-hairline">
            {indicators.map((ind) => {
              const isCrit = ind.severity === 'CRITICAL';
              return (
                <li key={ind.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(ind.category)}
                      <span className="text-sm font-semibold text-ink">{ind.label}</span>
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        isCrit
                          ? 'text-risk-high-ink'
                          : 'text-risk-medium-ink'
                      }`}
                    >
                      {isCrit ? t('criticalLabel') : t('warningLabel')}
                    </span>
                  </div>

                  {ind.detectedSnippet && (
                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                      <span className="text-xs text-ink-muted">{t('triggerWordLabel')}</span>
                      <code className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-surface border border-hairline font-semibold text-ink break-all">
                        "{ind.detectedSnippet}"
                      </code>
                    </div>
                  )}

                  <p className="text-sm text-ink-secondary leading-relaxed">{ind.educationalAdvice}</p>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {/* Social Engineering Psychological Tactics */}
      <Card className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-hairline">
          <div className="flex items-start gap-2">
            <BrainCircuit className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-base font-semibold text-ink">
                {t('tacticsSectionTitle')}
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">{t('tacticsSectionDesc')}</p>
            </div>
          </div>
        </div>

        {tactics.length === 0 ? (
          <div className="p-3.5 rounded-control bg-risk-low-soft border border-risk-low-border flex items-start gap-2.5 text-sm text-risk-low-ink">
            <ShieldCheck className="w-4 h-4 text-risk-low shrink-0 mt-0.5" aria-hidden="true" />
            <span className="leading-relaxed">{t('noTacticsDetected')}</span>
          </div>
        ) : (
          <ul className="divide-y divide-hairline">
            {tactics.map((tactic) => {
              const isCrit = tactic.severity === 'CRITICAL';
              const title = language === 'en' ? tactic.titleEn : tactic.titleId;
              const explanation = language === 'en' ? tactic.explanationEn : tactic.explanationId;

              return (
                <li key={tactic.type} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {getTacticIcon(tactic.type)}
                      <span className="text-sm font-semibold text-ink">{title}</span>
                    </div>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        isCrit
                          ? 'text-risk-high-ink'
                          : 'text-risk-medium-ink'
                      }`}
                    >
                      {isCrit ? t('criticalLabel') : t('warningLabel')}
                    </span>
                  </div>

                  {tactic.matchedSnippet && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs text-ink-muted">{t('tacticTriggerSnippet')}</span>
                      <code className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-surface border border-hairline text-ink-secondary">
                        "{tactic.matchedSnippet}"
                      </code>
                    </div>
                  )}

                  <p className="text-sm text-ink-muted leading-relaxed">{explanation}</p>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
};
