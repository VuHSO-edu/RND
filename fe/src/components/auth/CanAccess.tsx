import React from 'react';
import { useAuthStore } from '../../stores/useAuthStore';

export type RoleType = 'SUPER_ADMIN' | 'VILLAGE_ADMIN' | 'ARTISAN' | 'CUSTOMER' | 'TOUR_GUIDE';

export interface CanAccessProps {
  roles?: Array<RoleType>;
  allowedRoles?: Array<RoleType>;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Component che giấu giao diện (UI Masking) cấp độ Nút bấm / Thao tác
 * Ngăn chặn việc lộ các nút bấm nhạy cảm (Duyệt lô, Cấp tem, Xóa làng) cho user không đủ thẩm quyền
 */
export const CanAccess: React.FC<CanAccessProps> = ({
  roles,
  allowedRoles,
  children,
  fallback = null,
}) => {
  const rawRole = useAuthStore((state) => state.user?.role);
  const currentRole = rawRole ? (rawRole.replace(/^ROLE_/, '') as RoleType) : undefined;
  const targetRoles = allowedRoles || roles || [];
  if (!currentRole || !targetRoles.includes(currentRole)) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
};
