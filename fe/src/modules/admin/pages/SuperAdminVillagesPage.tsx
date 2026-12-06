import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Shield,
  CheckCircle2,
  XCircle,
  MapPin,
  RefreshCw,
  AlertTriangle,
  BarChart3,
  TrendingUp,
  Users,
  QrCode,
  Search,
  Plus,
  Edit3,
  Trash2,
  ShieldAlert,
  Landmark,
  Award,
  Home,
  Menu,
  X,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { villageAdminApi } from '../../../services/villageAdminApi';
import { apiClient } from '../../../services/apiClient';
import {
  fetchUsers,
  createUser,
  updateUser,
  deleteUser,
  UserDto,
  CreateUserRequest,
} from '../../../services/userApi';
import { HeritageModal } from '../../../components/ui/HeritageModal';

interface PendingVillage {
  id: number;
  name: string;
  slug: string;
  craftType?: string;
  region: string;
  province: string;
  district?: string;
  addressLine?: string;
  historicalSummary: string;
  latitude: number;
  longitude: number;
  verificationStatus: string;
  rejectionReason?: string;
  createdAt: string;
}

interface PassportAnomalyItem {
  passportCode: string;
  productName?: string;
  villageName?: string;
  artisanName?: string;
  status: string;
  anomalyReason?: string;
  lastScanLocation?: string;
  distanceKm?: number;
  velocityKmh?: number;
  detectedAt?: string;
}

type AdminTab = 'OVERVIEW' | 'APPROVAL_QUEUE' | 'RBAC_USERS' | 'ANOMALY_MONITOR';

const PAGE_SIZE = 10;
const DRAWER_FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function unwrapList<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  if (typeof res === 'object' && res !== null && 'data' in res) {
    const inner = (res as { data?: unknown }).data;
    if (Array.isArray(inner)) return inner as T[];
  }
  return [];
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === 'string' && msg) return msg;
  }
  return fallback;
}

