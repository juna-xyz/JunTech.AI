import React from 'react';
import { useQrisCamera, type CameraErrorCode } from '../../../hooks/useQrisCamera';
import { useSettings } from '../../../context/SettingsContext';
import { Button } from '../../ui/Button';
import { Camera, StopCircle, AlertCircle, Upload, ScanLine } from 'lucide-react';

interface QrisCameraViewProps {
  enabled: boolean;
  onStart: () => void;
  onDetect: (payload: string) => void;
  onSwitchToUpload: () => void;
}

export const QrisCameraView: React.FC<QrisCameraViewProps> = ({
  enabled,
  onStart,
  onDetect,
  onSwitchToUpload,
}) => {
  const { t, language } = useSettings();
  const camera = useQrisCamera({ enabled, onDetect });

  const getCameraErrorText = (code: CameraErrorCode | null): string => {
    if (code === 'NOT_ALLOWED') return t('qrisCameraErrDenied');
    if (code === 'NOT_FOUND') return t('qrisCameraErrNotFound');
    if (code === 'INSECURE_CONTEXT') return t('qrisCameraErrInsecure');
    return t('qrisCameraErrGeneric');
  };

  return (
    <div className="space-y-3">
      <div className="relative rounded-control overflow-hidden border border-hairline bg-surface-muted aspect-[4/3] flex items-center justify-center">
        <video
          ref={camera.videoRef}
          playsInline
          muted
          className={`w-full h-full object-contain bg-slate-950 ${camera.status === 'scanning' ? 'block' : 'hidden'}`}
        />
        {camera.status === 'scanning' && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="relative aspect-square w-1/2 max-w-48 overflow-hidden rounded-control border-2 border-accent">
              <div className="qris-scan-line" />
            </div>
          </div>
        )}
        {camera.status !== 'scanning' && (
          <div className="p-6 text-center space-y-2.5 max-w-xs">
            <ScanLine className="w-6 h-6 text-ink-muted mx-auto" aria-hidden="true" />
            <p role="status" className="text-sm text-ink-muted leading-relaxed">
              {camera.status === 'starting'
                ? language === 'en' ? 'Starting the camera…' : 'Menyalakan kamera…'
                : t('qrisCameraReadyHint')}
            </p>
          </div>
        )}
      </div>

      {camera.status === 'error' && (
        <div className="p-3 rounded-control bg-risk-high-soft border border-risk-high-border space-y-2">
          <div role="alert" className="flex items-start gap-2 text-sm text-risk-high-ink">
            <AlertCircle className="w-4 h-4 text-risk-high shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">{getCameraErrorText(camera.errorCode)}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={onSwitchToUpload}>
            <Upload className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
            <span>{t('qrisSwitchToUpload')}</span>
          </Button>
        </div>
      )}

      <div className="flex items-center gap-2">
        {camera.status === 'scanning' || camera.status === 'starting' ? (
          <Button variant="secondary" size="md" onClick={camera.stopCamera} className="w-full">
            <StopCircle className="w-4 h-4 mr-2 text-risk-high" aria-hidden="true" />
            <span>{t('qrisStopCamera')}</span>
          </Button>
        ) : (
          <Button variant="primary" size="md" onClick={() => {
            onStart();
            void camera.startCamera();
          }} className="w-full">
            <Camera className="w-4 h-4 mr-2" aria-hidden="true" />
            <span>{t('qrisStartCamera')}</span>
          </Button>
        )}
      </div>

      {camera.status === 'scanning' && (
        <p role="status" className="text-sm text-accent font-medium text-center">{t('qrisCameraScanning')}</p>
      )}
    </div>
  );
};
