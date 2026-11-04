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
    <div className="bg-[#FBF9F5] rounded-[8px] border border-[#e2e8f0] p-4 shadow-sm hover:shadow-md transition-shadow font-tahoma text-[13px]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                isActive
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              {isActive ? t('tourGuide.sessionActive') : t('tourGuide.sessionExpired')}
            </span>
            <span className="text-[12px] font-mono text-gray-500 font-bold">
              {session.groupCode}
            </span>
          </div>

          <h3 className="text-[15px] font-bold text-[#1A365D] line-clamp-1 mb-2">
            {session.tourName}
          </h3>

          <div className="grid grid-cols-2 gap-2 text-[12px] text-gray-600 mb-3">
            <div>
              <span className="text-gray-400">Khách:</span>{' '}
              <strong className="text-gray-800">{session.visitorCount} người</strong>
            </div>
            <div>
              <span className="text-gray-400">Ngôn ngữ:</span>{' '}
              <span className="uppercase font-semibold text-gray-700">{session.targetLanguage}</span>
            </div>
            <div className="col-span-2">
              <span className="text-gray-400">Hiệu lực đến:</span>{' '}
              <span className="text-gray-700">{formatExpiry(session.activeTo)}</span>
            </div>
          </div>
        </div>
      </div>

      {session.notes && (
        <div className="bg-white/80 p-2 rounded border border-gray-100 text-[12px] text-gray-600 mb-3 italic">
          "{session.notes}"
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-gray-200/80 pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-2.5 py-1 text-[12px] font-medium rounded border border-[#1677ff] text-[#1677ff] hover:bg-blue-50 transition-colors"
          >
            {copied ? 'Đã sao chép' : 'Sao chép link'}
          </button>
          {onViewQr && (
            <button
              type="button"
              onClick={() => onViewQr(session)}
              className="px-2.5 py-1 text-[12px] font-medium rounded bg-[#1A365D] text-white hover:bg-[#152c4d] transition-colors"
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
            className="text-[12px] text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
          >
            {completeMutation.isPending ? 'Đang đóng...' : t('tourGuide.completeSession')}
          </button>
        )}
      </div>
    </div>
  );
};