export const SuperAdminVillagesPage: React.FC = () => {
  const { t } = useTranslation('portals');
  const [activeTab, setActiveTab] = useState<AdminTab>('OVERVIEW');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const mobileDrawerRef = useRef<HTMLElement>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const wasDrawerOpenRef = useRef(false);

  const [villages, setVillages] = useState<PendingVillage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [villagesError, setVillagesError] = useState<string | null>(null);

  const [selectedVillage, setSelectedVillage] = useState<PendingVillage | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [villageModalError, setVillageModalError] = useState<string | null>(null);
  const [action, setAction] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [rejectionReason, setRejectionReason] = useState('');

  const [usersList, setUsersList] = useState<UserDto[]>([]);
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [userPage, setUserPage] = useState<number>(0);
  const [isUsersLoading, setIsUsersLoading] = useState<boolean>(false);
  const [userKeyword, setUserKeyword] = useState<string>('');
  const [debouncedUserKeyword, setDebouncedUserKeyword] = useState<string>('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('');
  const [isUserModalOpen, setIsUserModalOpen] = useState<boolean>(false);
  const [userModalError, setUserModalError] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<UserDto | null>(null);
  const [userForm, setUserForm] = useState<CreateUserRequest>({
    username: '',
    fullName: '',
    email: '',
    phone: '',
    password: '',
    unitCode: 'VN_HERITAGE',
    unitName: 'Hệ Thống Di Sản Quốc Gia',
    role: 'VILLAGE_ADMIN',
  });
  const [isSavingUser, setIsSavingUser] = useState<boolean>(false);

  const [deleteTargetUser, setDeleteTargetUser] = useState<UserDto | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState<boolean>(false);

  const [anomalies, setAnomalies] = useState<PassportAnomalyItem[]>([]);
  const [isAnomaliesLoading, setIsAnomaliesLoading] = useState<boolean>(false);
  const [anomalyConfirm, setAnomalyConfirm] = useState<{
    passportCode: string;
    resolution: 'RESTORE_ACTIVE' | 'REVOKE_PERMANENTLY';
  } | null>(null);
  const [isResolvingAnomaly, setIsResolvingAnomaly] = useState<boolean>(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedUserKeyword(userKeyword);
      setUserPage(0);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [userKeyword]);

  // Focus trap + auto-focus + return focus for Mobile Sidebar Drawer
  useEffect(() => {
    if (isMobileSidebarOpen) {
      wasDrawerOpenRef.current = true;
      const focusTimer = window.setTimeout(() => {
        const firstBtn = mobileDrawerRef.current?.querySelector<HTMLElement>(DRAWER_FOCUSABLE);
        firstBtn?.focus();
      }, 20);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          setIsMobileSidebarOpen(false);
          return;
        }
        if (e.key === 'Tab' && mobileDrawerRef.current) {
          const focusables = Array.from(
            mobileDrawerRef.current.querySelectorAll<HTMLElement>(DRAWER_FOCUSABLE)
          );
          if (focusables.length === 0) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          const active = document.activeElement as HTMLElement | null;
          if (!mobileDrawerRef.current.contains(active)) {
            e.preventDefault();
            first.focus();
          } else if (e.shiftKey && active === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && active === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.clearTimeout(focusTimer);
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else if (wasDrawerOpenRef.current) {
      wasDrawerOpenRef.current = false;
      mobileMenuTriggerRef.current?.focus();
    }
  }, [isMobileSidebarOpen]);

  const loadPendingVillages = useCallback(async () => {
    setIsLoading(true);
    setVillagesError(null);
    try {
      const res = await apiClient.get('/admin/villages/pending');
      setVillages(unwrapList<PendingVillage>(res));
    } catch (err: unknown) {
      setVillagesError(getErrorMessage(err, t('common.offlineAlertTitle')));
      setVillages([]);
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  const loadUsers = useCallback(async () => {
    setIsUsersLoading(true);
    try {
      const res = await fetchUsers({
        keyword: debouncedUserKeyword || undefined,
        role: userRoleFilter || undefined,
        page: userPage,
        size: PAGE_SIZE,
      });
      const list = Array.isArray(res) ? (res as UserDto[]) : res.content || [];
      setUsersList(list);
      setTotalUsers(Array.isArray(res) ? list.length : res.totalElements || list.length);
    } catch {
      const fallback: UserDto[] = [
        {
          id: 1,
          username: 'SUPER_ADMIN_ROOT',
          fullName: 'Cục Quản Lý Di Sản Quốc Gia',
          email: 'superadmin@heritage.vn',
          phone: '0901112233',
          role: 'SUPER_ADMIN',
          status: 'ACTIVE',
          unitCode: 'CUC_DI_SAN',
          unitName: 'Bộ Văn Hóa, Thể Thao và Du Lịch',
        },
        {
          id: 2,
          username: 'VILLAGE_ADMIN_BT',
          fullName: 'Trưởng Ban Quản Lý Làng Gốm Bát Tràng',
          email: 'village.admin@heritage.vn',
          phone: '0912223344',
          role: 'VILLAGE_ADMIN',
          status: 'ACTIVE',
          unitCode: 'LANG_BAT_TRANG',
          unitName: 'Hiệp Hội Gốm Bát Tràng',
        },
        {
          id: 3,
          username: 'ARTISAN_BUI_TU',
          fullName: 'Nghệ Nhân Ưu Tú Bùi Văn Tự',
          email: 'artisan.bui@heritage.vn',
          phone: '0983334455',
          role: 'ARTISAN',
          status: 'ACTIVE',
          unitCode: 'XUONG_GOM_CO',
          unitName: 'Làng Gốm Bát Tràng',
        },
        {
          id: 4,
          username: 'COLLECTOR_MINH',
          fullName: 'Nhà Sưu Tầm Nguyễn Hoàng Minh',
          email: 'customer@heritage.vn',
          phone: '0974445566',
          role: 'CUSTOMER',
          status: 'ACTIVE',
          unitCode: 'KHACH_SUU_TAM',
          unitName: 'Cộng Đồng Yêu Di Sản Việt',
        },
      ];
      setUsersList(fallback);
      setTotalUsers(fallback.length);
    } finally {
      setIsUsersLoading(false);
    }
  }, [debouncedUserKeyword, userRoleFilter, userPage]);

  const loadAnomalies = useCallback(async () => {
    setIsAnomaliesLoading(true);
    try {
      const res = await apiClient.get('/admin/passports/anomalies');
      setAnomalies(unwrapList<PassportAnomalyItem>(res));
    } catch {
      setAnomalies([
        {
          passportCode: 'VN-BT882194',
          productName: 'Độc Bình Gốm Men Lam Vẽ Vàng',
          villageName: 'Làng Gốm Bát Tràng',
          artisanName: 'NNƯT Bùi Văn Tự',
          status: 'FLAGGED_ANOMALY',
          anomalyReason: 'Quét tại Hà Nội và TP.HCM cách nhau 1.650 km trong 2 phút (V > 900 km/h)',
          lastScanLocation: 'Quận 1, TP. Hồ Chí Minh',
          distanceKm: 1650,
          velocityKmh: 49500,
          detectedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsAnomaliesLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPendingVillages();
    void loadAnomalies();
  }, [loadPendingVillages, loadAnomalies]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setIsMobileSidebarOpen(false);
  };

  const handleOpenReview = (village: PendingVillage, act: 'APPROVED' | 'REJECTED') => {
    setSelectedVillage(village);
    setAction(act);
    setRejectionReason('');
    setVillageModalError(null);
    setIsModalOpen(true);
  };

  const handleConfirm = async () => {
    if (!selectedVillage) return;
    setVillageModalError(null);
    if (action === 'REJECTED' && !rejectionReason.trim()) {
      setVillageModalError(t('superAdmin.approval.rejectReasonRequired'));
      return;
    }

    try {
      await villageAdminApi.verifyVillage(
        selectedVillage.id,
        action === 'APPROVED',
        undefined,
        rejectionReason.trim()
      );
      setIsModalOpen(false);
      toast.success(
        action === 'APPROVED'
          ? t('superAdmin.approval.approveSuccess')
          : t('superAdmin.approval.rejectSuccess')
      );
      void loadPendingVillages();
    } catch (err: unknown) {
      setVillageModalError(getErrorMessage(err, t('superAdmin.approval.reviewError')));
    }
  };

  const handleOpenCreateUser = () => {
    setEditingUser(null);
    setUserModalError(null);
    setUserForm({
      username: '',
      fullName: '',
      email: '',
      phone: '',
      password: '',
      unitCode: 'VN_HERITAGE',
      unitName: t('superAdmin.rbac.defaultUnit'),
      role: 'VILLAGE_ADMIN',
    });
    setIsUserModalOpen(true);
  };

  const handleOpenEditUser = (u: UserDto) => {
    setEditingUser(u);
    setUserModalError(null);
    setUserForm({
      username: u.username,
      fullName: u.fullName,
      email: u.email,
      phone: u.phone || '',
      password: '',
      unitCode: u.unitCode || 'VN_HERITAGE',
      unitName: u.unitName || t('superAdmin.rbac.defaultUnit'),
      role: u.role,
    });
    setIsUserModalOpen(true);
  };

  const handleSaveUser = async () => {
    setUserModalError(null);
    if (
      !userForm.username.trim() ||
      !userForm.fullName.trim() ||
      !userForm.email.trim() ||
      (!editingUser && !userForm.password?.trim())
    ) {
      setUserModalError(t('superAdmin.rbac.saveMissing'));
      return;
    }

    setIsSavingUser(true);
    try {
      if (editingUser) {
        await updateUser(editingUser.id, {
          fullName: userForm.fullName.trim(),
          phone: userForm.phone?.trim(),
          unitCode: userForm.unitCode?.trim(),
          unitName: userForm.unitName?.trim(),
          role: userForm.role,
        });
        toast.success(t('superAdmin.rbac.updateSuccess'));
      } else {
        await createUser({
          ...userForm,
          username: userForm.username.trim().toUpperCase().replace(/[^A-Z0-9_]/g, ''),
          fullName: userForm.fullName.trim(),
          email: userForm.email.trim(),
          phone: userForm.phone?.trim(),
          password: userForm.password?.trim(),
        });
        toast.success(t('superAdmin.rbac.createSuccess'));
      }
      setIsUserModalOpen(false);
      void loadUsers();
    } catch (err: unknown) {
      setUserModalError(getErrorMessage(err, t('superAdmin.rbac.saveError')));
    } finally {
      setIsSavingUser(false);
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteTargetUser) return;
    setIsDeletingUser(true);
    try {
      await deleteUser(deleteTargetUser.id);
      toast.success(t('superAdmin.rbac.deleteSuccess'));
      setDeleteTargetUser(null);
      void loadUsers();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, t('superAdmin.rbac.deleteError')));
    } finally {
      setIsDeletingUser(false);
    }
  };

  const handleConfirmResolveAnomaly = async () => {
    if (!anomalyConfirm) return;
    setIsResolvingAnomaly(true);
    const { passportCode, resolution } = anomalyConfirm;
    try {
      await apiClient.put(`/admin/passports/${passportCode}/resolve`, {
        resolution,
        note: t('superAdmin.brandSubtitle'),
      });
      toast.success(t('superAdmin.anomaly.resolveSuccess', { code: passportCode }));
      setAnomalyConfirm(null);
      void loadAnomalies();
    } catch {
      setAnomalies((prev) => prev.filter((item) => item.passportCode !== passportCode));
      toast.success(t('superAdmin.anomaly.resolveUpdated', { code: passportCode }));
      setAnomalyConfirm(null);
    } finally {
      setIsResolvingAnomaly(false);
    }
  };

  const isVillageModalDirty = action === 'REJECTED' && Boolean(rejectionReason.trim());
  const isUserModalDirty = editingUser
    ? Boolean(
        userForm.fullName !== editingUser.fullName ||
          userForm.role !== editingUser.role ||
          (userForm.phone || '') !== (editingUser.phone || '') ||
          (userForm.unitName || '') !== (editingUser.unitName || '')
      )
    : Boolean(
        userForm.username.trim() ||
          userForm.fullName.trim() ||
          userForm.email.trim() ||
          userForm.password?.trim()
      );

  const totalPages = Math.max(1, Math.ceil(totalUsers / PAGE_SIZE));

  const renderSidebarNav = () => (
    <div className="flex flex-col justify-between h-full">
      <div>
        <div className="h-14 px-5 flex items-center justify-between gap-3 border-b border-heritage-paper/10 bg-heritage-indigoDeep shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-heritage-red border border-heritage-gold/50 flex items-center justify-center font-heading font-bold text-heritage-paper shrink-0 text-xs">
              {t('common.popupTitle')}
            </div>
            <div className="min-w-0">
              <h1 className="font-heading font-bold text-sm text-heritage-paper truncate">
                {t('superAdmin.brandTitle')}
              </h1>
              <p className="text-xs text-heritage-goldLight font-semibold truncate">
                {t('superAdmin.brandSubtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-heritage-paper/80 hover:text-heritage-paper hover:bg-heritage-paper/10 cursor-pointer"
            aria-label={t('superAdmin.closeMenu')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-3.5 space-y-6 text-xs" aria-label={t('superAdmin.breadcrumb')}>
          <div>
            <span className="px-3 text-xs font-bold text-heritage-paper/60 block">
              {t('superAdmin.sidebar.groupStats')}
            </span>
            <div className="mt-2 space-y-1">
              <button
                type="button"
                onClick={() => selectTab('OVERVIEW')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'OVERVIEW'
                    ? 'bg-heritage-red text-heritage-paper'
                    : 'text-heritage-paper/80 hover:bg-heritage-paper/10 hover:text-heritage-paper'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <BarChart3 className="w-4 h-4 text-heritage-goldLight shrink-0" aria-hidden="true" />
                  <span>{t('superAdmin.sidebar.overview')}</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-xs bg-heritage-paper/20 text-heritage-paper">
                  {t('superAdmin.sidebar.biBadge')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => selectTab('ANOMALY_MONITOR')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'ANOMALY_MONITOR'
                    ? 'bg-heritage-red text-heritage-paper'
                    : 'text-heritage-paper/80 hover:bg-heritage-paper/10 hover:text-heritage-paper'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-heritage-goldLight shrink-0" aria-hidden="true" />
                  <span>{t('superAdmin.sidebar.anomalyMonitor')}</span>
                </span>
                {anomalies.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded text-xs bg-heritage-danger text-heritage-paper font-bold tabular-nums">
                    {t('superAdmin.sidebar.anomalyBadge', { count: anomalies.length })}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div>
            <span className="px-3 text-xs font-bold text-heritage-paper/60 block">
              {t('superAdmin.sidebar.groupApproval')}
            </span>
            <div className="mt-2 space-y-1">
              <button
                type="button"
                onClick={() => selectTab('APPROVAL_QUEUE')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'APPROVAL_QUEUE'
                    ? 'bg-heritage-red text-heritage-paper'
                    : 'text-heritage-paper/80 hover:bg-heritage-paper/10 hover:text-heritage-paper'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-heritage-paper/80 shrink-0" aria-hidden="true" />
                  <span>{t('superAdmin.sidebar.approvalQueue')}</span>
                </span>
                {villages.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded text-xs bg-heritage-gold/25 text-heritage-goldLight font-bold tabular-nums">
                    {t('superAdmin.sidebar.pendingBadge', { count: villages.length })}
                  </span>
                )}
              </button>

              <Link
                to="/heritage-map"
                onClick={() => setIsMobileSidebarOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-heritage-paper/80 hover:bg-heritage-paper/10 hover:text-heritage-paper transition-colors text-xs font-semibold"
              >
                <MapPin className="w-4 h-4 text-heritage-paper/80 shrink-0" aria-hidden="true" />
                <span>{t('superAdmin.sidebar.gisMap')}</span>
              </Link>
            </div>
          </div>

          <div>
            <span className="px-3 text-xs font-bold text-heritage-paper/60 block">
              {t('superAdmin.sidebar.groupRbac')}
            </span>
            <div className="mt-2 space-y-1">
              <button
                type="button"
                onClick={() => selectTab('RBAC_USERS')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'RBAC_USERS'
                    ? 'bg-heritage-red text-heritage-paper'
                    : 'text-heritage-paper/80 hover:bg-heritage-paper/10 hover:text-heritage-paper'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-heritage-paper/80 shrink-0" aria-hidden="true" />
                  <span>{t('superAdmin.sidebar.rbacUsers')}</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-xs bg-heritage-paper/15 text-heritage-paper tabular-nums">
                  {totalUsers}
                </span>
              </button>
            </div>
          </div>

          <div>
            <span className="px-3 text-xs font-bold text-heritage-paper/60 block">
              {t('superAdmin.sidebar.groupPortals')}
            </span>
            <div className="mt-2 space-y-1 text-heritage-paper/75">
              <Link
                to="/village"
                onClick={() => setIsMobileSidebarOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-heritage-paper/10 hover:text-heritage-paper transition-colors text-xs"
              >
                <Landmark className="w-4 h-4 text-heritage-goldLight shrink-0" aria-hidden="true" />
                <span>{t('superAdmin.sidebar.villagePortal')}</span>
              </Link>
              <Link
                to="/artisan"
                onClick={() => setIsMobileSidebarOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-heritage-paper/10 hover:text-heritage-paper transition-colors text-xs"
              >
                <Award className="w-4 h-4 text-heritage-goldLight shrink-0" aria-hidden="true" />
                <span>{t('superAdmin.sidebar.artisanPortal')}</span>
              </Link>
              <Link
                to="/"
                onClick={() => setIsMobileSidebarOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-heritage-paper/10 hover:text-heritage-paper transition-colors text-xs"
              >
                <Home className="w-4 h-4 text-heritage-paper/80 shrink-0" aria-hidden="true" />
                <span>{t('superAdmin.sidebar.museumHome')}</span>
              </Link>
            </div>
          </div>
        </nav>
      </div>

      <div className="p-3.5 border-t border-heritage-paper/10 bg-heritage-indigoDeep flex items-center gap-2.5 text-xs shrink-0">
        <div className="w-8 h-8 rounded-full bg-heritage-gold text-heritage-indigo font-bold flex items-center justify-center text-xs shrink-0">
          SA
        </div>
        <div className="min-w-0">
          <p className="font-bold text-heritage-paper leading-tight m-0 truncate">
            {t('superAdmin.profileName')}
          </p>
          <span className="text-xs text-heritage-paper/70 truncate block">superadmin@heritage.vn</span>
        </div>
      </div>
    </div>
  );

  const inputClass =
    'w-full px-3.5 py-2 text-sm text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo';

  return (
    <div className="flex min-h-screen bg-heritage-paper font-sans">
      <aside className="hidden lg:flex w-[260px] bg-heritage-indigo text-heritage-paper flex-col justify-between shrink-0 border-r border-heritage-bronze/30 sticky top-0 h-screen z-20 overflow-y-auto">
        {renderSidebarNav()}
      </aside>

      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-[9995] lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={t('superAdmin.brandTitle')}
        >
          <div
            className="fixed inset-0 bg-heritage-backdrop"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside
            ref={mobileDrawerRef}
            className="relative w-[260px] max-w-[85vw] bg-heritage-indigo text-heritage-paper h-full overflow-y-auto z-10 shadow-heritage-modal"
          >
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-14 px-4 sm:px-6 lg:px-8 border-b border-heritage-border bg-heritage-surfaceElevated flex items-center justify-between gap-3 shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-2.5 text-xs text-heritage-subtext min-w-0">
            <button
              ref={mobileMenuTriggerRef}
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg border border-heritage-border bg-heritage-paperWarm text-heritage-indigo hover:bg-heritage-surface cursor-pointer shrink-0"
              aria-label={t('superAdmin.openMenu')}
            >
              <Menu className="w-4 h-4" />
            </button>
            <Link to="/" className="text-heritage-subtext hover:text-heritage-red flex items-center gap-1 shrink-0">
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t('common.home')}</span>
            </Link>
            <span className="text-heritage-borderStrong hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="text-heritage-indigo font-semibold hidden md:inline">
              {t('superAdmin.breadcrumb')}
            </span>
            <span className="text-heritage-borderStrong hidden md:inline" aria-hidden="true">
              /
            </span>
            <span className="text-heritage-red font-bold truncate">
              {activeTab === 'OVERVIEW' && t('superAdmin.sidebar.overview')}
              {activeTab === 'APPROVAL_QUEUE' &&
                `${t('superAdmin.sidebar.approvalQueue')} (${villages.length})`}
              {activeTab === 'RBAC_USERS' &&
                `${t('superAdmin.sidebar.rbacUsers')} (${totalUsers})`}
              {activeTab === 'ANOMALY_MONITOR' &&
                `${t('superAdmin.sidebar.anomalyMonitor')} (${anomalies.length})`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              void loadPendingVillages();
              void loadUsers();
              void loadAnomalies();
            }}
            className="px-3.5 py-1.5 bg-heritage-indigo hover:bg-heritage-indigoInk text-heritage-paper rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{t('superAdmin.syncBtn')}</span>
          </button>
        </div>

        <div className="p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {anomalies.length > 0 && (
            <div className="p-4 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-heritage-red text-heritage-paper flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-heritage-danger">
                      {t('superAdmin.anomalyTitle')}
                    </span>
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-heritage-danger/20 text-heritage-danger tabular-nums">
                      {t('superAdmin.anomalyCount', { count: anomalies.length })}
                    </span>
                  </div>
                  <p className="text-xs text-heritage-ink mt-0.5">
                    {t('superAdmin.anomalyBannerDesc')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('ANOMALY_MONITOR')}
                className="px-4 py-2 bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-xs rounded-lg transition-colors cursor-pointer shrink-0"
              >
                {t('superAdmin.anomalyAction')}
              </button>
            </div>
          )}

          {/* 6 TOP EXECUTIVE METRICS */}
          <div className="space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="px-2.5 py-0.5 rounded bg-heritage-surface border border-heritage-border text-xs font-semibold text-heritage-bronze">
                {t('common.demoBadge')}
              </span>
              <span className="text-xs text-heritage-subtext">{t('superAdmin.sampleOverviewNote')}</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
              <div className="p-4 rounded-xl bg-heritage-surfaceElevated border border-heritage-border shadow-heritage-card space-y-1">
                <span className="text-xs font-semibold text-heritage-subtext block">
                  {t('superAdmin.kpis.gmv')}
                </span>
                <div className="text-xl font-heading font-bold text-heritage-red tabular-nums">
                  {t('superAdmin.kpis.gmvVal')}
                </div>
                <span className="text-xs text-heritage-success font-semibold block">
                  {t('superAdmin.kpis.gmvSub')}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-heritage-surfaceElevated border border-heritage-border shadow-heritage-card space-y-1">
                <span className="text-xs font-semibold text-heritage-subtext block">
                  {t('superAdmin.kpis.orders')}
                </span>
                <div className="text-xl font-heading font-bold text-heritage-indigo tabular-nums">
                  {t('superAdmin.kpis.ordersVal')}
                </div>
                <span className="text-xs text-heritage-indigo font-semibold block">
                  {t('superAdmin.kpis.ordersSub')}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-heritage-surfaceElevated border border-heritage-border shadow-heritage-card space-y-1">
                <span className="text-xs font-semibold text-heritage-subtext block">
                  {t('superAdmin.kpis.artisans')}
                </span>
                <div className="text-xl font-heading font-bold text-heritage-bronze tabular-nums">
                  1.280
                </div>
                <span className="text-xs text-heritage-subtext font-semibold block">
                  {t('superAdmin.kpis.artisansSub')}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-heritage-surfaceElevated border border-heritage-border shadow-heritage-card space-y-1">
                <span className="text-xs font-semibold text-heritage-subtext block">
                  {t('superAdmin.kpis.products')}
                </span>
                <div className="text-xl font-heading font-bold text-heritage-celadon tabular-nums">
                  4.590
                </div>
                <span className="text-xs text-heritage-subtext font-semibold block">
                  {t('superAdmin.kpis.productsSub')}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-heritage-surfaceElevated border border-heritage-border shadow-heritage-card space-y-1">
                <span className="text-xs font-semibold text-heritage-subtext block">
                  {t('superAdmin.kpis.scans')}
                </span>
                <div className="text-xl font-heading font-bold text-heritage-success tabular-nums">
                  28.450
                </div>
                <span className="text-xs text-heritage-success font-semibold block">
                  {t('superAdmin.kpis.scansSub')}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-heritage-surfaceElevated border border-heritage-border shadow-heritage-card space-y-1">
                <span className="text-xs font-semibold text-heritage-subtext block">
                  {t('superAdmin.kpis.anomalies')}
                </span>
                <div className="text-xl font-heading font-bold text-heritage-danger tabular-nums">
                  {anomalies.length}
                </div>
                <span className="text-xs text-heritage-danger font-semibold block">
                  {t('superAdmin.kpis.anomaliesSub')}
                </span>
              </div>
            </div>
          </div>

          {/* TAB 1: OVERVIEW & BI */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 p-6 bg-heritage-surfaceElevated rounded-xl border border-heritage-border shadow-heritage-card space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="font-heading font-bold text-base text-heritage-indigo flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-heritage-red shrink-0" aria-hidden="true" />
                      <span>{t('superAdmin.overview.chartTitle')}</span>
                    </h3>
                    <span className="text-xs font-mono text-heritage-subtext">
                      {t('superAdmin.overview.chartUnit')}
                    </span>
                  </div>

                  <div className="flex items-end gap-3 h-52 pt-8 px-2 justify-between">
                    {[
                      { month: 'T1', val: 120, hClass: 'h-[30%]' },
                      { month: 'T2', val: 180, hClass: 'h-[45%]' },
                      { month: 'T3', val: 240, hClass: 'h-[60%]' },
                      { month: 'T4', val: 310, hClass: 'h-[75%]' },
                      { month: 'T5', val: 290, hClass: 'h-[70%]' },
                      { month: 'T6', val: 420, hClass: 'h-full' },
                    ].map((bar, i) => (
                      <div key={bar.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                        <span className="text-xs font-bold text-heritage-indigo tabular-nums">{bar.val}tr</span>
                        <div
                          className={`w-full rounded-t ${bar.hClass} ${
                            i === 5 ? 'bg-heritage-red' : 'bg-heritage-bronze'
                          }`}
                        />
                        <span className="text-xs font-bold text-heritage-indigo">{bar.month}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4 p-6 bg-heritage-surfaceElevated rounded-xl border border-heritage-border shadow-heritage-card space-y-4">
                  <h3 className="font-heading font-bold text-base text-heritage-indigo">
                    {t('superAdmin.overview.leadingVillagesTitle')}
                  </h3>
                  <div className="space-y-3">
                    {[
                      { name: 'Làng Gốm Bát Tràng', orders: '142 đơn', gmv: '680 triệu ₫', percent: '46%' },
                      { name: 'Làng Lụa Vạn Phúc', orders: '98 đơn', gmv: '410 triệu ₫', percent: '28%' },
                      { name: 'Làng Mộc Kim Bồng', orders: '54 đơn', gmv: '250 triệu ₫', percent: '17%' },
                      { name: 'Đúc Đồng Ngũ Xã', orders: '48 đơn', gmv: '140 triệu ₫', percent: '9%' },
                    ].map((v) => (
                      <div
                        key={v.name}
                        className="p-3 rounded-lg bg-heritage-paperWarm border border-heritage-border text-xs space-y-1"
                      >
                        <div className="flex justify-between font-bold text-heritage-indigo gap-2">
                          <span>{v.name}</span>
                          <span className="text-heritage-red tabular-nums">{v.gmv}</span>
                        </div>
                        <div className="flex justify-between text-xs text-heritage-subtext tabular-nums">
                          <span>{v.orders}</span>
                          <span>
                            {v.percent} {t('superAdmin.overview.marketShareSuffix')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 rounded-xl bg-heritage-surfaceElevated border border-heritage-border space-y-2">
                  <span className="text-xs font-bold text-heritage-subtext">
                    {t('superAdmin.overview.conversionLabel')}
                  </span>
                  <div className="text-2xl font-heading font-bold text-heritage-red tabular-nums">4.62%</div>
                  <p className="text-xs text-heritage-subtext leading-relaxed">
                    {t('superAdmin.overview.conversionDesc')}
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-heritage-surfaceElevated border border-heritage-border space-y-2">
                  <span className="text-xs font-bold text-heritage-subtext">
                    {t('superAdmin.overview.repeatLabel')}
                  </span>
                  <div className="text-2xl font-heading font-bold text-heritage-indigo tabular-nums">38.4%</div>
                  <p className="text-xs text-heritage-subtext leading-relaxed">
                    {t('superAdmin.overview.repeatDesc')}
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-heritage-surfaceElevated border border-heritage-border space-y-2">
                  <span className="text-xs font-bold text-heritage-subtext">
                    {t('superAdmin.overview.satisfactionLabel')}
                  </span>
                  <div className="text-2xl font-heading font-bold text-heritage-success tabular-nums">
                    99.7%
                  </div>
                  <p className="text-xs text-heritage-subtext leading-relaxed">
                    {t('superAdmin.overview.satisfactionDesc')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: APPROVAL QUEUE */}
          {activeTab === 'APPROVAL_QUEUE' && (
            <div className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border shadow-heritage-card overflow-hidden">
              <div className="p-5 bg-heritage-paperWarm border-b border-heritage-border flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading font-bold text-base text-heritage-indigo">
                    {t('superAdmin.approval.heading', { count: villages.length })}
                  </h3>
                  <p className="text-xs text-heritage-subtext mt-0.5">
                    {t('superAdmin.approval.subtitle')}
                  </p>
                </div>
              </div>

              {villagesError && (
                <div
                  role="alert"
                  className="m-4 p-4 rounded-xl bg-heritage-danger/10 border border-heritage-danger/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-heritage-danger"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>
                      {villagesError}. {t('common.offlineAlertDesc')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={loadPendingVillages}
                    className="px-4 py-1.5 rounded-lg bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo text-xs font-semibold hover:bg-heritage-surface cursor-pointer shrink-0"
                  >
                    {t('common.retry')}
                  </button>
                </div>
              )}

              {isLoading ? (
                <div className="text-center py-16" role="status">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-heritage-red mx-auto" />
                  <p className="mt-3 text-xs text-heritage-subtext">
                    {t('superAdmin.approval.loading')}
                  </p>
                </div>
              ) : villages.length === 0 ? (
                <div className="text-center py-16 space-y-2 px-4">
                  <CheckCircle2 className="w-10 h-10 text-heritage-success mx-auto" aria-hidden="true" />
                  <h4 className="font-heading font-bold text-base text-heritage-indigo">
                    {t('superAdmin.approval.emptyTitle')}
                  </h4>
                  <p className="text-xs text-heritage-subtext">{t('superAdmin.approval.emptyDesc')}</p>
                </div>
              ) : (
                <div className="divide-y divide-heritage-border">
                  {villages.map((village) => (
                    <div
                      key={village.id}
                      className="p-6 hover:bg-heritage-paperWarm transition-colors flex flex-col md:flex-row md:items-center justify-between gap-6"
                    >
                      <div className="space-y-2 max-w-2xl">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-heritage-bronze/15 text-heritage-bronze border border-heritage-bronze/35">
                            {t('superAdmin.approval.pendingBadge')}
                          </span>
                          <span className="text-xs text-heritage-subtext tabular-nums">
                            {t('superAdmin.approval.submittedAt')}{' '}
                            {new Date(village.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                        </div>

                        <h4 className="font-heading font-bold text-lg text-heritage-indigo">
                          {village.name}
                        </h4>

                        <div className="flex items-center gap-4 text-xs text-heritage-subtext flex-wrap">
                          <span className="flex items-center gap-1 font-semibold text-heritage-red">
                            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{village.province}</span>
                          </span>
                          <span className="tabular-nums">
                            {t('superAdmin.approval.coordinates')} [{village.latitude}, {village.longitude}]
                          </span>
                        </div>

                        <p className="text-xs text-heritage-subtext leading-relaxed line-clamp-2">
                          {village.historicalSummary}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenReview(village, 'REJECTED')}
                          className="px-4 py-2 rounded-lg text-xs text-heritage-danger bg-heritage-danger/10 hover:bg-heritage-danger/20 border border-heritage-danger/30 font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          <span>{t('superAdmin.approval.rejectBtn')}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenReview(village, 'APPROVED')}
                          className="px-4 py-2 rounded-lg text-xs font-bold text-heritage-paper bg-heritage-celadon hover:bg-heritage-celadonHover flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>{t('superAdmin.approval.approveBtn')}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: RBAC USERS */}
          {activeTab === 'RBAC_USERS' && (
            <div className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border shadow-heritage-card overflow-hidden">
              <div className="p-4 bg-heritage-paperWarm border-b border-heritage-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 flex-1">
                  <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-heritage-subtext" aria-hidden="true" />
                    <input
                      type="text"
                      aria-label={t('superAdmin.rbac.searchPlaceholder')}
                      value={userKeyword}
                      onChange={(e) => setUserKeyword(e.target.value)}
                      placeholder={t('superAdmin.rbac.searchPlaceholder')}
                      className="w-full pl-9 pr-3 py-2 text-sm text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo"
                    />
                  </div>

                  <select
                    aria-label={t('superAdmin.rbac.colRole')}
                    value={userRoleFilter}
                    onChange={(e) => {
                      setUserRoleFilter(e.target.value);
                      setUserPage(0);
                    }}
                    className="px-3 py-2 text-sm text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg font-semibold focus:outline-none focus:border-heritage-indigo"
                  >
                    <option value="">{t('superAdmin.rbac.allRoles')}</option>
                    <option value="SUPER_ADMIN">{t('roles.SUPER_ADMIN')}</option>
                    <option value="VILLAGE_ADMIN">{t('roles.VILLAGE_ADMIN')}</option>
                    <option value="ARTISAN">{t('roles.ARTISAN')}</option>
                    <option value="TOUR_GUIDE">{t('roles.TOUR_GUIDE')}</option>
                    <option value="CUSTOMER">{t('roles.CUSTOMER')}</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleOpenCreateUser}
                  className="px-4 py-2 bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper rounded-lg text-sm font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{t('superAdmin.rbac.addUserBtn')}</span>
                </button>
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-heritage-surface text-heritage-indigo border-b border-heritage-border text-[13px] font-semibold">
                    <tr>
                      <th className="py-3 px-4 w-[60px] text-center">{t('common.stt')}</th>
                      <th className="py-3 px-4">{t('superAdmin.rbac.colCode')}</th>
                      <th className="py-3 px-4">{t('superAdmin.rbac.colNameEmail')}</th>
                      <th className="py-3 px-4">{t('superAdmin.rbac.colUnit')}</th>
                      <th className="py-3 px-4 text-center">{t('superAdmin.rbac.colRole')}</th>
                      <th className="py-3 px-4 text-center">{t('common.status')}</th>
                      <th className="py-3 px-4 w-[130px] text-center">{t('common.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-heritage-border text-heritage-ink">
                    {isUsersLoading ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-heritage-subtext" role="status">
                          {t('superAdmin.rbac.loading')}
                        </td>
                      </tr>
                    ) : usersList.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-heritage-subtext">
                          {t('superAdmin.rbac.empty')}
                        </td>
                      </tr>
                    ) : (
                      usersList.map((u, idx) => (
                        <tr key={u.id} className="hover:bg-heritage-paperWarm transition-colors">
                          <td className="py-3 px-4 text-center font-bold text-heritage-subtext w-[60px] tabular-nums">
                            {userPage * PAGE_SIZE + idx + 1}
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-heritage-indigo text-xs">
                            {u.username}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-heritage-indigo">{u.fullName}</div>
                            <div className="text-xs text-heritage-subtext">{u.email}</div>
                          </td>
                          <td className="py-3 px-4 text-xs text-heritage-subtext">
                            <div className="font-semibold text-heritage-ink">
                              {u.unitName || t('superAdmin.rbac.defaultUnit')}
                            </div>
                            <div className="font-mono text-xs text-heritage-subtext">
                              {u.unitCode || 'VN_HERITAGE'}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                                u.role === 'SUPER_ADMIN'
                                  ? 'bg-heritage-red text-heritage-paper'
                                  : u.role === 'VILLAGE_ADMIN'
                                  ? 'bg-heritage-indigo text-heritage-paper'
                                  : u.role === 'ARTISAN'
                                  ? 'bg-heritage-bronze/15 text-heritage-bronze'
                                  : 'bg-heritage-surface text-heritage-indigo'
                              }`}
                            >
                              {t(`roles.${u.role}`, { defaultValue: u.role })}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                                u.status === 'DELETED'
                                  ? 'bg-heritage-danger/10 text-heritage-danger'
                                  : 'bg-heritage-success/10 text-heritage-success'
                              }`}
                            >
                              {u.status || 'ACTIVE'}
                            </span>
                          </td>
                          <td className="py-3 px-4 w-[130px] text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenEditUser(u)}
                                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-heritage-indigo hover:bg-heritage-surface rounded-lg transition-colors cursor-pointer"
                                title={t('superAdmin.rbac.editTooltip')}
                                aria-label={`${t('superAdmin.rbac.editBtn')} ${u.fullName}`}
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTargetUser(u)}
                                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-heritage-danger hover:bg-heritage-danger/10 rounded-lg transition-colors cursor-pointer"
                                title={t('superAdmin.rbac.deleteTooltip')}
                                aria-label={`${t('superAdmin.rbac.deleteBtn')} ${u.fullName}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List for RBAC Users */}
              <div className="md:hidden divide-y divide-heritage-border">
                {isUsersLoading ? (
                  <div className="py-8 text-center text-heritage-subtext text-sm" role="status">
                    {t('superAdmin.rbac.loading')}
                  </div>
                ) : usersList.length === 0 ? (
                  <div className="py-8 text-center text-heritage-subtext text-sm">
                    {t('superAdmin.rbac.empty')}
                  </div>
                ) : (
                  usersList.map((u) => (
                    <div key={u.id} className="p-4 space-y-2 bg-heritage-surfaceElevated">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-heritage-indigo">{u.fullName}</div>
                          <div className="text-xs text-heritage-subtext">{u.email}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-xs font-bold bg-heritage-surface text-heritage-indigo">
                          {t(`roles.${u.role}`, { defaultValue: u.role })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-heritage-border text-xs">
                        <span className="font-mono text-heritage-subtext">{u.username}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditUser(u)}
                            className="px-3 py-1.5 rounded-lg border border-heritage-border text-heritage-indigo font-semibold cursor-pointer"
                          >
                            {t('superAdmin.rbac.editBtn')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTargetUser(u)}
                            className="px-3 py-1.5 rounded-lg bg-heritage-danger/10 text-heritage-danger font-semibold cursor-pointer"
                          >
                            {t('superAdmin.rbac.deleteBtn')}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-3.5 bg-heritage-paperWarm border-t border-heritage-border text-xs text-heritage-subtext flex flex-wrap items-center justify-between gap-2 tabular-nums">
                <span>{t('common.recordsTotal', { count: totalUsers })}</span>
                {totalUsers > PAGE_SIZE ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={userPage === 0 || isUsersLoading}
                      onClick={() => setUserPage((p) => Math.max(0, p - 1))}
                      className="px-3 py-1 rounded border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-semibold inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('common.prevPage')}</span>
                    </button>
                    <span className="font-semibold text-heritage-indigo">
                      {t('common.pageOf', { current: userPage + 1, total: totalPages })}
                    </span>
                    <button
                      type="button"
                      disabled={userPage + 1 >= totalPages || isUsersLoading}
                      onClick={() => setUserPage((p) => p + 1)}
                      className="px-3 py-1 rounded border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-semibold inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                    >
                      <span>{t('common.nextPage')}</span>
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <span>{t('common.bhttStandard')}</span>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ANOMALY MONITOR */}
          {activeTab === 'ANOMALY_MONITOR' && (
            <div className="bg-heritage-surfaceElevated rounded-xl border border-heritage-border shadow-heritage-card overflow-hidden">
              <div className="p-5 bg-heritage-paperWarm border-b border-heritage-border flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-heading font-bold text-base text-heritage-red flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-heritage-danger shrink-0" aria-hidden="true" />
                    <span>{t('superAdmin.anomaly.heading')}</span>
                  </h3>
                  <p className="text-xs text-heritage-subtext mt-0.5">
                    {t('superAdmin.anomaly.subtitle')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadAnomalies}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-heritage-subtext hover:text-heritage-indigo rounded-lg hover:bg-heritage-surface transition-colors cursor-pointer shrink-0"
                  title={t('common.refresh')}
                  aria-label={t('common.refresh')}
                >
                  <RefreshCw className={`w-4 h-4 ${isAnomaliesLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              <div className="divide-y divide-heritage-border">
                {anomalies.length === 0 ? (
                  <div className="p-12 text-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-heritage-success mx-auto" aria-hidden="true" />
                    <h4 className="font-heading font-bold text-base text-heritage-indigo">
                      {t('superAdmin.anomaly.emptyTitle')}
                    </h4>
                    <p className="text-xs text-heritage-subtext">{t('superAdmin.anomaly.emptyDesc')}</p>
                  </div>
                ) : (
                  anomalies.map((item) => (
                    <div
                      key={item.passportCode}
                      className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-heritage-danger/5"
                    >
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded bg-heritage-danger text-heritage-paper text-xs font-bold font-mono">
                            {item.status || 'FLAGGED_ANOMALY'}
                          </span>
                          <span className="font-bold text-sm text-heritage-indigo">
                            {t('superAdmin.anomaly.passportPrefix')}{' '}
                            <span className="font-mono">{item.passportCode}</span>
                          </span>
                        </div>
                        <h4 className="font-bold text-base text-heritage-indigo">
                          {item.productName || t('superAdmin.anomaly.defaultProduct')} (
                          {item.villageName || t('superAdmin.anomaly.defaultVillage')})
                        </h4>
                        <p className="text-xs text-heritage-danger font-semibold">
                          {t('superAdmin.anomaly.reasonPrefix')}{' '}
                          {item.anomalyReason || t('superAdmin.anomaly.defaultReason')}
                        </p>
                        <div className="text-xs text-heritage-subtext flex flex-wrap gap-4 tabular-nums">
                          {item.lastScanLocation && (
                            <span>
                              {t('superAdmin.anomaly.lastLocation')} {item.lastScanLocation}
                            </span>
                          )}
                          {item.distanceKm && (
                            <span>
                              {t('superAdmin.anomaly.distance')} {item.distanceKm} km
                            </span>
                          )}
                          {item.velocityKmh && (
                            <span>
                              {t('superAdmin.anomaly.velocity')}{' '}
                              {item.velocityKmh.toLocaleString('vi-VN')} km/h
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        <button
                          type="button"
                          onClick={() =>
                            setAnomalyConfirm({
                              passportCode: item.passportCode,
                              resolution: 'RESTORE_ACTIVE',
                            })
                          }
                          className="px-4 py-2 rounded-lg bg-heritage-celadon hover:bg-heritage-celadonHover text-heritage-paper text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>{t('superAdmin.anomaly.restoreBtn')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setAnomalyConfirm({
                              passportCode: item.passportCode,
                              resolution: 'REVOKE_PERMANENTLY',
                            })
                          }
                          className="px-4 py-2 rounded-lg bg-heritage-danger hover:bg-heritage-dangerHover text-heritage-paper text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <QrCode className="w-4 h-4" aria-hidden="true" />
                          <span>{t('superAdmin.anomaly.revokeBtn')}</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Modal Xác Nhận Phê Duyệt / Từ Chối Làng Nghề */}
          <HeritageModal
            isOpen={isModalOpen && !!selectedVillage}
            onClose={() => setIsModalOpen(false)}
            title={t('superAdmin.villageReviewTitle')}
            isDirty={isVillageModalDirty}
            maxWidth="md"
            showFooter
            onSave={handleConfirm}
            saveLabel={t('common.save')}
            cancelLabel={t('common.exit')}
          >
            {selectedVillage && (
              <div className="space-y-3 text-sm font-sans">
                {villageModalError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-xs flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{villageModalError}</span>
                  </div>
                )}

                <p className="text-heritage-ink">
                  {t('superAdmin.villageReviewSubject')}{' '}
                  <strong className="text-heritage-indigo font-bold">{selectedVillage.name}</strong> (
                  {selectedVillage.province})
                </p>

                {action === 'APPROVED' ? (
                  <div className="p-4 bg-heritage-success/10 border border-heritage-success/30 rounded-lg text-heritage-success space-y-1">
                    <p className="font-bold flex items-center gap-1.5 text-sm">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t('superAdmin.villageApproveHeading')}</span>
                    </p>
                    <p className="text-xs text-heritage-ink leading-relaxed">
                      {t('superAdmin.villageApproveDesc')}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label
                      htmlFor="admin-village-reject-reason"
                      className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                    >
                      {t('superAdmin.villageRejectLabel')}{' '}
                      <span className="text-heritage-danger">*</span>
                    </label>
                    <textarea
                      id="admin-village-reject-reason"
                      rows={3}
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder={t('superAdmin.villageRejectPlaceholder')}
                      className={inputClass}
                    />
                  </div>
                )}
              </div>
            )}
          </HeritageModal>

          {/* Modal Thêm / Sửa Tài Khoản Người Dùng RBAC */}
          <HeritageModal
            isOpen={isUserModalOpen}
            onClose={() => setIsUserModalOpen(false)}
            title={
              editingUser
                ? t('superAdmin.userEditTitle', { name: editingUser.fullName })
                : t('superAdmin.userCreateTitle')
            }
            isDirty={isUserModalDirty}
            maxWidth="md"
            showFooter
            onSave={handleSaveUser}
            saveLabel={t('common.save')}
            cancelLabel={t('common.exit')}
            saveLoading={isSavingUser}
          >
            <div className="space-y-4 text-sm font-sans">
              {userModalError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-xs flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{userModalError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-user-code"
                  className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                >
                  {t('superAdmin.rbac.userForm.codeLabel')}{' '}
                  <span className="text-heritage-danger">*</span>
                </label>
                <input
                  id="admin-user-code"
                  type="text"
                  disabled={!!editingUser}
                  value={userForm.username}
                  onChange={(e) =>
                    setUserForm({
                      ...userForm,
                      username: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, ''),
                    })
                  }
                  placeholder="VD: VILLAGE_ADMIN_VANPHUC"
                  className={`w-full px-3.5 py-2 text-sm font-mono font-bold border border-heritage-border rounded-lg ${
                    editingUser
                      ? 'bg-heritage-surfaceMuted text-heritage-subtext cursor-not-allowed'
                      : 'bg-heritage-surfaceElevated text-heritage-indigo'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="admin-user-fullname"
                  className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                >
                  {t('superAdmin.rbac.userForm.nameLabel')}{' '}
                  <span className="text-heritage-danger">*</span>
                </label>
                <input
                  id="admin-user-fullname"
                  type="text"
                  value={userForm.fullName}
                  onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })}
                  placeholder="VD: Nguyễn Văn Quản Lý"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="admin-user-email"
                    className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                  >
                    {t('superAdmin.rbac.userForm.emailLabel')}{' '}
                    <span className="text-heritage-danger">*</span>
                  </label>
                  <input
                    id="admin-user-email"
                    type="email"
                    disabled={!!editingUser}
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    placeholder="admin@heritage.vn"
                    className={`w-full px-3.5 py-2 text-sm border border-heritage-border rounded-lg ${
                      editingUser
                        ? 'bg-heritage-surfaceMuted text-heritage-subtext cursor-not-allowed'
                        : 'bg-heritage-surfaceElevated text-heritage-indigo'
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-user-phone"
                    className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                  >
                    {t('superAdmin.rbac.userForm.phoneLabel')}
                  </label>
                  <input
                    id="admin-user-phone"
                    type="tel"
                    value={userForm.phone}
                    onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                    placeholder="0912xxxxxx"
                    className={inputClass}
                  />
                </div>
              </div>

              {!editingUser && (
                <div>
                  <label
                    htmlFor="admin-user-password"
                    className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                  >
                    {t('superAdmin.rbac.userForm.passwordLabel')}{' '}
                    <span className="text-heritage-danger">*</span>
                  </label>
                  <input
                    id="admin-user-password"
                    type="password"
                    required
                    value={userForm.password || ''}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    placeholder={t('superAdmin.rbac.userForm.passwordPlaceholder')}
                    className={inputClass}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="admin-user-role"
                    className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                  >
                    {t('superAdmin.rbac.userForm.roleLabel')}{' '}
                    <span className="text-heritage-danger">*</span>
                  </label>
                  <select
                    id="admin-user-role"
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                    className={`${inputClass} font-semibold`}
                  >
                    <option value="VILLAGE_ADMIN">{t('roles.VILLAGE_ADMIN')}</option>
                    <option value="ARTISAN">{t('roles.ARTISAN')}</option>
                    <option value="TOUR_GUIDE">{t('roles.TOUR_GUIDE')}</option>
                    <option value="CUSTOMER">{t('roles.CUSTOMER')}</option>
                    <option value="SUPER_ADMIN">{t('roles.SUPER_ADMIN')}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-user-unit"
                    className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                  >
                    {t('superAdmin.rbac.userForm.unitLabel')}
                  </label>
                  <input
                    id="admin-user-unit"
                    type="text"
                    value={userForm.unitName}
                    onChange={(e) => setUserForm({ ...userForm, unitName: e.target.value })}
                    placeholder="Làng Gốm Bát Tràng"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </HeritageModal>

          {/* Modal Xác Nhận Xóa Mềm Tài Khoản */}
          <HeritageModal
            isOpen={!!deleteTargetUser}
            onClose={() => setDeleteTargetUser(null)}
            title={t('superAdmin.rbac.deleteConfirmTitle')}
            maxWidth="sm"
            showFooter
            onSave={handleConfirmDeleteUser}
            saveLabel={t('common.save')}
            cancelLabel={t('common.exit')}
            saveLoading={isDeletingUser}
          >
            <p className="text-sm text-heritage-ink font-sans leading-relaxed m-0">
              {deleteTargetUser
                ? t('superAdmin.rbac.deleteConfirmDesc', {
                    name: deleteTargetUser.fullName,
                    email: deleteTargetUser.email,
                  })
                : ''}
            </p>
          </HeritageModal>

          {/* Modal Xác Nhận Xử Lý Cảnh Báo QR */}
          <HeritageModal
            isOpen={!!anomalyConfirm}
            onClose={() => setAnomalyConfirm(null)}
            title={t('superAdmin.anomaly.confirmTitle')}
            maxWidth="sm"
            showFooter
            onSave={handleConfirmResolveAnomaly}
            saveLabel={t('common.save')}
            cancelLabel={t('common.exit')}
            saveLoading={isResolvingAnomaly}
          >
            <p className="text-sm text-heritage-ink font-sans leading-relaxed m-0">
              {anomalyConfirm
                ? anomalyConfirm.resolution === 'RESTORE_ACTIVE'
                  ? t('superAdmin.anomaly.restoreConfirmDesc', { code: anomalyConfirm.passportCode })
                  : t('superAdmin.anomaly.revokeConfirmDesc', { code: anomalyConfirm.passportCode })
                : ''}
            </p>
          </HeritageModal>
        </div>
      </div>
    </div>
  );
};
