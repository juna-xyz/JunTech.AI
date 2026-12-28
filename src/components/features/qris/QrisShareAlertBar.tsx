import React, { useEffect, useState } from 'react';
import type { MerchantNameMatchResult, QrInspectionReport } from '../../../types';
import { formatQrisWhatsAppWarning } from '../../../services/qris/qrisShareFormatter';
import { copyText } from '../../../services/clipboard';
import { useSettings } from '../../../context/SettingsContext';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Share2, Copy, CheckCircle2, AlertCircle } from 'lucide-react';

interface QrisShareAlertBarProps {
  report: QrInspectionReport;
  merchantMatch: MerchantNameMatchResult | null;
}

export const QrisShareAlertBar: React.FC<QrisShareAlertBarProps> = ({
  report,
  merchantMatch,
}) => {
  const { t } = useSettings();
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  useEffect(() => {
    setCopyStatus('idle');
  }, [report]);

  useEffect(() => {
    if (copyStatus === 'idle') return;
    const timer = window.setTimeout(() => setCopyStatus('idle'), 2600);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  const handleCopyWhatsApp = async () => {
    setCopyStatus((await copyText(formatQrisWhatsAppWarning(report, merchantMatch))) ? 'copied' : 'error');
  };

  return (
    <Card
      variant="surface"
      padding="sm"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-control bg-surface-elevated border border-hairline flex items-center justify-center text-ink-muted shrink-0">
          <Share2 className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-0.5 min-w-0">
          <h3 className="text-xs font-bold text-ink">{t('qrisShareTitle')}</h3>
          <p className="text-[11px] text-ink-muted leading-snug">{t('qrisSharePrivacyNote')}</p>
        </div>
      </div>

      <Button variant="secondary" size="sm" onClick={handleCopyWhatsApp} className="shrink-0">
        {copyStatus === 'copied' ? (
          <>
            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-risk-low" aria-hidden="true" />
            <span className="text-risk-low-ink">{t('shareWaCopied')}</span>
          </>
        ) : copyStatus === 'error' ? (
          <>
            <AlertCircle className="w-3.5 h-3.5 mr-1.5 text-risk-high" aria-hidden="true" />
            <span className="text-risk-high-ink">{t('shareCopyFailed')}</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
            <span>{t('shareWaBtn')}</span>
          </>
        )}
      </Button>

      <span className="sr-only" aria-live="polite">
        {copyStatus === 'copied' ? t('shareWaCopied') : copyStatus === 'error' ? t('shareCopyFailed') : ''}
      </span>
    </Card>
  );
};
