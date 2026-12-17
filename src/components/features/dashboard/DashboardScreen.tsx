import React from 'react';
import { ActiveTab } from '../../../types';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { QuickScannerTeaser } from './QuickScannerTeaser';
import { ThreatTacticsSection } from './ThreatTacticsSection';
import { DashboardQrisCallout } from './DashboardQrisCallout';
import { useSettings } from '../../../context/SettingsContext';
import {
  ShieldCheck,
  Search,
  HelpCircle,
  CheckCircle2,
  Info,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';

interface DashboardScreenProps {
  onNavigate: (tab: ActiveTab) => void;
  onOpenInAnalyzer: (text: string) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onNavigate,
  onOpenInAnalyzer,
}) => {
  const { t, language } = useSettings();

  const steps = [
    {
      num: t('step1Num'),
      tag: t('step1Tag'),
      title: t('step1Title'),
      desc: t('step1Desc'),
      highlight: false,
    },
    {
      num: t('step2Num'),
      tag: t('step2Tag'),
      title: t('step2Title'),
      desc: t('step2Desc'),
      highlight: true,
    },
    {
      num: t('step3Num'),
      tag: t('step3Tag'),
      title: t('step3Title'),
      desc: t('step3Desc'),
      highlight: false,
    },
  ];

  return (
    <div className="space-y-14 sm:space-y-16">
      {/* SECTION 1: Asymmetric 60/40 Editorial Hero */}
      <section className="pt-2 sm:pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent">
              <ShieldCheck className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
              <span>{t('heroBadge')}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-ink leading-[1.15] tracking-tight">
              {t('heroHeadingLead')}{' '}
              <span className="text-accent">{t('heroHeadingAccent')}</span>
            </h1>

            <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-xl">
              {t('heroDesc')}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Button
                variant="primary"
                size="lg"
                onClick={() => onNavigate('analyzer')}
                className="w-full sm:w-auto"
              >
                <Search className="w-4 h-4 mr-2" aria-hidden="true" />
                <span>{t('heroCtaAnalyze')}</span>
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onNavigate('quiz')}
                className="w-full sm:w-auto"
              >
                <HelpCircle className="w-4 h-4 mr-2" aria-hidden="true" />
                <span>{t('heroCtaQuiz')}</span>
              </Button>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-risk-low shrink-0" aria-hidden="true" />
                <span>{t('heroPill1')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                <span>{t('heroPill2')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                <span>{t('heroPill3')}</span>
              </span>
            </div>
          </div>

          {/* Right Column: Clean Editorial Framed Hero Visual */}
          <div className="lg:col-span-5">
            <div className="rounded-card overflow-hidden border border-hairline bg-surface shadow-card">
              <img
                src="/assets/images/hero-juntech.jpg"
                alt={
                  language === 'en'
                    ? 'Student inspecting a digital message carefully on a laptop before clicking'
                    : 'Pelajar memeriksa pesan digital di layar laptop dengan kritis sebelum mengeklik'
                }
                className="w-full h-[240px] sm:h-[290px] object-cover object-center"
                loading="eager"
              />
              <div className="p-4 border-t border-hairline bg-surface flex items-start gap-3">
                <div className="w-9 h-9 rounded-control bg-brand-soft border border-brand-border flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-5 h-5 text-brand" aria-hidden="true" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-accent block">
                    {t('heroOverlayStatus')}
                  </span>
                  <h2 className="text-xs font-bold text-ink">{t('heroOverlayTitle')}</h2>
                  <p className="text-[11px] text-ink-muted leading-snug">
                    {t('heroOverlaySubtitle')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Analyze -> Explain -> Educate 3-Step Framework */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-accent">
            {t('frameworkBadge')}
          </span>
          <h2 className="text-2xl font-bold text-ink tracking-tight">{t('frameworkHeading')}</h2>
          <p className="text-sm text-ink-muted">{t('frameworkDesc')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {steps.map((step) => (
            <Card
              key={step.num}
              className={`space-y-3 ${
                step.highlight ? 'border-brand-border bg-surface' : 'border-hairline'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`w-8 h-8 rounded-badge font-bold text-xs flex items-center justify-center border ${
                    step.highlight
                      ? 'bg-brand text-white border-transparent'
                      : 'bg-surface-muted text-ink-secondary border-hairline'
                  }`}
                >
                  {step.num}
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  {step.tag}
                </span>
              </div>
              <h3 className="text-base font-bold text-ink">{step.title}</h3>
              <p className="text-xs text-ink-muted leading-relaxed">{step.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* SECTION 3: Quick Scanner Teaser */}
      <QuickScannerTeaser onOpenInAnalyzer={onOpenInAnalyzer} />

      {/* SECTION 3B: Offline QRIS & Anti-Quishing Quick Entry */}
      <DashboardQrisCallout onOpenQris={() => onNavigate('qris')} />

      {/* SECTION 4: Interactive Social Engineering Playbook */}
      <ThreatTacticsSection
        onTestSampleInAnalyzer={onOpenInAnalyzer}
        onNavigateQuiz={() => onNavigate('quiz')}
      />

      {/* SECTION 5: Quiz Callout & Transparency Footer Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card
          variant="surface"
          className="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 border-hairline-strong"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
              <GraduationCap className="w-4 h-4 text-brand" aria-hidden="true" />
              <span>{t('quizBadge')}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-ink tracking-tight">
              {t('quizBannerTitle')}
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed">{t('quizBannerDesc')}</p>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => onNavigate('quiz')}
            className="shrink-0 w-full sm:w-auto"
          >
            <span>{t('heroCtaQuiz')}</span>
            <ArrowRight className="w-4 h-4 ml-1.5" aria-hidden="true" />
          </Button>
        </Card>

        <Card variant="muted" className="lg:col-span-5 flex items-start gap-3.5 border-hairline">
          <div className="w-9 h-9 rounded-control bg-brand-soft border border-brand-border flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-4 h-4 text-brand" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-ink uppercase tracking-wider">
              {t('trustTitle')}
            </h4>
            <p className="text-xs text-ink-muted leading-relaxed">{t('trustBody')}</p>
          </div>
        </Card>
      </section>
    </div>
  );
};
