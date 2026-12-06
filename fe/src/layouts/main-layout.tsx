import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Map,
  ShoppingBag,
  QrCode,
  Hammer,
  Globe,
  User,
  Building2,
  ShieldAlert,
  LogOut,
  ChevronDown,
  Compass,
  PackageCheck,
  Award,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import { Toaster } from 'sonner';
import { useAuthStore } from '../stores/useAuthStore';
import { useCartStore } from '../stores/useCartStore';
import { AdaptiveMobileNav } from '../components/navigation/AdaptiveMobileNav';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { AppGlobalSkeleton } from '../components/ui/AppGlobalSkeleton';

const AuthModal = lazy(() =>
  import('../components/auth/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const CartDrawer = lazy(() =>
  import('../components/cart/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const CheckoutModal = lazy(() =>
  import('../components/cart/CheckoutModal').then((m) => ({ default: m.CheckoutModal }))
);
const OrderHistoryModal = lazy(() =>
  import('../components/cart/OrderHistoryModal').then((m) => ({ default: m.OrderHistoryModal }))
);
const HeritageCollectionModal = lazy(() =>
  import('../components/enhancements/HeritageCollectionModal').then((m) => ({
    default: m.HeritageCollectionModal,
  }))
);
const Forbidden403Page = lazy(() =>
  import('../pages/Forbidden403Page').then((m) => ({ default: m.Forbidden403Page }))
);

export const MainLayout: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, isAuthenticated, isAuthModalOpen, isForbidden, setForbidden, logout } =
    useAuthStore();

  const currentRole = user?.role || 'CUSTOMER';
  const normalizedRole = currentRole.replace(/^ROLE_/, '');

  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const [isCollectionModalOpen, setIsCollectionModalOpen] = useState<boolean>(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isOrderHistoryModalOpen, setIsOrderHistoryModalOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);

  const cartItemsCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  // Đóng dropdown tài khoản khi bấm Esc hoặc click ra ngoài
  useEffect(() => {
    if (!isUserMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsUserMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserMenuOpen]);

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'vi' ? 'en' : 'vi';
    i18n.changeLanguage(nextLang);
  };

  const getActiveTab = () => {
    const path = location.pathname;
    if (path.startsWith('/guide')) return 'guide';
    if (path.startsWith('/artisan')) return 'artisan';
    if (path.startsWith('/village')) return 'village';
    if (path.startsWith('/admin')) return 'superadmin';
    if (path.startsWith('/shop') || path.startsWith('/products')) return 'catalog';
    if (path.startsWith('/passport')) return 'passport';
    if (path.startsWith('/heritage-map')) return 'map';
    if (path.startsWith('/community') || path.startsWith('/stories')) return 'community';
    if (path.startsWith('/auth')) return 'auth';
    return 'home';
  };

  const activeTab = getActiveTab();

  const handleTabClick = (tab: string) => {
    switch (tab) {
      case 'home':
        navigate('/');
        break;
      case 'catalog':
        navigate('/shop');
        break;
      case 'passport':
        navigate('/passport/VN-BT882194');
        break;
      case 'map':
        navigate('/heritage-map');
        break;
      case 'community':
        navigate('/community');
        break;
      case 'auth':
        navigate('/auth');
        break;
      case 'guide':
        navigate('/guide');
        break;
      case 'artisan':
        navigate('/artisan');
        break;
      case 'village':
        navigate('/village');
        break;
      case 'superadmin':
        navigate('/admin');
        break;
    }
  };

  const getDefaultTabPath = (role: string) => {
    switch (role) {
      case 'TOUR_GUIDE':
      case 'ROLE_TOUR_GUIDE':
        return '/guide';
      case 'ARTISAN':
      case 'ROLE_ARTISAN':
        return '/artisan';
      case 'VILLAGE_ADMIN':
      case 'ROLE_VILLAGE_ADMIN':
        return '/village';
      case 'SUPER_ADMIN':
      case 'ROLE_SUPER_ADMIN':
        return '/admin';
      case 'CUSTOMER':
      default:
        return '/';
    }
  };

  if (isForbidden) {
    return (
      <Suspense fallback={<AppGlobalSkeleton />}>
        <Forbidden403Page
          onBackToHome={() => {
            setForbidden(false);
            navigate(getDefaultTabPath(currentRole));
          }}
        />
      </Suspense>
    );
  }

  const publicTabs = [
    { key: 'home', label: t('nav.explore'), icon: Landmark },
    { key: 'catalog', label: t('nav.catalog'), icon: ShoppingBag },
    { key: 'passport', label: t('nav.passport'), icon: QrCode },
    { key: 'map', label: t('nav.mapShort'), icon: Map },
    { key: 'community', label: t('nav.community'), icon: Compass },
  ];

  const roleLabel = isAuthenticated ? t(`roles.${currentRole}`, currentRole) : t('nav.guest');

  return (
    <div className="min-h-screen bg-heritage-paper flex flex-col text-heritage-indigo font-sans pb-20 md:pb-0 selection:bg-heritage-red selection:text-heritage-paper">
      {/* Top Heritage Notice Ticker */}
      <div className="bg-heritage-indigo text-heritage-paper/90 text-xs py-1.5 px-4 sm:px-6 lg:px-8 border-b border-heritage-bronze/30 hidden sm:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 text-heritage-goldLight shrink-0" aria-hidden="true" />
            <span className="truncate">{t('ticker.announcement')}</span>
            <span className="hidden lg:inline border-l border-heritage-gold/40 pl-3 text-heritage-goldLight font-medium whitespace-nowrap">
              {t('ticker.ledgerTag')}
            </span>
          </div>
          <div className="flex items-center gap-4 text-heritage-paper/85 shrink-0">
            <span className="hidden xl:inline text-heritage-paper/75">{t('ticker.standard')}</span>
            <button
              type="button"
              onClick={() => navigate('/passport/VN-BT882194')}
              className="hover:text-heritage-goldLight transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <QrCode className="w-3.5 h-3.5 text-heritage-goldLight" aria-hidden="true" />
              <span>{t('ticker.sampleLookup')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Header Neo-Heritage */}
      <header className="sticky top-0 z-[1000] bg-heritage-surfaceElevated border-b border-heritage-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 lg:gap-3">
          {/* Logo Di Sản Bên Trái */}
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label={t('nav.brandName')}
            className="flex items-center gap-3 cursor-pointer group select-none shrink-0 text-left rounded-lg py-1 pr-2 transition-colors"
          >
            <div className="relative">
              <img
                src="/logo.svg"
                alt={t('nav.brandName')}
                className="w-10 h-10 rounded-xl border border-heritage-bronze/40 group-hover:border-heritage-red transition-colors p-0.5 bg-heritage-surfaceElevated object-contain"
              />
              <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-heritage-red rounded-full border border-heritage-paper flex items-center justify-center text-xs font-bold leading-none text-heritage-paper">
                VN
              </span>
            </div>
            <div className="hidden sm:block">
              <span className="wordmark font-heading font-bold text-base md:text-lg text-heritage-indigo tracking-tight block leading-tight">
                {t('nav.brandName')}
              </span>
              <span className="text-xs text-heritage-bronze block font-sans font-medium">
                {t('nav.brandSubtitle')}
              </span>
            </div>
          </button>

          {/* TẦNG 1: Thanh Điều Hướng Khám Phá Công Khai */}
          <nav
            aria-label={t('nav.explore')}
            className="hidden md:flex items-center gap-1 bg-heritage-surface p-1 rounded-full border border-heritage-border"
          >
            {publicTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleTabClick(tab.key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer active:scale-[0.98] ${
                    isActive
                      ? 'bg-heritage-red text-heritage-paper'
                      : 'text-heritage-inkDark hover:text-heritage-red hover:bg-heritage-surfaceElevated'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? 'text-heritage-goldLight' : 'text-heritage-bronze'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Cụm Tiện Ích & TẦNG 2: Không Gian Quản Trị Theo Vai Trò */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/passport/VN-BT882194')}
              className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-heritage-surfaceElevated text-heritage-indigo border border-heritage-bronze/40 hover:border-heritage-red hover:text-heritage-red transition-colors cursor-pointer whitespace-nowrap"
              title={t('nav.quickLookupTitle')}
            >
              <QrCode className="w-3.5 h-3.5 text-heritage-red" aria-hidden="true" />
              <span>{t('nav.quickLookup')}</span>
            </button>

            {isAuthenticated && normalizedRole === 'TOUR_GUIDE' && (
              <button
                type="button"
                onClick={() => handleTabClick('guide')}
                className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors border cursor-pointer ${
                  activeTab === 'guide'
                    ? 'bg-heritage-indigo text-heritage-paper border-heritage-indigo'
                    : 'bg-heritage-surfaceElevated text-heritage-indigo border-heritage-indigo/40 hover:bg-heritage-indigo/10'
                }`}
              >
                <QrCode className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
                <span>{t('nav.guideWorkspace')}</span>
              </button>
            )}

            {isAuthenticated && normalizedRole === 'ARTISAN' && (
              <button
                type="button"
                onClick={() => handleTabClick('artisan')}
                className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors border cursor-pointer ${
                  activeTab === 'artisan'
                    ? 'bg-heritage-red text-heritage-paper border-heritage-red'
                    : 'bg-heritage-surfaceElevated text-heritage-red border-heritage-red/40 hover:bg-heritage-red/10'
                }`}
              >
                <Hammer className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
                <span>{t('nav.artisanStudio')}</span>
              </button>
            )}

            {isAuthenticated && normalizedRole === 'VILLAGE_ADMIN' && (
              <button
                type="button"
                onClick={() => handleTabClick('village')}
                className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors border cursor-pointer ${
                  activeTab === 'village'
                    ? 'bg-heritage-indigo text-heritage-paper border-heritage-indigo'
                    : 'bg-heritage-surfaceElevated text-heritage-indigo border-heritage-indigo/40 hover:bg-heritage-indigo/10'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
                <span>{t('nav.villageAdmin')}</span>
              </button>
            )}

            {isAuthenticated && normalizedRole === 'SUPER_ADMIN' && (
              <button
                type="button"
                onClick={() => handleTabClick('superadmin')}
                className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors border cursor-pointer ${
                  activeTab === 'superadmin'
                    ? 'bg-heritage-indigo text-heritage-paper border-heritage-bronze'
                    : 'bg-heritage-surfaceElevated text-heritage-indigo border-heritage-bronze hover:bg-heritage-indigo/10'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
                <span>{t('nav.superAdmin')}</span>
              </button>
            )}

            {isAuthenticated && normalizedRole === 'CUSTOMER' && (
              <button
                type="button"
                onClick={() => setIsOrderHistoryModalOpen(true)}
                className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-heritage-indigo bg-heritage-surface hover:bg-heritage-border border border-heritage-border transition-colors cursor-pointer whitespace-nowrap"
              >
                <PackageCheck className="w-3.5 h-3.5 text-heritage-celadon" aria-hidden="true" />
                <span>{t('nav.escrowOrders')}</span>
              </button>
            )}

            {/* Nút Ngôn Ngữ */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-heritage-inkDark bg-heritage-surface hover:bg-heritage-border rounded-full transition-colors border border-heritage-border whitespace-nowrap cursor-pointer"
              title={t('nav.languageToggle')}
              aria-label={t('nav.languageToggle')}
            >
              <Globe className="w-3.5 h-3.5 text-heritage-red" aria-hidden="true" />
              <span>{i18n.language === 'vi' ? 'VI' : 'EN'}</span>
            </button>

            {/* Nút Bộ Sưu Tập */}
            <button
              type="button"
              onClick={() => setIsCollectionModalOpen(true)}
              className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-heritage-inkDark bg-heritage-surface hover:bg-heritage-border rounded-full transition-colors border border-heritage-border whitespace-nowrap cursor-pointer"
              title={t('nav.myCollection')}
            >
              <Award className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
              <span>{t('nav.collection')}</span>
            </button>

            {/* Giỏ Hàng Di Sản */}
            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              aria-label={t('nav.cart')}
              title={t('nav.cart')}
              className="relative cursor-pointer w-9 h-9 rounded-full flex items-center justify-center bg-heritage-surface hover:bg-heritage-border transition-colors border border-heritage-border shrink-0 active:scale-95"
            >
              <ShoppingBag className="w-4 h-4 text-heritage-inkDark" aria-hidden="true" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-heritage-red text-heritage-paper text-xs font-bold min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center tabular-nums">
                  {cartItemsCount}
                </span>
              )}
            </button>

            {/* Nút Tài Khoản Người Dùng */}
            <div ref={userMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsUserMenuOpen((prev) => !prev)}
                aria-expanded={isUserMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-1.5 sm:gap-2 pl-1 sm:pl-1.5 pr-2 sm:pr-2.5 py-1 rounded-full bg-heritage-surface hover:bg-heritage-border transition-colors border border-heritage-border text-xs font-medium whitespace-nowrap cursor-pointer max-w-[180px] sm:max-w-none"
              >
                <div className="w-7 h-7 rounded-full bg-heritage-red text-heritage-paper flex items-center justify-center text-xs font-bold shrink-0 border border-heritage-bronze/50">
                  {isAuthenticated && user ? (
                    user.fullName?.charAt(0).toUpperCase()
                  ) : (
                    <User className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </div>
                <div className="hidden lg:flex flex-col text-left leading-tight">
                  <span className="max-w-[110px] truncate text-heritage-inkDark text-xs font-bold">
                    {isAuthenticated && user ? user.fullName : t('nav.login')}
                  </span>
                  <span className="text-xs text-heritage-red font-medium">
                    {roleLabel}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-heritage-subtext shrink-0" aria-hidden="true" />
              </button>

              {isUserMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-72 bg-heritage-surfaceElevated rounded-xl shadow-heritage-card border border-heritage-border py-2 z-50 text-xs font-sans"
                >
                  <div className="px-4 py-3 border-b border-heritage-border bg-heritage-paper rounded-t-xl">
                    <p className="font-bold text-heritage-indigo text-sm">
                      {isAuthenticated && user ? user.fullName : t('nav.guestAccountTitle')}
                    </p>
                    <p className="text-xs text-heritage-subtext truncate mt-0.5">
                      {isAuthenticated && user ? user.email : t('nav.guestAccountDesc')}
                    </p>
                    <span className="inline-block mt-1.5 px-2.5 py-0.5 bg-heritage-red/10 text-heritage-red rounded-full text-xs font-semibold border border-heritage-red/20">
                      {t('nav.roleLabel')}: {roleLabel}
                    </span>
                  </div>

                  {isAuthenticated && normalizedRole === 'TOUR_GUIDE' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        navigate('/guide');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-heritage-indigo hover:bg-heritage-paper font-bold flex items-center gap-2 transition-colors border-b border-heritage-border/50 cursor-pointer whitespace-nowrap"
                    >
                      <QrCode className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
                      <span className="truncate">{t('nav.menuGuide')}</span>
                    </button>
                  )}

                  {isAuthenticated && normalizedRole === 'ARTISAN' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        navigate('/artisan');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-heritage-red hover:bg-heritage-paper font-bold flex items-center gap-2 transition-colors border-b border-heritage-border/50 cursor-pointer whitespace-nowrap"
                    >
                      <Hammer className="w-4 h-4 text-heritage-red shrink-0" aria-hidden="true" />
                      <span className="truncate">{t('nav.menuArtisan')}</span>
                    </button>
                  )}

                  {isAuthenticated && normalizedRole === 'VILLAGE_ADMIN' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        navigate('/village');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-heritage-indigo hover:bg-heritage-paper font-bold flex items-center gap-2 transition-colors border-b border-heritage-border/50 cursor-pointer whitespace-nowrap"
                    >
                      <Building2 className="w-4 h-4 text-heritage-indigo shrink-0" aria-hidden="true" />
                      <span className="truncate">{t('nav.menuVillage')}</span>
                    </button>
                  )}

                  {isAuthenticated && normalizedRole === 'SUPER_ADMIN' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        navigate('/admin');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-heritage-indigo hover:bg-heritage-paper font-bold flex items-center gap-2 transition-colors border-b border-heritage-border/50 cursor-pointer whitespace-nowrap"
                    >
                      <ShieldAlert className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
                      <span className="truncate">{t('nav.menuAdmin')}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsOrderHistoryModalOpen(true);
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full px-4 py-2.5 text-left text-heritage-indigo hover:bg-heritage-paper font-semibold flex items-center gap-2 transition-colors border-b border-heritage-border/50 cursor-pointer whitespace-nowrap"
                  >
                    <PackageCheck className="w-4 h-4 text-heritage-celadon shrink-0" aria-hidden="true" />
                    <span className="truncate">{t('nav.myOrders')}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsCollectionModalOpen(true);
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full px-4 py-2.5 text-left text-heritage-indigo hover:bg-heritage-paper font-semibold flex items-center gap-2 transition-colors border-b border-heritage-border/50 cursor-pointer whitespace-nowrap"
                  >
                    <Award className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
                    <span className="truncate">{t('nav.myCollection')}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      navigate('/auth');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full px-4 py-2.5 text-left text-heritage-indigo hover:bg-heritage-paper font-semibold flex items-center gap-2 transition-colors border-b border-heritage-border/50 cursor-pointer whitespace-nowrap"
                  >
                    <User className="w-4 h-4 text-heritage-red shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {isAuthenticated ? t('nav.profileAccount') : t('nav.loginRegister')}
                    </span>
                  </button>

                  {isAuthenticated && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        logout();
                        setIsUserMenuOpen(false);
                        navigate('/auth');
                      }}
                      className="w-full px-4 py-2.5 text-left text-heritage-red hover:bg-heritage-danger/10 font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t('nav.logout')}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Area */}
      <main className="flex-1">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>

      {/* Lazy-Loaded Heavy Drawers & Modals to keep entry chunk <= 450 kB gzip */}
      {isCartDrawerOpen && (
        <Suspense fallback={null}>
          <CartDrawer
            isOpen={isCartDrawerOpen}
            onClose={() => setIsCartDrawerOpen(false)}
            onCheckout={() => {
              setIsCartDrawerOpen(false);
              setIsCheckoutModalOpen(true);
            }}
            onOpenOrderHistory={() => {
              setIsCartDrawerOpen(false);
              setIsOrderHistoryModalOpen(true);
            }}
          />
        </Suspense>
      )}

      {isCheckoutModalOpen && (
        <Suspense fallback={null}>
          <CheckoutModal
            isOpen={isCheckoutModalOpen}
            onClose={() => setIsCheckoutModalOpen(false)}
            onSuccess={() => {
              setIsCheckoutModalOpen(false);
              setIsOrderHistoryModalOpen(true);
            }}
          />
        </Suspense>
      )}

      {isOrderHistoryModalOpen && (
        <Suspense fallback={null}>
          <OrderHistoryModal
            isOpen={isOrderHistoryModalOpen}
            onClose={() => setIsOrderHistoryModalOpen(false)}
          />
        </Suspense>
      )}

      {isCollectionModalOpen && (
        <Suspense fallback={null}>
          <HeritageCollectionModal
            isOpen={isCollectionModalOpen}
            onClose={() => setIsCollectionModalOpen(false)}
            onSelectPassport={(code: string) => {
              navigate(`/passport/${code}`);
            }}
          />
        </Suspense>
      )}

      {isAuthModalOpen && (
        <Suspense fallback={null}>
          <AuthModal />
        </Suspense>
      )}

      {/* MOBILE ADAPTIVE BOTTOM NAVIGATION BAR */}
      <AdaptiveMobileNav activeTab={activeTab} onSelectTab={handleTabClick} />

      {/* Global Toast Notification System */}
      <Toaster position="top-right" richColors />

      {/* Footer Indochine Neo-Heritage (Hiển thị đầy đủ trên cả mobile & desktop; ẩn ở Admin Workspace) */}
      {!location.pathname.startsWith('/admin') && (
        <footer className="bg-heritage-indigo text-heritage-paper pt-12 pb-24 md:pt-16 md:pb-12 mt-16 md:mt-20 border-t-2 border-heritage-bronze">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 pb-10 border-b border-heritage-paper/15">
              {/* Cột 1: Giới thiệu & Sứ mệnh */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo.svg"
                    alt={t('footer.brandTitle')}
                    className="w-10 h-10 rounded-xl border border-heritage-bronze/50 p-1 bg-heritage-surfaceElevated object-contain"
                  />
                  <div>
                    <h4 className="wordmark font-heading font-bold text-lg text-heritage-paper leading-tight">
                      {t('footer.brandTitle')}
                    </h4>
                    <span className="text-xs text-heritage-goldLight block font-medium">
                      {t('footer.brandSubtitle')}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-heritage-paper/80 leading-relaxed font-sans">
                  {t('footer.description')}
                </p>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-heritage-paper/10 border border-heritage-bronze/40 text-xs text-heritage-goldLight font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-heritage-goldLight shrink-0" aria-hidden="true" />
                  <span>{t('footer.verifiedTag')}</span>
                </div>
              </div>

              {/* Cột 2: Danh mục Làng nghề */}
              <div className="space-y-3">
                <h5 className="font-heading font-bold text-sm text-heritage-goldLight border-b border-heritage-bronze/30 pb-2">
                  {t('footer.villagesHeading')}
                </h5>
                <ul className="space-y-2 text-xs text-heritage-paper/80">
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('/shop')}
                      className="hover:text-heritage-goldLight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t('footer.villageBatTrang')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('/shop')}
                      className="hover:text-heritage-goldLight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t('footer.villageVanPhuc')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('/shop')}
                      className="hover:text-heritage-goldLight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t('footer.villageDaiBai')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('/shop')}
                      className="hover:text-heritage-goldLight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t('footer.villageDongKy')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('/shop')}
                      className="hover:text-heritage-goldLight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t('footer.villageDongHo')}
                    </button>
                  </li>
                </ul>
              </div>

              {/* Cột 3: Công Nghệ Bảo Chứng */}
              <div className="space-y-3">
                <h5 className="font-heading font-bold text-sm text-heritage-goldLight border-b border-heritage-bronze/30 pb-2">
                  {t('footer.techHeading')}
                </h5>
                <ul className="space-y-2 text-xs text-heritage-paper/80">
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('/passport/VN-BT882194')}
                      className="hover:text-heritage-goldLight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t('footer.techPassport')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('/passport/VN-BT882194')}
                      className="hover:text-heritage-goldLight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t('footer.techMagnifier')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('/shop')}
                      className="hover:text-heritage-goldLight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t('footer.techEscrow')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('/heritage-map')}
                      className="hover:text-heritage-goldLight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t('footer.techMap')}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('/community')}
                      className="hover:text-heritage-goldLight transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t('footer.techCommunity')}
                    </button>
                  </li>
                </ul>
              </div>

              {/* Cột 4: Hỗ Trợ & Bản Quyền */}
              <div className="space-y-3">
                <h5 className="font-heading font-bold text-sm text-heritage-goldLight border-b border-heritage-bronze/30 pb-2">
                  {t('footer.supportHeading')}
                </h5>
                <div className="text-xs text-heritage-paper/80 space-y-2 leading-relaxed">
                  <p>
                    {t('footer.hotlineLabel')}{' '}
                    <strong className="text-heritage-paper tabular-nums">{t('footer.hotlineValue')}</strong>
                  </p>
                  <p>
                    {t('footer.emailLabel')}{' '}
                    <strong className="text-heritage-paper">{t('footer.emailValue')}</strong>
                  </p>
                  <p>{t('footer.address')}</p>
                  <div className="pt-2">
                    <span className="text-xs text-heritage-paper/75 block">{t('footer.certLabel')}</span>
                    <span className="text-xs font-sans text-heritage-goldLight font-semibold">
                      {t('footer.certValue')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-heritage-paper/75">
              <p>{t('footer.copyright')}</p>
              <p>{t('footer.authenticity')}</p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
