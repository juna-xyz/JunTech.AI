import React, { useState, useEffect } from 'react';
import { AnalysisReport, ScreenshotScanResult } from '../../../types';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import { RiskRadarGauge } from '../../ui/RiskRadarGauge';
import { TriggerHighlighter } from './TriggerHighlighter';
import { ShareWarningBar } from './ShareWarningBar';
import { UrlInspectionCard } from './UrlInspectionCard';
import { TacticsAndIndicatorsSection } from './TacticsAndIndicatorsSection';
import { MitigationChecklistCard } from './MitigationChecklistCard';
import { AiExplanationPanel } from './AiExplanationPanel';
import { useSettings } from '../../../context/SettingsContext';
import { Eye, Cpu, Image } from 'lucide-react';

interface EvidenceReportViewProps {
  report: AnalysisReport;
  analyzedText: string;
  screenshotMeta?: ScreenshotScanResult | null;
}

export const EvidenceReportView: React.FC<EvidenceReportViewProps> = ({
  report,
  analyzedText,
  screenshotMeta,
}) => {
  const { t, language } = useSettings();
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setCompletedSteps({});
  }, [analyzedText]);

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const criticalCount = report.detectedIndicators.filter((i) => i.severity === 'CRITICAL').length;
  const warningCount = report.detectedIndicators.filter((i) => i.severity === 'WARNING').length;

  return (
    <div className="space-y-5 animate-cg-fade-up" role="region" aria-label={t('evidenceStatusTitle')}>
      {/* 1. Executive Risk Summary Card + Qualitative Radar Gauge */}
      <Card className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-hairline">
          <div className="space-y-2">
            <Badge riskLevel={report.riskLevel} className="text-xs py-1 px-3" />
            <h2 className="text-xl font-bold text-ink tracking-tight">{report.summaryHeading}</h2>
            <div className="flex items-start gap-1.5 text-xs text-ink-muted">
              <Cpu className="w-3.5 h-3.5 mt-0.5 text-accent shrink-0" aria-hidden="true" />
              <span>{t('heuristicDetectionLabel')} · {report.analyzedAt}</span>
            </div>
          </div>

          <RiskRadarGauge riskLevel={report.riskLevel} className="shrink-0" />
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <dt className="text-xs text-ink-muted">{t('evidenceSummaryTitle')}</dt>
            <dd className="mt-1 font-semibold text-ink">
              {report.detectedIndicators.length > 0
                ? language === 'en'
                  ? `${report.detectedIndicators.length} found`
                  : `${report.detectedIndicators.length} ditemukan`
                : t('cleanLabel')}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">{t('threatClassificationTitle')}</dt>
            <dd className="mt-1 font-semibold text-ink">
              {criticalCount} {t('criticalLabel')} · {warningCount} {t('warningLabel')}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">{t('urlCountLabel')}</dt>
            <dd className="mt-1 font-semibold text-ink">{report.detectedUrlCount}</dd>
          </div>
        </dl>
      </Card>

      {/* Dual Share Bar (Anonymized WA Text + Client PNG Card) */}
      <ShareWarningBar report={report} />

      {/* 1b. Ephemeral Vision Extraction Strip (when analyzed from Screenshot) */}
      {screenshotMeta && (
        <Card variant="muted" className="space-y-2.5 border-accent-border">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-xs font-bold text-ink">
              <Image className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              <span>{t('screenshotMetaTitle')}</span>
            </div>
            <span className="text-xs text-ink-muted">
              {t('screenshotEphemeralBadge')}
            </span>
          </div>
          {screenshotMeta.senderHeader && (
            <p className="text-sm text-ink-secondary">
              <span className="font-semibold text-ink">{t('screenshotSenderLabel')}: </span>
              <span className="font-mono">{screenshotMeta.senderHeader}</span>
            </p>
          )}
          {screenshotMeta.visualCues.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {screenshotMeta.visualCues.map((cue) => (
                <span
                  key={cue}
                  className="text-[11px] px-2 py-0.5 rounded-badge bg-surface border border-hairline text-ink-secondary"
                >
                  {cue}
                </span>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* 2. Interactive Trigger Span Inspector */}
      <Card className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-hairline">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-ink">
              {t('triggerWordInspection')}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-risk-high-ink">
              <span className="w-1.5 h-1.5 rounded-full bg-risk-high" aria-hidden="true" />
              {t('criticalTrigger')}
            </span>
            <span className="inline-flex items-center gap-1.5 text-risk-medium-ink">
              <span className="w-1.5 h-1.5 rounded-full bg-risk-medium" aria-hidden="true" />
              {t('warningTrigger')}
            </span>
          </div>
        </div>

        <TriggerHighlighter text={analyzedText} spans={report.triggerSpans} />

        {report.triggerSpans.length > 0 && (
          <p className="text-xs text-ink-muted">{t('hoverWordHint')}</p>
        )}
      </Card>

      {/* 2b. Deep Link Inspection (Offline, No Fetch) */}
      <UrlInspectionCard inspections={report.urlInspections} />

      {/* 3. Observable Indicators & Psychological Tactics */}
      <TacticsAndIndicatorsSection
        indicators={report.detectedIndicators}
        tactics={report.detectedTactics}
      />

      {/* 4. Plain-Language Reasoning & Mitigation Checklist */}
      <MitigationChecklistCard
        explanation={report.explanation}
        safeNextSteps={report.safeNextSteps}
        detectionBoundaryNote={report.detectionBoundaryNote}
        completedSteps={completedSteps}
        onToggleStep={toggleStep}
      />

      {/* 5. Optional Contextual Gemini AI Panel (Separated from Heuristic Engine) */}
      <AiExplanationPanel report={report} analyzedText={analyzedText} />
    </div>
  );
};
