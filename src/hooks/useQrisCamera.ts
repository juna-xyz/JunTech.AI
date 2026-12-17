import { useCallback, useEffect, useRef, useState } from 'react';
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const isDecodingRef = useRef(false);
  const onDetectRef = useRef(onDetect);
  onDetectRef.current = onDetect;

  const [status, setStatus] = useState<CameraStatus>('idle');
  const [errorCode, setErrorCode] = useState<CameraErrorCode | null>(null);

  const stopCamera = useCallback(() => {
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

    isDecodingRef.current = false;
    setStatus('idle');
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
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

    setStatus('starting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });

      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setStatus('idle');
        return;
      }

      video.srcObject = stream;
      await video.play();

      if (!canvasRef.current) {
        canvasRef.current = document.createElement('canvas');
      }

      setStatus('scanning');

      timerRef.current = window.setInterval(async () => {
        if (isDecodingRef.current || !videoRef.current || !canvasRef.current) return;
        isDecodingRef.current = true;
        try {
          const decoded = await decodeQrFromVideoFrame(videoRef.current, canvasRef.current);
          if (decoded) {
            stopCamera();
            onDetectRef.current(decoded);
          }
        } catch {
          // Ignore single-frame decode failure and keep scanning
        } finally {
          isDecodingRef.current = false;
        }
      }, 220);
    } catch (err) {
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
  }, [stopCamera]);

  // Stop camera immediately if tab switches away from camera mode
  useEffect(() => {
    if (!enabled) {
      stopCamera();
    }
  }, [enabled, stopCamera]);

  // Stop camera immediately if page goes into background
  useEffect(() => {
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
