import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { decodeQrFromVideoFrame } from '../services/qris/qrDecoder';

export type CameraStatus = 'idle' | 'starting' | 'scanning' | 'error';
export type CameraErrorCode =
  | 'NOT_ALLOWED'
  | 'NOT_FOUND'
  | 'INSECURE_CONTEXT'
  | 'UNSUPPORTED'
  | 'UNKNOWN';

interface UseQrisCameraOptions {
  enabled: boolean;
  onDetect: (payload: string) => void;
}

export function useQrisCamera({ enabled, onDetect }: UseQrisCameraOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const cameraRunRef = useRef(0);
  const onDetectRef = useRef(onDetect);
  onDetectRef.current = onDetect;

  const [status, setStatus] = useState<CameraStatus>('idle');
  const [errorCode, setErrorCode] = useState<CameraErrorCode | null>(null);

  const stopCamera = useCallback(() => {
    cameraRunRef.current += 1;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setStatus('idle');
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    if (!enabled) return;
    setErrorCode(null);

    if (typeof window === 'undefined' || !window.isSecureContext) {
      setErrorCode('INSECURE_CONTEXT');
      setStatus('error');
      return;
    }

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      setErrorCode('UNSUPPORTED');
      setStatus('error');
      return;
    }

    if (document.visibilityState === 'hidden') return;
    const cameraRun = cameraRunRef.current;
    const isCurrentRun = () =>
      cameraRunRef.current === cameraRun && document.visibilityState !== 'hidden';
    setStatus('starting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });

      if (!isCurrentRun()) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) {
        stopCamera();
        return;
      }

      video.srcObject = stream;
      await video.play();
      if (!isCurrentRun()) return;

      const canvas = document.createElement('canvas');
      let isDecoding = false;

      setStatus('scanning');

      timerRef.current = window.setInterval(async () => {
        if (isDecoding || !isCurrentRun()) return;
        isDecoding = true;
        try {
          const decoded = await decodeQrFromVideoFrame(video, canvas);
          if (decoded && isCurrentRun()) {
            stopCamera();
            onDetectRef.current(decoded);
          }
        } catch {
          // Ignore single-frame decode failure and keep scanning
        } finally {
          isDecoding = false;
        }
      }, 220);
    } catch (err) {
      if (!isCurrentRun()) return;
      stopCamera();
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorCode('NOT_ALLOWED');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setErrorCode('NOT_FOUND');
      } else {
        setErrorCode('UNKNOWN');
      }
      setStatus('error');
    }
  }, [enabled, stopCamera]);

  // Stop camera immediately if tab switches away from camera mode
  useLayoutEffect(() => {
    if (!enabled) {
      stopCamera();
    }
  }, [enabled, stopCamera]);

  // Stop camera immediately if page goes into background
  useLayoutEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        stopCamera();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    status,
    errorCode,
    startCamera,
    stopCamera,
  };
}
