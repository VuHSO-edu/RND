import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Plus,
  Search,
  UserCheck,
  UserX,
  Printer,
  Shield,
  RefreshCw,
  PackageCheck,
  Award,
  Phone,
  Clock,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { villageAdminApi, ArtisanItem, VillageStats } from '../../../services/villageAdminApi';
import { useAuthStore } from '../../../stores/useAuthStore';
import { apiClient } from '../../../services/apiClient';
import { BatchManagementModal } from '../../passport/components/BatchManagementModal';
import { HeritagePageHeader } from '../../../components/ui/HeritagePageHeader';
import { HeritageStepGuide } from '../../../components/ui/HeritageStepGuide';
import { HeritageModal } from '../../../components/ui/HeritageModal';

interface VillageProductItem {
  id: number;
  name: string;
  skuCode: string;
  price?: number;
}

interface ProxyArtisanResult {
  activationCode?: string;
  fullName?: string;
  title?: string;
}

interface ApiEnvelope<T> {
  data?: T;
}

function unwrapData<T>(res: unknown): T {
  if (typeof res === 'object' && res !== null && 'data' in res) {
    const env = res as ApiEnvelope<T>;
    if (env.data !== undefined) return env.data;
  }
  return res as T;
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === 'string' && msg) return msg;
  }
  return fallback;
}

