import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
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
  onImageChange: () => void;
  onSwitchToText: () => void;
}

export const ScreenshotUploadPanel: React.FC<ScreenshotUploadPanelProps> = ({
  isParentBusy,
  onExtracted,
  onImageChange,
  onSwitchToText,
}) => {
  const { t, language } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [prepared, setPrepared] = useState<PreparedScreenshot | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useLayoutEffect(() => () => abortRef.current?.abort(), []);

  const clearImage = useCallback(() => {
    abortRef.current?.abort();
    setPrepared(null);
    setConsentChecked(false);
    setIsPreparing(false);
    setIsScanning(false);
    setErrorMsg('');
    onImageChange();
  }, [onImageChange]);

  const processFile = useCallback(async (file: File) => {
    clearImage();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsPreparing(true);
    try {
      const image = await prepareScreenshotImage(file, language);
      if (!controller.signal.aborted) setPrepared(image);
    } catch (err) {
      if (!controller.signal.aborted) {
        setErrorMsg(err instanceof Error ? err.message : t('screenshotReadError'));
      }
    } finally {
      if (!controller.signal.aborted) setIsPreparing(false);
    }
  }, [clearImage, language, t]);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items ?? []).find((item) => item.type.startsWith('image/'));
      const file = item?.getAsFile();
      if (!file) return;
      e.preventDefault();
      void processFile(file);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [processFile]);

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
    } catch {
      if (!controller.signal.aborted) setErrorMsg(t('screenshotReadError'));
    } finally {
      if (!controller.signal.aborted) setIsScanning(false);
    }
  };

  return (
    <div className="space-y-3.5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void processFile(file);
        }}
      />
      <button
        type="button"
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
        className={`w-full space-y-2 rounded-control border border-dashed px-4 py-5 text-center transition-colors cursor-pointer focus-ring ${
          isDragging
            ? 'border-brand bg-brand-soft'
            : 'border-hairline-strong bg-surface-muted hover:border-brand'
        }`}
      >
        {prepared ? (
          <>
            <img
              src={prepared.previewDataUrl}
              alt={t('screenshotPreviewAlt')}
              className="mx-auto max-h-52 max-w-full rounded-badge object-contain"
            />
            <span className="block text-sm font-semibold text-accent">
              {language === 'en' ? 'Replace image' : 'Ganti gambar'}
            </span>
          </>
        ) : (
          <>
            <Upload className="mx-auto h-6 w-6 text-ink-muted" aria-hidden="true" />
            <span className="block text-sm font-semibold text-ink">{t('screenshotDropTitle')}</span>
            <span className="block text-sm text-ink-muted leading-relaxed">{t('screenshotDropHint')}</span>
          </>
        )}
      </button>

      {(prepared || isPreparing) && (
        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
          {prepared ? (
            <span>{prepared.width} × {prepared.height} px · {formatByteSize(prepared.sizeBytes)}</span>
          ) : (
            <span role="status">{language === 'en' ? 'Preparing image…' : 'Menyiapkan gambar…'}</span>
          )}
          <button
            type="button"
            onClick={clearImage}
            className="inline-flex min-h-10 items-center gap-1 text-ink-muted hover:text-risk-high-ink cursor-pointer focus-ring rounded px-2 font-semibold"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{language === 'en' ? 'Remove image' : 'Hapus gambar'}</span>
          </button>
        </div>
      )}

      <div className="p-3 rounded-control bg-risk-medium-soft border border-risk-medium-border space-y-2">
        <div className="flex items-start gap-2 text-sm text-ink-secondary leading-relaxed">
          <ShieldAlert className="w-4 h-4 text-risk-medium shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t('screenshotPrivacyWarning')}</span>
        </div>
        {prepared && (
          <label className="flex min-h-10 items-start gap-2 text-sm text-ink font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-cta focus-ring rounded cursor-pointer"
            />
            <span className="leading-snug">{t('screenshotConsentLabel')}</span>
          </label>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-control bg-risk-high-soft border border-risk-high-border space-y-2" role="alert">
          <div className="flex items-start gap-2 text-sm text-risk-high-ink">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={onSwitchToText}
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent hover:underline cursor-pointer focus-ring rounded"
          >
            <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('screenshotFallbackTextBtn')}</span>
          </button>
        </div>
      )}

      <Button
        variant="primary"
        onClick={() => void handleScanClick()}
        disabled={!prepared || !consentChecked || isScanning || isParentBusy}
        className="w-full"
      >
        <ScanSearch className="w-4 h-4 mr-2 shrink-0" aria-hidden="true" />
        <span>{isScanning ? t('screenshotScanningBtn') : t('screenshotAnalyzeBtn')}</span>
      </Button>
    </div>
  );
};
