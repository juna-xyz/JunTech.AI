import React, { useState } from 'react';
import { THREAT_TACTIC_GUIDES } from './dashboardData';
import { getSampleMessages } from '../../../services/analyzer/heuristicEngine';
import { useSettings } from '../../../context/SettingsContext';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import {
  Clock,
  KeyRound,
  FileWarning,
  Gift,
  ChevronDown,
  ChevronUp,
  Search,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

interface ThreatTacticsSectionProps {
  onTestSampleInAnalyzer: (sampleText: string) => void;
  onNavigateQuiz: () => void;
}

const TACTIC_ICONS = [
  <Clock className="w-5 h-5 text-risk-medium" key="clock" aria-hidden="true" />,
  <KeyRound className="w-5 h-5 text-risk-high" key="key" aria-hidden="true" />,
  <FileWarning className="w-5 h-5 text-risk-high" key="file" aria-hidden="true" />,
  <Gift className="w-5 h-5 text-cyan" key="gift" aria-hidden="true" />,
];

export const ThreatTacticsSection: React.FC<ThreatTacticsSectionProps> = ({
  onTestSampleInAnalyzer,
  onNavigateQuiz,
}) => {
  const { t, language } = useSettings();
  const [expandedId, setExpandedId] = useState<string | null>(THREAT_TACTIC_GUIDES[0].id);
  const samples = getSampleMessages(language);

  const handleTestSample = (sampleId: string) => {
    const found = samples.find((s) => s.id === sampleId) || samples[0];
    onTestSampleInAnalyzer(found.fullText);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-badge bg-brand-soft border border-brand-border text-brand-highlight text-[11px] font-bold tracking-wider">
            {t('tacticsBadge')}
          </span>
          <h2 className="text-2xl font-bold text-ink tracking-tight">{t('tacticsHeading')}</h2>
          <p className="text-sm text-ink-muted max-w-2xl">{t('tacticsDesc')}</p>
        </div>
        <Button variant="outline" size="sm" onClick={onNavigateQuiz} className="shrink-0 self-start sm:self-auto">
          {t('heroCtaQuiz')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {THREAT_TACTIC_GUIDES.map((tactic, idx) => {
          const isExpanded = expandedId === tactic.id;
          const title = language === 'en' ? tactic.titleEn : tactic.titleId;
          const description = language === 'en' ? tactic.descriptionEn : tactic.descriptionId;
          const badge = language === 'en' ? tactic.badgeEn : tactic.badgeId;
          const redFlags = language === 'en' ? tactic.redFlagsEn : tactic.redFlagsId;
          const defense = language === 'en' ? tactic.defenseEn : tactic.defenseId;

          return (
            <Card
              key={tactic.id}
              className={`space-y-4 transition-colors ${
                isExpanded ? 'border-cyan-border bg-surface-elevated' : 'border-hairline'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : tactic.id)}
                aria-expanded={isExpanded}
                className="w-full text-left flex items-start justify-between gap-3 cursor-pointer focus-ring rounded-control"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-control bg-surface-muted border border-hairline flex items-center justify-center shrink-0">
                    {TACTIC_ICONS[idx]}
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan block">
                      {badge}
                    </span>
                    <h3 className="text-base font-bold text-ink">{title}</h3>
                    <p className="text-xs text-ink-muted leading-relaxed">{description}</p>
                  </div>
                </div>
                <span className="p-1.5 rounded-control bg-surface-muted border border-hairline text-ink-muted shrink-0 mt-0.5">
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  )}
                </span>
              </button>

              {isExpanded && (
                <div className="pt-3 border-t border-hairline space-y-3 animate-cg-fade-up">
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-risk-medium uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      {t('tacticsRedFlagsLabel')}
                    </span>
                    <ul className="space-y-1 text-xs text-ink-secondary pl-1">
                      {redFlags.map((flag) => (
                        <li key={flag} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-risk-medium mt-1.5 shrink-0" aria-hidden="true" />
                          <span>{flag}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-control bg-risk-low-soft/60 border border-risk-low-border space-y-1">
                    <span className="text-[11px] font-bold text-risk-low uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      {t('tacticsDefenseLabel')}
                    </span>
                    <p className="text-xs text-ink-secondary leading-relaxed">{defense}</p>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleTestSample(tactic.sampleId)}
                    className="w-full sm:w-auto"
                  >
                    <Search className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                    <span>{t('tacticsTestAction')}</span>
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </section>
  );
};