export const VillageDashboardPage: React.FC = () => {
  const { t } = useTranslation('portals');
  const { user } = useAuthStore();

  const [stats, setStats] = useState<VillageStats | null>(null);
  const [artisans, setArtisans] = useState<ArtisanItem[]>([]);
  const [productsList, setProductsList] = useState<VillageProductItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [keyword, setKeyword] = useState<string>('');
  const [debouncedKeyword, setDebouncedKeyword] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'APPROVED' | 'PENDING'>('ALL');

  const [isProxyModalOpen, setIsProxyModalOpen] = useState(false);
  const [proxyModalError, setProxyModalError] = useState<string | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewModalError, setReviewModalError] = useState<string | null>(null);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [selectedArtisan, setSelectedArtisan] = useState<ArtisanItem | null>(null);
  const [reviewAction, setReviewAction] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [rejectionReason, setRejectionReason] = useState('');
  const [createdProxyResult, setCreatedProxyResult] = useState<ProxyArtisanResult | null>(null);
  const [isSubmittingProxy, setIsSubmittingProxy] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const [proxyName, setProxyName] = useState('');
  const [proxyTitle, setProxyTitle] = useState('Nghệ nhân Ưu tú');
  const [proxyExperience, setProxyExperience] = useState(30);
  const [proxyAddress, setProxyAddress] = useState('');
  const [proxySkills, setProxySkills] = useState('');
  const [proxyPhone, setProxyPhone] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedKeyword(keyword);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [keyword]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const statsRes = await villageAdminApi.getStatistics(user?.villageId);
      setStats(unwrapData<VillageStats>(statsRes));

      const artisansRes = await villageAdminApi.getArtisans(user?.villageId);
      const artisanList = unwrapData<ArtisanItem[]>(artisansRes);
      setArtisans(Array.isArray(artisanList) ? artisanList : []);

      const prodRes = await apiClient.get('/products');
      const prods = unwrapData<Array<{ id: number; name: string; skuCode?: string; price?: number }>>(prodRes);
      if (Array.isArray(prods)) {
        setProductsList(
          prods.map((p) => ({
            id: p.id,
            name: p.name,
            skuCode: p.skuCode || '',
            price: p.price,
          }))
        );
      }
    } catch (err: unknown) {
      setLoadError(getErrorMessage(err, t('common.offlineAlertTitle')));
    } finally {
      setIsLoading(false);
    }
  }, [user?.villageId, t]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredArtisans = artisans.filter((a) => {
    const kw = debouncedKeyword.toLowerCase();
    const matchKeyword =
      !kw ||
      a.user?.fullName?.toLowerCase().includes(kw) ||
      a.title?.toLowerCase().includes(kw) ||
      a.workshopAddress?.toLowerCase().includes(kw);

    if (statusFilter === 'ALL') return matchKeyword;
    if (statusFilter === 'APPROVED') {
      return (
        matchKeyword && (a.verificationStatus === 'APPROVED' || a.verificationStatus === 'VERIFIED')
      );
    }
    if (statusFilter === 'PENDING') {
      return matchKeyword && a.verificationStatus === 'PENDING';
    }
    return matchKeyword;
  });

  const handleOpenReview = (artisan: ArtisanItem, action: 'APPROVED' | 'REJECTED') => {
    setSelectedArtisan(artisan);
    setReviewAction(action);
    setRejectionReason('');
    setReviewModalError(null);
    setIsReviewModalOpen(true);
  };

  const handleConfirmReview = async () => {
    if (!selectedArtisan) return;
    setReviewModalError(null);
    if (reviewAction === 'REJECTED' && !rejectionReason.trim()) {
      setReviewModalError(t('villageDashboard.reviewModal.rejectReasonRequired'));
      return;
    }

    setIsSubmittingReview(true);
    try {
      await villageAdminApi.reviewArtisan(selectedArtisan.id, reviewAction, rejectionReason.trim());
      setIsReviewModalOpen(false);
      toast.success(
        reviewAction === 'APPROVED'
          ? t('villageDashboard.reviewModal.approveSuccess')
          : t('villageDashboard.reviewModal.rejectSuccess')
      );
      void loadData();
    } catch (err: unknown) {
      setReviewModalError(getErrorMessage(err, t('villageDashboard.reviewModal.reviewError')));
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleCreateProxy = async () => {
    setProxyModalError(null);
    if (!proxyName.trim() || !proxyAddress.trim()) {
      setProxyModalError(t('villageDashboard.proxyModal.missingRequired'));
      return;
    }

    setIsSubmittingProxy(true);
    try {
      const res = await villageAdminApi.createProxyArtisan({
        fullName: proxyName.trim(),
        title: proxyTitle.trim(),
        experienceYears: Number(proxyExperience),
        workshopAddress: proxyAddress.trim(),
        specialtySkills: proxySkills.trim(),
        phone: proxyPhone.trim() || undefined,
        villageId: user?.villageId,
      });
      setCreatedProxyResult(unwrapData<ProxyArtisanResult>(res));
      setProxyName('');
      setProxyAddress('');
      setProxySkills('');
      setProxyPhone('');
      void loadData();
    } catch (err: unknown) {
      setProxyModalError(getErrorMessage(err, t('villageDashboard.proxyModal.createError')));
    } finally {
      setIsSubmittingProxy(false);
    }
  };

  const isProxyDirty = Boolean(
    !createdProxyResult && (proxyName.trim() || proxyAddress.trim() || proxySkills.trim() || proxyPhone.trim())
  );
  const isReviewDirty = reviewAction === 'REJECTED' && Boolean(rejectionReason.trim());

  const titlePresetsRaw = t('villageDashboard.proxyModal.titlePresets', { returnObjects: true });
  const titlePresets = Array.isArray(titlePresetsRaw) ? (titlePresetsRaw as string[]) : [];

  const rejectPresetsRaw = t('villageDashboard.reviewModal.rejectPresets', { returnObjects: true });
  const rejectPresets = Array.isArray(rejectPresetsRaw) ? (rejectPresetsRaw as string[]) : [];

  const inputClass =
    'w-full px-3.5 py-2 text-heritage-indigo font-semibold bg-heritage-surfaceElevated border border-heritage-border rounded-lg text-sm focus:outline-none focus:border-heritage-indigo';

  return (
    <div className="min-h-screen bg-heritage-paperWarm p-4 sm:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        <HeritagePageHeader
          breadcrumbs={[{ label: t('villageDashboard.breadcrumb') }]}
          title={stats?.villageName || t('villageDashboard.defaultTitle')}
          subtitle={t('villageDashboard.subtitle')}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsBatchModalOpen(true)}
                className="px-4 py-2.5 bg-heritage-celadon hover:bg-heritage-celadonHover text-heritage-paper rounded-lg text-sm font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <PackageCheck className="w-4 h-4" aria-hidden="true" />
                <span>{t('villageDashboard.batchBtn')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreatedProxyResult(null);
                  setProxyModalError(null);
                  setIsProxyModalOpen(true);
                }}
                className="px-4 py-2.5 bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper rounded-lg text-sm font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t('villageDashboard.proxyBtn')}</span>
              </button>
              <button
                type="button"
                onClick={loadData}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-heritage-surfaceElevated hover:bg-heritage-surface text-heritage-indigo border border-heritage-border rounded-lg transition-colors cursor-pointer"
                title={t('common.refresh')}
                aria-label={t('common.refresh')}
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          }
        />

        <HeritageStepGuide
          storageKey="village_admin_guide"
          title={t('villageDashboard.guideTitle')}
          steps={[
            {
              stepNumber: 1,
              title: t('villageDashboard.steps.step1Title'),
              description: t('villageDashboard.steps.step1Desc'),
            },
            {
              stepNumber: 2,
              title: t('villageDashboard.steps.step2Title'),
              description: t('villageDashboard.steps.step2Desc'),
            },
            {
              stepNumber: 3,
              title: t('villageDashboard.steps.step3Title'),
              description: t('villageDashboard.steps.step3Desc'),
            },
          ]}
        />

        {loadError && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-heritage-danger"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold m-0">{loadError}</p>
                <p className="text-xs text-heritage-subtext m-0 mt-0.5">{t('common.offlineAlertDesc')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo font-semibold text-xs hover:bg-heritage-surface transition-colors cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('common.retry')}</span>
            </button>
          </div>
        )}

        {/* 4 Chỉ Số Tóm Tắt */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-heritage-surfaceElevated p-5 rounded-xl border border-heritage-border shadow-heritage-card flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-heritage-indigo/10 text-heritage-indigo flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-heritage-indigo tabular-nums">
                {stats?.totalArtisans ?? 0}
              </div>
              <div className="text-xs text-heritage-subtext font-medium">
                {t('villageDashboard.kpis.totalArtisans')}
              </div>
            </div>
          </div>

          <div className="bg-heritage-surfaceElevated p-5 rounded-xl border border-heritage-border shadow-heritage-card flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-heritage-celadon/10 text-heritage-celadon flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-heritage-celadon tabular-nums">
                {stats?.approvedArtisans ?? 0}
              </div>
              <div className="text-xs text-heritage-subtext font-medium">
                {t('villageDashboard.kpis.approvedArtisans')}
              </div>
            </div>
          </div>

          <div className="bg-heritage-surfaceElevated p-5 rounded-xl border border-heritage-border shadow-heritage-card flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-heritage-bronze/10 text-heritage-bronze flex items-center justify-center shrink-0">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-heritage-bronze tabular-nums">
                {stats?.pendingArtisans ?? 0}
              </div>
              <div className="text-xs text-heritage-subtext font-medium">
                {t('villageDashboard.kpis.pendingArtisans')}
              </div>
            </div>
          </div>

          <div className="bg-heritage-surfaceElevated p-5 rounded-xl border border-heritage-border shadow-heritage-card flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-heritage-red/10 text-heritage-red flex items-center justify-center shrink-0">
              <MapPin className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-heritage-red tabular-nums">
                {stats?.coverageRadiusMeters ?? 5000}m
              </div>
              <div className="text-xs text-heritage-subtext font-medium">
                {t('villageDashboard.kpis.coverageRadius')}
              </div>
            </div>
          </div>
        </div>

        {/* Bảng Dữ Liệu & Bộ Lọc */}
        <div className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border shadow-heritage-card overflow-hidden">
          <div className="p-4 border-b border-heritage-border flex flex-col sm:flex-row items-center justify-between gap-3 bg-heritage-paperWarm">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-3 w-4 h-4 text-heritage-subtext" aria-hidden="true" />
              <input
                type="text"
                aria-label={t('villageDashboard.searchPlaceholder')}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={t('villageDashboard.searchPlaceholder')}
                className="w-full pl-9 pr-3 py-2 text-sm text-heritage-indigo border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo bg-heritage-surfaceElevated"
              />
            </div>

            <div className="flex items-center gap-1.5 w-full sm:w-auto flex-wrap">
              <button
                type="button"
                onClick={() => setStatusFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  statusFilter === 'ALL'
                    ? 'bg-heritage-indigo text-heritage-paper'
                    : 'bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo hover:bg-heritage-surface'
                }`}
              >
                {t('villageDashboard.filters.all', { count: artisans.length })}
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('APPROVED')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  statusFilter === 'APPROVED'
                    ? 'bg-heritage-celadon text-heritage-paper'
                    : 'bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo hover:bg-heritage-surface'
                }`}
              >
                {t('villageDashboard.filters.approved')}
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('PENDING')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  statusFilter === 'PENDING'
                    ? 'bg-heritage-bronze text-heritage-paper'
                    : 'bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo hover:bg-heritage-surface'
                }`}
              >
                {t('villageDashboard.filters.pending')}
              </button>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-heritage-surface text-heritage-indigo border-b border-heritage-border text-[13px] font-semibold">
                <tr>
                  <th className="py-3 px-4 w-[60px] text-center">{t('common.stt')}</th>
                  <th className="py-3 px-4">{t('villageDashboard.table.artisanCol')}</th>
                  <th className="py-3 px-4">{t('villageDashboard.table.workshopCol')}</th>
                  <th className="py-3 px-4 text-right">{t('villageDashboard.table.experienceCol')}</th>
                  <th className="py-3 px-4 text-center">{t('villageDashboard.table.proxyCol')}</th>
                  <th className="py-3 px-4 text-center">{t('common.status')}</th>
                  <th className="py-3 px-4 w-[130px] text-center">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-heritage-border text-heritage-ink">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-heritage-subtext text-sm" role="status">
                      {t('villageDashboard.table.loading')}
                    </td>
                  </tr>
                ) : filteredArtisans.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-heritage-subtext text-sm">
                      {t('villageDashboard.tableEmpty')}
                    </td>
                  </tr>
                ) : (
                  filteredArtisans.map((artisan, index) => (
                    <tr
                      key={artisan.id}
                      className="hover:bg-heritage-paperWarm transition-colors"
                    >
                      <td className="py-3 px-4 text-center font-bold text-heritage-subtext w-[60px] tabular-nums">
                        {index + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-heritage-indigo text-sm">
                          {artisan.user?.fullName}
                        </div>
                        <div className="text-xs text-heritage-bronze font-semibold">{artisan.title}</div>
                        {artisan.user?.phone && (
                          <div className="text-xs text-heritage-subtext tabular-nums">
                            {t('villageDashboard.table.phonePrefix')} {artisan.user.phone}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-heritage-subtext text-xs">
                        {artisan.workshopAddress}
                      </td>
                      <td className="py-3 px-4 font-bold text-heritage-indigo text-right tabular-nums">
                        {t('villageDashboard.table.yearsUnit', { years: artisan.experienceYears })}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {artisan.managedByVillageAdmin ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold bg-heritage-bronze/15 text-heritage-bronze">
                            <Shield className="w-3 h-3" aria-hidden="true" />
                            <span>{t('villageDashboard.table.proxyYes')}</span>
                          </span>
                        ) : (
                          <span className="text-heritage-subtext text-xs">
                            {t('villageDashboard.table.proxySelf')}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {artisan.verificationStatus === 'APPROVED' ||
                        artisan.verificationStatus === 'VERIFIED' ? (
                          <span className="px-2.5 py-1 rounded text-xs font-bold bg-heritage-success/10 text-heritage-success">
                            {t('villageDashboard.table.statusApproved')}
                          </span>
                        ) : artisan.verificationStatus === 'REJECTED' ? (
                          <span
                            className="px-2.5 py-1 rounded text-xs font-bold bg-heritage-danger/10 text-heritage-danger"
                            title={artisan.rejectionReason}
                          >
                            {t('villageDashboard.table.statusRejected')}
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded text-xs font-bold bg-heritage-bronze/15 text-heritage-bronze">
                            {t('villageDashboard.table.statusPending')}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 w-[130px] text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {artisan.verificationStatus === 'PENDING' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenReview(artisan, 'APPROVED')}
                                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-heritage-success hover:bg-heritage-success/10 rounded-lg transition-colors cursor-pointer"
                                title={t('villageDashboard.table.approveTooltip')}
                                aria-label={`${t('villageDashboard.table.approveTooltip')} ${artisan.user?.fullName || ''}`}
                              >
                                <UserCheck className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenReview(artisan, 'REJECTED')}
                                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-heritage-danger hover:bg-heritage-danger/10 rounded-lg transition-colors cursor-pointer"
                                title={t('villageDashboard.table.rejectTooltip')}
                                aria-label={`${t('villageDashboard.table.rejectTooltip')} ${artisan.user?.fullName || ''}`}
                              >
                                <UserX className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <span className="text-heritage-subtext text-xs">
                              {t('villageDashboard.table.processed')}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-heritage-border">
            {isLoading ? (
              <div className="py-8 text-center text-heritage-subtext text-sm" role="status">
                {t('villageDashboard.table.loading')}
              </div>
            ) : filteredArtisans.length === 0 ? (
              <div className="py-8 text-center text-heritage-subtext text-sm">
                {t('villageDashboard.tableEmpty')}
              </div>
            ) : (
              filteredArtisans.map((artisan) => (
                <div key={artisan.id} className="p-4 space-y-2.5 bg-heritage-surfaceElevated">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-heritage-indigo text-sm">
                        {artisan.user?.fullName}
                      </div>
                      <div className="text-xs text-heritage-bronze font-semibold">{artisan.title}</div>
                    </div>
                    {artisan.verificationStatus === 'APPROVED' ||
                    artisan.verificationStatus === 'VERIFIED' ? (
                      <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-heritage-success/10 text-heritage-success shrink-0">
                        {t('villageDashboard.table.statusApprovedShort')}
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-heritage-bronze/15 text-heritage-bronze shrink-0">
                        {t('villageDashboard.table.statusPending')}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-heritage-subtext space-y-1">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-heritage-red shrink-0" aria-hidden="true" />
                      <span>{artisan.workshopAddress}</span>
                    </p>
                    <p className="flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-heritage-bronze shrink-0" aria-hidden="true" />
                      <span>{t('villageDashboard.table.yearsUnit', { years: artisan.experienceYears })}</span>
                      {artisan.managedByVillageAdmin && (
                        <span className="text-heritage-indigo font-semibold">
                          {t('villageDashboard.table.proxyMobileNote')}
                        </span>
                      )}
                    </p>
                  </div>

                  {artisan.verificationStatus === 'PENDING' && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenReview(artisan, 'APPROVED')}
                        className="flex-1 min-h-[40px] py-2 rounded-lg bg-heritage-celadon text-heritage-paper text-xs font-bold cursor-pointer"
                      >
                        {t('villageDashboard.table.approveAction')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenReview(artisan, 'REJECTED')}
                        className="flex-1 min-h-[40px] py-2 rounded-lg bg-heritage-danger text-heritage-paper text-xs font-bold cursor-pointer"
                      >
                        {t('villageDashboard.table.rejectAction')}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="p-3.5 bg-heritage-paperWarm border-t border-heritage-border text-xs text-heritage-subtext flex items-center justify-between gap-2 tabular-nums">
            <span>
              {t('common.recordsFiltered', {
                filtered: filteredArtisans.length,
                total: artisans.length,
              })}
            </span>
            <span>{t('common.bhttStandard')}</span>
          </div>
        </div>
      </div>

      {/* MODAL 1: TẠO HỘ NGHỆ NHÂN CAO TUỔI */}
      <HeritageModal
        isOpen={isProxyModalOpen}
        onClose={() => {
          setCreatedProxyResult(null);
          setProxyModalError(null);
          setIsProxyModalOpen(false);
        }}
        title={t('villageDashboard.proxyModal.title')}
        isDirty={isProxyDirty}
        maxWidth="2xl"
        showFooter={!createdProxyResult}
        onSave={handleCreateProxy}
        saveLabel={t('common.save')}
        cancelLabel={t('common.exit')}
        saveLoading={isSubmittingProxy}
      >
        {createdProxyResult ? (
          <div className="space-y-5 font-sans">
            <div className="p-5 bg-heritage-success/10 border border-heritage-success/30 rounded-xl text-center space-y-2">
              <div className="w-12 h-12 bg-heritage-success text-heritage-paper rounded-lg flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="text-base font-bold text-heritage-success">
                {t('villageDashboard.proxyModal.successTitle')}
              </div>
              <p className="text-xs text-heritage-ink max-w-md mx-auto">
                {t('villageDashboard.proxyModal.successDesc')}
              </p>
            </div>

            <div className="p-6 bg-heritage-surfaceElevated border-2 border-dashed border-heritage-bronze rounded-xl text-center space-y-3">
              <div className="text-xs font-bold text-heritage-red flex items-center justify-center gap-1.5">
                <Shield className="w-4 h-4 text-heritage-red" aria-hidden="true" />
                <span>{t('villageDashboard.proxyModal.activationCodeTitle')}</span>
              </div>
              <div className="text-2xl font-mono font-bold text-heritage-red bg-heritage-paperWarm py-2.5 px-4 rounded-lg border border-heritage-border inline-block">
                {createdProxyResult.activationCode}
              </div>
              <div className="text-xs text-heritage-subtext">
                {t('villageDashboard.proxyModal.artisanLabel')}{' '}
                <span className="font-bold text-heritage-indigo">{createdProxyResult.fullName}</span> (
                {createdProxyResult.title})
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-heritage-border">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-heritage-surfaceElevated border border-heritage-border hover:bg-heritage-surface text-heritage-indigo text-sm font-bold rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>{t('villageDashboard.proxyModal.printBtn')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreatedProxyResult(null);
                  setIsProxyModalOpen(false);
                }}
                className="px-6 py-2.5 bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper text-base font-bold rounded-lg transition-colors cursor-pointer"
              >
                {t('common.exit')}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-heritage-ink font-sans">
            {proxyModalError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{proxyModalError}</span>
              </div>
            )}

            <div className="p-3.5 bg-heritage-surfaceElevated border border-heritage-border rounded-lg flex items-center justify-between gap-2 text-xs text-heritage-indigo">
              <span>{t('villageDashboard.proxyModal.introNote')}</span>
              <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-heritage-bronze/15 text-heritage-red shrink-0">
                {t('villageDashboard.proxyModal.introBadge')}
              </span>
            </div>

            <div>
              <label
                htmlFor="proxy-artisan-name"
                className="text-[13px] font-bold text-heritage-inkDark mb-1.5 flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-heritage-red" aria-hidden="true" />
                  <span>
                    {t('villageDashboard.proxyModal.nameLabel')}{' '}
                    <span className="text-heritage-danger">*</span>
                  </span>
                </span>
                <span className="text-xs font-normal text-heritage-subtext">
                  {t('villageDashboard.proxyModal.nameHint')}
                </span>
              </label>
              <input
                id="proxy-artisan-name"
                type="text"
                required
                value={proxyName}
                onChange={(e) => setProxyName(e.target.value)}
                placeholder={t('villageDashboard.proxyModal.namePlaceholder')}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="proxy-artisan-title"
                  className="text-[13px] font-bold text-heritage-inkDark mb-1.5 flex items-center gap-1.5"
                >
                  <Award className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
                  <span>
                    {t('villageDashboard.proxyModal.titleLabel')}{' '}
                    <span className="text-heritage-danger">*</span>
                  </span>
                </label>
                <input
                  id="proxy-artisan-title"
                  type="text"
                  required
                  value={proxyTitle}
                  onChange={(e) => setProxyTitle(e.target.value)}
                  placeholder={t('villageDashboard.proxyModal.titlePlaceholder')}
                  className={inputClass}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {titlePresets.map((title) => (
                    <button
                      key={title}
                      type="button"
                      onClick={() => setProxyTitle(title)}
                      className={`text-xs px-2.5 py-1 rounded border font-medium transition-colors cursor-pointer ${
                        proxyTitle === title
                          ? 'bg-heritage-red text-heritage-paper border-heritage-red'
                          : 'bg-heritage-surfaceElevated hover:bg-heritage-surface text-heritage-indigo border-heritage-border'
                      }`}
                    >
                      {title}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="proxy-artisan-years"
                  className="text-[13px] font-bold text-heritage-inkDark mb-1.5 flex items-center gap-1.5"
                >
                  <Clock className="w-3.5 h-3.5 text-heritage-indigo" aria-hidden="true" />
                  <span>{t('villageDashboard.proxyModal.yearsLabel')}</span>
                </label>
                <input
                  id="proxy-artisan-years"
                  type="number"
                  min={1}
                  max={80}
                  value={proxyExperience}
                  onChange={(e) => setProxyExperience(Math.max(1, Number(e.target.value)))}
                  className={`${inputClass} tabular-nums`}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[15, 25, 35, 50].map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setProxyExperience(yr)}
                      className={`text-xs px-2.5 py-1 rounded border font-medium transition-colors cursor-pointer tabular-nums ${
                        proxyExperience === yr
                          ? 'bg-heritage-indigo text-heritage-paper border-heritage-indigo'
                          : 'bg-heritage-surfaceElevated hover:bg-heritage-surface text-heritage-indigo border-heritage-border'
                      }`}
                    >
                      {t('villageDashboard.table.yearsUnit', { years: yr })}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="proxy-artisan-address"
                className="text-[13px] font-bold text-heritage-inkDark mb-1.5 flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-heritage-red" aria-hidden="true" />
                <span>
                  {t('villageDashboard.proxyModal.addressLabel')}{' '}
                  <span className="text-heritage-danger">*</span>
                </span>
              </label>
              <input
                id="proxy-artisan-address"
                type="text"
                required
                value={proxyAddress}
                onChange={(e) => setProxyAddress(e.target.value)}
                placeholder={t('villageDashboard.proxyModal.addressPlaceholder')}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="proxy-artisan-skills"
                className="block text-[13px] font-bold text-heritage-inkDark mb-1.5"
              >
                {t('villageDashboard.proxyModal.skillsLabel')}
              </label>
              <textarea
                id="proxy-artisan-skills"
                rows={2}
                value={proxySkills}
                onChange={(e) => setProxySkills(e.target.value)}
                placeholder={t('villageDashboard.proxyModal.skillsPlaceholder')}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="proxy-artisan-phone"
                className="text-[13px] font-bold text-heritage-inkDark mb-1.5 flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-heritage-celadon" aria-hidden="true" />
                  <span>{t('villageDashboard.proxyModal.phoneLabel')}</span>
                </span>
                <span className="text-xs font-normal text-heritage-subtext">
                  {t('villageDashboard.proxyModal.phoneOptional')}
                </span>
              </label>
              <input
                id="proxy-artisan-phone"
                type="tel"
                inputMode="tel"
                value={proxyPhone}
                onChange={(e) => setProxyPhone(e.target.value)}
                placeholder={t('villageDashboard.proxyModal.phonePlaceholder')}
                className={inputClass}
              />
            </div>
          </div>
        )}
      </HeritageModal>

      {/* MODAL 2: THẨM ĐỊNH HỒ SƠ NGHỆ NHÂN */}
      <HeritageModal
        isOpen={isReviewModalOpen && !!selectedArtisan}
        onClose={() => setIsReviewModalOpen(false)}
        title={
          reviewAction === 'APPROVED'
            ? t('villageDashboard.reviewModal.approveTitle')
            : t('villageDashboard.reviewModal.rejectTitle')
        }
        isDirty={isReviewDirty}
        maxWidth="lg"
        showFooter
        onSave={handleConfirmReview}
        saveLabel={t('common.save')}
        cancelLabel={t('common.exit')}
        saveLoading={isSubmittingReview}
        headerBackground={reviewAction === 'APPROVED' ? 'bg-heritage-celadon' : 'bg-heritage-red'}
      >
        {selectedArtisan && (
          <div className="space-y-4 font-sans">
            {reviewModalError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{reviewModalError}</span>
              </div>
            )}

            <div className="p-4 bg-heritage-surfaceElevated border border-heritage-border rounded-lg text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-heritage-subtext">
                  {t('villageDashboard.reviewModal.profileLabel')}
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-heritage-surface text-heritage-indigo tabular-nums">
                  {t('villageDashboard.reviewModal.idPrefix', { id: selectedArtisan.id })}
                </span>
              </div>
              <div className="text-sm font-bold text-heritage-indigo">
                {selectedArtisan.user?.fullName}
              </div>
              <div className="text-heritage-bronze font-semibold">{selectedArtisan.title}</div>
              <div className="text-heritage-subtext flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-heritage-red shrink-0" aria-hidden="true" />
                <span>{selectedArtisan.workshopAddress}</span>
              </div>
            </div>

            {reviewAction === 'REJECTED' && (
              <div className="space-y-2">
                <label
                  htmlFor="village-reject-reason"
                  className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                >
                  {t('villageDashboard.reviewModal.rejectReasonLabel')}{' '}
                  <span className="text-heritage-danger">*</span>
                </label>
                <textarea
                  id="village-reject-reason"
                  rows={3}
                  required
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder={t('villageDashboard.reviewModal.rejectReasonPlaceholder')}
                  className={inputClass}
                />

                <div className="flex flex-wrap gap-1.5">
                  {rejectPresets.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setRejectionReason(reason)}
                      className="text-xs px-2.5 py-1 bg-heritage-surfaceElevated hover:bg-heritage-danger/10 hover:text-heritage-danger rounded text-heritage-ink border border-heritage-border transition-colors text-left cursor-pointer"
                    >
                      {reason}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {reviewAction === 'APPROVED' && (
              <div className="p-4 bg-heritage-success/10 border border-heritage-success/30 rounded-lg text-xs text-heritage-success space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('villageDashboard.reviewModal.approveConfirmHeading')}</span>
                </p>
                <p className="text-heritage-ink leading-relaxed">
                  {t('villageDashboard.reviewModal.approveConfirmDesc')}
                </p>
              </div>
            )}
          </div>
        )}
      </HeritageModal>

      <BatchManagementModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        villageId={user?.villageId || 1}
        products={productsList}
      />
    </div>
  );
};
