import React, { useState } from 'react';
import type { QrInputMode, QrisSamplePreset } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { QrisCameraView } from './QrisCameraView';
import { QrisUploadDropzone } from './QrisUploadDropzone';
import { QrisDemoPresets } from './QrisDemoPresets';
import { Camera, Upload, FileCode2, Trash2, ScanLine } from 'lucide-react';

interface QrisScannerPanelProps {
  mode: QrInputMode;
  onModeChange: (mode: QrInputMode) => void;
  rawInput: string;
  onRawInputChange: (value: string) => void;
  onDecodedPayload: (payload: string, expectedStoreHint?: string) => void;
  onDecodingStateChange: (loading: boolean, error: string | null) => void;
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
  const [pasteError, setPasteError] = useState<string | null>(null);

  const handlePasteSubmit = () => {
    const trimmed = rawInput.trim();
    if (trimmed.length < 4) {
      setPasteError(t('qrisPasteMinError'));
      return;
    }
    setPasteError(null);
    onDecodingStateChange(false, null);
    onDecodedPayload(trimmed);
  };

  const handlePresetSelect = (preset: QrisSamplePreset) => {
    if (mode === 'camera') onModeChange('paste');
    setPasteError(null);
    onDecodingStateChange(false, null);
    onRawInputChange(preset.payload);
    const hint = language === 'en' ? preset.expectedStoreHintEn : preset.expectedStoreHintId;
    onDecodedPayload(preset.payload, hint);
  };

  const tabs: Array<{ id: QrInputMode; label: string; icon: React.ReactNode }> = [
    { id: 'camera', label: t('qrisTabCamera'), icon: <Camera className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: 'upload', label: t('qrisTabUpload'), icon: <Upload className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: 'paste', label: t('qrisTabPaste'), icon: <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" /> },
  ];

  return (
    <Card className="space-y-5">
      <div
        role="tablist"
        aria-label="QR input method"
        className="grid grid-cols-3 gap-1 p-1 rounded-control bg-surface-muted border border-hairline"
      >
        {tabs.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onModeChange(tab.id)}
              className={`min-h-[40px] px-2 py-2 rounded-badge text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-ring ${
                active
                  ? 'bg-brand text-white shadow-subtle'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
              }`}
            >
              {tab.icon}
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {mode === 'camera' && (
        <QrisCameraView
          enabled={mode === 'camera'}
          onDetect={(payload) => {
            onRawInputChange(payload);
            onDecodedPayload(payload);
          }}
          onSwitchToUpload={() => onModeChange('upload')}
        />
      )}

      {mode === 'upload' && (
        <QrisUploadDropzone
          active={mode === 'upload'}
          onDecoded={(payload) => {
            onRawInputChange(payload);
            onDecodedPayload(payload);
          }}
          onDecodingStateChange={onDecodingStateChange}
        />
      )}

      {mode === 'paste' && (
        <div className="space-y-3">
          <label htmlFor="qris-raw-payload" className="block text-xs font-bold text-ink">
            {t('qrisPasteLabel')}
          </label>
          <textarea
            id="qris-raw-payload"
            rows={4}
            value={rawInput}
            onChange={(e) => {
              onRawInputChange(e.target.value);
              if (pasteError) setPasteError(null);
            }}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                handlePasteSubmit();
              }
            }}
            placeholder={t('qrisPastePlaceholder')}
            className="w-full rounded-control border border-hairline bg-surface-muted px-3 py-2.5 text-xs font-mono text-ink placeholder:text-ink-subtle focus-ring resize-y"
          />
          {pasteError && <p className="text-xs text-risk-high-ink font-medium">{pasteError}</p>}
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
                  setPasteError(null);
                }}
                aria-label={t('clearBtn')}
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      )}

      <QrisDemoPresets onSelect={handlePresetSelect} />
    </Card>
  );
};
