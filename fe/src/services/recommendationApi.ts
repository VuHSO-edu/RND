import { apiClient } from './apiClient';
import { Product, normalizeProduct, FALLBACK_PRODUCTS } from './heritageApi';

export const recommendationApi = {
  getSimilarProducts: async (productId: number, limit: number = 4): Promise<Product[]> => {
    try {
      const res: any = await apiClient.get(`/public/products/${productId}/similar`, {
        params: { limit }
      });
      const items = res.data || res || [];
      if (Array.isArray(items) && items.length > 0) {
        return items.map(normalizeProduct);
      }
    } catch (err) {
      console.warn('Lỗi tải sản phẩm tương tự từ API, sử dụng thuật toán lọc dự phòng:', err);
    }

    // Thuật toán gợi ý dự phòng: Cùng loại hoặc cùng làng nghề, loại trừ sản phẩm hiện tại
    const current = FALLBACK_PRODUCTS.find((p) => p.id === productId);
    const categoryId = current ? current.categoryId : 1;
    return FALLBACK_PRODUCTS
      .filter((p) => p.id !== productId && p.categoryId === categoryId)
      .slice(0, limit)
      .map(normalizeProduct);
  },

  getPopularProducts: async (limit: number = 4): Promise<Product[]> => {
    try {
      const res: any = await apiClient.get('/public/products/popular', {
        params: { limit }
      });
      const items = res.data || res || [];
      if (Array.isArray(items) && items.length > 0) {
        return items.map(normalizeProduct);
      }
    } catch (err) {
      console.warn('Lỗi tải sản phẩm nổi bật từ API:', err);
    }

    return FALLBACK_PRODUCTS.slice(0, limit).map(normalizeProduct);
  }
};
