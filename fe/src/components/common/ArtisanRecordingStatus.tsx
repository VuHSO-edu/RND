import React from 'react';
import { Volume2 } from 'lucide-react';

/**
 * Trạng thái bản ghi âm phỏng vấn nghệ nhân — TRUNG THỰC.
 *
 * Chưa có file audio thật trong kho nội dung (chờ giọng nghệ nhân được thu & số hóa),
 * vì vậy widget này KHÔNG giả lập phát âm: không có nút play/pause, không animate
 * waveform như đang phát. Hiển thị rõ ràng trạng thái "đang được số hóa".
 */
interface ArtisanRecordingStatusProps {
  /** Tiêu đề hiển thị (vd: "Thu âm phỏng vấn nghệ nhân"). */
  title?: string;
  /** Ghi chú trạng thái trung thực. */
  subtitle?: string;
  compact?: boolean;
}

export const ArtisanRecordingStatus: React.FC<ArtisanRecordingStatusProps> = ({
  title = 'Thu âm phỏng vấn nghệ nhân',
  subtitle = 'Bản ghi âm đang được số hóa · sẽ bổ sung khi sẵn sàng',
  compact = false,
}) => (
  <div
    className={`flex items-center justify-between gap-4 rounded-xl border border-heritage-border bg-heritage-paper ${
      compact ? 'p-2.5' : 'p-3'
    }`}
    role="status"
    aria-label={title}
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
        <span className="text-xs font-bold text-heritage-indigo block truncate">{title}</span>
        <span className="text-xs text-heritage-subtext block">{subtitle}</span>
      </div>
    </div>

    {/* Waveform tĩnh, chỉ trang trí — không animate, không giả lập "đang phát" */}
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
