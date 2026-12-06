import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Map,
  ShoppingBag,
  QrCode,
  Hammer,
  Building2,
  ShieldAlert,
  User,
  Compass,
  Landmark,
} from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';

interface AdaptiveMobileNavProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
}

export const AdaptiveMobileNav: React.FC<AdaptiveMobileNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuthStore();
  const role = user?.role || 'CUSTOMER';

  const getWorkspaceItem = () => {
    if (!isAuthenticated) {
      return { key: 'auth', label: t('nav.login'), icon: User };
    }
    if (role === 'TOUR_GUIDE' || role === 'ROLE_TOUR_GUIDE') {
      return { key: 'guide', label: t('nav.mobileGuide'), icon: QrCode };
    }
    if (role === 'ARTISAN' || role === 'ROLE_ARTISAN') {
      return { key: 'artisan', label: t('nav.mobileArtisan'), icon: Hammer };
    }
    if (role === 'VILLAGE_ADMIN' || role === 'ROLE_VILLAGE_ADMIN') {
      return { key: 'village', label: t('nav.mobileVillage'), icon: Building2 };
    }
    if (role === 'SUPER_ADMIN' || role === 'ROLE_SUPER_ADMIN') {
      return { key: 'superadmin', label: t('nav.mobileAdmin'), icon: ShieldAlert };
    }
    return { key: 'auth', label: t('nav.mobileProfile'), icon: User };
  };

  const workspaceItem = getWorkspaceItem();
  const WorkspaceIcon = workspaceItem.icon;

  const navItems = [
    { key: 'home', label: t('nav.explore'), icon: Landmark },
    { key: 'catalog', label: t('nav.catalog'), icon: ShoppingBag },
    { key: 'passport', label: t('nav.mobilePassport'), icon: QrCode },
    { key: 'map', label: t('nav.mobileMap'), icon: Map },
    { key: 'community', label: t('nav.community'), icon: Compass },
    { key: workspaceItem.key, label: workspaceItem.label, icon: WorkspaceIcon, isWorkspace: true },
  ];

  return (
    <nav
      aria-label={t('nav.mobileAria')}
      className="fixed bottom-0 inset-x-0 h-16 bg-heritage-surfaceElevated border-t border-heritage-border flex items-center justify-around z-[1000] md:hidden shadow-heritage-card"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelectTab(item.key)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center flex-1 h-full py-1 px-0.5 transition-colors cursor-pointer active:scale-95 ${
              isActive
                ? item.isWorkspace
                  ? 'text-heritage-red font-bold bg-heritage-red/5'
                  : 'text-heritage-red font-bold'
                : item.isWorkspace
                  ? 'text-heritage-indigo font-medium'
                  : 'text-heritage-subtext font-medium'
            }`}
          >
            <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-xs leading-tight mt-1 whitespace-nowrap truncate max-w-full">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
