import axios from 'axios';
import { useAuthStore } from '../stores/useAuthStore';

export const apiClient = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json; charset=UTF-8'
  }
});

// Request Interceptor: Đính kèm JWT Bearer Token hợp lệ
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && token !== 'dev-token') {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor: Xử lý tập trung mã lỗi 401 & 403
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthEndpoint) {
      console.warn('[Security] Token đã hết hạn. Kích hoạt đăng nhập nhanh bảo toàn dữ liệu.');
      useAuthStore.getState().setSessionExpired(true);
    }

    if (status === 403 && !isAuthEndpoint) {
      console.error('[Security] Phát hiện truy cập không có thẩm quyền (403 Forbidden).');
      useAuthStore.getState().setForbidden(true);
    }

    const rejectedError: any = new Error(
      error.response?.data?.message || error.message || 'Lỗi kết nối máy chủ'
    );
    rejectedError.status = status;
    rejectedError.response = error.response;
    rejectedError.isNetworkError = !error.response;
    return Promise.reject(rejectedError);
  }
);
