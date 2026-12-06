import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserCheck, Shield, Hammer, Building2, QrCode, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';

export const DevRoleSwitcher: React.FC = () => {
  const { t } = useTranslation('portals');
  const { user, switchDevRole, setForbidden } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);

  if (!import.meta.env.DEV) {
    return null;
  }

  const roles = [
    { key: 'CUSTOMER', label: t('roles.CUSTOMER'), icon: UserCheck },
    { key: 'TOUR_GUIDE', label: t('roles.TOUR_GUIDE'), icon: QrCode },
    { key: 'ARTISAN', label: t('roles.ARTISAN'), icon: Hammer },
    { key: 'VILLAGE_ADMIN', label: t('roles.VILLAGE_ADMIN'), icon: Building2 },
    { key: 'SUPER_ADMIN', label: t('roles.SUPER_ADMIN'), icon: Shield },
  ];

  const currentRole = user?.role || 'CUSTOMER';

  return (
    <aside
      aria-label={t('devSwitcher.ariaLabel')}
      className="fixed bottom-4 left-4 z-[9900] bg-heritage-surfaceElevated border-2 border-heritage-border rounded-2xl shadow-heritage-modal p-2.5 text-xs font-sans transition-colors duration-200"
    >
      <div className="flex items-center justify-between gap-3 px-2 py-1 border-b border-heritage-border pb-1.5">
        <div className="flex items-center gap-1.5 font-bold text-heritage-indigo text-xs">
          <span className="w-2 h-2 rounded-full bg-heritage-success shrink-0" aria-hidden="true" />
          <span>{t('devSwitcher.title')}</span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="p-1 rounded-lg text-heritage-subtext hover:text-heritage-indigo hover:bg-heritage-surface transition-colors cursor-pointer"
          aria-label={collapsed ? t('devSwitcher.expand') : t('devSwitcher.collapse')}
          title={collapsed ? t('devSwitcher.expand') : t('devSwitcher.collapse')}
        >
          {collapsed ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>
      </div>

      {!collapsed && (
        <div className="pt-2 flex flex-col gap-1.5">
          <div className="text-xs text-heritage-subtext px-2">
            <span>{t('devSwitcher.currentRole')} </span>
            <strong className="text-heritage-red font-bold">{currentRole}</strong>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {roles.map((r) => {
              const Icon = r.icon;
              const isActive = currentRole === r.key || currentRole === `ROLE_${r.key}`;
              return (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => {
                    setForbidden(false);
                    switchDevRole(r.key);
                  }}
                  aria-pressed={isActive}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-heritage-indigo text-heritage-paper'
                      : 'bg-heritage-surface text-heritage-indigo hover:bg-heritage-border/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
};
