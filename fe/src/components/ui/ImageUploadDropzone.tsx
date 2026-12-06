import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, X, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { compressImageClientSide } from '../../utils/imageCompressor';
import { useMediaLifecycle } from '../../hooks/useMediaLifecycle';

export interface ImageUploadDropzoneProps {
  onFileReady: (compressedFile: File) => void;
  previewUrl?: string;
  onClearPreview?: () => void;
  isUploading?: boolean;
  uploadPercent?: number | null;
  label?: string;
  helperText?: string;
}

export const ImageUploadDropzone: React.FC<ImageUploadDropzoneProps> = ({
  onFileReady,
  previewUrl,
  onClearPreview,
  isUploading = false,
  uploadPercent = null,
  label,
  helperText,
}) => {
  const { t } = useTranslation();
  const [compressing, setCompressing] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(previewUrl || null);
  const [fileStats, setFileStats] = useState<{ originalSize: string; compressedSize: string } | null>(
    null
  );

  const { createManagedUrl, revokeUrl } = useMediaLifecycle();

  const resolvedLabel = label ?? t('upload.defaultLabel');
  const resolvedHelper = helperText ?? t('upload.defaultHelper');
  const clickPhrase = t('upload.clickToSelect');

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      setCompressing(true);
      const originalSizeStr = formatSize(file.size);
      const compressed = await compressImageClientSide(file, 1.5, 1920);
      const compressedSizeStr = formatSize(compressed.size);

      setFileStats({
        originalSize: originalSizeStr,
        compressedSize: compressedSizeStr,
      });

      if (localPreview) {
        revokeUrl(localPreview);
      }

      const preview = createManagedUrl(compressed);
      setLocalPreview(preview);
      onFileReady(compressed);
    } catch (err: unknown) {
      console.error('Image compression error:', err);
      onFileReady(file);
    } finally {
      setCompressing(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
    },
    maxFiles: 1,
    multiple: false,
    disabled: isUploading || compressing,
    onDrop: handleDrop,
  });

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (localPreview) {
      revokeUrl(localPreview);
    }
    setLocalPreview(null);
    setFileStats(null);
    if (onClearPreview) onClearPreview();
  };

  const currentPreview = previewUrl || localPreview;
  const clampedPercent = uploadPercent !== null ? Math.min(100, Math.max(0, uploadPercent)) : 0;

  return (
    <div className="w-full space-y-2">
      {resolvedLabel && (
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-heritage-indigo">
          <span>{resolvedLabel}</span>
          {fileStats && (
            <span className="text-xs text-heritage-celadon font-medium flex items-center gap-1 tabular-nums">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t('upload.optimized')}</span>
              <span>{fileStats.originalSize}</span>
              <ArrowRight className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{fileStats.compressedSize}</span>
            </span>
          )}
        </div>
      )}

      {currentPreview ? (
        <div className="relative rounded-xl overflow-hidden border border-heritage-border bg-heritage-paperWarm p-2">
          <div className="relative w-full h-48 sm:h-56 rounded-lg overflow-hidden bg-heritage-inkDark flex items-center justify-center">
            <img
              src={currentPreview}
              alt={t('upload.previewAlt')}
              className="w-full h-full object-contain"
            />

            {isUploading && (
              <div className="absolute inset-0 bg-heritage-indigo/90 flex flex-col items-center justify-center text-heritage-paper gap-2 p-4">
                <Loader2 className="w-8 h-8 animate-spin text-heritage-goldLight" aria-hidden="true" />
                <span className="text-xs font-bold tabular-nums">
                  {t('upload.uploading')}
                  {uploadPercent !== null ? ` (${uploadPercent}%)` : '…'}
                </span>
                {uploadPercent !== null && (
                  <div className="w-48 bg-heritage-paper/20 h-1.5 rounded-full overflow-hidden mt-1">
                    <div
                      className="bg-heritage-gold h-full w-full origin-left transition-transform duration-200"
                      style={{ transform: `scaleX(${clampedPercent / 100})` }}
                    />
                  </div>
                )}
              </div>
            )}

            {!isUploading && (
              <button
                type="button"
                onClick={handleRemove}
                aria-label={t('upload.removeTooltip')}
                title={t('upload.removeTooltip')}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-heritage-red text-heritage-paper hover:bg-heritage-hoverRed transition-colors cursor-pointer active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`relative border-2 border-dashed rounded-xl p-7 text-center cursor-pointer transition-[background-color,border-color] duration-200 ${
            isDragActive
              ? 'border-heritage-bronze bg-heritage-bronze/10'
              : 'border-heritage-border hover:border-heritage-red bg-heritage-paperWarm hover:bg-heritage-surfaceElevated'
          }`}
        >
          <input {...getInputProps()} />

          <div className="flex flex-col items-center justify-center gap-2.5">
            <div className="w-14 h-14 rounded-xl bg-heritage-surface flex items-center justify-center text-heritage-indigo border border-heritage-border">
              {compressing ? (
                <Loader2 className="w-6 h-6 animate-spin text-heritage-red" aria-hidden="true" />
              ) : (
                <UploadCloud className="w-7 h-7 text-heritage-indigo" aria-hidden="true" />
              )}
            </div>

            <div className="space-y-1">
              <p className="text-sm font-semibold text-heritage-indigo">
                {compressing ? (
                  t('upload.compressing')
                ) : resolvedHelper.includes(clickPhrase) ? (
                  <>
                    {resolvedHelper.split(clickPhrase)[0]}
                    <span className="text-heritage-red underline underline-offset-2 hover:text-heritage-hoverRed">
                      {clickPhrase}
                    </span>
                    {resolvedHelper.split(clickPhrase)[1]}
                  </>
                ) : (
                  resolvedHelper
                )}
              </p>
              <p className="text-xs text-heritage-subtext">{t('upload.formatHint')}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
