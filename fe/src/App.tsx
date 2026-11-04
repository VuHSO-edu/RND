import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HeritageMuseumLandingPage } from './modules/home/pages/HeritageMuseumLandingPage';
import { HeritageMapPage } from './modules/map/pages/HeritageMapPage';
import { ProductCatalogPage } from './modules/ecommerce/pages/ProductCatalogPage';
import { PassportDetailPage } from './modules/passport/pages/PassportDetailPage';
import { ArtisanStudioPage } from './modules/artisan/pages/ArtisanStudioPage';
import { VillageDashboardPage } from './modules/village/pages/VillageDashboardPage';
import { SuperAdminVillagesPage } from './modules/admin/pages/SuperAdminVillagesPage';
import { HeritageCommunityPage } from './modules/community/pages/HeritageCommunityPage';
import { HeritageAuthPage } from './modules/auth/pages/HeritageAuthPage';
import { TourGuideDashboard } from './modules/tour-guide/pages/TourGuideDashboard';
import { PublicGroupLanding } from './modules/tour-guide/pages/PublicGroupLanding';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { MainLayout } from './layouts/main-layout';
import { useAuthStore } from './stores/useAuthStore';

import { ProductDetailPage } from './modules/ecommerce/pages/ProductDetailPage';

export const App: React.FC = () => {
  const { initAuthRehydration } = useAuthStore();

  // Rehydrate auth khi mở ứng dụng để tránh Flash of Unauthorized Screen
  useEffect(() => {
    initAuthRehydration();
  }, [initAuthRehydration]);

  return (
    <BrowserRouter>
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
          
          <Route path="guide/*" element={
            <ProtectedRoute allowedRoles={['TOUR_GUIDE', 'SUPER_ADMIN']}>
              <TourGuideDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="artisan/*" element={
            <ProtectedRoute allowedRoles={['ARTISAN', 'SUPER_ADMIN']}>
              <ArtisanStudioPage />
            </ProtectedRoute>
          } />
          
          <Route path="village/*" element={
            <ProtectedRoute allowedRoles={['VILLAGE_ADMIN', 'SUPER_ADMIN']}>
              <VillageDashboardPage />
            </ProtectedRoute>
          } />
          
          <Route path="admin/*" element={
            <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
              <SuperAdminVillagesPage />
            </ProtectedRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
