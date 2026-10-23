import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  Map, ShoppingBag, QrCode, Hammer, Globe, User, 
  Building2, ShieldAlert, LogOut, ChevronDown, Compass, PackageCheck,
  Award, Landmark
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

  // Danh sách 5 Tab Khám Phá Công Khai luôn hiển thị cho mọi vai trò
  const publicTabs = [
    { key: 'home', label: 'Khám Phá', icon: Landmark },
    { key: 'catalog', label: 'Chợ Di Sản', icon: ShoppingBag },
    { key: 'passport', label: 'Tra Cứu Hộ Chiếu', icon: QrCode },
    { key: 'map', label: 'Bản Đồ Di Sản', icon: Map },
    { key: 'community', label: 'Cộng Đồng', icon: Compass },
  ];

  return (
    <div className="min-h-screen bg-[#FBF9F5] flex flex-col text-[#1A365D] font-sans pb-20 md:pb-0">
      {/* Navigation Header Neo-Heritage */}
      <header className="sticky top-0 z-[1000] bg-white/95 backdrop-blur-md border-b border-[#E5DCCB] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Logo Di Sản Bên Trái */}
          <div 
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 cursor-pointer group select-none shrink-0"
          >
            <img 
              src="/logo.svg" 
              alt="Logo Di Sản Làng Nghề" 
              className="w-9 h-9 rounded-xl shadow-xs group-hover:scale-105 transition-transform duration-200 border border-[#B7791F]/40 object-contain"
            />
            <div className="hidden sm:block">
              <span className="font-heading font-bold text-sm md:text-base text-[#1A365D] tracking-tight block leading-tight">
                DI SẢN LÀNG NGHỀ
              </span>
              <span className="text-[10px] text-[#5C5346] tracking-[0.12em] uppercase block font-sans font-semibold">
                Cổng Di Sản Văn Hóa Việt Nam
              </span>
            </div>
          </div>

          {/* TẦNG 1: Thanh Điều Hướng Khám Phá Công Khai (Luôn hiển thị cho mọi vai trò) */}
          <nav className="hidden md:flex items-center gap-1 bg-[#F5EFE6] p-1 rounded-xl border border-[#E5DCCB]">
            {publicTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => handleTabClick(tab.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#8B1E1E] text-white shadow-xs font-semibold'
                      : 'text-[#1F2937] hover:text-[#8B1E1E] hover:bg-white/80'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color: isActive ? '#F3D279' : '#B7791F' }} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Cụm Tiện Ích & TẦNG 2: Không Gian Quản Trị Theo Vai Trò Bên Phải */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Nút Workspace Quản Trị Theo Vai Trò (Tier 2 RBAC Workspace Entry) */}
            {isAuthenticated && currentRole === 'ARTISAN' && (
              <button
                onClick={() => handleTabClick('artisan')}
                className={`hidden lg:flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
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
                className={`hidden lg:flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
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
                className={`hidden lg:flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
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
                className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1A365D] bg-[#F5EFE6] hover:bg-[#E5DCCB]/60 border border-[#E5DCCB] transition-all cursor-pointer whitespace-nowrap"
              >
                <PackageCheck className="w-3.5 h-3.5 text-[#2C7A7B]" />
                <span>Đơn Hàng Ký Quỹ</span>
              </button>
            )}

            {/* Nút Ngôn Ngữ */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1F2937] bg-[#F5EFE6] hover:bg-[#E5DCCB]/70 rounded-lg transition-all border border-[#E5DCCB] whitespace-nowrap cursor-pointer"
              title="Đổi ngôn ngữ hiển thị"
            >
              <Globe className="w-3.5 h-3.5 text-[#8B1E1E]" />
              <span className="uppercase">{i18n.language}</span>
            </button>

            {/* Nút Bộ Sưu Tập & Huy Hiệu Di Sản */}
            <button
              onClick={() => setIsCollectionModalOpen(true)}
              className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1F2937] bg-[#F5EFE6] hover:bg-[#E5DCCB]/70 rounded-lg transition-all border border-[#E5DCCB] whitespace-nowrap cursor-pointer"
              title="Bộ sưu tập di sản & Huy hiệu của bạn"
            >
              <Award className="w-3.5 h-3.5 text-[#B7791F]" />
              <span>Bộ Sưu Tập</span>
            </button>

            {/* Giỏ Hàng Di Sản (Click mở CartDrawer) */}
            <div 
              onClick={() => setIsCartDrawerOpen(true)}
              className="relative cursor-pointer w-8 h-8 rounded-lg flex items-center justify-center bg-[#F5EFE6] hover:bg-[#E5DCCB]/70 transition-all border border-[#E5DCCB]"
              title="Giỏ hàng di sản"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#1F2937]" />
              {cartItemsCount > 0 && (
                <span 
                  className="absolute -top-1.5 -right-1.5 bg-[#8B1E1E] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs"
                >
                  {cartItemsCount}
                </span>
              )}
            </div>

            {/* Nút Tài Khoản Người Dùng */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg bg-[#F5EFE6] hover:bg-[#E5DCCB]/70 transition-all border border-[#E5DCCB] text-xs font-medium whitespace-nowrap cursor-pointer"
              >
                <div 
                  className="w-6 h-6 rounded-md bg-[#8B1E1E] text-white flex items-center justify-center text-[10px] font-bold shrink-0"
                >
                  {isAuthenticated && user ? user.fullName?.charAt(0).toUpperCase() : <User className="w-3 h-3" />}
                </div>
                <div className="hidden xl:flex flex-col text-left leading-none">
                  <span className="max-w-[115px] truncate text-[#1F2937] text-[11px] font-semibold">
                    {isAuthenticated && user ? user.fullName : 'Đăng Nhập'}
                  </span>
                  <span className="text-[9px] text-[#8B1E1E] uppercase font-mono tracking-wider mt-0.5">
                    {isAuthenticated ? currentRole : 'KHÁCH'}
                  </span>
                </div>
                <ChevronDown className="w-3 h-3 text-[#5C5346]" />
              </button>

              {/* Dropdown Menu Tài Khoản */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-[#E5DCCB] py-2 z-50 text-xs font-sans">
                  <div className="px-4 py-3 border-b border-[#E5DCCB] bg-[#FBF9F5]">
                    <p className="font-bold text-[#1A365D] text-sm">
                      {isAuthenticated && user ? user.fullName : 'Khách Thưởng Lãm Di Sản'}
                    </p>
                    <p className="text-[11px] text-[#5C5346] truncate mt-0.5">
                      {isAuthenticated && user ? user.email : 'Vui lòng đăng nhập để mở khóa đặc quyền'}
                    </p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 bg-[#8B1E1E]/10 text-[#8B1E1E] rounded text-[10px] font-bold uppercase tracking-wider border border-[#8B1E1E]/20">
                      Vai trò: {isAuthenticated ? currentRole : 'GUEST'}
                    </span>
                  </div>

                  {/* Lối vào nhanh Không Gian Quản Trị theo vai trò */}
                  {isAuthenticated && currentRole === 'ARTISAN' && (
                    <button
                      onClick={() => { navigate('/artisan'); setIsUserMenuOpen(false); }}
                      className="w-full px-4 py-2.5 text-left text-[#8B1E1E] hover:bg-[#FBF9F5] font-bold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                    >
                      <Hammer className="w-4 h-4 text-[#8B1E1E]" />
                      <span>Vào Xưởng Nghệ Nhân (/artisan)</span>
                    </button>
                  )}

                  {isAuthenticated && currentRole === 'VILLAGE_ADMIN' && (
                    <button
                      onClick={() => { navigate('/village'); setIsUserMenuOpen(false); }}
                      className="w-full px-4 py-2.5 text-left text-[#1A365D] hover:bg-[#FBF9F5] font-bold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                    >
                      <Building2 className="w-4 h-4 text-[#1A365D]" />
                      <span>Vào Bảng Điều Hành Làng (/village)</span>
                    </button>
                  )}

                  {isAuthenticated && currentRole === 'SUPER_ADMIN' && (
                    <button
                      onClick={() => { navigate('/admin'); setIsUserMenuOpen(false); }}
                      className="w-full px-4 py-2.5 text-left text-[#1A365D] hover:bg-[#FBF9F5] font-bold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                    >
                      <ShieldAlert className="w-4 h-4 text-[#B7791F]" />
                      <span>Vào Trung Tâm Quản Trị Quốc Gia (/admin)</span>
                    </button>
                  )}

                  {/* Nút Mở Lịch Sử Đơn Hàng & Ký Quỹ Escrow */}
                  <button
                    onClick={() => { setIsOrderHistoryModalOpen(true); setIsUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-[#1A365D] hover:bg-[#FBF9F5] font-bold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                  >
                    <PackageCheck className="w-4 h-4 text-[#2C7A7B]" />
                    <span>Đơn Hàng Của Tôi & Ký Quỹ</span>
                  </button>

                  <button
                    onClick={() => { setIsCollectionModalOpen(true); setIsUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-[#1A365D] hover:bg-[#FBF9F5] font-bold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-[#B7791F]" />
                    <span>Bộ Sưu Tập & Huy Hiệu Di Sản</span>
                  </button>

                  <button
                    onClick={() => { navigate('/auth'); setIsUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-[#1A365D] hover:bg-[#FBF9F5] font-bold flex items-center gap-2 transition-colors border-b border-gray-100 cursor-pointer"
                  >
                    <User className="w-4 h-4 text-[#8B1E1E]" />
                    <span>{isAuthenticated ? 'Hồ Sơ Di Sản & Tài Khoản' : 'Đăng Nhập / Đăng Ký Tài Khoản'}</span>
                  </button>

                  {isAuthenticated && (
                    <button
                      onClick={() => { logout(); setIsUserMenuOpen(false); navigate('/auth'); }}
                      className="w-full px-4 py-2.5 text-left text-[#C53030] hover:bg-red-50 font-bold flex items-center gap-2 transition-colors cursor-pointer"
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
      <footer className="hidden md:block bg-[#1A365D] text-white py-12 mt-20 border-t-2 border-[#B7791F]/50">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h4 className="font-heading font-bold text-xl text-white tracking-wide">
              NỀN TẢNG SỐ HÓA DI SẢN VĂN HÓA & LÀNG NGHỀ TRUYỀN THỐNG VIỆT NAM
            </h4>
            <p className="text-xs text-white/75 mt-1 font-sans">
              Bảo chứng tính độc bản và nguồn gốc bằng Hộ Chiếu Di Sản Số trên sổ cái bất biến Blockchain.
            </p>
          </div>
          <div className="text-xs text-white/60 font-sans">
            © 2026 Nền Tảng Di Sản Làng Nghề Việt Nam. Bảo lưu mọi quyền.
          </div>
        </div>
      </footer>
    </div>
  );
};
