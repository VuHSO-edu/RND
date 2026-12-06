import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  User,
  Lock,
  Phone,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  Compass,
  Hammer,
  Building2,
  CheckCircle2,
  ArrowRight,
  LogOut,
  ArrowLeft,
  Shield,
  QrCode,
  AlertCircle,
} from 'lucide-react';
import { useAuthStore } from '../../../stores/useAuthStore';

type DemoRole = 'CUSTOMER' | 'ARTISAN' | 'VILLAGE_ADMIN' | 'SUPER_ADMIN' | 'TOUR_GUIDE';
type RegisterRole = 'ROLE_CUSTOMER' | 'ROLE_ARTISAN' | 'ROLE_VILLAGE_ADMIN' | 'ROLE_TOUR_GUIDE';
type LicenseType = 'INTERNATIONAL' | 'DOMESTIC';

interface DemoAccount {
  role: DemoRole;
  email: string;
  password: string;
  icon: React.ElementType;
}

interface HttpLikeError {
  status?: number;
  isNetworkError?: boolean;
  message?: string;
}

function asHttpError(err: unknown): HttpLikeError {
  if (typeof err === 'object' && err !== null) {
    return err as HttpLikeError;
  }
  return { message: err instanceof Error ? err.message : undefined };
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  { role: 'TOUR_GUIDE', email: 'guide@heritage.vn', password: 'Heritage@2026', icon: QrCode },
  { role: 'CUSTOMER', email: 'customer@heritage.vn', password: 'Heritage@2026', icon: Compass },
  { role: 'ARTISAN', email: 'artisan.bui@heritage.vn', password: 'Heritage@2026', icon: Hammer },
  { role: 'VILLAGE_ADMIN', email: 'village.admin@heritage.vn', password: 'Heritage@2026', icon: Building2 },
  { role: 'SUPER_ADMIN', email: 'superadmin@heritage.vn', password: 'Heritage@2026', icon: Shield },
];

