import React, { useState } from 'react';
import type { QrInputMode } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import type { TranslationKey } from '../../../i18n/translations';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { QrisCameraView } from './QrisCameraView';
import { QrisUploadDropzone } from './QrisUploadDropzone';
import { Camera, Upload, FileCode2, Trash2, ScanLine } from 'lucide-react';

interface QrisScannerPanelProps {
  mode: QrInputMode;
  onModeChange: (mode: QrInputMode) => void;
  rawInput: string;
  onRawInputChange: (value: string) => void;
  onDecodedPayload: (payload: string, expectedStoreHint?: string) => void;
  onDecodingStateChange: (loading: boolean, error: TranslationKey | null) => void;
}

export const QrisScannerPanel: React.FC<QrisScannerPanelProps> = ({
  mode,
  onModeChange,
  rawInput,
  onRawInputChange,
  onDecodedPayload,
  onDecodingStateChange,
}) => {
  const { t, language } = useSettings();
  const [pasteInvalid, setPasteInvalid] = useState(false);
  const pasteError = pasteInvalid && rawInput.trim().length < 4;

  const handlePasteSubmit = () => {
    const trimmed = rawInput.trim();
    if (trimmed.length < 4) {
      setPasteInvalid(true);
      return;
    }
    setPasteInvalid(false);
    onDecodedPayload(trimmed);
  };

  const tabs: Array<{ id: QrInputMode; label: string; icon: React.ReactNode }> = [
    { id: 'camera', label: t('qrisTabCamera'), icon: <Camera className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: 'upload', label: t('qrisTabUpload'), icon: <Upload className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: 'paste', label: t('qrisTabPaste'), icon: <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" /> },
  ];

  return (
    <Card className="space-y-5">
      <div
        role="group"
        aria-label={language === 'en' ? 'QR input method' : 'Cara memasukkan kode QR'}
        className="grid grid-cols-3 gap-1 p-1 rounded-control bg-surface-muted border border-hairline"
      >
        {tabs.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setPasteInvalid(false);
                onModeChange(tab.id);
              }}
              className={`min-h-11 px-1 py-2 rounded-badge text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-ring ${
                active
                  ? 'bg-cta text-cta-ink'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {mode === 'camera' && (
        <QrisCameraView
          enabled
          onStart={() => onDecodingStateChange(false, null)}
          onDetect={onDecodedPayload}
          onSwitchToUpload={() => onModeChange('upload')}
        />
      )}

      {mode === 'upload' && (
        <QrisUploadDropzone
          onDecoded={onDecodedPayload}
          onDecodingStateChange={onDecodingStateChange}
        />
      )}

      {mode === 'paste' && (
        <div className="space-y-3">
          <label htmlFor="qris-raw-payload" className="block text-sm font-semibold text-ink">
            {t('qrisPasteLabel')}
          </label>
          <textarea
            id="qris-raw-payload"
            rows={4}
            maxLength={4096}
            value={rawInput}
            onChange={(e) => {
              onRawInputChange(e.target.value);
              setPasteInvalid(false);
            }}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                handlePasteSubmit();
              }
            }}
            placeholder={t('qrisPastePlaceholder')}
            aria-invalid={pasteError}
            aria-describedby={pasteError ? 'qris-paste-error' : undefined}
            className="w-full rounded-control border border-hairline-strong bg-surface-muted px-3 py-2.5 text-base font-mono text-ink placeholder:text-ink-muted focus-ring resize-y"
          />
          {pasteError && <p id="qris-paste-error" role="alert" className="text-sm text-risk-high-ink">{t('qrisPasteMinError')}</p>}
          <div className="flex items-center gap-2">
            <Button variant="primary" size="md" onClick={handlePasteSubmit} className="flex-1">
              <ScanLine className="w-4 h-4 mr-1.5" aria-hidden="true" />
              <span>{t('qrisInspectBtn')}</span>
            </Button>
            {rawInput.length > 0 && (
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  onRawInputChange('');
                  setPasteInvalid(false);
                }}
                aria-label={t('clearBtn')}
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      )}
    </Card>
  );
};
