import React, { useState } from 'react';
import QRCode from 'qrcode';
import { useTranslation } from 'react-i18next';
import {
  useTourGuideProfile,
  useTourGuideStats,
  useActiveSessions,
  useAllSessions
} from '../api/tour-guide-api';
import { useTourGuideStore } from '../stores/tour-guide-store';
import { GroupQrModal } from '../components/group-qr-modal';
import { SessionCard } from '../components/session-card';
import { GroupSession } from '../types';
import { HeritageModal } from '../../../components/ui/HeritageModal';

export const TourGuideDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { isCreateModalOpen, setCreateModalOpen, activeFilter, setActiveFilter } = useTourGuideStore();

  const { data: profile } = useTourGuideProfile();
  const { data: stats } = useTourGuideStats();
  const { data: activeSessions, isLoading: isLoadingActive } = useActiveSessions();
  const { data: allSessions, isLoading: isLoadingAll } = useAllSessions();

  const [previewSession, setPreviewSession] = useState<GroupSession | null>(null);
  const [previewQrUrl, setPreviewQrUrl] = useState<string>('');

  const displayedSessions = activeFilter === 'ACTIVE' ? (activeSessions || []) : (allSessions || []);
  const isLoading = activeFilter === 'ACTIVE' ? isLoadingActive : isLoadingAll;

  const handleOpenQrPreview = (session: GroupSession) => {
    setPreviewSession(session);
    const link = `${window.location.origin}/g/${session.groupCode}`;
    QRCode.toDataURL(link, {
      width: 300,
      margin: 2,
      color: { dark: '#1A365D', light: '#FFFFFF' }
    }).then(setPreviewQrUrl);
  };

  const formatCurrency = (val?: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] pb-16 font-tahoma text-[13px]">
      {/* Top Header */}
      <div className="bg-[#FBF9F5] border-b border-[#e2e8f0] py-6 px-4 sm:px-8 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold text-[#1A365D]">
              {t('tourGuide.dashboardTitle')}
            </h1>
            <p className="text-gray-600 text-[13px] mt-1">
              {t('tourGuide.dashboardSubtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center justify-center px-5 py-2.5 bg-[#1677ff] text-white rounded-[6px] font-medium text-[13px] shadow hover:bg-blue-600 transition-colors"
          >
            + {t('tourGuide.createSession')}
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 mt-6">
        {/* Stat Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-[8px] border border-gray-200 shadow-sm">
            <div className="text-gray-500 text-[12px]">{t('tourGuide.activeSessions')}</div>
            <div className="text-[24px] font-bold text-[#1677ff] mt-1">
              {stats?.activeSessions ?? (activeSessions?.length || 0)}
            </div>
            <div className="text-[11px] text-gray-400 mt-1">
              {t('tourGuide.totalSessions')}: {stats?.totalSessions ?? 0}
            </div>
          </div>

          <div className="bg-white p-4 rounded-[8px] border border-gray-200 shadow-sm">
            <div className="text-gray-500 text-[12px]">{t('tourGuide.totalVisitors')}</div>
            <div className="text-[24px] font-bold text-[#2C7A7B] mt-1">
              {stats?.totalVisitorsServed ?? 0}
            </div>
            <div className="text-[11px] text-gray-400 mt-1">Khách đoàn đã quét mã</div>
          </div>

          <div className="bg-white p-4 rounded-[8px] border border-gray-200 shadow-sm">
            <div className="text-gray-500 text-[12px]">{t('tourGuide.availableBalance')}</div>
            <div className="text-[20px] font-bold text-emerald-700 mt-1">
              {formatCurrency(stats?.availableBalance)}
            </div>
            <div className="text-[11px] text-amber-600 mt-1">
              Ký quỹ: {formatCurrency(stats?.pendingCommissionBalance)}
            </div>
          </div>

          <div className="bg-white p-4 rounded-[8px] border border-gray-200 shadow-sm">
            <div className="text-gray-500 text-[12px]">{t('tourGuide.tier')}</div>
            <div className="text-[18px] font-bold text-[#C53030] mt-1">
              {profile?.tier || 'BRONZE'}
            </div>
            <div className="text-[11px] text-gray-500 mt-1 font-mono">
              Mã: {profile?.referralCode || '...'}
            </div>
          </div>
        </div>

        {/* Filter Tabs & Session List Header */}
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveFilter('ACTIVE')}
              className={`px-3 py-1.5 rounded text-[13px] font-medium transition-colors ${
                activeFilter === 'ACTIVE'
                  ? 'bg-[#1A365D] text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {t('tourGuide.activeSessions')} ({activeSessions?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('ALL')}
              className={`px-3 py-1.5 rounded text-[13px] font-medium transition-colors ${
                activeFilter === 'ALL'
                  ? 'bg-[#1A365D] text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              Tất cả các đoàn ({allSessions?.length || 0})
            </button>
          </div>
        </div>

        {/* Sessions Grid */}
        {isLoading ? (
          <div className="py-16 text-center text-gray-500">Đang tải danh sách phiên đoàn...</div>
        ) : displayedSessions.length === 0 ? (
          <div className="bg-white rounded-[8px] border border-dashed border-gray-300 py-16 px-4 text-center">
            <div className="text-gray-400 text-[14px] mb-3">Chưa có phiên đoàn nào trong mục này.</div>
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="px-4 py-2 bg-[#1677ff] text-white rounded text-[13px] font-medium hover:bg-blue-600"
            >
              Tạo mã đoàn đầu tiên ngay
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedSessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                onViewQr={handleOpenQrPreview}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal Tạo Phiên Đoàn Mới */}
      <GroupQrModal
        isOpen={isCreateModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />

      {/* Modal Preview QR Code */}
      <HeritageModal
        isOpen={!!previewSession}
        onClose={() => setPreviewSession(null)}
        title={t('common.popupTitle')}
        subtitle={previewSession?.tourName}
        maxWidth="sm"
        showFooter={false}
      >
        <div className="py-3 text-center font-tahoma">
          {previewQrUrl && (
            <img src={previewQrUrl} alt="QR Code" className="w-56 h-56 mx-auto mb-3 rounded" />
          )}
          <div className="text-[15px] font-mono font-bold text-[#1A365D] mb-1">
            {previewSession?.groupCode}
          </div>
          <div className="text-[12px] text-gray-500 mb-4">
            Hiệu lực đến: {previewSession?.activeTo ? new Date(previewSession.activeTo).toLocaleString('vi-VN') : ''}
          </div>
          <div className="flex gap-2 justify-center">
            <button
              type="button"
              onClick={() => {
                if (previewSession) {
                  navigator.clipboard.writeText(`${window.location.origin}/g/${previewSession.groupCode}`);
                  alert('Đã sao chép liên kết đoàn');
                }
              }}
              className="px-3 py-1.5 bg-[#1677ff] text-white rounded text-[12px] font-medium"
            >
              Sao chép link
            </button>
            <button
              type="button"
              onClick={() => setPreviewSession(null)}
              className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded text-[12px]"
            >
              Đóng
            </button>
          </div>
        </div>
      </HeritageModal>
    </div>
  );
};
