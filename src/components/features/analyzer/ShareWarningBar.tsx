import React, { useState, useEffect } from 'react';
import { AnalysisReport } from '../../../types';
import { formatWhatsAppWarning } from '../../../services/analyzer/shareFormatter';
import { downloadWarningCardPng } from '../../../services/analyzer/warningCardCanvas';
import { useSettings } from '../../../context/SettingsContext';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Share2, Copy, CheckCircle2, Download, AlertCircle } from 'lucide-react';

interface ShareWarningBarProps {
  report: AnalysisReport;
}

export const ShareWarningBar: React.FC<ShareWarningBarProps> = ({ report }) => {
  const { t, theme } = useSettings();
  const [waStatus, setWaStatus] = useState<'idle' | 'copied'>('idle');
  const [pngStatus, setPngStatus] = useState<'idle' | 'generating' | 'done' | 'error'>('idle');

  useEffect(() => {
    setWaStatus('idle');
    setPngStatus('idle');
  }, [report]);

  useEffect(() => {
    if (waStatus !== 'copied') return;
    const timer = setTimeout(() => setWaStatus('idle'), 2600);
    return () => clearTimeout(timer);
  }, [waStatus]);

  useEffect(() => {
    if (pngStatus !== 'done' && pngStatus !== 'error') return;
    const timer = setTimeout(() => setPngStatus('idle'), 2800);
    return () => clearTimeout(timer);
  }, [pngStatus]);

  const handleCopyWhatsApp = async () => {
    const formatted = formatWhatsAppWarning(report);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(formatted);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setWaStatus('copied');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = formatted;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setWaStatus('copied');
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleDownloadPng = async () => {
    setPngStatus('generating');
    try {
      await downloadWarningCardPng(report, theme);
      setPngStatus('done');
    } catch {
      setPngStatus('error');
    }
  };

  return (
    <Card variant="surface" padding="sm" className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-control bg-surface-elevated border border-hairline flex items-center justify-center text-ink-muted shrink-0">
            <Share2 className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <h3 className="text-xs font-bold text-ink">{t('shareTitle')}</h3>
            <p className="text-[11px] text-ink-muted leading-snug">{t('sharePrivacyNote')}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleCopyWhatsApp}
            className="flex-1 sm:flex-initial"
          >
            {waStatus === 'copied' ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-risk-low" aria-hidden="true" />
                <span className="text-risk-low-ink">{t('shareWaCopied')}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                <span>{t('shareWaBtn')}</span>
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={pngStatus === 'generating'}
            onClick={handleDownloadPng}
            className="flex-1 sm:flex-initial"
          >
            {pngStatus === 'done' ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-risk-low" aria-hidden="true" />
                <span className="text-risk-low-ink">{t('sharePngDownloaded')}</span>
              </>
            ) : pngStatus === 'error' ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 mr-1.5 text-risk-high" aria-hidden="true" />
                <span className="text-risk-high-ink">{t('sharePngError')}</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                <span>
                  {pngStatus === 'generating' ? t('sharePngDownloading') : t('sharePngBtn')}
                </span>
              </>
            )}
          </Button>
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {waStatus === 'copied'
          ? t('shareWaCopied')
          : pngStatus === 'done'
            ? t('sharePngDownloaded')
            : ''}
      </span>
    </Card>
  );
};
