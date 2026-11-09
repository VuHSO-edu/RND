import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  Map, ShoppingBag, QrCode, Hammer, Globe, User, 
  Building2, ShieldAlert, LogOut, ChevronDown, Compass, PackageCheck,
  Award, Landmark, Search, ShieldCheck
} from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { useCartStore } from '../stores/useCartStore';

import { AuthModal } from '../components/auth/AuthModal';
import { CartDrawer } from '../components/cart/CartDrawer';
import { CheckoutModal } from '../components/cart/CheckoutModal';
import { OrderHistoryModal } from '../components/cart/OrderHistoryModal';
import { HeritageCollectionModal } from '../components/enhancements/HeritageCollectionModal';
import { AdaptiveMobileNav } from '../components/navigation/AdaptiveMobileNav';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { Toaster } from 'sonner';
import { Forbidden403Page } from '../pages/Forbidden403Page';

export const MainLayout: React.FC = () => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const { 
    user, 
    isAuthenticated, 
    isForbidden, 
    setForbidden, 
    logout
  } = useAuthStore();

  const currentRole = user?.role || 'CUSTOMER';

  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const [isCollectionModalOpen, setIsCollectionModalOpen] = useState<boolean>(false);

  // Cart & Order Modals
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isOrderHistoryModalOpen, setIsOrderHistoryModalOpen] = useState(false);

  const cartItemsCount = useCartStore((state) => state.items.reduce((sum, i) => sum + i.quantity, 0));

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
    if (path.startsWith('/community')) return 'community';
    if (path.startsWith('/auth')) return 'auth';
    return 'home';
  };

  const activeTab = getActiveTab();

  const handleTabClick = (tab: string) => {
    switch (tab) {
      case 'home': navigate('/'); break;
      case 'catalog': navigate('/shop'); break;
      case 'passport': navigate('/passport/VN-BT882194'); break;
      case 'map': navigate('/heritage-map'); break;
      case 'community': navigate('/community'); break;
      case 'auth': navigate('/auth'); break;
      case 'guide': navigate('/guide'); break;
      case 'artisan': navigate('/artisan'); break;
      case 'village': navigate('/village'); break;
      case 'superadmin': navigate('/admin'); break;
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
      default: return '/';
    }
  };

  if (isForbidden) {
    return <Forbidden403Page onBackToHome={() => { setForbidden(false); navigate(getDefaultTabPath(currentRole)); }} />;
  }

  // Danh sách 5 Tab Khám Phá Công Khai luôn hiển thị cho mọi vai trò
  const publicTabs = [
    { key: 'home', label: 'Khám Phá', icon: Landmark },
    { key: 'catalog', label: 'Chợ Di Sản', icon: ShoppingBag },
    { key: 'passport', label: 'Tra Cứu Hộ Chiếu', icon: QrCode },
    { key: 'map', label: 'Bản Đồ Di Sản', icon: Map },
    { key: 'community', label: 'Cộng Đồng', icon: Compass },
  ];

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col text-[#1A365D] font-sans pb-20 md:pb-0 selection:bg-[#8B1E1E] selection:text-white">
      {/* Top Heritage Notice Ticker */}
      <div className="bg-[#1A365D] text-white/90 text-[11px] py-1.5 px-4 sm:px-6 lg:px-8 border-b border-[#B7791F]/30 hidden sm:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F3D279]" />
            <span className="tracking-wide">
              CỔNG SỐ HÓA DI SẢN VĂN HÓA &amp; LÀNG NGHỀ TRUYỀN THỐNG VIỆT NAM • BẢO CHỨNG BLOCKCHAIN SHA-256
            </span>
          </div>
          <div className="flex items-center gap-4 text-white/80">
            <span className="hidden lg:inline text-white/60">Tiêu chuẩn định danh vật lý sang số</span>
            <button
              onClick={() => navigate('/passport/VN-BT882194')}
              className="hover:text-[#F3D279] transition-colors flex items-center gap-1 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#F3D279]" />
              <span>Tra Cứu Mẫu: VN-BT882194</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Header Neo-Heritage */}
      <header className="sticky top-0 z-[1000] bg-white/95 backdrop-blur-md border-b border-[#E8DEC8] shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 lg:gap-3">
          {/* Logo Di Sản Bên Trái */}
          <div 
            onClick={() => navigate('/')}
            className="flex items-center gap-3 cursor-pointer group select-none shrink-0"
          >
            <div className="relative">
              <img 
                src="/logo.svg" 
                alt="Logo Di Sản Làng Nghề" 
                className="w-10 h-10 rounded-xl shadow-xs group-hover:scale-105 transition-transform duration-200 border border-[#B7791F]/40 p-0.5 bg-white object-contain"
              />
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-[#8B1E1E] rounded-full border border-white flex items-center justify-center text-[7px] font-bold text-white">
                VN
              </span>
            </div>
            <div className="hidden sm:block">
              <span className="font-heading font-bold text-base md:text-lg text-[#1A365D] tracking-tight block leading-tight">
                DI SẢN LÀNG NGHỀ
              </span>
              <span className="text-[10px] text-[#B7791F] tracking-[0.14em] uppercase block font-sans font-bold">
                Bách Nghệ Tinh Hoa Việt Nam
              </span>
            </div>
          </div>

          {/* TẦNG 1: Thanh Điều Hướng Khám Phá Công Khai (Pill Segmented Navigation) */}
          <nav className="hidden md:flex items-center gap-1 bg-[#F5EFE6] p-1 rounded-full border border-[#E8DEC8] shadow-2xs">
            {publicTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => handleTabClick(tab.key)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#8B1E1E] text-white shadow-xs'
                      : 'text-[#1C2D37] hover:text-[#8B1E1E] hover:bg-white/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color: isActive ? '#F3D279' : '#B7791F' }} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Cụm Tiện Ích & TẦNG 2: Không Gian Quản Trị Theo Vai Trò Bên Phải */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Nút Tra Cứu Nhanh Hộ Chiếu (Quick Lookup Pill) */}
            <button
              onClick={() => navigate('/passport/VN-BT882194')}
              className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#FFFDF9] text-[#1A365D] border border-[#B7791F]/40 hover:border-[#8B1E1E] hover:text-[#8B1E1E] transition-all cursor-pointer shadow-2xs"
              title="Tra cứu Hộ Chiếu Di Sản Số tức thì"
            >
              <QrCode className="w-3.5 h-3.5 text-[#8B1E1E]" />
              <span className="text-[11px]">Tra Cứu Mã</span>
            </button>

            {/* Nút Workspace Quản Trị Theo Vai Trò (Tier 2 RBAC Workspace Entry) */}
            {isAuthenticated && (currentRole === 'TOUR_GUIDE' || currentRole === 'ROLE_TOUR_GUIDE') && (
              <button
                onClick={() => handleTabClick('guide')}
                className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                  activeTab === 'guide'
                    ? 'bg-[#1A365D] text-white border-[#1A365D] shadow-xs'
                    : 'bg-[#FFFDF9] text-[#1A365D] border-[#1A365D]/40 hover:bg-[#1A365D]/10'
                }`}
              >
                <QrCode className="w-3.5 h-3.5 text-[#B7791F]" />
                <span>Bàn Làm Việc HDV</span>
              </button>
            )}

            {isAuthenticated && currentRole === 'ARTISAN' && (
              <button
                onClick={() => handleTabClick('artisan')}
                className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                  activeTab === 'artisan'
                    ? 'bg-[#8B1E1E] text-white border-[#8B1E1E] shadow-xs'
                    : 'bg-[#FFFDF9] text-[#8B1E1E] border-[#8B1E1E]/40 hover:bg-[#8B1E1E]/10'
                }`}
              >
                <Hammer className="w-3.5 h-3.5 text-[#B7791F]" />
                <span>Xưởng Nghệ Nhân</span>
              </button>
            )}

            {isAuthenticated && currentRole === 'VILLAGE_ADMIN' && (
              <button
                onClick={() => handleTabClick('village')}
                className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                  activeTab === 'village'
                    ? 'bg-[#1A365D] text-white border-[#1A365D] shadow-xs'
                    : 'bg-[#FFFDF9] text-[#1A365D] border-[#1A365D]/40 hover:bg-[#1A365D]/10'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-[#B7791F]" />
                <span>Quản Lý Làng</span>
              </button>
            )}

            {isAuthenticated && currentRole === 'SUPER_ADMIN' && (
              <button
                onClick={() => handleTabClick('superadmin')}
                className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                  activeTab === 'superadmin'
                    ? 'bg-[#1A365D] text-white border-[#B7791F] shadow-xs'
                    : 'bg-[#FFFDF9] text-[#1A365D] border-[#B7791F] hover:bg-[#1A365D]/10'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-[#B7791F]" />
                <span>Quản Trị Quốc Gia</span>
              </button>
            )}

            {isAuthenticated && currentRole === 'CUSTOMER' && (
              <button
                onClick={() => setIsOrderHistoryModalOpen(true)}
                className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#1A365D] bg-[#F5EFE6] hover:bg-[#E8DEC8] border border-[#E8DEC8] transition-all cursor-pointer whitespace-nowrap shadow-2xs"
              >
                <PackageCheck className="w-3.5 h-3.5 text-[#2C7A7B]" />
                <span>Đơn Ký Quỹ</span>
              </button>
            )}

            {/* Nút Ngôn Ngữ */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-[#1C2D37] bg-[#F5EFE6] hover:bg-[#E8DEC8] rounded-full transition-all border border-[#E8DEC8] whitespace-nowrap cursor-pointer shadow-2xs"
              title="Đổi ngôn ngữ hiển thị (Tiếng Việt / English)"
            >
              <Globe className="w-3.5 h-3.5 text-[#8B1E1E]" />
              <span className="uppercase">{i18n.language}</span>
            </button>

            {/* Nút Bộ Sưu Tập & Huy Hiệu Di Sản */}
            <button
              onClick={() => setIsCollectionModalOpen(true)}
              className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1C2D37] bg-[#F5EFE6] hover:bg-[#E8DEC8] rounded-full transition-all border border-[#E8DEC8] whitespace-nowrap cursor-pointer shadow-2xs"
              title="Bộ sưu tập di sản & Huy hiệu của bạn"
            >
              <Award className="w-3.5 h-3.5 text-[#B7791F]" />
              <span>Bộ Sưu Tập</span>
            </button>

            {/* Giỏ Hàng Di Sản (Click mở CartDrawer) */}
            <div 
              onClick={() => setIsCartDrawerOpen(true)}
              className="relative cursor-pointer w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center bg-[#F5EFE6] hover:bg-[#E8DEC8] transition-all border border-[#E8DEC8] shadow-2xs shrink-0"
              title="Giỏ hàng di sản"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1C2D37]" />
              {cartItemsCount > 0 && (
                <span 
                  className="absolute -top-1 -right-1 bg-[#8B1E1E] text-white text-[9px] sm:text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs"
                >
                  {cartItemsCount}
                </span>
              )}
            </div>

            {/* Nút Tài Khoản Người Dùng */}
            <div className="relative shrink-0">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-1.5 sm:gap-2 pl-1 sm:pl-1.5 pr-2 sm:pr-2.5 py-1 rounded-full bg-[#F5EFE6] hover:bg-[#E8DEC8] transition-all border border-[#E8DEC8] text-xs font-medium whitespace-nowrap cursor-pointer shadow-2xs max-w-[180px] sm:max-w-none"
              >
                <div 
                  className="w-7 h-7 rounded-full bg-[#8B1E1E] text-white flex items-center justify-center text-[11px] font-bold shrink-0 border border-[#B7791F]/50 shadow-2xs"
                >
                  {isAuthenticated && user ? user.fullName?.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
                </div>
                <div className="hidden lg:flex flex-col text-left leading-none">
                  <span className="max-w-[90px] xl:max-w-[110px] truncate text-[#1C2D37] text-[11px] font-bold">
                    {isAuthenticated && user ? user.fullName : 'Đăng Nhập'}
                  </span>
                  <span className="text-[9px] text-[#8B1E1E] uppercase font-mono tracking-wider mt-0.5 font-bold">
                    {isAuthenticated ? currentRole : 'KHÁCH'}
                  </span>
                </div>
                <ChevronDown className="w-3 h-3 text-[#5C5346] shrink-0" />
              </button>

              {/* Dropdown Menu Tài Khoản */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-[#E8DEC8] py-2 z-50 text-xs font-sans">
                  <div className="px-4 py-3 border-b border-[#E8DEC8] bg-[#FDFBF7] rounded-t-2xl">
                    <p className="font-bold text-[#1A365D] text-sm">
                      {isAuthenticated && user ? user.fullName : 'Khách Thưởng Lãm Di Sản'}
                    </p>
                    <p className="text-[11px] text-[#5C5346] truncate mt-0.5">
                      {isAuthenticated && user ? user.email : 'Vui lòng đăng nhập để mở khóa đặc quyền'}
                    </p>
                    <span className="inline-block mt-1.5 px-2.5 py-0.5 bg-[#8B1E1E]/10 text-[#8B1E1E] rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#8B1E1E]/20">
                      Vai trò: {isAuthenticated ? currentRole : 'GUEST'}
                    </span>
                  </div>

                  {/* Lối vào nhanh Không Gian Quản Trị theo vai trò */}
                  {isAuthenticated && (currentRole === 'TOUR_GUIDE' || currentRole === 'ROLE_TOUR_GUIDE') && (
                    <button
                      onClick={() => { navigate('/guide'); setIsUserMenuOpen(false); }}
                      className="w-full px-4 py-2.5 text-left text-[#1A365D] hover:bg-[#FDFBF7] font-bold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                    >
                      <QrCode className="w-4 h-4 text-[#B7791F]" />
                      <span>Vào Bàn Làm Việc Hướng Dẫn Viên (/guide)</span>
                    </button>
                  )}

                  {isAuthenticated && currentRole === 'ARTISAN' && (
                    <button
                      onClick={() => { navigate('/artisan'); setIsUserMenuOpen(false); }}
                      className="w-full px-4 py-2.5 text-left text-[#8B1E1E] hover:bg-[#FDFBF7] font-bold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                    >
                      <Hammer className="w-4 h-4 text-[#8B1E1E]" />
                      <span>Vào Xưởng Nghệ Nhân (/artisan)</span>
                    </button>
                  )}

                  {isAuthenticated && currentRole === 'VILLAGE_ADMIN' && (
                    <button
                      onClick={() => { navigate('/village'); setIsUserMenuOpen(false); }}
                      className="w-full px-4 py-2.5 text-left text-[#1A365D] hover:bg-[#FDFBF7] font-bold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                    >
                      <Building2 className="w-4 h-4 text-[#1A365D]" />
                      <span>Vào Bảng Điều Hành Làng (/village)</span>
                    </button>
                  )}

                  {isAuthenticated && currentRole === 'SUPER_ADMIN' && (
                    <button
                      onClick={() => { navigate('/admin'); setIsUserMenuOpen(false); }}
                      className="w-full px-4 py-2.5 text-left text-[#1A365D] hover:bg-[#FDFBF7] font-bold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                    >
                      <ShieldAlert className="w-4 h-4 text-[#B7791F]" />
                      <span>Vào Trung Tâm Quản Trị Quốc Gia (/admin)</span>
                    </button>
                  )}

                  {/* Nút Mở Lịch Sử Đơn Hàng & Ký Quỹ Escrow */}
                  <button
                    onClick={() => { setIsOrderHistoryModalOpen(true); setIsUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-[#1A365D] hover:bg-[#FDFBF7] font-semibold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                  >
                    <PackageCheck className="w-4 h-4 text-[#2C7A7B]" />
                    <span>Đơn Hàng Của Tôi &amp; Ký Quỹ</span>
                  </button>

                  <button
                    onClick={() => { setIsCollectionModalOpen(true); setIsUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-[#1A365D] hover:bg-[#FDFBF7] font-semibold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-[#B7791F]" />
                    <span>Bộ Sưu Tập &amp; Huy Hiệu Di Sản</span>
                  </button>

                  <button
                    onClick={() => { navigate('/auth'); setIsUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-[#1A365D] hover:bg-[#FDFBF7] font-semibold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                  >
                    <User className="w-4 h-4 text-[#8B1E1E]" />
                    <span>{isAuthenticated ? 'Hồ Sơ Di Sản &amp; Tài Khoản' : 'Đăng Nhập / Đăng Ký Tài Khoản'}</span>
                  </button>

                  {isAuthenticated && (
                    <button
                      onClick={() => { logout(); setIsUserMenuOpen(false); navigate('/auth'); }}
                      className="w-full px-4 py-2.5 text-left text-[#8B1E1E] hover:bg-red-50 font-bold flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" /> Đăng xuất tài khoản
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

      {/* Cart Sliding Drawer */}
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

      {/* Checkout Escrow Modal */}
      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        onSuccess={() => {
          setIsCheckoutModalOpen(false);
          setIsOrderHistoryModalOpen(true);
        }}
      />

      {/* Customer Order History & Escrow Dispute Modal */}
      <OrderHistoryModal
        isOpen={isOrderHistoryModalOpen}
        onClose={() => setIsOrderHistoryModalOpen(false)}
      />

      {/* Heritage Collection & Badges Modal */}
      <HeritageCollectionModal
        isOpen={isCollectionModalOpen}
        onClose={() => setIsCollectionModalOpen(false)}
        onSelectPassport={(code: string) => {
          navigate(`/passport/${code}`);
        }}
      />

      {/* MOBILE ADAPTIVE BOTTOM NAVIGATION BAR */}
      <AdaptiveMobileNav activeTab={activeTab} onSelectTab={(tab: any) => handleTabClick(tab)} />

      {/* Auth Modal */}
      <AuthModal />

      {/* Global Toast Notification System */}
      <Toaster position="top-right" richColors />

      {/* Footer Indochine Neo-Heritage (Ẩn khi ở Workspace Quản Trị Super Admin) */}
      {!location.pathname.startsWith('/admin') && (
        <footer className="hidden md:block bg-[#1A365D] text-white pt-16 pb-12 mt-20 border-t-2 border-[#B7791F]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
            {/* Cột 1: Giới thiệu & Sứ mệnh */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <img 
                  src="/logo.svg" 
                  alt="Logo" 
                  className="w-10 h-10 rounded-xl border border-[#B7791F]/50 p-1 bg-white object-contain"
                />
                <div>
                  <h4 className="font-heading font-bold text-lg text-white leading-tight">
                    DI SẢN LÀNG NGHỀ
                  </h4>
                  <span className="text-[10px] text-[#F3D279] tracking-widest uppercase block font-bold">
                    Việt Nam Bách Nghệ Tinh Hoa
                  </span>
                </div>
              </div>
              <p className="text-xs text-white/75 leading-relaxed font-sans">
                Nền tảng số hóa di sản văn hóa và làng nghề truyền thống Việt Nam, ứng dụng công nghệ chuỗi khối Blockchain để bảo chứng nguồn gốc và hợp đồng ký quỹ Escrow minh bạch.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-[#B7791F]/40 text-[11px] text-[#F3D279] font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#F3D279]" />
                <span>100% Định Danh Vật Lý Sang Số</span>
              </div>
            </div>

            {/* Cột 2: Danh mục Làng nghề */}
            <div className="space-y-3">
              <h5 className="font-heading font-bold text-sm text-[#F3D279] tracking-wider uppercase border-b border-[#B7791F]/30 pb-2">
                Làng Nghề &amp; Di Tích
              </h5>
              <ul className="space-y-2 text-xs text-white/75">
                <li><button onClick={() => navigate('/shop')} className="hover:text-[#F3D279] transition-colors cursor-pointer">Làng Gốm Bát Tràng (Gia Lâm, Hà Nội)</button></li>
                <li><button onClick={() => navigate('/shop')} className="hover:text-[#F3D279] transition-colors cursor-pointer">Làng Lụa Vạn Phúc (Hà Đông, Hà Nội)</button></li>
                <li><button onClick={() => navigate('/shop')} className="hover:text-[#F3D279] transition-colors cursor-pointer">Làng Đúc Đồng Đại Bái (Gia Bình, Bắc Ninh)</button></li>
                <li><button onClick={() => navigate('/shop')} className="hover:text-[#F3D279] transition-colors cursor-pointer">Làng Mộc Đồng Kỵ (Từ Sơn, Bắc Ninh)</button></li>
                <li><button onClick={() => navigate('/shop')} className="hover:text-[#F3D279] transition-colors cursor-pointer">Làng Tranh Dân Gian Đông Hồ (Thuận Thành)</button></li>
              </ul>
            </div>

            {/* Cột 3: Công Nghệ & Tiêu Chuẩn */}
            <div className="space-y-3">
              <h5 className="font-heading font-bold text-sm text-[#F3D279] tracking-wider uppercase border-b border-[#B7791F]/30 pb-2">
                Công Nghệ Bảo Chứng
              </h5>
              <ul className="space-y-2 text-xs text-white/75">
                <li><button onClick={() => navigate('/passport/VN-BT882194')} className="hover:text-[#F3D279] transition-colors cursor-pointer">Hộ Chiếu Di Sản Số (NFC/QR)</button></li>
                <li><button onClick={() => navigate('/passport/VN-BT882194')} className="hover:text-[#F3D279] transition-colors cursor-pointer">Kính Lúp 400% Men Rạn Tự Nhiên</button></li>
                <li><button onClick={() => navigate('/shop')} className="hover:text-[#F3D279] transition-colors cursor-pointer">Cơ Chế Ký Quỹ Escrow An Toàn 100%</button></li>
                <li><button onClick={() => navigate('/heritage-map')} className="hover:text-[#F3D279] transition-colors cursor-pointer">Bản Đồ Di Sản Số &amp; Tọa Độ Làng Nghề</button></li>
                <li><button onClick={() => navigate('/community')} className="hover:text-[#F3D279] transition-colors cursor-pointer">Không Gian Nghệ Nhân &amp; Cộng Đồng</button></li>
              </ul>
            </div>

            {/* Cột 4: Hỗ Trợ & Bản Quyền */}
            <div className="space-y-3">
              <h5 className="font-heading font-bold text-sm text-[#F3D279] tracking-wider uppercase border-b border-[#B7791F]/30 pb-2">
                Hỗ Trợ &amp; Liên Hệ
              </h5>
              <div className="text-xs text-white/75 space-y-2 leading-relaxed">
                <p>Hotline Hỗ Trợ Nghệ Nhân: <strong className="text-white">1900 6868</strong></p>
                <p>Email: <strong className="text-white">disan@langnghe.gov.vn</strong></p>
                <p>Địa chỉ: Trung Tâm Bảo Tồn Di Sản &amp; Xúc Tiến Làng Nghề Việt Nam, Ba Đình, Hà Nội</p>
                <div className="pt-2">
                  <span className="text-[10px] text-white/60 block">Chứng nhận số hóa theo tiêu chuẩn</span>
                  <span className="text-[11px] font-mono text-[#F3D279] font-bold">ISO/IEC 27001 &amp; W3C Verifiable Credentials</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/60">
            <p>© 2026 Cổng Số Hóa Di Sản Văn Hóa &amp; Làng Nghề Truyền Thống Việt Nam. Bảo lưu mọi quyền.</p>
            <p className="text-[11px] text-white/50">100% Tư liệu hình ảnh, video xác thực di sản bản địa Việt Nam.</p>
          </div>
        </div>
      </footer>
      )}
    </div>
  );
};
