import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePublicGroupSession } from '../api/tour-guide-api';

export const PublicGroupLanding: React.FC = () => {
  const { groupCode } = useParams<{ groupCode: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const { data: session, isLoading, isError } = usePublicGroupSession(groupCode || '');

  // 1. Tự động lưu Cookie / LocalStorage gắn định danh HDV trong 30 ngày (Omnichannel Attribution)
  useEffect(() => {
    if (session && session.active) {
      if (session.referralCode) {
        localStorage.setItem('disan360_guide_ref', session.referralCode);
      }
      if (session.groupCode) {
        localStorage.setItem('disan360_group_session', session.groupCode);
      }
      // Đặt ngày hết hạn 30 ngày
      const expiry = Date.now() + 30 * 24 * 60 * 60 * 1000;
      localStorage.setItem('disan360_attribution_expiry', String(expiry));

      // Tự động chuyển ngôn ngữ phù hợp với đoàn nếu có
      if (session.targetLanguage && ['vi', 'en', 'ja', 'ko', 'fr', 'zh'].includes(session.targetLanguage)) {
        i18n.changeLanguage(session.targetLanguage);
      }
    }
  }, [session, i18n]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FBF9F5] flex items-center justify-center font-tahoma text-gray-500">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#1A365D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[14px]">Đang kết nối phiên dẫn đoàn di sản...</p>
        </div>
      </div>
    );
  }

  if (isError || !session) {
    return (
      <div className="min-h-screen bg-[#FBF9F5] flex items-center justify-center px-4 font-tahoma">
        <div className="max-w-md w-full bg-white p-8 rounded-[8px] border border-gray-200 text-center shadow-sm">
          <div className="w-12 h-12 bg-red-100 text-[#C53030] rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl">
            !
          </div>
          <h2 className="text-[18px] font-bold text-[#1A365D] mb-2">
            Không tìm thấy phiên đoàn
          </h2>
          <p className="text-[13px] text-gray-600 mb-6">
            Mã đoàn "{groupCode}" không tồn tại hoặc đã hết thời gian hiệu lực.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="w-full py-2.5 bg-[#1A365D] text-white rounded font-medium text-[13px] hover:bg-[#152c4d]"
          >
            Khám phá Chợ Di Sản
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF9F5] font-tahoma py-12 px-4 sm:px-6 flex items-center justify-center">
      <div className="max-w-xl w-full bg-white rounded-[12px] border border-[#e2e8f0] shadow-md overflow-hidden">
        {/* Banner trang trọng Đông Dương */}
        <div className="bg-[#1A365D] text-white p-6 sm:p-8 text-center relative">
          <span className="inline-block px-3 py-1 bg-[#C53030] text-white text-[11px] font-bold tracking-wider uppercase rounded-full mb-3">
            DiSan360 Verified Tour
          </span>
          <h1 className="text-[20px] sm:text-[24px] font-bold leading-snug">
            {t('tourGuide.welcomeGuest')}
          </h1>
          <p className="text-blue-100 text-[13px] mt-2">
            {t('tourGuide.guestSubtitle')}
          </p>
        </div>

        {/* Nội dung thông tin đoàn */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="bg-[#FBF9F5] p-4 rounded-[8px] border border-amber-200/80">
            <div className="text-[11px] text-amber-800 font-bold uppercase tracking-wider mb-1">
              {session.active ? 'ĐOÀN ĐANG HOẠT ĐỘNG' : 'ĐOÀN ĐÃ KẾT THÚC'}
            </div>
            <div className="text-[17px] font-bold text-[#1A365D] mb-2">
              {session.tourName}
            </div>

            {session.guideName && (
              <div className="text-[13px] text-gray-700 flex items-center gap-2">
                <span className="text-gray-500">{t('tourGuide.guideLabel')}:</span>
                <strong className="text-[#1A365D] font-semibold">{session.guideName}</strong>
              </div>
            )}
          </div>

          {session.notes && (
            <div className="text-[13px] text-gray-600 border-l-4 border-[#2C7A7B] pl-3 py-1 italic bg-teal-50/40">
              "{session.notes}"
            </div>
          )}

          <div className="border-t border-gray-100 pt-4">
            <p className="text-[12px] text-gray-500 text-center mb-6">
              Mọi tác phẩm di sản bạn đặt mua trong chuyến đi này đều được bảo chứng nguồn gốc bởi Hộ chiếu số Blockchain và chính sách Ký quỹ Escrow 7 ngày.
            </p>

            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="w-full py-3.5 bg-[#C53030] text-white rounded-[6px] font-bold text-[14px] shadow hover:bg-[#a72828] transition-colors tracking-wide flex items-center justify-center gap-2"
            >
              {t('tourGuide.exploreCraft')} &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
