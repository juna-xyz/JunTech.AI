import React from 'react';
import type { MerchantNameMatchResult, QrInspectionReport } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import { UrlInspectionCard } from '../analyzer/UrlInspectionCard';
import { QrisMerchantAnatomyCard } from './QrisMerchantAnatomyCard';
import { QrisShareAlertBar } from './QrisShareAlertBar';
import {
  QrCode,
  ShieldAlert,
  AlertTriangle,
  Info,
  CheckCircle2,
  Terminal,
  FileText,
} from 'lucide-react';

interface QrisReportViewProps {
  report: QrInspectionReport | null;
  isDecoding: boolean;
  decodeError: string | null;
  expectedStoreName: string;
  onExpectedStoreNameChange: (value: string) => void;
  merchantMatch: MerchantNameMatchResult | null;
}

export const QrisReportView: React.FC<QrisReportViewProps> = ({
  report,
  isDecoding,
  decodeError,
  expectedStoreName,
  onExpectedStoreNameChange,
  merchantMatch,
}) => {
  const { t } = useSettings();

  if (isDecoding) {
    return (
      <Card className="space-y-4" aria-busy="true">
        <div className="h-5 w-44 rounded-badge bg-surface-muted animate-pulse" />
        <div className="h-20 w-full rounded-control bg-surface-muted animate-pulse" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-14 rounded-badge bg-surface-muted animate-pulse" />
          <div className="h-14 rounded-badge bg-surface-muted animate-pulse" />
        </div>
        <p className="text-xs text-ink-muted">{t('qrisUploadDecoding')}</p>
      </Card>
    );
  }

  if (decodeError) {
    return (
      <Card className="border-risk-high-border bg-risk-high-soft space-y-2.5">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 text-risk-high shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-risk-high-ink">{t('qrisErrorTitle')}</h2>
            <p className="text-xs text-risk-high-ink leading-relaxed">{decodeError}</p>
          </div>
        </div>
      </Card>
    );
  }

  if (!report) {
    return (
      <Card className="text-center py-10 px-6 space-y-3">
        <div className="w-12 h-12 rounded-card bg-brand-soft border border-brand-border text-brand mx-auto flex items-center justify-center">
          <QrCode className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="text-base font-bold text-ink">{t('qrisEmptyTitle')}</h2>
        <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
          {t('qrisEmptyDesc')}
        </p>
      </Card>
    );
  }

  const effectiveRisk = merchantMatch?.status === 'MISMATCH' ? 'HIGH' : report.riskLevel;

  const payloadTypeLabel =
    report.payloadType === 'QRIS_EMVCO'
      ? t('qrisTypeBadgeQris')
      : report.payloadType === 'URL_LINK'
        ? t('qrisTypeBadgeUrl')
        : report.payloadType === 'DANGEROUS_SCHEME'
          ? t('qrisTypeBadgeScheme')
          : t('qrisTypeBadgeText');

  return (
    <div className="space-y-4 animate-cg-fade-up">
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge riskLevel={effectiveRisk} />
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-badge bg-surface-muted border border-hairline text-ink-secondary">
            {payloadTypeLabel}
          </span>
        </div>
        <h2 className="text-lg font-extrabold text-ink tracking-tight leading-snug">
          {merchantMatch?.status === 'MISMATCH' ? merchantMatch.headline : report.summaryHeading}
        </h2>
        <p className="text-xs text-ink-secondary leading-relaxed">{report.explanation}</p>
      </Card>

      {report.payloadType === 'QRIS_EMVCO' && report.qris && (
        <QrisMerchantAnatomyCard
          qris={report.qris}
          expectedStoreName={expectedStoreName}
          onExpectedStoreNameChange={onExpectedStoreNameChange}
          merchantMatch={merchantMatch}
        />
      )}

      {report.payloadType === 'URL_LINK' && report.urlInspection && (
        <UrlInspectionCard inspections={[report.urlInspection]} />
      )}

      {report.payloadType === 'DANGEROUS_SCHEME' && report.dangerousScheme && (
        <Card className="space-y-3 border-risk-medium-border">
          <div className="flex items-center gap-2 text-xs font-bold text-ink uppercase tracking-wider">
            <Terminal className="w-4 h-4 text-risk-medium" aria-hidden="true" />
            <span>{t('qrisDangerSchemeTitle')}</span>
          </div>
          <p className="text-xs font-semibold text-ink">{report.dangerousScheme.category}</p>
          <code className="block font-mono text-xs text-ink bg-surface-muted border border-hairline rounded-badge p-3 break-all">
            {report.dangerousScheme.safePreview}
          </code>
        </Card>
      )}

      {report.payloadType === 'PLAIN_TEXT' && (
        <Card className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-ink uppercase tracking-wider">
            <FileText className="w-4 h-4 text-brand" aria-hidden="true" />
            <span>{t('qrisPlainTextTitle')}</span>
          </div>
          <p className="text-xs text-ink-secondary bg-surface-muted border border-hairline rounded-badge p-3 break-words leading-relaxed">
            {report.safePreview}
          </p>
        </Card>
      )}

      {report.flags.length > 0 && (
        <Card className="space-y-3">
          <h3 className="text-xs font-bold text-ink uppercase tracking-wider">
            {t('qrisFlagsTitle')} ({report.flags.length})
          </h3>
          <ul className="space-y-2">
            {report.flags.map((flag) => {
              const borderClass =
                flag.severity === 'CRITICAL'
                  ? 'border-l-risk-high'
                  : flag.severity === 'WARNING'
                    ? 'border-l-risk-medium'
                    : 'border-l-brand';
              return (
                <li
                  key={flag.id}
                  className={`p-3 rounded-badge border border-hairline border-l-4 bg-surface-muted space-y-1 ${borderClass}`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-ink">
                    {flag.severity === 'CRITICAL' ? (
                      <ShieldAlert className="w-3.5 h-3.5 text-risk-high shrink-0" aria-hidden="true" />
                    ) : flag.severity === 'WARNING' ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-risk-medium shrink-0" aria-hidden="true" />
                    ) : (
                      <Info className="w-3.5 h-3.5 text-brand shrink-0" aria-hidden="true" />
                    )}
                    <span>{flag.label}</span>
                  </div>
                  <p className="text-[11px] text-ink-secondary leading-relaxed">{flag.detail}</p>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <Card className="space-y-2.5">
        <h3 className="text-xs font-bold text-ink uppercase tracking-wider">
          {t('mitigationProtocolTitle')}
        </h3>
        <ul className="space-y-2">
          {report.safeNextSteps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-ink-secondary leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-risk-low shrink-0 mt-0.5" aria-hidden="true" />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </Card>

      <QrisShareAlertBar report={report} merchantMatch={merchantMatch} />

      <p className="text-[11px] text-ink-muted leading-relaxed px-1">
        {report.detectionBoundaryNote}
      </p>
    </div>
  );
};
