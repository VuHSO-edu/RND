import React from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { 
  Map, ShoppingBag, QrCode, Hammer, Building2, ShieldAlert, 
  User, Compass, Landmark
} from 'lucide-react';

interface AdaptiveMobileNavProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
}

export const AdaptiveMobileNav: React.FC<AdaptiveMobileNavProps> = ({
  activeTab,
  onSelectTab
}) => {
  const { user, isAuthenticated } = useAuthStore();
  const role = user?.role || 'CUSTOMER';

  const getWorkspaceItem = () => {
    if (!isAuthenticated) {
      return { key: 'auth', label: 'Đăng Nhập', icon: User };
    }
    if (role === 'TOUR_GUIDE' || role === 'ROLE_TOUR_GUIDE') {
      return { key: 'guide', label: 'Bàn HDV', icon: QrCode };
    }
    if (role === 'ARTISAN') {
      return { key: 'artisan', label: 'Xưởng Nghề', icon: Hammer };
    }
    if (role === 'VILLAGE_ADMIN') {
      return { key: 'village', label: 'Quản Lý Làng', icon: Building2 };
    }
    if (role === 'SUPER_ADMIN') {
      return { key: 'superadmin', label: 'Quản Trị QG', icon: ShieldAlert };
    }
    return { key: 'auth', label: 'Hồ Sơ', icon: User };
  };

  const workspaceItem = getWorkspaceItem();
  const WorkspaceIcon = workspaceItem.icon;

  return (
    <nav 
      aria-label="Thanh điều hướng di động Di Sản"
      className="fixed bottom-0 inset-x-0 h-16 bg-white/95 backdrop-blur-md border-t border-[#E5DCCB] flex items-center justify-around z-[1000] md:hidden shadow-lg"
    >
      <button
        onClick={() => onSelectTab('home')}
        className={`flex flex-col items-center justify-center flex-1 h-full py-1 ${
          activeTab === 'home' ? 'text-[#8B1E1E] font-bold' : 'text-[#5C5346]'
        }`}
      >
        <Landmark className="w-5 h-5" />
        <span className="text-[10px] mt-1">Khám Phá</span>
      </button>

      <button
        onClick={() => onSelectTab('catalog')}
        className={`flex flex-col items-center justify-center flex-1 h-full py-1 ${
          activeTab === 'catalog' ? 'text-[#8B1E1E] font-bold' : 'text-[#5C5346]'
        }`}
      >
        <ShoppingBag className="w-5 h-5" />
        <span className="text-[10px] mt-1">Chợ Di Sản</span>
      </button>

      <button
        onClick={() => onSelectTab('passport')}
        className={`flex flex-col items-center justify-center flex-1 h-full py-1 ${
          activeTab === 'passport' ? 'text-[#8B1E1E] font-bold' : 'text-[#5C5346]'
        }`}
      >
        <QrCode className="w-5 h-5" />
        <span className="text-[10px] mt-1">Hộ Chiếu</span>
      </button>

      <button
        onClick={() => onSelectTab('map')}
        className={`flex flex-col items-center justify-center flex-1 h-full py-1 ${
          activeTab === 'map' ? 'text-[#8B1E1E] font-bold' : 'text-[#5C5346]'
        }`}
      >
        <Map className="w-5 h-5" />
        <span className="text-[10px] mt-1">Bản Đồ</span>
      </button>

      <button
        onClick={() => onSelectTab('community')}
        className={`flex flex-col items-center justify-center flex-1 h-full py-1 ${
          activeTab === 'community' ? 'text-[#8B1E1E] font-bold' : 'text-[#5C5346]'
        }`}
      >
        <Compass className="w-5 h-5" />
        <span className="text-[10px] mt-1">Cộng Đồng</span>
      </button>

      <button
        onClick={() => onSelectTab(workspaceItem.key)}
        className={`flex flex-col items-center justify-center flex-1 h-full py-1 ${
          activeTab === workspaceItem.key ? 'text-[#8B1E1E] font-bold bg-[#8B1E1E]/5' : 'text-[#1A365D]'
        }`}
      >
        <WorkspaceIcon className="w-5 h-5" />
        <span className="text-[10px] mt-1">{workspaceItem.label}</span>
      </button>
    </nav>
  );
};
