import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { useTranslation } from 'react-i18next';
import { Plus, Compass, Users, Wallet, Award, ChevronRight } from 'lucide-react';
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
      {/* Top Header - Đồng bộ max-w-7xl với MainLayout */}
      <div className="bg-[#FBF9F5] border-b border-[#E8DEC8] py-5 px-4 sm:px-6 lg:px-8 shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            {/* Breadcrumb Neo-Heritage */}
            <nav className="flex items-center gap-1.5 text-[11px] text-[#5C5346] mb-1.5 font-medium">
              <Link to="/" className="hover:text-[#8B1E1E] transition-colors">
                Trang chủ
              </Link>
              <ChevronRight className="w-3 h-3 text-[#B7791F]" />
              <span className="text-[#1A365D] font-bold">
                Bàn làm việc Hướng dẫn viên
              </span>
            </nav>

            <h1 className="text-[20px] md:text-[22px] font-bold text-[#1A365D] leading-tight">
              {t('tourGuide.dashboardTitle')}
            </h1>
            <p className="text-[#5C5346] text-[12px] md:text-[13px] mt-1">
              {t('tourGuide.dashboardSubtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1677ff] hover:bg-blue-600 text-white rounded-[8px] font-medium text-[13px] shadow-xs transition-colors shrink-0 cursor-pointer h-[38px]"
          >
            <Plus className="w-4 h-4" />
            <span>{t('tourGuide.createSession')}</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Stat Cards Grid - 4 KPI đồng trục */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Card 1: Phiên đang hoạt động */}
          <div className="bg-white p-4 rounded-[8px] border border-[#E5DCCB] shadow-2xs hover:shadow-xs transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-gray-500 text-[12px] font-medium">{t('tourGuide.activeSessions')}</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1677ff] flex items-center justify-center">
                <Compass className="w-4 h-4" />
              </div>
            </div>
            <div className="text-[24px] font-bold text-[#1677ff] mt-1 leading-tight">
              {stats?.activeSessions ?? (activeSessions?.length || 0)}
            </div>
            <div className="text-[11px] text-gray-500 mt-2 pt-2 border-t border-gray-100 flex items-center justify-between">
              <span>{t('tourGuide.totalSessions')}:</span>
              <span className="font-semibold text-gray-700">{stats?.totalSessions ?? 0}</span>
            </div>
          </div>

          {/* Card 2: Du khách đã phục vụ */}
          <div className="bg-white p-4 rounded-[8px] border border-[#E5DCCB] shadow-2xs hover:shadow-xs transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-gray-500 text-[12px] font-medium">{t('tourGuide.totalVisitors')}</span>
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#2C7A7B] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-[24px] font-bold text-[#2C7A7B] mt-1 leading-tight">
              {stats?.totalVisitorsServed ?? 0}
            </div>
            <div className="text-[11px] text-gray-500 mt-2 pt-2 border-t border-gray-100 flex items-center justify-between">
              <span>Trạng thái:</span>
              <span className="font-semibold text-gray-700">Khách đoàn đã quét mã</span>
            </div>
          </div>

          {/* Card 3: Số dư khả dụng & Ký quỹ */}
          <div className="bg-white p-4 rounded-[8px] border border-[#E5DCCB] shadow-2xs hover:shadow-xs transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-gray-500 text-[12px] font-medium">{t('tourGuide.availableBalance')}</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="text-[20px] font-bold text-emerald-700 mt-1 leading-tight">
              {formatCurrency(stats?.availableBalance)}
            </div>
            <div className="text-[11px] text-gray-500 mt-2 pt-2 border-t border-gray-100 flex items-center justify-between">
              <span>Ký quỹ chờ duyệt:</span>
              <span className="font-semibold text-amber-700">{formatCurrency(stats?.pendingCommissionBalance)}</span>
            </div>
          </div>

          {/* Card 4: Hạng HDV & Mã giới thiệu */}
          <div className="bg-white p-4 rounded-[8px] border border-[#E5DCCB] shadow-2xs hover:shadow-xs transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-gray-500 text-[12px] font-medium">{t('tourGuide.tier')}</span>
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-[#C53030] flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="text-[18px] font-bold text-[#C53030] mt-1 leading-tight tracking-wide">
              {profile?.tier || 'GOLD'}
            </div>
            <div className="text-[11px] text-gray-500 mt-2 pt-2 border-t border-gray-100 flex items-center justify-between font-mono">
              <span>Mã định danh:</span>
              <span className="font-bold text-[#1A365D]">{profile?.referralCode || 'HDV-TRANHUONG'}</span>
            </div>
          </div>
        </div>

        {/* Filter Tabs & Session List Header */}
        <div className="flex items-center justify-between mb-4 border-b border-[#E2E8F0] pb-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveFilter('ACTIVE')}
              className={`px-3.5 py-1.5 rounded-[6px] text-[13px] font-medium transition-all cursor-pointer ${
                activeFilter === 'ACTIVE'
                  ? 'bg-[#1A365D] text-white shadow-xs'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {t('tourGuide.activeSessions')} ({activeSessions?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('ALL')}
              className={`px-3.5 py-1.5 rounded-[6px] text-[13px] font-medium transition-all cursor-pointer ${
                activeFilter === 'ALL'
                  ? 'bg-[#1A365D] text-white shadow-xs'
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
          <div className="bg-white rounded-[8px] border border-dashed border-[#E5DCCB] py-16 px-4 text-center">
            <div className="text-gray-400 text-[14px] mb-3">Chưa có phiên đoàn nào trong mục này.</div>
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="px-4 py-2 bg-[#1677ff] text-white rounded-[8px] text-[13px] font-medium hover:bg-blue-600 transition-colors cursor-pointer"
            >
              Tạo mã đoàn đầu tiên ngay
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
              className="px-3.5 py-1.5 bg-[#1677ff] text-white rounded-[6px] text-[12px] font-medium hover:bg-blue-600 transition-colors cursor-pointer"
            >
              Sao chép link
            </button>
            <button
              type="button"
              onClick={() => setPreviewSession(null)}
              className="px-3.5 py-1.5 border border-gray-300 text-gray-700 rounded-[6px] text-[12px] hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      </HeritageModal>
    </div>
  );
};
