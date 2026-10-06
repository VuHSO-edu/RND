import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  Map, ShoppingBag, QrCode, Hammer, Globe, User, 
  Building2, ShieldAlert, LogOut, ChevronDown, Compass, PackageCheck,
  Sparkles, Award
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
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const { 
    user, 
    isAuthenticated, 
    isForbidden, 
    setForbidden, 
    logout, 
    switchDevRole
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
      case 'artisan': navigate('/artisan'); break;
      case 'village': navigate('/village'); break;
      case 'superadmin': navigate('/admin'); break;
    }
  };

  const getDefaultTabPath = (role: string) => {
    switch (role) {
      case 'ARTISAN': return '/artisan';
      case 'VILLAGE_ADMIN': return '/village';
      case 'SUPER_ADMIN': return '/admin';
      case 'CUSTOMER':
      default: return '/';
    }
  };

  if (isForbidden) {
    return <Forbidden403Page onBackToHome={() => { setForbidden(false); navigate(getDefaultTabPath(currentRole)); }} />;
  }

  return (
    <div className="min-h-screen bg-heritage-paper flex flex-col text-heritage-indigo font-sans pb-20 md:pb-0">
      {/* Navigation Header Neo-Heritage */}
      <header className="sticky top-0 z-[1000] bg-white/95 backdrop-blur-md border-b border-heritage-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Logo Di Sản Bên Trái */}
          <div 
            onClick={() => navigate(getDefaultTabPath(currentRole))}
            className="flex items-center gap-2.5 cursor-pointer group select-none shrink-0"
          >
            <img 
              src="/logo.svg" 
              alt="Logo Di Sản Làng Nghề" 
              className="w-9 h-9 rounded-xl shadow-xs group-hover:scale-105 transition-transform duration-200 border border-heritage-gold/30 object-contain"
            />
            <div className="hidden sm:block">
              <span className="font-heading font-bold text-sm md:text-base text-heritage-indigo tracking-tight block leading-tight">
                DI SẢN LÀNG NGHỀ
              </span>
              <span className="text-[9px] text-heritage-subtext tracking-[0.16em] uppercase block font-sans font-semibold">
                Neo-Heritage Digital Twin
              </span>
            </div>
          </div>

          {/* Navigation Tabs Thích Ứng Theo Vai Trò (Desktop PC) */}
          <nav className="hidden md:flex items-center gap-1 bg-stone-100/90 backdrop-blur-xs p-1 rounded-full border border-stone-200/80 shadow-2xs">
            {/* 1. Nhóm Tab Dành Cho Du Khách (CUSTOMER) */}
            {currentRole === 'CUSTOMER' && (
              <>
                <button
                  onClick={() => handleTabClick('home')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'home'
                      ? 'bg-heritage-red text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-red hover:bg-white/80'
                  }`}
                  style={activeTab === 'home' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
                >
                  <Sparkles className="w-3.5 h-3.5" style={{ color: activeTab === 'home' ? '#F3D279' : '#C59A3F' }} />
                  <span>Khám Phá</span>
                </button>

                <button
                  onClick={() => handleTabClick('catalog')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'catalog'
                      ? 'bg-heritage-red text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-red hover:bg-white/80'
                  }`}
                  style={activeTab === 'catalog' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
                >
                  <ShoppingBag className="w-3.5 h-3.5" style={{ color: activeTab === 'catalog' ? '#F3D279' : '#C59A3F' }} />
                  <span>Chợ Di Sản</span>
                </button>

                <button
                  onClick={() => handleTabClick('passport')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'passport'
                      ? 'bg-heritage-red text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-red hover:bg-white/80'
                  }`}
                  style={activeTab === 'passport' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
                >
                  <QrCode className="w-3.5 h-3.5" style={{ color: activeTab === 'passport' ? '#F3D279' : '#C59A3F' }} />
                  <span>Hộ Chiếu Số</span>
                </button>

                <button
                  onClick={() => handleTabClick('map')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'map'
                      ? 'bg-heritage-red text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-red hover:bg-white/80'
                  }`}
                  style={activeTab === 'map' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
                >
                  <Map className="w-3.5 h-3.5" style={{ color: activeTab === 'map' ? '#F3D279' : '#C59A3F' }} />
                  <span>Bản Đồ Di Sản</span>
                </button>

                <button
                  onClick={() => handleTabClick('community')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'community'
                      ? 'bg-heritage-red text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-red hover:bg-white/80'
                  }`}
                  style={activeTab === 'community' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
                >
                  <Compass className="w-3.5 h-3.5" style={{ color: activeTab === 'community' ? '#F3D279' : '#C59A3F' }} />
                  <span>Cộng Đồng & Tour</span>
                </button>

                <button
                  onClick={() => handleTabClick('auth')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'auth'
                      ? 'bg-heritage-red text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-red hover:bg-white/80'
                  }`}
                  style={activeTab === 'auth' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
                >
                  <User className="w-3.5 h-3.5" style={{ color: activeTab === 'auth' ? '#F3D279' : '#C59A3F' }} />
                  <span>{isAuthenticated ? 'Hồ Sơ' : 'Đăng Nhập'}</span>
                </button>
              </>
            )}

            {/* 2. Nhóm Tab Dành Cho Nghệ Nhân (ARTISAN) */}
            {currentRole === 'ARTISAN' && (
              <>
                <button
                  onClick={() => handleTabClick('artisan')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'artisan'
                      ? 'bg-heritage-red text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-red hover:bg-white/80'
                  }`}
                  style={activeTab === 'artisan' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
                >
                  <Hammer className="w-3.5 h-3.5" style={{ color: activeTab === 'artisan' ? '#F3D279' : '#C59A3F' }} />
                  <span>Studio Nghệ Nhân</span>
                </button>

                <button
                  onClick={() => handleTabClick('passport')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'passport'
                      ? 'bg-heritage-red text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-red hover:bg-white/80'
                  }`}
                  style={activeTab === 'passport' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
                >
                  <QrCode className="w-3.5 h-3.5" style={{ color: activeTab === 'passport' ? '#F3D279' : '#C59A3F' }} />
                  <span>Khai Báo Lô & Tem QR</span>
                </button>

                <button
                  onClick={() => handleTabClick('catalog')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'catalog'
                      ? 'bg-heritage-red text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-red hover:bg-white/80'
                  }`}
                  style={activeTab === 'catalog' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
                >
                  <ShoppingBag className="w-3.5 h-3.5" style={{ color: activeTab === 'catalog' ? '#F3D279' : '#C59A3F' }} />
                  <span>Xem Sản Phẩm</span>
                </button>
              </>
            )}

            {/* 3. Nhóm Tab Dành Cho Quản Lý Làng (VILLAGE_ADMIN) */}
            {currentRole === 'VILLAGE_ADMIN' && (
              <>
                <button
                  onClick={() => handleTabClick('village')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'village'
                      ? 'bg-heritage-indigo text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-indigo hover:bg-white/80'
                  }`}
                  style={activeTab === 'village' ? { backgroundColor: '#1C2D37', color: '#FFFFFF' } : undefined}
                >
                  <Building2 className="w-3.5 h-3.5" style={{ color: activeTab === 'village' ? '#F3D279' : '#C59A3F' }} />
                  <span>Điều Hành Làng</span>
                </button>

                <button
                  onClick={() => handleTabClick('map')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'map'
                      ? 'bg-heritage-indigo text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-indigo hover:bg-white/80'
                  }`}
                  style={activeTab === 'map' ? { backgroundColor: '#1C2D37', color: '#FFFFFF' } : undefined}
                >
                  <Map className="w-3.5 h-3.5" style={{ color: activeTab === 'map' ? '#F3D279' : '#C59A3F' }} />
                  <span>Duyệt Bản Đồ Di Sản</span>
                </button>

                <button
                  onClick={() => handleTabClick('passport')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'passport'
                      ? 'bg-heritage-indigo text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-heritage-indigo hover:bg-white/80'
                  }`}
                  style={activeTab === 'passport' ? { backgroundColor: '#1C2D37', color: '#FFFFFF' } : undefined}
                >
                  <QrCode className="w-3.5 h-3.5" style={{ color: activeTab === 'passport' ? '#F3D279' : '#C59A3F' }} />
                  <span>Kiểm Tra Hộ Chiếu</span>
                </button>
              </>
            )}

            {/* 4. Nhóm Tab Dành Cho Super Admin (SUPER_ADMIN) */}
            {currentRole === 'SUPER_ADMIN' && (
              <>
                <button
                  onClick={() => handleTabClick('superadmin')}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'superadmin'
                      ? 'bg-purple-800 text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-purple-800 hover:bg-white/80'
                  }`}
                  style={activeTab === 'superadmin' ? { backgroundColor: '#6B21A8', color: '#FFFFFF' } : undefined}
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-300" />
                  <span>Chỉ Huy Di Sản QG</span>
                </button>

                <button
                  onClick={() => handleTabClick('village')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'village'
                      ? 'bg-purple-800 text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-purple-800 hover:bg-white/80'
                  }`}
                  style={activeTab === 'village' ? { backgroundColor: '#6B21A8', color: '#FFFFFF' } : undefined}
                >
                  <Building2 className="w-3.5 h-3.5 text-amber-300" />
                  <span>Quản Trị Làng Nghề</span>
                </button>

                <button
                  onClick={() => handleTabClick('community')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'community'
                      ? 'bg-purple-800 text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-purple-800 hover:bg-white/80'
                  }`}
                  style={activeTab === 'community' ? { backgroundColor: '#6B21A8', color: '#FFFFFF' } : undefined}
                >
                  <Compass className="w-3.5 h-3.5 text-amber-300" />
                  <span>Cộng Đồng & Tour</span>
                </button>

                <button
                  onClick={() => handleTabClick('map')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    activeTab === 'map'
                      ? 'bg-purple-800 text-white shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-purple-800 hover:bg-white/80'
                  }`}
                  style={activeTab === 'map' ? { backgroundColor: '#6B21A8', color: '#FFFFFF' } : undefined}
                >
                  <Map className="w-3.5 h-3.5 text-amber-300" />
                  <span>Bản Đồ Toàn Quốc</span>
                </button>
              </>
            )}
          </nav>

          {/* Cụm Tiện Ích Bên Phải */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Nút Ngôn Ngữ */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-stone-700 bg-stone-100/90 hover:bg-stone-200/80 rounded-full transition-all border border-stone-200/80 shadow-2xs whitespace-nowrap"
              title="Đổi ngôn ngữ hiển thị"
            >
              <Globe className="w-3.5 h-3.5 text-heritage-red" />
              <span className="uppercase">{i18n.language}</span>
            </button>

            {/* Nút Bộ Sưu Tập & Huy Hiệu Di Sản */}
            <button
              onClick={() => setIsCollectionModalOpen(true)}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-stone-100/90 hover:bg-stone-200/80 rounded-full transition-all border border-stone-200/80 shadow-2xs whitespace-nowrap"
              title="Bộ sưu tập di sản & Huy hiệu của bạn"
            >
              <Award className="w-3.5 h-3.5 text-heritage-gold" />
              <span>Bộ Sưu Tập</span>
            </button>

            {/* Giỏ Hàng Di Sản (Click mở CartDrawer) */}
            <div 
              onClick={() => setIsCartDrawerOpen(true)}
              className="relative cursor-pointer w-8 h-8 rounded-full flex items-center justify-center bg-stone-100/90 hover:bg-stone-200/80 transition-all border border-stone-200/80 shadow-2xs"
              title="Giỏ hàng di sản"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-stone-700" />
              {cartItemsCount > 0 && (
                <span 
                  className="absolute -top-1 -right-1 bg-heritage-red text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce shadow-xs"
                  style={{ backgroundColor: '#8B1E1E', color: '#FFFFFF' }}
                >
                  {cartItemsCount}
                </span>
              )}
            </div>

            {/* Nút Tài Khoản Người Dùng */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-stone-100/90 hover:bg-stone-200/80 transition-all border border-stone-200/80 text-xs font-medium shadow-2xs whitespace-nowrap"
              >
                <div 
                  className="w-6 h-6 rounded-full bg-heritage-red text-white flex items-center justify-center text-[10px] font-bold shrink-0"
                  style={{ backgroundColor: '#8B1E1E', color: '#FFFFFF' }}
                >
                  {user ? user.fullName?.charAt(0).toUpperCase() : <User className="w-3 h-3" />}
                </div>
                <div className="hidden xl:flex flex-col text-left leading-none">
                  <span className="max-w-[110px] truncate text-stone-800 text-[11px] font-semibold">{user?.fullName || 'Khách Di Sản'}</span>
                  <span className="text-[9px] text-heritage-red uppercase font-mono tracking-wider mt-0.5">{currentRole}</span>
                </div>
                <ChevronDown className="w-3 h-3 text-stone-400" />
              </button>

              {/* Dropdown Menu Tài Khoản */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-heritage-modal border border-heritage-border py-2 z-50 text-xs font-sans animate-in fade-in zoom-in-95">
                  <div className="px-4 py-3 border-b border-gray-100 bg-heritage-surface/40">
                    <p className="font-bold text-heritage-indigo text-sm">{user?.fullName || 'Khách Di Sản Văn Hóa'}</p>
                    <p className="text-[11px] text-heritage-subtext truncate mt-0.5">{user?.email || 'guest@heritage.vn'}</p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 bg-red-100 text-heritage-red rounded text-[10px] font-bold uppercase tracking-wider">
                      Vai trò hiện tại: {currentRole}
                    </span>
                  </div>

                  {/* Role Switcher Tiện Dụng Cho Đánh Giá & Kiểm Thử */}
                  <div className="p-3 border-b border-gray-100 bg-stone-50/50 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-heritage-subtext block">
                      Chuyển Đổi Không Gian / Vai Trò:
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => {
                          switchDevRole('CUSTOMER');
                          navigate('/');
                          setIsUserMenuOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-left transition-all ${
                          currentRole === 'CUSTOMER' ? 'bg-heritage-red text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-stone-100'
                        }`}
                      >
                        Du Khách
                      </button>

                      <button
                        onClick={() => {
                          switchDevRole('ARTISAN');
                          navigate('/artisan');
                          setIsUserMenuOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-left transition-all ${
                          currentRole === 'ARTISAN' ? 'bg-heritage-red text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-stone-100'
                        }`}
                      >
                        Nghệ Nhân
                      </button>

                      <button
                        onClick={() => {
                          switchDevRole('VILLAGE_ADMIN');
                          navigate('/village');
                          setIsUserMenuOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-left transition-all ${
                          currentRole === 'VILLAGE_ADMIN' ? 'bg-heritage-red text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-stone-100'
                        }`}
                      >
                        Quản Lý Làng
                      </button>

                      <button
                        onClick={() => {
                          switchDevRole('SUPER_ADMIN');
                          navigate('/admin');
                          setIsUserMenuOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-left transition-all ${
                          currentRole === 'SUPER_ADMIN' ? 'bg-purple-800 text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-stone-100'
                        }`}
                      >
                        Super Admin
                      </button>
                    </div>
                  </div>

                  {/* Nút Mở Lịch Sử Đơn Hàng & Ký Quỹ Escrow */}
                  <button
                    onClick={() => { setIsOrderHistoryModalOpen(true); setIsUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-heritage-indigo hover:bg-stone-50 font-bold flex items-center gap-2 transition-colors border-b border-gray-100"
                  >
                    <PackageCheck className="w-4 h-4 text-emerald-600" />
                    <span>Đơn Hàng Của Tôi & Ký Quỹ</span>
                  </button>

                  <button
                    onClick={() => { setIsCollectionModalOpen(true); setIsUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-heritage-indigo hover:bg-stone-50 font-bold flex items-center gap-2 transition-colors border-b border-gray-100"
                  >
                    <Award className="w-4 h-4 text-heritage-gold" />
                    <span>Bộ Sưu Tập & Huy Hiệu Di Sản</span>
                  </button>

                  <button
                    onClick={() => { navigate('/auth'); setIsUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-heritage-indigo hover:bg-stone-50 font-bold flex items-center gap-2 transition-colors border-b border-gray-100"
                  >
                    <User className="w-4 h-4 text-heritage-red" />
                    <span>Hồ Sơ Di Sản & Quyền Hạn</span>
                  </button>

                  {isAuthenticated && (
                    <button
                      onClick={() => { logout(); setIsUserMenuOpen(false); }}
                      className="w-full px-4 py-2.5 text-left text-red-600 hover:bg-red-50 font-bold flex items-center gap-2 transition-colors"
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

      {/* Footer */}
      <footer className="hidden md:block bg-heritage-indigo text-white py-12 mt-20 border-t-2 border-heritage-gold/40">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h4 className="font-heading font-bold text-xl text-white tracking-wide">
              NỀN TẢNG SỐ HÓA DI SẢN VĂN HÓA & LÀNG NGHỀ TRUYỀN THỐNG VIỆT NAM
            </h4>
            <p className="text-xs text-white/70 mt-1 font-sans">
              Bảo chứng tính độc bản và nguồn gốc bằng Hộ Chiếu Di Sản Số trên chuỗi khối Blockchain.
            </p>
          </div>
          <div className="text-xs text-white/50 font-sans">
            © 2026 Nền Tảng Di Sản Làng Nghề. Bảo lưu mọi quyền.
          </div>
        </div>
      </footer>
    </div>
  );
};
