import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { decodeQrFromImageFile } from '../../../services/qris/qrDecoder';
import { useSettings } from '../../../context/SettingsContext';
import type { TranslationKey } from '../../../i18n/translations';
import { Button } from '../../ui/Button';
import { Trash2, Upload } from 'lucide-react';

interface QrisUploadDropzoneProps {
  onDecoded: (payload: string) => void;
  onDecodingStateChange: (loading: boolean, error: TranslationKey | null) => void;
}

export const QrisUploadDropzone: React.FC<QrisUploadDropzoneProps> = ({
  onDecoded,
  onDecodingStateChange,
}) => {
  const { t, language } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const decodeRef = useRef<AbortController | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useLayoutEffect(() => () => decodeRef.current?.abort(), []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleImageFile = useCallback(async (file: File) => {
    decodeRef.current?.abort();
    const controller = new AbortController();
    decodeRef.current = controller;
    setPreviewUrl(URL.createObjectURL(file));
    onDecodingStateChange(true, null);

    try {
      const decoded = await decodeQrFromImageFile(file);
      if (controller.signal.aborted) return;
      if (decoded) {
        onDecoded(decoded);
      } else {
        onDecodingStateChange(false, 'qrisUploadNoQr');
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      const code = err instanceof Error ? err.message : '';
      onDecodingStateChange(
        false,
        code === 'UNSUPPORTED_FILE_TYPE'
          ? 'qrisUploadUnsupported'
          : code === 'FILE_TOO_LARGE'
            ? 'qrisUploadTooLarge'
            : 'qrisUploadNoQr'
      );
    }
  }, [onDecoded, onDecodingStateChange]);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items ?? []).find((item) => item.type.startsWith('image/'));
      const file = item?.getAsFile();
      if (!file) return;
      e.preventDefault();
      void handleImageFile(file);
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleImageFile]);

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void handleImageFile(file);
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
          if (file) void handleImageFile(file);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`w-full space-y-2 rounded-control border border-dashed px-4 py-6 text-center cursor-pointer transition-colors focus-ring ${
          isDragging
            ? 'border-brand bg-brand-soft'
            : 'border-hairline-strong bg-surface-muted hover:border-brand'
        }`}
      >
        {previewUrl ? (
          <>
            <img
              src={previewUrl}
              alt={language === 'en' ? 'Selected QR image' : 'Foto QR yang dipilih'}
              className="max-h-44 max-w-full mx-auto rounded-badge object-contain bg-white"
            />
            <span className="block text-sm font-semibold text-accent">
              {language === 'en' ? 'Replace image' : 'Ganti gambar'}
            </span>
          </>
        ) : (
          <>
            <Upload className="h-6 w-6 mx-auto text-ink-muted" aria-hidden="true" />
            <span className="block text-sm font-semibold text-ink">{t('qrisUploadTitle')}</span>
            <span className="block text-sm text-ink-muted leading-relaxed">{t('qrisUploadHint')}</span>
          </>
        )}
      </button>
      {previewUrl && (
        <Button
          variant="ghost"
          onClick={() => {
            decodeRef.current?.abort();
            setPreviewUrl(null);
            onDecodingStateChange(false, null);
          }}
        >
          <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
          {language === 'en' ? 'Remove image' : 'Hapus gambar'}
        </Button>
      )}
    </div>
  );
};
