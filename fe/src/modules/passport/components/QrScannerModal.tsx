import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, Upload, RefreshCw, AlertCircle, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import jsQR from 'jsqr';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { Button } from '../../../components/ui/Button';
import { extractPassportCode, decodeQrFromImageFile } from '../utils/qrPassportHelper';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (scannedCode: string) => void;
  initialTab?: 'camera' | 'upload';
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  initialTab = 'camera',
}) => {
  const { t } = useTranslation('discovery');
  const [activeTab, setActiveTab] = useState<'camera' | 'upload'>(initialTab);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isProcessingFile, setIsProcessingFile] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [detectedCode, setDetectedCode] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setDetectedCode(null);
      setFileError(null);
    }
  }, [isOpen, initialTab]);

  const stopCamera = useCallback(() => {
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const handleSuccessScan = useCallback(
    (code: string) => {
      setDetectedCode(code);
      stopCamera();

      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(100);
      }

      window.setTimeout(() => {
        onScanSuccess(code);
        onClose();
      }, 600);
    },
    [onClose, onScanSuccess, stopCamera]
  );

  const requestScanFrame = useCallback(() => {
    if (!videoRef.current || videoRef.current.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      animFrameIdRef.current = requestAnimationFrame(requestScanFrame);
      return;
    }

    const video = videoRef.current;
    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
    }
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (ctx && video.videoWidth > 0 && video.videoHeight > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, canvas.width, canvas.height, {
        inversionAttempts: 'attemptBoth',
      });

      if (code && code.data) {
        const passportCode = extractPassportCode(code.data);
        if (passportCode) {
          handleSuccessScan(passportCode);
          return;
        }
      }
    }

    animFrameIdRef.current = requestAnimationFrame(requestScanFrame);
  }, [handleSuccessScan]);

  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraError(null);
    setDetectedCode(null);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error(t('qrScanner.errUnsupported'));
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
        requestScanFrame();
      }
    } catch (err: unknown) {
      const errName = err instanceof Error ? err.name : '';
      let msg = t('qrScanner.errGeneric');
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        msg = t('qrScanner.errPermission');
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        msg = t('qrScanner.errNotFound');
      } else if (err instanceof Error && err.message) {
        msg = err.message;
      }
      setCameraError(msg);
    }
  }, [facingMode, requestScanFrame, stopCamera, t]);

  useEffect(() => {
    if (isOpen && activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab, facingMode, startCamera, stopCamera]);

  const processImageFile = useCallback(
    async (file: File) => {
      setIsProcessingFile(true);
      setFileError(null);
      try {
        const code = await decodeQrFromImageFile(file);
        handleSuccessScan(code);
      } catch (err: unknown) {
        setFileError(err instanceof Error ? err.message : t('qrScanner.errDecode'));
      } finally {
        setIsProcessingFile(false);
      }
    },
    [handleSuccessScan, t]
  );

  useEffect(() => {
    if (!isOpen) return;

    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i += 1) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            processImageFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [isOpen, processImageFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={handleClose}
      title={t('qrScanner.title')}
      subtitle={t('qrScanner.subtitle')}
      maxWidth="lg"
    >
      <div className="space-y-4">
        {/* Tab Selection */}
        <div className="flex border border-heritage-border rounded-lg overflow-hidden bg-heritage-surface text-[13px] font-sans">
          <button
            type="button"
            onClick={() => setActiveTab('camera')}
            className={`flex-1 py-2.5 px-4 flex items-center justify-center gap-2 font-bold transition-colors cursor-pointer ${
              activeTab === 'camera'
                ? 'bg-heritage-surfaceElevated text-heritage-indigo border-b-2 border-heritage-red'
                : 'text-heritage-subtext hover:text-heritage-indigo'
            }`}
          >
            <Camera className="w-4 h-4 text-heritage-red" aria-hidden="true" />
            <span>{t('qrScanner.tabCamera')}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`flex-1 py-2.5 px-4 flex items-center justify-center gap-2 font-bold transition-colors cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-heritage-surfaceElevated text-heritage-indigo border-b-2 border-heritage-red'
                : 'text-heritage-subtext hover:text-heritage-indigo'
            }`}
          >
            <Upload className="w-4 h-4 text-heritage-red" aria-hidden="true" />
            <span>{t('qrScanner.tabUpload')}</span>
          </button>
        </div>

        {/* TAB 1: CAMERA SCANNER */}
        {activeTab === 'camera' && (
          <div className="space-y-3">
            <div className="relative aspect-square max-w-[360px] mx-auto bg-heritage-inkDark rounded-xl overflow-hidden flex items-center justify-center border-2 border-heritage-border">
              <video
                ref={videoRef}
                poster="/images/heritage/fallback/heritage-category-fallbacks.svg"
                aria-label={t('qrScanner.tabCamera')}
                className="w-full h-full object-cover"
                playsInline
                muted
              />

              {!cameraError && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="relative w-56 h-56 border-2 border-dashed border-heritage-paper/60 flex items-center justify-center">
                    <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-heritage-danger" />
                    <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-heritage-danger" />
                    <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-heritage-danger" />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-heritage-danger" />
                    <div className="absolute left-2 right-2 h-0.5 bg-heritage-danger" />
                  </div>
                </div>
              )}

              {detectedCode && (
                <div className="absolute inset-0 bg-heritage-indigoDeep/90 flex flex-col items-center justify-center text-heritage-paper p-4 text-center">
                  <CheckCircle2 className="w-12 h-12 text-heritage-goldLight mb-2" aria-hidden="true" />
                  <span className="text-xs text-heritage-goldLight font-bold">
                    {t('qrScanner.detectedTitle')}
                  </span>
                  <span className="text-lg font-mono font-bold text-heritage-paper mt-1">
                    {detectedCode}
                  </span>
                  <span className="text-xs text-heritage-paper/85 mt-2">
                    {t('qrScanner.detectedLoading')}
                  </span>
                </div>
              )}

              {cameraError && (
                <div className="absolute inset-0 bg-heritage-inkDark/95 p-6 flex flex-col items-center justify-center text-center text-heritage-paper space-y-3">
                  <AlertCircle className="w-10 h-10 text-heritage-danger" aria-hidden="true" />
                  <p className="text-xs text-heritage-paper/90 max-w-xs leading-relaxed">{cameraError}</p>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="px-3.5 py-1.5 bg-heritage-surfaceElevated text-heritage-inkDark rounded-lg text-xs font-bold hover:bg-heritage-surface flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('qrScanner.retryCamera')}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-heritage-subtext px-1">
              <span>{t('qrScanner.cameraGuide')}</span>
              <button
                type="button"
                onClick={() => setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))}
                className="px-2.5 py-1 bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border rounded text-heritage-indigo font-bold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                <span>
                  {t('qrScanner.switchCamera', {
                    mode: facingMode === 'environment' ? t('qrScanner.modeBack') : t('qrScanner.modeFront'),
                  })}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: UPLOAD QR IMAGE */}
        {activeTab === 'upload' && (
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="w-full cursor-pointer border-2 border-dashed border-heritage-border hover:border-heritage-indigo hover:bg-heritage-surface/50 transition-colors rounded-xl p-8 text-center bg-heritage-surfaceElevated space-y-3 block"
            >
              <div className="w-14 h-14 bg-heritage-indigo/5 text-heritage-indigo rounded-full flex items-center justify-center mx-auto">
                {isProcessingFile ? (
                  <div className="w-6 h-6 border-2 border-heritage-indigo border-t-transparent rounded-full motion-safe:animate-spin" />
                ) : (
                  <ImageIcon className="w-7 h-7 text-heritage-red" aria-hidden="true" />
                )}
              </div>

              <div>
                <h4 className="text-sm font-bold text-heritage-indigo">{t('qrScanner.uploadHeading')}</h4>
                <p className="text-xs text-heritage-subtext mt-1">{t('qrScanner.uploadHelper')}</p>
              </div>
            </button>

            {fileError && (
              <div
                role="alert"
                className="p-3 bg-heritage-dangerTint border border-heritage-dangerBorder rounded-lg text-heritage-danger text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{fileError}</span>
              </div>
            )}

            {detectedCode && (
              <div
                role="status"
                className="p-3 bg-heritage-success/10 border border-heritage-success/30 rounded-lg text-heritage-success text-xs flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('qrScanner.uploadFound', { code: detectedCode })}</span>
              </div>
            )}
          </div>
        )}

        <div className="pt-3 flex items-center justify-end border-t border-heritage-border">
          <Button variant="secondary" size="lg" onClick={handleClose} className="text-base font-semibold">
            {t('common.button.cancel', { ns: 'translation' })}
          </Button>
        </div>
      </div>
    </HeritageModal>
  );
};
