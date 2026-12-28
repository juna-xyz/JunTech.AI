import React, { useMemo, useState } from 'react';
import type { QrInputMode, QrisSamplePreset } from '../../../types';
import { analyzeQrPayload } from '../../../services/qris/qrAnalyzer';
import { compareMerchantName } from '../../../services/qris/qrisParser';
import { useSettings } from '../../../context/SettingsContext';
import type { TranslationKey } from '../../../i18n/translations';
import { QrisScannerPanel } from './QrisScannerPanel';
import { QrisReportView } from './QrisReportView';
import { QrisDemoPresets } from './QrisDemoPresets';
import { Lock } from 'lucide-react';

export const QrisInspectorScreen: React.FC = () => {
  const { t, language } = useSettings();
  const [mode, setMode] = useState<QrInputMode>('upload');
  const [rawInput, setRawInput] = useState('');
  const [activePayload, setActivePayload] = useState<string | null>(null);
  const [expectedStoreName, setExpectedStoreName] = useState('');
  const [isDecoding, setIsDecoding] = useState(false);
  const [decodeError, setDecodeError] = useState<TranslationKey | null>(null);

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

  const clearReport = () => {
    setActivePayload(null);
    setExpectedStoreName('');
    setIsDecoding(false);
    setDecodeError(null);
  };

  const handleModeChange = (nextMode: QrInputMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    clearReport();
  };

  const handleRawInputChange = (value: string) => {
    setRawInput(value);
    clearReport();
  };

  const handleDecodedPayload = (payload: string, expectedStoreHint?: string) => {
    setRawInput(payload);
    setActivePayload(payload);
    setIsDecoding(false);
    setDecodeError(null);
    setExpectedStoreName(expectedStoreHint ?? '');
  };

  const handleDecodingStateChange = (loading: boolean, error: TranslationKey | null) => {
    setRawInput('');
    clearReport();
    setIsDecoding(loading);
    setDecodeError(error);
  };

  const handlePresetSelect = (preset: QrisSamplePreset) => {
    handleModeChange('paste');
    const hint = language === 'en' ? preset.expectedStoreHintEn : preset.expectedStoreHintId;
    handleDecodedPayload(preset.payload, hint);
  };

  return (
    <div className="space-y-7">
      <header className="space-y-3 border-b border-hairline pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight text-balance">
          {t('qrisHeading')}
        </h1>
        <p className="text-base text-ink-muted max-w-[70ch] leading-relaxed">
          {t('qrisDesc')}
        </p>
        <p className="flex items-start gap-2 text-sm text-ink-muted">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <span>{t('qrisOfflinePill')} · {t('qrisEphemeralPill')}</span>
        </p>
      </header>

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-6 items-start">
        <div className="lg:col-span-5">
          <QrisScannerPanel
            mode={mode}
            onModeChange={handleModeChange}
            rawInput={rawInput}
            onRawInputChange={handleRawInputChange}
            onDecodedPayload={handleDecodedPayload}
            onDecodingStateChange={handleDecodingStateChange}
          />
        </div>
        <div className="lg:col-span-7 lg:row-span-2 min-w-0">
          <QrisReportView
            key={activePayload ?? undefined}
            report={report}
            isDecoding={isDecoding}
            decodeError={decodeError}
            expectedStoreName={expectedStoreName}
            onExpectedStoreNameChange={setExpectedStoreName}
            merchantMatch={merchantMatch}
          />
        </div>
        <div className="lg:col-span-5 min-w-0">
          <QrisDemoPresets onSelect={handlePresetSelect} />
        </div>
      </div>
    </div>
  );
};

export default QrisInspectorScreen;
