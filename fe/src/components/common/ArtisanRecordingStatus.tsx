import React from 'react';
import { Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * Trạng thái bản ghi âm phỏng vấn nghệ nhân — TRUNG THỰC.
 * Chưa có file audio thật trong kho nội dung nên không giả lập phát âm.
 */
interface ArtisanRecordingStatusProps {
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

export const ArtisanRecordingStatus: React.FC<ArtisanRecordingStatusProps> = ({
  title,
  subtitle,
  compact = false,
}) => {
  const { t } = useTranslation();
  const resolvedTitle = title ?? t('recording.defaultTitle');
  const resolvedSubtitle = subtitle ?? t('recording.defaultSubtitle');

  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-xl border border-heritage-border bg-heritage-paper ${
        compact ? 'p-2.5' : 'p-3'
      }`}
      role="status"
      aria-label={resolvedTitle}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`flex items-center justify-center rounded-full bg-heritage-surface border border-heritage-border shrink-0 ${
            compact ? 'w-8 h-8' : 'w-10 h-10'
          }`}
        >
          <Volume2 className={`text-heritage-bronze ${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
        </div>
        <div className="leading-tight min-w-0">
          <span className="text-xs font-bold text-heritage-indigo block truncate">
            {resolvedTitle}
          </span>
          <span className="text-xs text-heritage-subtext block">{resolvedSubtitle}</span>
        </div>
      </div>

      {/* Waveform tĩnh chỉ mang tính biểu đạt trạng thái chờ số hóa */}
      <div className="flex items-end gap-1 shrink-0" aria-hidden="true">
        {[6, 12, 8, 16, 10, 14, 7].map((h, i) => (
          <div
            key={i}
            className="w-1 rounded-full bg-heritage-bronze/50"
            style={{ height: `${h}px` }}
          />
        ))}
      </div>
    </div>
  );
};
