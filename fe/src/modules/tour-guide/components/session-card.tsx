import React, { useState } from 'react';
import QRCode from 'qrcode';
import { useTranslation } from 'react-i18next';
import { GroupSession } from '../types';
import { useCompleteGroupSession } from '../api/tour-guide-api';

interface SessionCardProps {
  session: GroupSession;
  onViewQr?: (session: GroupSession) => void;
}

export const SessionCard: React.FC<SessionCardProps> = ({ session, onViewQr }) => {
  const { t } = useTranslation();
  const completeMutation = useCompleteGroupSession();
  const [copied, setCopied] = useState(false);

  const isActive = session.status === 'ACTIVE' && new Date(session.activeTo).getTime() > Date.now();

  const handleCopy = () => {
    const url = `${window.location.origin}/g/${session.groupCode}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleComplete = () => {
    if (window.confirm(`Bạn có chắc chắn muốn kết thúc phiên đoàn "${session.tourName}" không?`)) {
      completeMutation.mutate(session.id);
    }
  };

  const formatExpiry = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')} - ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
    } catch {
      return isoString;
    }
  };

  return (
    <div className="bg-[#FBF9F5] rounded-[8px] border border-[#E5DCCB] p-4 shadow-2xs hover:shadow-xs transition-shadow font-tahoma text-[13px] flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between gap-3 mb-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                isActive
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              {isActive ? t('tourGuide.sessionActive') : t('tourGuide.sessionExpired')}
            </span>
            <span className="text-[12px] font-mono text-[#1A365D] font-bold bg-[#F0EAE1] px-1.5 py-0.5 rounded">
              {session.groupCode}
            </span>
          </div>
        </div>

        <h3 className="text-[15px] font-bold text-[#1A365D] line-clamp-2 mb-2 min-h-[40px] leading-snug">
          {session.tourName}
        </h3>

        <div className="grid grid-cols-2 gap-2 text-[12px] text-gray-600 mb-3 bg-white/70 p-2.5 rounded-[6px] border border-[#EAE3D2]">
          <div>
            <span className="text-gray-400">Khách:</span>{' '}
            <strong className="text-gray-800">{session.visitorCount} người</strong>
          </div>
          <div>
            <span className="text-gray-400">Ngôn ngữ:</span>{' '}
            <span className="uppercase font-semibold text-[#1A365D]">{session.targetLanguage}</span>
          </div>
          <div className="col-span-2 text-[11px] pt-1 border-t border-gray-100">
            <span className="text-gray-400">Hiệu lực đến:</span>{' '}
            <span className="text-gray-700 font-medium">{formatExpiry(session.activeTo)}</span>
          </div>
        </div>

        {session.notes && (
          <div className="bg-white/90 p-2.5 rounded-[6px] border border-[#EAE3D2] text-[12px] text-gray-600 mb-3 italic">
            "{session.notes}"
          </div>
        )}
      </div>

      {/* Footer chứa nút bấm cố định dưới đáy */}
      <div className="flex items-center justify-between gap-2 border-t border-[#E8DEC8] pt-3 mt-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-2.5 py-1 text-[12px] font-medium rounded-[6px] border border-[#1677ff] text-[#1677ff] hover:bg-blue-50 transition-colors cursor-pointer"
          >
            {copied ? 'Đã sao chép' : 'Sao chép link'}
          </button>
          {onViewQr && (
            <button
              type="button"
              onClick={() => onViewQr(session)}
              className="px-2.5 py-1 text-[12px] font-medium rounded-[6px] bg-[#1A365D] text-white hover:bg-[#152c4d] transition-colors cursor-pointer"
            >
              Thẻ QR
            </button>
          )}
        </div>

        {isActive && (
          <button
            type="button"
            onClick={handleComplete}
            disabled={completeMutation.isPending}
            className="text-[12px] text-[#C53030] hover:text-red-800 font-medium disabled:opacity-50 transition-colors cursor-pointer"
          >
            {completeMutation.isPending ? 'Đang đóng...' : t('tourGuide.completeSession')}
          </button>
        )}
      </div>
    </div>
  );
};
