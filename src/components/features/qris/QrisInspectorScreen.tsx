import React, { useMemo, useState } from 'react';
import type { QrInputMode } from '../../../types';
import { analyzeQrPayload } from '../../../services/qris/qrAnalyzer';
import { compareMerchantName } from '../../../services/qris/qrisParser';
import { useSettings } from '../../../context/SettingsContext';
import { QrisScannerPanel } from './QrisScannerPanel';
import { QrisReportView } from './QrisReportView';
import { QrCode, WifiOff, ShieldCheck } from 'lucide-react';

export const QrisInspectorScreen: React.FC = () => {
  const { t, language } = useSettings();
  const [mode, setMode] = useState<QrInputMode>('upload');
  const [rawInput, setRawInput] = useState('');
  const [activePayload, setActivePayload] = useState<string | null>(null);
  const [expectedStoreName, setExpectedStoreName] = useState('');
  const [isDecoding, setIsDecoding] = useState(false);
  const [decodeError, setDecodeError] = useState<string | null>(null);

  const report = useMemo(() => {
    if (!activePayload) return null;
    return analyzeQrPayload(activePayload, language);
  }, [activePayload, language]);

  const merchantMatch = useMemo(() => {
    if (!report || report.payloadType !== 'QRIS_EMVCO' || !report.qris?.merchantName) {
      return null;
    }
    return compareMerchantName(expectedStoreName, report.qris.merchantName, language);
  }, [report, expectedStoreName, language]);

  const handleDecodedPayload = (payload: string, expectedStoreHint?: string) => {
    setActivePayload(payload);
    setDecodeError(null);
    setExpectedStoreName(expectedStoreHint ?? '');
  };

  const handleDecodingStateChange = (loading: boolean, error: string | null) => {
    setIsDecoding(loading);
    setDecodeError(error);
    if (error) {
      setActivePayload(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Screen Header */}
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent">
          <QrCode className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
          <span>{t('qrisBadge')}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
          {t('qrisHeading')}
        </h1>
        <p className="text-sm text-ink-muted max-w-3xl leading-relaxed">
          {t('qrisDesc')}
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-badge bg-brand-soft border border-brand-border text-accent">
            <WifiOff className="w-3.5 h-3.5 text-brand shrink-0" aria-hidden="true" />
            <span>{t('qrisOfflinePill')}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-badge bg-surface-muted border border-hairline text-ink-secondary">
            <ShieldCheck className="w-3.5 h-3.5 text-risk-low shrink-0" aria-hidden="true" />
            <span>{t('qrisEphemeralPill')}</span>
          </span>
        </div>
      </header>

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <QrisScannerPanel
            mode={mode}
            onModeChange={setMode}
            rawInput={rawInput}
            onRawInputChange={setRawInput}
            onDecodedPayload={handleDecodedPayload}
            onDecodingStateChange={handleDecodingStateChange}
          />
        </div>
        <div className="lg:col-span-7">
          <QrisReportView
            report={report}
            isDecoding={isDecoding}
            decodeError={decodeError}
            expectedStoreName={expectedStoreName}
            onExpectedStoreNameChange={setExpectedStoreName}
            merchantMatch={merchantMatch}
          />
        </div>
      </div>
    </div>
  );
};

export default QrisInspectorScreen;
