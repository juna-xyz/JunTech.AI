import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { ScreenshotScanResult } from '../../../types';
import {
  prepareScreenshotImage,
  formatByteSize,
  type PreparedScreenshot,
} from '../../../services/analyzer/imagePreprocessor';
import { scanScreenshotWithVision } from '../../../services/analyzer/visionClient';
import { useSettings } from '../../../context/SettingsContext';
import { Button } from '../../ui/Button';
import { Upload, ShieldAlert, ScanSearch, Trash2, AlertCircle, MessageSquare } from 'lucide-react';

interface ScreenshotUploadPanelProps {
  isParentBusy: boolean;
  onExtracted: (result: ScreenshotScanResult) => void;
  onSwitchToText: () => void;
}

export const ScreenshotUploadPanel: React.FC<ScreenshotUploadPanelProps> = ({
  isParentBusy,
  onExtracted,
  onSwitchToText,
}) => {
  const { t, language } = useSettings();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [prepared, setPrepared] = useState<PreparedScreenshot | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const processFile = useCallback(
    async (file: File) => {
      setErrorMsg('');
      try {
        const compressed = await prepareScreenshotImage(file, language);
        setPrepared(compressed);
      } catch (err: unknown) {
        setPrepared(null);
        setErrorMsg(err instanceof Error ? err.message : t('screenshotReadError'));
      }
    },
    [language, t]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i += 1) {
        if (items[i].type.startsWith('image/')) {
          const blob = items[i].getAsFile();
          if (blob) {
            e.preventDefault();
            void processFile(blob);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [processFile]);

  const handleClearImage = () => {
    abortRef.current?.abort();
    setPrepared(null);
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleScanClick = async () => {
    if (!prepared || !consentChecked || isScanning || isParentBusy) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsScanning(true);
    setErrorMsg('');
    try {
      const res = await scanScreenshotWithVision(prepared.base64, language, controller.signal);
      if (controller.signal.aborted) return;
      if (!res.result) {
        setErrorMsg(res.error || t('screenshotReadError'));
        return;
      }
      onExtracted(res.result);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setErrorMsg(t('screenshotReadError'));
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-3.5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label={t('screenshotDropTitle')}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void processFile(file);
        }}
      />

      {!prepared ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void processFile(file);
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`rounded-control border-2 border-dashed p-5 text-center space-y-2 transition-colors cursor-pointer focus-ring ${
            isDragging
              ? 'border-brand bg-brand-soft'
              : 'border-hairline-strong bg-surface-muted hover:border-brand-border hover:bg-surface-elevated'
          }`}
        >
          <div className="w-10 h-10 rounded-full bg-surface border border-hairline flex items-center justify-center mx-auto text-brand">
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-bold text-ink">{t('screenshotDropTitle')}</p>
          <p className="text-[11px] text-ink-muted leading-relaxed">{t('screenshotDropHint')}</p>
        </div>
      ) : (
        <div className="rounded-control border border-hairline bg-surface-muted p-3 space-y-2.5">
          <img
            src={prepared.previewDataUrl}
            alt={t('screenshotPreviewAlt')}
            className="w-full max-h-52 object-contain rounded-control border border-hairline bg-canvas"
          />
          <div className="flex items-center justify-between gap-2 text-[11px] text-ink-muted">
            <span className="font-mono">
              {prepared.width}×{prepared.height}px · {formatByteSize(prepared.sizeBytes)}
            </span>
            <button
              type="button"
              onClick={handleClearImage}
              disabled={isScanning}
              className="inline-flex items-center gap-1 text-risk-high-ink hover:underline cursor-pointer focus-ring rounded px-1.5 py-0.5 font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('screenshotClearBtn')}</span>
            </button>
          </div>
        </div>
      )}

      <div className="p-3 rounded-control bg-risk-medium-soft border border-risk-medium-border space-y-2">
        <div className="flex items-start gap-2 text-[11px] text-ink-secondary leading-relaxed">
          <ShieldAlert className="w-4 h-4 text-risk-medium shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t('screenshotPrivacyWarning')}</span>
        </div>
        <label className="flex items-start gap-2 text-xs text-ink font-medium cursor-pointer select-none">
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => setConsentChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-brand rounded cursor-pointer"
          />
          <span className="leading-snug">{t('screenshotConsentLabel')}</span>
        </label>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-control bg-risk-high-soft border border-risk-high-border space-y-2" role="alert">
          <div className="flex items-start gap-2 text-xs text-risk-high-ink">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={onSwitchToText}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent hover:underline cursor-pointer focus-ring rounded"
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('screenshotFallbackTextBtn')}</span>
          </button>
        </div>
      )}

      <Button
        variant="primary"
        size="md"
        onClick={() => void handleScanClick()}
        disabled={!prepared || !consentChecked || isScanning || isParentBusy}
        className="w-full"
      >
        <ScanSearch className="w-4 h-4 mr-2" aria-hidden="true" />
        <span>{isScanning ? t('screenshotScanningBtn') : t('screenshotAnalyzeBtn')}</span>
      </Button>
    </div>
  );
};