export const HeritageAuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('portals');

  const onSuccessRedirect = (role: string) => {
    const normalized = role.replace(/^ROLE_/, '');
    switch (normalized) {
      case 'TOUR_GUIDE':
        navigate('/guide');
        break;
      case 'ARTISAN':
        navigate('/artisan');
        break;
      case 'VILLAGE_ADMIN':
        navigate('/village');
        break;
      case 'SUPER_ADMIN':
        navigate('/admin');
        break;
      case 'CUSTOMER':
      default:
        navigate('/');
        break;
    }
  };

  const onBackToHome = () => navigate('/heritage-map');

  const { user, isAuthenticated, login, register, logout, switchDevRole, isLoading: storeLoading } =
    useAuthStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RegisterRole>('ROLE_CUSTOMER');

  const [identifier, setIdentifier] = useState('artisan.bui@heritage.vn');
  const [password, setPassword] = useState('Heritage@2026');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [villageName, setVillageName] = useState('');
  const [craftType, setCraftType] = useState('');
  const [province] = useState('Hà Nội');
  const [artisanTitle] = useState('Nghệ Nhân Ưu Tú');

  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseType, setLicenseType] = useState<LicenseType>('INTERNATIONAL');
  const [travelAgency, setTravelAgency] = useState('');
  const [spokenLanguages, setSpokenLanguages] = useState('vi,en');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  const showAuthError = (msg: string) => {
    setErrorMessage(msg);
    toast.error(msg);
  };

  const handleQuickDemoLogin = async (account: DemoAccount) => {
    setErrorMessage(null);
    setIdentifier(account.email);
    setPassword(account.password);
    setIsSubmitting(true);

    try {
      await login({
        identifier: account.email,
        password: account.password,
      });
      const currentUser = useAuthStore.getState().user;
      onSuccessRedirect(currentUser?.role || account.role);
    } catch {
      switchDevRole(account.role);
      onSuccessRedirect(account.role);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        const cleanIdentifier = identifier.trim();
        const cleanPassword = password.trim();
        if (!cleanIdentifier || !cleanPassword) {
          showAuthError(t('auth.validation.missingCredentials'));
          return;
        }

        try {
          await login({
            identifier: cleanIdentifier,
            password: cleanPassword,
          });
          const currentUser = useAuthStore.getState().user;
          if (currentUser) {
            onSuccessRedirect(currentUser.role);
          }
        } catch (err: unknown) {
          const apiErr = asHttpError(err);
          if (apiErr.status === 400 || apiErr.status === 401 || apiErr.status === 403) {
            showAuthError(apiErr.message || t('auth.validation.invalidCredentials'));
            return;
          }

          if (cleanPassword !== 'Heritage@2026' && cleanPassword !== '123456') {
            showAuthError(t('auth.validation.invalidCredentials'));
            return;
          }

          const lower = cleanIdentifier.toLowerCase();
          let fallbackRole: DemoRole = 'CUSTOMER';
          if (lower.includes('guide') || lower.includes('hdv') || lower.includes('doan')) {
            fallbackRole = 'TOUR_GUIDE';
          } else if (lower.includes('artisan') || lower.includes('tho') || lower.includes('gom')) {
            fallbackRole = 'ARTISAN';
          } else if (lower.includes('village') || lower.includes('quanly') || lower.includes('lang')) {
            fallbackRole = 'VILLAGE_ADMIN';
          } else if (lower.includes('admin') || lower.includes('cuc')) {
            fallbackRole = 'SUPER_ADMIN';
          }

          switchDevRole(fallbackRole);
          onSuccessRedirect(fallbackRole);
        }
      } else {
        if (!fullName.trim() || !password.trim()) {
          showAuthError(t('auth.validation.missingRegisterFields'));
          return;
        }

        try {
          await register({
            fullName: fullName.trim(),
            email: email.trim() || undefined,
            phone: phone.trim() || undefined,
            password: password.trim(),
            role: selectedRole,
            villageName: selectedRole === 'ROLE_VILLAGE_ADMIN' ? villageName.trim() : undefined,
            craftType:
              selectedRole === 'ROLE_VILLAGE_ADMIN' || selectedRole === 'ROLE_ARTISAN'
                ? craftType.trim() || undefined
                : undefined,
            province: selectedRole === 'ROLE_VILLAGE_ADMIN' ? province.trim() : undefined,
            title: selectedRole === 'ROLE_ARTISAN' ? artisanTitle.trim() : undefined,
            licenseNumber: selectedRole === 'ROLE_TOUR_GUIDE' ? licenseNumber.trim() || undefined : undefined,
            licenseType: selectedRole === 'ROLE_TOUR_GUIDE' ? licenseType : undefined,
            travelAgency: selectedRole === 'ROLE_TOUR_GUIDE' ? travelAgency.trim() || undefined : undefined,
            spokenLanguages:
              selectedRole === 'ROLE_TOUR_GUIDE' ? spokenLanguages.trim() || undefined : undefined,
          });

          setRegisteredSuccess(true);
          window.setTimeout(() => {
            const currentUser = useAuthStore.getState().user;
            if (currentUser) {
              onSuccessRedirect(currentUser.role);
            }
          }, 1200);
        } catch (err: unknown) {
          const apiErr = asHttpError(err);
          if (apiErr.status === 400 || apiErr.status === 409) {
            showAuthError(apiErr.message || t('auth.validation.registerFailed'));
            return;
          }
          const cleanRole = selectedRole.replace(/^ROLE_/, '');
          switchDevRole(cleanRole);
          onSuccessRedirect(cleanRole);
        }
      }
    } catch (err: unknown) {
      const parsed = asHttpError(err);
      showAuthError(parsed.message || t('auth.validation.actionFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAuthenticated && user) {
    const normalizedRole = user.role.replace(/^ROLE_/, '');
    const badgeColors: Record<string, string> = {
      TOUR_GUIDE: 'bg-heritage-indigo text-heritage-goldLight border-heritage-bronze/50',
      ARTISAN: 'bg-heritage-red text-heritage-goldLight border-heritage-bronze/50',
      VILLAGE_ADMIN: 'bg-heritage-indigo text-heritage-goldLight border-heritage-bronze/50',
      SUPER_ADMIN: 'bg-heritage-indigo text-heritage-goldLight border-heritage-gold',
      CUSTOMER: 'bg-heritage-celadon text-heritage-paper border-heritage-paper/30',
    };
    const roleKey =
      normalizedRole in badgeColors ? normalizedRole : 'CUSTOMER';
    const currentBadgeLabel = t(`auth.roleBadges.${roleKey}.label`);
    const currentBadgeDesc = t(`auth.roleBadges.${roleKey}.desc`);
    const currentBadgeColor = badgeColors[roleKey];

    return (
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 font-sans">
        <div className="bg-heritage-surfaceElevated rounded-2xl border border-heritage-border shadow-heritage-card overflow-hidden">
          <div className="p-8 bg-heritage-indigo text-heritage-paper border-b-2 border-heritage-bronze">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 rounded-2xl bg-heritage-red border-2 border-heritage-bronze flex items-center justify-center text-heritage-paper text-3xl font-heading font-bold shrink-0">
                  {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'DS'}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-3 py-1 rounded-md text-xs font-bold border ${currentBadgeColor}`}>
                      {currentBadgeLabel}
                    </span>
                    <span className="text-xs text-heritage-paper/80 tabular-nums">
                      ID #{user.userId || '88219'}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-paper">
                    {user.fullName}
                  </h2>
                  <p className="text-xs text-heritage-paper/85 flex items-center gap-2 flex-wrap">
                    <span>{user.email || user.phone}</span>
                    <span aria-hidden="true">|</span>
                    <span>{user.villageName || t('auth.profile.defaultVillage')}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => logout()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-heritage-paper bg-heritage-paper/10 hover:bg-heritage-red border border-heritage-paper/25 transition-colors self-start sm:self-center cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                <span>{t('auth.profile.logout')}</span>
              </button>
            </div>
          </div>

          <div className="p-8 space-y-6 bg-heritage-paperWarm">
            <div className="p-5 rounded-xl bg-heritage-surfaceElevated border border-heritage-border space-y-2">
              <h4 className="text-sm font-bold text-heritage-indigo flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-heritage-bronze" aria-hidden="true" />
                <span>{t('auth.profile.privilegesTitle')}</span>
              </h4>
              <p className="text-sm text-heritage-subtext leading-relaxed">{currentBadgeDesc}</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button
                type="button"
                onClick={() => onSuccessRedirect(user.role)}
                className="w-full sm:w-auto flex-1 min-h-[48px] px-8 rounded-xl bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-sm flex items-center justify-center gap-3 transition-colors cursor-pointer"
              >
                <span>{t('auth.profile.enterWorkspace', { role: currentBadgeLabel })}</span>
                <ArrowRight className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onBackToHome}
                className="w-full sm:w-auto px-6 min-h-[48px] rounded-xl font-bold text-sm text-heritage-indigo bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border transition-colors cursor-pointer"
              >
                {t('auth.profile.returnToMap')}
              </button>
            </div>

            <div className="pt-6 border-t border-heritage-border">
              <div className="text-xs font-bold text-heritage-indigo mb-1">
                {t('auth.demoSectionTitle')}
              </div>
              <p className="text-xs text-heritage-subtext mb-3">{t('auth.demoEnvironmentNote')}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {DEMO_ACCOUNTS.map((acc) => {
                  const Icon = acc.icon;
                  const isCurrent = normalizedRole === acc.role;
                  return (
                    <button
                      key={acc.role}
                      type="button"
                      onClick={() => handleQuickDemoLogin(acc)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-heritage-indigo text-heritage-paper border-heritage-indigo'
                          : 'bg-heritage-surfaceElevated text-heritage-ink border-heritage-border hover:border-heritage-red'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isCurrent ? 'text-heritage-goldLight' : 'text-heritage-red'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{t(`auth.demoAccounts.${acc.role}.label`)}</span>
                      </div>
                      <div
                        className={`text-xs mt-1 font-mono truncate ${
                          isCurrent ? 'text-heritage-paper/85' : 'text-heritage-subtext'
                        }`}
                      >
                        {acc.email}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const registerRoles: Array<{
    role: RegisterRole;
    key: 'CUSTOMER' | 'TOUR_GUIDE' | 'ARTISAN' | 'VILLAGE_ADMIN';
    icon: React.ElementType;
  }> = [
    { role: 'ROLE_CUSTOMER', key: 'CUSTOMER', icon: Compass },
    { role: 'ROLE_TOUR_GUIDE', key: 'TOUR_GUIDE', icon: QrCode },
    { role: 'ROLE_ARTISAN', key: 'ARTISAN', icon: Hammer },
    { role: 'ROLE_VILLAGE_ADMIN', key: 'VILLAGE_ADMIN', icon: Building2 },
  ];

  const inputClass =
    'w-full px-3 py-2.5 text-sm rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo focus:border-heritage-indigo focus:outline-none';
  const inputIconClass =
    'w-full pl-9 pr-3.5 py-2.5 text-sm rounded-xl border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo focus:border-heritage-red focus:outline-none';

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-10 font-sans">
      <button
        type="button"
        onClick={onBackToHome}
        className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-heritage-indigo hover:text-heritage-red transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t('auth.backToMap')}</span>
      </button>

      <div className="bg-heritage-surfaceElevated rounded-2xl border border-heritage-border shadow-heritage-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
        <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between bg-heritage-indigo text-heritage-paper border-b lg:border-b-0 lg:border-r border-heritage-bronze/40">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-heritage-red border border-heritage-bronze flex items-center justify-center text-heritage-paper font-heading font-bold text-xl">
                DS
              </div>
              <div>
                <span className="wordmark font-heading font-bold text-lg text-heritage-paper block">
                  {t('auth.brandName')}
                </span>
                <span className="text-xs text-heritage-goldLight font-sans font-semibold">
                  {t('auth.brandTagline')}
                </span>
              </div>
            </div>

            <div className="pt-6 space-y-3">
              <span className="px-3 py-1 rounded-md text-xs font-bold bg-heritage-bronze/25 text-heritage-goldLight border border-heritage-bronze/40 inline-block">
                {mode === 'login' ? t('auth.loginBadge') : t('auth.registerBadge')}
              </span>
              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-paper leading-tight">
                {mode === 'login' ? t('auth.loginHeading') : t('auth.registerHeading')}
              </h2>
              <p className="text-sm text-heritage-paper/85 leading-relaxed">{t('auth.sidebarDesc')}</p>
            </div>
          </div>

          <div className="pt-8 mt-6 border-t border-heritage-paper/15 space-y-3">
            <p className="text-xs text-heritage-paper/80">
              {mode === 'login' ? t('auth.noAccountPrompt') : t('auth.hasAccountPrompt')}
            </p>
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setErrorMessage(null);
              }}
              className="w-full py-3 px-6 rounded-xl font-bold text-sm border border-heritage-bronze bg-heritage-paper/10 hover:bg-heritage-paper/20 text-heritage-paper transition-colors text-center flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{mode === 'login' ? t('auth.switchToRegister') : t('auth.switchToLogin')}</span>
              <ArrowRight className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-heritage-surfaceElevated">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-heritage-border pb-4">
              <div>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-heritage-indigo">
                  {mode === 'login' ? t('auth.formLoginTitle') : t('auth.formRegisterTitle')}
                </h3>
                <p className="text-xs text-heritage-subtext mt-0.5">
                  {mode === 'login' ? t('auth.formLoginSubtitle') : t('auth.formRegisterSubtitle')}
                </p>
              </div>

              <div className="flex bg-heritage-paperWarm p-1 rounded-xl border border-heritage-border gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMessage(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mode === 'login'
                      ? 'bg-heritage-indigo text-heritage-paper'
                      : 'text-heritage-indigo hover:text-heritage-red'
                  }`}
                >
                  {t('auth.tabLogin')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMessage(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mode === 'register'
                      ? 'bg-heritage-indigo text-heritage-paper'
                      : 'text-heritage-indigo hover:text-heritage-red'
                  }`}
                >
                  {t('auth.tabRegister')}
                </button>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 bg-heritage-danger/10 border border-heritage-danger/30 rounded-xl text-sm text-heritage-danger flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="font-bold">[BHTT]</strong> {errorMessage}
                </span>
              </div>
            )}

            {registeredSuccess && (
              <div
                role="status"
                className="p-4 bg-heritage-success/10 border border-heritage-success/30 rounded-xl text-sm text-heritage-success flex items-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="font-bold">{t('auth.registerSuccessTitle')}</div>
                  <div>{t('auth.registerSuccessDesc')}</div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-heritage-inkDark block">
                    {t('auth.roleSelectLabel')}{' '}
                    <span className="text-heritage-danger" aria-hidden="true">
                      *
                    </span>
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {registerRoles.map((item) => {
                      const isSel = selectedRole === item.role;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.role}
                          type="button"
                          aria-pressed={isSel}
                          onClick={() => setSelectedRole(item.role)}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                            isSel
                              ? 'border-heritage-red bg-heritage-red/10'
                              : 'border-heritage-border bg-heritage-surfaceElevated hover:bg-heritage-paperWarm'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isSel ? 'text-heritage-red' : 'text-heritage-indigo'
                              }`}
                              aria-hidden="true"
                            />
                            <span
                              className={`text-xs font-bold ${
                                isSel ? 'text-heritage-red' : 'text-heritage-indigo'
                              }`}
                            >
                              {t(`auth.registerRoles.${item.key}.label`)}
                            </span>
                          </div>
                          <p className="text-xs text-heritage-subtext mt-1 leading-tight">
                            {t(`auth.registerRoles.${item.key}.sub`)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {mode === 'register' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label
                      htmlFor="auth-page-fullname"
                      className="text-xs font-semibold text-heritage-inkDark block"
                    >
                      {t('auth.fullNameLabel')}{' '}
                      <span className="text-heritage-danger" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-3 text-heritage-subtext" aria-hidden="true" />
                      <input
                        id="auth-page-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={t('auth.fullNamePlaceholder')}
                        className={inputIconClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="auth-page-phone"
                      className="text-xs font-semibold text-heritage-inkDark block"
                    >
                      {t('auth.phoneLabel')}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3 top-3 text-heritage-subtext" aria-hidden="true" />
                      <input
                        id="auth-page-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t('auth.phonePlaceholder')}
                        className={inputIconClass}
                      />
                    </div>
                  </div>
                </div>
              )}

              {mode === 'register' && selectedRole === 'ROLE_VILLAGE_ADMIN' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-heritage-paperWarm rounded-xl border border-heritage-border">
                  <div className="space-y-1">
                    <label
                      htmlFor="auth-page-village"
                      className="text-xs font-semibold text-heritage-inkDark block"
                    >
                      {t('auth.villageFields.villageName')}
                    </label>
                    <input
                      id="auth-page-village"
                      type="text"
                      value={villageName}
                      onChange={(e) => setVillageName(e.target.value)}
                      placeholder={t('auth.villageFields.villagePlaceholder')}
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="auth-page-craft"
                      className="text-xs font-semibold text-heritage-inkDark block"
                    >
                      {t('auth.villageFields.craftType')}
                    </label>
                    <input
                      id="auth-page-craft"
                      type="text"
                      value={craftType}
                      onChange={(e) => setCraftType(e.target.value)}
                      placeholder={t('auth.villageFields.craftPlaceholder')}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {mode === 'register' && selectedRole === 'ROLE_TOUR_GUIDE' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-heritage-paperWarm rounded-xl border border-heritage-border">
                  <div className="space-y-1">
                    <label
                      htmlFor="auth-page-license"
                      className="text-xs font-semibold text-heritage-inkDark block"
                    >
                      {t('auth.tourGuideFields.licenseNumber')}{' '}
                      <span className="text-heritage-danger" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="auth-page-license"
                      type="text"
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value.toUpperCase())}
                      placeholder={t('auth.tourGuideFields.licensePlaceholder')}
                      required
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="auth-page-license-type"
                      className="text-xs font-semibold text-heritage-inkDark block"
                    >
                      {t('auth.tourGuideFields.licenseType')}
                    </label>
                    <select
                      id="auth-page-license-type"
                      value={licenseType}
                      onChange={(e) => setLicenseType(e.target.value as LicenseType)}
                      className={inputClass}
                    >
                      <option value="INTERNATIONAL">{t('auth.tourGuideFields.international')}</option>
                      <option value="DOMESTIC">{t('auth.tourGuideFields.domestic')}</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="auth-page-agency"
                      className="text-xs font-semibold text-heritage-inkDark block"
                    >
                      {t('auth.tourGuideFields.travelAgency')}
                    </label>
                    <input
                      id="auth-page-agency"
                      type="text"
                      value={travelAgency}
                      onChange={(e) => setTravelAgency(e.target.value)}
                      placeholder={t('auth.tourGuideFields.travelAgencyPlaceholder')}
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="auth-page-langs"
                      className="text-xs font-semibold text-heritage-inkDark block"
                    >
                      {t('auth.tourGuideFields.spokenLanguages')}
                    </label>
                    <input
                      id="auth-page-langs"
                      type="text"
                      value={spokenLanguages}
                      onChange={(e) => setSpokenLanguages(e.target.value)}
                      placeholder={t('auth.tourGuideFields.spokenLanguagesPlaceholder')}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label
                  htmlFor="auth-page-identifier"
                  className="text-xs font-semibold text-heritage-inkDark block"
                >
                  {mode === 'login' ? t('auth.loginIdentifierLabel') : t('auth.emailRegisterLabel')}{' '}
                  <span className="text-heritage-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-heritage-subtext" aria-hidden="true" />
                  <input
                    id="auth-page-identifier"
                    type="text"
                    required
                    value={mode === 'login' ? identifier : email}
                    onChange={(e) =>
                      mode === 'login' ? setIdentifier(e.target.value) : setEmail(e.target.value)
                    }
                    placeholder={mode === 'login' ? 'artisan.bui@heritage.vn' : 'email@heritage.vn'}
                    className={inputIconClass}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="auth-page-password"
                  className="text-xs font-semibold text-heritage-inkDark block"
                >
                  {t('auth.passwordLabel')}{' '}
                  <span className="text-heritage-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-heritage-subtext" aria-hidden="true" />
                  <input
                    id="auth-page-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('auth.passwordPlaceholder')}
                    className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo focus:border-heritage-red focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                    className="absolute right-3 top-2.5 text-heritage-subtext hover:text-heritage-indigo cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || storeLoading}
                  className="w-full min-h-[48px] py-3 px-6 rounded-xl bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-base transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span className="w-5 h-5 border-2 border-heritage-paper border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5 text-heritage-goldLight" aria-hidden="true" />
                      <span>
                        {mode === 'login' ? t('auth.submitLogin') : t('auth.submitRegister')}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {mode === 'login' && (
              <div className="pt-4 border-t border-heritage-border space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-heritage-indigo">
                    {t('auth.demoSectionTitle')}
                  </span>
                  <span className="text-xs text-heritage-subtext font-mono">
                    {t('auth.demoPasswordHint')}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {DEMO_ACCOUNTS.map((acc) => {
                    const Icon = acc.icon;
                    return (
                      <button
                        key={acc.role}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handleQuickDemoLogin(acc)}
                        className="p-2.5 rounded-xl bg-heritage-paperWarm border border-heritage-border hover:border-heritage-red hover:bg-heritage-surfaceElevated text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-heritage-red/10 text-heritage-red flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-heritage-indigo truncate">
                              {t(`auth.demoAccounts.${acc.role}.label`)}
                            </div>
                            <div className="text-xs text-heritage-subtext font-mono truncate">
                              {acc.email}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-heritage-red shrink-0" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="pt-6 text-center text-xs text-heritage-subtext">
            {t('auth.securityFooter')}
          </div>
        </div>
      </div>
    </div>
  );
};
