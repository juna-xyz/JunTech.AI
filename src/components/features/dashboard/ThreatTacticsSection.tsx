import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Clock, FileWarning, Gift, KeyRound } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { getSampleMessages } from '../../../services/analyzer/heuristicEngine';
import { DASHBOARD_COPY, THREAT_TACTIC_GUIDES } from './dashboardData';

interface ThreatTacticsSectionProps {
  onTestSampleInAnalyzer: (sampleText: string) => void;
}

const TACTIC_ICONS = [Clock, KeyRound, FileWarning, Gift];

export const ThreatTacticsSection: React.FC<ThreatTacticsSectionProps> = ({ onTestSampleInAnalyzer }) => {
  const { t, language } = useSettings();
  const copy = DASHBOARD_COPY[language];
  const [expandedId, setExpandedId] = useState<string | null>(THREAT_TACTIC_GUIDES[0].id);
  const samples = getSampleMessages(language);
  const english = language === 'en';

  return (
    <section aria-labelledby="dashboard-tactics" className="grid gap-5 lg:grid-cols-12 lg:gap-12 xl:gap-16">
      <div className="lg:col-span-5">
        <h2 id="dashboard-tactics" className="max-w-[17ch] text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
          {copy.tacticsTitle}
        </h2>
        <p className="mt-3 max-w-[45ch] text-sm leading-relaxed text-ink-muted sm:text-base">{copy.tacticsDescription}</p>
      </div>

      <div className="divide-y divide-hairline border-y border-hairline lg:col-span-7">
        {THREAT_TACTIC_GUIDES.map((tactic, index) => {
          const isExpanded = expandedId === tactic.id;
          const title = english ? tactic.titleEn : tactic.titleId;
          const description = english ? tactic.descriptionEn : tactic.descriptionId;
          const redFlags = english ? tactic.redFlagsEn : tactic.redFlagsId;
          const defense = english ? tactic.defenseEn : tactic.defenseId;
          const Icon = TACTIC_ICONS[index];
          const sample = samples.find((item) => item.id === tactic.sampleId);
          const detailsId = `${tactic.id}-details`;

          return (
            <div key={tactic.id}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={detailsId}
                  onClick={() => setExpandedId(isExpanded ? null : tactic.id)}
                  className="group grid w-full cursor-pointer grid-cols-[2rem_1fr_auto] items-center gap-2 rounded-control py-4 text-left focus-ring sm:grid-cols-[3rem_1fr_auto] sm:gap-3 sm:py-5"
                >
                  <Icon className="ml-0.5 h-5 w-5 text-ink-muted" aria-hidden="true" />
                  <span className="text-base font-semibold text-ink transition-colors group-hover:text-accent sm:text-lg">{title}</span>
                  <ChevronDown className={`h-4 w-4 text-ink-muted transition-transform ${isExpanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
              </h3>

              <div id={detailsId} hidden={!isExpanded}>
                <div className="space-y-4 pb-5 pl-10 text-sm leading-relaxed text-ink-secondary sm:pl-[3.75rem]">
                  <p>{description}</p>
                  <dl className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                    <div>
                      <dt className="mb-1 font-semibold text-ink">{copy.tacticSigns}</dt>
                      <dd>
                        <ul className="list-disc space-y-1 pl-4 marker:text-ink-subtle">
                          {redFlags.map((flag) => <li key={flag}>{flag}</li>)}
                        </ul>
                      </dd>
                    </div>
                    <div>
                      <dt className="mb-1 font-semibold text-ink">{copy.tacticResponse}</dt>
                      <dd>{defense}</dd>
                    </div>
                  </dl>
                  {sample && (
                    <button
                      type="button"
                      onClick={() => onTestSampleInAnalyzer(sample.fullText)}
                      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control font-semibold text-accent underline-offset-4 hover:underline focus-ring"
                    >
                      {t('tacticsTestAction')}
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
