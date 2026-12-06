import React, { Suspense, lazy, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';
import { AppGlobalSkeleton } from '../components/ui/AppGlobalSkeleton';

const Forbidden403Page = lazy(() =>
  import('../pages/Forbidden403Page').then((m) => ({
    default: m.Forbidden403Page,
  }))
);

export type AllowedRole =
  | 'SUPER_ADMIN'
  | 'VILLAGE_ADMIN'
  | 'ARTISAN'
  | 'CUSTOMER'
  | 'TOUR_GUIDE'
  | 'ROLE_SUPER_ADMIN'
  | 'ROLE_VILLAGE_ADMIN'
  | 'ROLE_ARTISAN'
  | 'ROLE_CUSTOMER'
  | 'ROLE_TOUR_GUIDE';

interface ProtectedRouteProps {
  allowedRoles: AllowedRole[];
  children: React.ReactNode;
  fallbackToLogin?: () => void;
}

function isRoleAllowed(userRole: string, allowedRoles: AllowedRole[]): boolean {
  const normalizedRole = userRole.replace(/^ROLE_/, '');
  return allowedRoles.some((allowed) => {
    const normalizedAllowed = allowed.replace(/^ROLE_/, '');
    return allowed === userRole || normalizedAllowed === normalizedRole;
  });
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  children,
  fallbackToLogin,
}) => {
  const { user, isAuthenticated, isAuthLoading } = useAuthStore();

  const needsAuth = !isAuthLoading && (!isAuthenticated || !user);

  useEffect(() => {
    if (needsAuth && fallbackToLogin) {
      fallbackToLogin();
    }
  }, [needsAuth, fallbackToLogin]);

  if (isAuthLoading) {
    return <AppGlobalSkeleton />;
  }

  if (!isAuthenticated || !user) {
    if (fallbackToLogin) {
      return <AppGlobalSkeleton />;
    }
    return <Navigate to="/auth" replace />;
  }

  const userRole = user.role || '';
  if (!isRoleAllowed(userRole, allowedRoles)) {
    return (
      <Suspense fallback={<AppGlobalSkeleton />}>
        <Forbidden403Page />
      </Suspense>
    );
  }

  return <>{children}</>;
};
