import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import type { ActiveTab } from '../../../types';
import { Button } from '../../ui/Button';
import { DashboardQrisCallout } from './DashboardQrisCallout';
import { QuickScannerTeaser } from './QuickScannerTeaser';
import { ThreatTacticsSection } from './ThreatTacticsSection';
import { DASHBOARD_COPY } from './dashboardData';

interface DashboardScreenProps {
  onNavigate: (tab: ActiveTab) => void;
  onOpenInAnalyzer: (text: string) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ onNavigate, onOpenInAnalyzer }) => {
  const { t, language } = useSettings();
  const copy = DASHBOARD_COPY[language];
  const steps = [
    { title: t('step1Title'), description: t('step1Desc') },
    { title: t('step2Title'), description: t('step2Desc') },
    { title: t('step3Title'), description: t('step3Desc') },
  ];

  return (
    <div className="space-y-14 sm:space-y-20">
      <div className="space-y-8 sm:space-y-10">
        <QuickScannerTeaser onOpenInAnalyzer={onOpenInAnalyzer} />
        <DashboardQrisCallout onOpenQris={() => onNavigate('qris')} />
      </div>

      <section aria-labelledby="dashboard-framework" className="grid gap-5 lg:grid-cols-12 lg:gap-12 xl:gap-16">
        <div className="lg:col-span-5">
          <h2 id="dashboard-framework" className="max-w-[16ch] text-balance text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
            {copy.frameworkTitle}
          </h2>
          <p className="mt-3 max-w-[45ch] text-sm leading-relaxed text-ink-muted sm:text-base">{t('frameworkDesc')}</p>
        </div>
        <ol className="divide-y divide-hairline border-y border-hairline lg:col-span-7">
          {steps.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[2rem_1fr] gap-2 py-4 sm:grid-cols-[3rem_1fr] sm:gap-3 sm:py-5">
              <span aria-hidden="true" className="pt-0.5 text-sm font-semibold tabular-nums text-ink-muted">0{index + 1}</span>
              <div>
                <h3 className="text-base font-semibold text-ink sm:text-lg">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <ThreatTacticsSection onTestSampleInAnalyzer={onOpenInAnalyzer} />

      <div className="space-y-5">
        <section aria-labelledby="dashboard-quiz" className="flex flex-col items-start gap-5 rounded-card border border-hairline-strong bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 id="dashboard-quiz" className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {copy.quizTitle}
            </h2>
            <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-ink-secondary">{copy.quizDescription}</p>
          </div>
          <Button variant="outline" size="md" className="gap-2 sm:shrink-0" onClick={() => onNavigate('quiz')}>
            {t('heroCtaQuiz')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </section>

        <section aria-labelledby="dashboard-trust" className="flex flex-col gap-x-4 gap-y-1 text-sm leading-relaxed text-ink-muted sm:flex-row">
          <h2 id="dashboard-trust" className="shrink-0 font-semibold text-ink">{copy.trustTitle}</h2>
          <p className="max-w-[75ch]">{t('trustBody')}</p>
        </section>
      </div>
    </div>
  );
};
