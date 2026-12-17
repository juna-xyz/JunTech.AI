import React, { useEffect, useRef, useState } from 'react';
import { decodeQrFromImageFile } from '../../../services/qris/qrDecoder';
import { useSettings } from '../../../context/SettingsContext';
import { Upload } from 'lucide-react';

interface QrisUploadDropzoneProps {
  active: boolean;
  onDecoded: (payload: string) => void;
  onDecodingStateChange: (loading: boolean, error: string | null) => void;
}

export const QrisUploadDropzone: React.FC<QrisUploadDropzoneProps> = ({
  active,
  onDecoded,
  onDecodingStateChange,
}) => {
  const { t } = useSettings();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleImageFile = async (file: File) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    onDecodingStateChange(true, null);

    try {
      const decoded = await decodeQrFromImageFile(file);
      if (!decoded) {
        onDecodingStateChange(false, t('qrisUploadNoQr'));
        return;
      }
      onDecodingStateChange(false, null);
      onDecoded(decoded);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      const message =
        code === 'UNSUPPORTED_FILE_TYPE'
          ? t('qrisUploadUnsupported')
          : code === 'FILE_TOO_LARGE'
            ? t('qrisUploadTooLarge')
            : t('qrisUploadNoQr');
      onDecodingStateChange(false, message);
    }
  };

  useEffect(() => {
    if (!active) return;
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void handleImageFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [active]);

  return (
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
        if (file) void handleImageFile(file);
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
      className={`p-6 rounded-control border-2 border-dashed text-center cursor-pointer transition-colors focus-ring ${
        isDragging
          ? 'border-brand bg-brand-soft'
          : 'border-hairline-strong bg-surface-muted hover:border-brand'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleImageFile(file);
          e.target.value = '';
        }}
      />
      {previewUrl ? (
        <div className="space-y-2.5">
          <img
            src={previewUrl}
            alt={t('qrisUploadTitle')}
            className="max-h-44 mx-auto rounded-badge border border-hairline object-contain bg-white p-1"
          />
          <p className="text-xs font-semibold text-accent">{t('qrisUploadTitle')}</p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="w-10 h-10 rounded-control bg-brand-soft border border-brand-border text-brand mx-auto flex items-center justify-center">
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-bold text-ink">{t('qrisUploadTitle')}</p>
          <p className="text-[11px] text-ink-muted leading-relaxed">{t('qrisUploadHint')}</p>
        </div>
      )}
    </div>
  );
};
