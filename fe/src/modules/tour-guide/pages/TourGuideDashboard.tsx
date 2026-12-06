import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Plus, Compass, Users, Wallet, Award, ChevronRight, AlertCircle, RefreshCw, Check } from 'lucide-react';
import {
  useTourGuideProfile,
  useTourGuideStats,
  useActiveSessions,
  useAllSessions,
} from '../api/tour-guide-api';
import { useTourGuideStore } from '../stores/tour-guide-store';
import { GroupQrModal } from '../components/group-qr-modal';
import { SessionCard } from '../components/session-card';
import { GroupSession } from '../types';
import { HeritageModal } from '../../../components/ui/HeritageModal';

export const TourGuideDashboard: React.FC = () => {
  const { t } = useTranslation('portals');
  const { isCreateModalOpen, setCreateModalOpen, activeFilter, setActiveFilter } = useTourGuideStore();

  const { data: profile } = useTourGuideProfile();
  const { data: stats } = useTourGuideStats();
  const {
    data: activeSessions,
    isLoading: isLoadingActive,
    isError: isErrorActive,
    refetch: refetchActive,
  } = useActiveSessions();
  const {
    data: allSessions,
    isLoading: isLoadingAll,
    isError: isErrorAll,
    refetch: refetchAll,
  } = useAllSessions();

  const [previewSession, setPreviewSession] = useState<GroupSession | null>(null);
  const [previewQrUrl, setPreviewQrUrl] = useState<string>('');
  const [previewCopied, setPreviewCopied] = useState<boolean>(false);

  const displayedSessions = activeFilter === 'ACTIVE' ? activeSessions || [] : allSessions || [];
  const isLoading = activeFilter === 'ACTIVE' ? isLoadingActive : isLoadingAll;
  const isError = activeFilter === 'ACTIVE' ? isErrorActive : isErrorAll;

  const handleRetry = () => {
    if (activeFilter === 'ACTIVE') {
      void refetchActive();
    } else {
      void refetchAll();
    }
  };

  const handleOpenQrPreview = (session: GroupSession) => {
    setPreviewSession(session);
    setPreviewCopied(false);
    const link = `${window.location.origin}/g/${session.groupCode}`;
    QRCode.toDataURL(link, {
      width: 300,
      margin: 2,
      color: { dark: '#1A365D', light: '#FDFBF7' },
    })
      .then(setPreviewQrUrl)
      .catch(() => setPreviewQrUrl(''));
  };

  const handleCopyPreviewLink = async () => {
    if (!previewSession) return;
    const link = `${window.location.origin}/g/${previewSession.groupCode}`;
    if (!navigator.clipboard?.writeText) {
      toast.error(t('common.clipboardFallback'));
      return;
    }
    try {
      await navigator.clipboard.writeText(link);
      setPreviewCopied(true);
      toast.success(t('tourGuide.copySuccess'));
      window.setTimeout(() => setPreviewCopied(false), 2500);
    } catch {
      toast.error(t('common.clipboardFallback'));
    }
  };

  const formatCurrency = (val?: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);
  };

  return (
    <div className="min-h-screen bg-heritage-paper pb-16 font-sans text-sm">
      <div className="bg-heritage-paperWarm border-b border-heritage-border py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-heritage-subtext mb-1.5 font-medium">
              <Link to="/" className="hover:text-heritage-red transition-colors">
                {t('common.home')}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
              <span className="text-heritage-indigo font-bold">{t('tourGuide.breadcrumb')}</span>
            </nav>

            <h1 className="text-xl md:text-2xl font-heading font-bold text-heritage-indigo leading-tight">
              {t('tourGuide.dashboardTitle')}
            </h1>
            <p className="text-heritage-subtext text-xs md:text-sm mt-1">
              {t('tourGuide.dashboardSubtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper rounded-lg font-bold text-base transition-colors shrink-0 cursor-pointer min-h-[44px]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t('tourGuide.createSession')}</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-heritage-surfaceElevated p-4 rounded-xl border border-heritage-border shadow-heritage-card">
            <div className="flex items-center justify-between">
              <span className="text-heritage-subtext text-xs font-medium">{t('tourGuide.activeSessions')}</span>
              <div className="w-8 h-8 rounded-lg bg-heritage-indigo/10 text-heritage-indigo flex items-center justify-center">
                <Compass className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <div className="text-2xl font-bold text-heritage-indigo mt-1 leading-tight tabular-nums">
              {stats?.activeSessions ?? (activeSessions?.length || 0)}
            </div>
            <div className="text-xs text-heritage-subtext mt-2 pt-2 border-t border-heritage-border flex items-center justify-between">
              <span>{t('tourGuide.totalSessions')}:</span>
              <span className="font-semibold text-heritage-ink tabular-nums">{stats?.totalSessions ?? 0}</span>
            </div>
          </div>

          <div className="bg-heritage-surfaceElevated p-4 rounded-xl border border-heritage-border shadow-heritage-card">
            <div className="flex items-center justify-between">
              <span className="text-heritage-subtext text-xs font-medium">{t('tourGuide.totalVisitors')}</span>
              <div className="w-8 h-8 rounded-lg bg-heritage-celadon/10 text-heritage-celadon flex items-center justify-center">
                <Users className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <div className="text-2xl font-bold text-heritage-celadon mt-1 leading-tight tabular-nums">
              {stats?.totalVisitorsServed ?? 0}
            </div>
            <div className="text-xs text-heritage-subtext mt-2 pt-2 border-t border-heritage-border flex items-center justify-between gap-2">
              <span>{t('tourGuide.statusLabel')}</span>
              <span className="font-semibold text-heritage-ink">{t('tourGuide.guestsScanned')}</span>
            </div>
          </div>

          <div className="bg-heritage-surfaceElevated p-4 rounded-xl border border-heritage-border shadow-heritage-card">
            <div className="flex items-center justify-between">
              <span className="text-heritage-subtext text-xs font-medium">{t('tourGuide.availableBalance')}</span>
              <div className="w-8 h-8 rounded-lg bg-heritage-success/10 text-heritage-success flex items-center justify-center">
                <Wallet className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <div className="text-xl font-bold text-heritage-success mt-1 leading-tight tabular-nums">
              {formatCurrency(stats?.availableBalance)}
            </div>
            <div className="text-xs text-heritage-subtext mt-2 pt-2 border-t border-heritage-border flex items-center justify-between gap-2">
              <span>{t('tourGuide.pendingEscrow')}</span>
              <span className="font-semibold text-heritage-bronze tabular-nums">
                {formatCurrency(stats?.pendingCommissionBalance)}
              </span>
            </div>
          </div>

          <div className="bg-heritage-surfaceElevated p-4 rounded-xl border border-heritage-border shadow-heritage-card">
            <div className="flex items-center justify-between">
              <span className="text-heritage-subtext text-xs font-medium">{t('tourGuide.tier')}</span>
              <div className="w-8 h-8 rounded-lg bg-heritage-red/10 text-heritage-red flex items-center justify-center">
                <Award className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <div className="text-lg font-bold text-heritage-red mt-1 leading-tight">
              {profile?.tier || t('tourGuide.defaultTier')}
            </div>
            <div className="text-xs text-heritage-subtext mt-2 pt-2 border-t border-heritage-border flex items-center justify-between gap-2">
              <span>{t('tourGuide.referralCodeLabel')}</span>
              <span className="font-mono font-bold text-heritage-indigo">
                {profile?.referralCode || 'HDV-TRANHUONG'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4 border-b border-heritage-border pb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveFilter('ACTIVE')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeFilter === 'ACTIVE'
                  ? 'bg-heritage-indigo text-heritage-paper'
                  : 'bg-heritage-surfaceElevated text-heritage-indigo hover:bg-heritage-surface border border-heritage-border'
              }`}
            >
              {t('tourGuide.activeSessions')} ({activeSessions?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('ALL')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeFilter === 'ALL'
                  ? 'bg-heritage-indigo text-heritage-paper'
                  : 'bg-heritage-surfaceElevated text-heritage-indigo hover:bg-heritage-surface border border-heritage-border'
              }`}
            >
              {t('tourGuide.allGroups')} ({allSessions?.length || 0})
            </button>
          </div>
        </div>

        {isError && (
          <div
            role="alert"
            className="mb-5 p-4 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-heritage-danger"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold m-0">{t('tourGuide.offlineError')}</p>
                <p className="text-xs text-heritage-subtext m-0 mt-0.5">{t('common.offlineAlertDesc')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo font-semibold text-xs hover:bg-heritage-surface transition-colors cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('common.retry')}</span>
            </button>
          </div>
        )}

        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            <span className="sr-only">{t('tourGuide.loading')}</span>
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border p-4 h-56 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="h-5 w-32 bg-heritage-surface rounded" />
                  <div className="h-6 w-3/4 bg-heritage-surface rounded" />
                  <div className="h-16 w-full bg-heritage-paperWarm rounded" />
                </div>
                <div className="h-9 w-full bg-heritage-surface rounded" />
              </div>
            ))}
          </div>
        ) : displayedSessions.length === 0 ? (
          <div className="bg-heritage-surfaceElevated rounded-xl border border-dashed border-heritage-border py-16 px-4 text-center space-y-3">
            <p className="text-heritage-subtext text-sm">{t('tourGuide.empty')}</p>
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="px-5 py-2.5 bg-heritage-red text-heritage-paper rounded-lg text-sm font-bold hover:bg-heritage-hoverRed transition-colors cursor-pointer"
            >
              {t('tourGuide.createFirst')}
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

      <GroupQrModal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} />

      <HeritageModal
        isOpen={!!previewSession}
        onClose={() => setPreviewSession(null)}
        title={t('tourGuide.qrTitle')}
        subtitle={previewSession?.tourName}
        maxWidth="sm"
        showFooter={false}
      >
        <div className="py-3 text-center font-sans">
          {previewQrUrl && (
            <img
              src={previewQrUrl}
              alt={`${t('tourGuide.qrTitle')} ${previewSession?.groupCode || ''}`}
              className="w-56 h-56 mx-auto mb-3 rounded-lg border border-heritage-border"
            />
          )}
          <div className="text-base font-mono font-bold text-heritage-indigo mb-1">
            {previewSession?.groupCode}
          </div>
          <div className="text-xs text-heritage-subtext mb-4 tabular-nums">
            {t('tourGuide.validUntil')}{' '}
            {previewSession?.activeTo ? new Date(previewSession.activeTo).toLocaleString('vi-VN') : ''}
          </div>
          <div className="flex gap-2 justify-center flex-wrap">
            <button
              type="button"
              onClick={handleCopyPreviewLink}
              className="px-4 py-2 bg-heritage-indigo hover:bg-heritage-indigoInk text-heritage-paper rounded-lg text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              {previewCopied && <Check className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />}
              <span>{previewCopied ? t('tourGuide.copySuccess') : t('tourGuide.copyButton')}</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewSession(null)}
              className="px-4 py-2 border border-heritage-border text-heritage-indigo bg-heritage-surfaceElevated hover:bg-heritage-surface rounded-lg text-sm font-semibold transition-colors cursor-pointer"
            >
              {t('common.close')}
            </button>
          </div>
        </div>
      </HeritageModal>
    </div>
  );
};
