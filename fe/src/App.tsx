import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { MainLayout } from './layouts/main-layout';
import { AppGlobalSkeleton } from './components/ui/AppGlobalSkeleton';
import { useAuthStore } from './stores/useAuthStore';

const HeritageMuseumLandingPage = lazy(() =>
  import('./modules/home/pages/HeritageMuseumLandingPage').then((m) => ({
    default: m.HeritageMuseumLandingPage,
  }))
);
const HeritageMapPage = lazy(() =>
  import('./modules/map/pages/HeritageMapPage').then((m) => ({
    default: m.HeritageMapPage,
  }))
);
const ProductCatalogPage = lazy(() =>
  import('./modules/ecommerce/pages/ProductCatalogPage').then((m) => ({
    default: m.ProductCatalogPage,
  }))
);
const ProductDetailPage = lazy(() =>
  import('./modules/ecommerce/pages/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  }))
);
const PassportDetailPage = lazy(() =>
  import('./modules/passport/pages/PassportDetailPage').then((m) => ({
    default: m.PassportDetailPage,
  }))
);
const ArtisanStudioPage = lazy(() =>
  import('./modules/artisan/pages/ArtisanStudioPage').then((m) => ({
    default: m.ArtisanStudioPage,
  }))
);
const VillageDashboardPage = lazy(() =>
  import('./modules/village/pages/VillageDashboardPage').then((m) => ({
    default: m.VillageDashboardPage,
  }))
);
const SuperAdminVillagesPage = lazy(() =>
  import('./modules/admin/pages/SuperAdminVillagesPage').then((m) => ({
    default: m.SuperAdminVillagesPage,
  }))
);
const HeritageCommunityPage = lazy(() =>
  import('./modules/community/pages/HeritageCommunityPage').then((m) => ({
    default: m.HeritageCommunityPage,
  }))
);
const HeritageAuthPage = lazy(() =>
  import('./modules/auth/pages/HeritageAuthPage').then((m) => ({
    default: m.HeritageAuthPage,
  }))
);
const TourGuideDashboard = lazy(() =>
  import('./modules/tour-guide/pages/TourGuideDashboard').then((m) => ({
    default: m.TourGuideDashboard,
  }))
);
const PublicGroupLanding = lazy(() =>
  import('./modules/tour-guide/pages/PublicGroupLanding').then((m) => ({
    default: m.PublicGroupLanding,
  }))
);

export const App: React.FC = () => {
  const { initAuthRehydration } = useAuthStore();

  useEffect(() => {
    initAuthRehydration();
  }, [initAuthRehydration]);

  return (
    <BrowserRouter>
      <Suspense fallback={<AppGlobalSkeleton />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<HeritageMuseumLandingPage />} />
            <Route path="shop" element={<ProductCatalogPage />} />
            <Route path="products" element={<ProductCatalogPage />} />
            <Route path="products/:slug" element={<ProductDetailPage />} />
            <Route path="passport" element={<PassportDetailPage />} />
            <Route path="passport/:code" element={<PassportDetailPage />} />
            <Route path="heritage-map" element={<HeritageMapPage />} />
            <Route path="community" element={<HeritageCommunityPage />} />
            <Route path="stories" element={<HeritageCommunityPage />} />
            <Route path="stories/:slug" element={<HeritageCommunityPage />} />
            <Route path="auth" element={<HeritageAuthPage />} />
            <Route path="g/:groupCode" element={<PublicGroupLanding />} />

            <Route
              path="guide/*"
              element={
                <ProtectedRoute allowedRoles={['TOUR_GUIDE', 'SUPER_ADMIN']}>
                  <TourGuideDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="artisan/*"
              element={
                <ProtectedRoute allowedRoles={['ARTISAN', 'SUPER_ADMIN']}>
                  <ArtisanStudioPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="village/*"
              element={
                <ProtectedRoute allowedRoles={['VILLAGE_ADMIN', 'SUPER_ADMIN']}>
                  <VillageDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/*"
              element={
                <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                  <SuperAdminVillagesPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
