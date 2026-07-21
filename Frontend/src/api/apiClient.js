import axios from 'axios';
import { clearAuthStorage, getAccessToken, getRefreshToken, isTokenExpired, setAccessToken, setRefreshToken } from '../utils/storage.js';
import { refreshAccessToken } from '../services/authService.js';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_GATEWAY_BASE_URL || 'http://localhost:8080',
  timeout: 15000,
});

apiClient.interceptors.request.use(async (config) => {
  let token = getAccessToken();
  const refreshToken = getRefreshToken();

  if (token) {
    if (isTokenExpired(token)) {
      if (refreshToken) {
        try {
          console.log('[API Interceptor] Token expired. Attempting silent token refresh...');
          const result = await refreshAccessToken(refreshToken);
          setAccessToken(result.accessToken);
          setRefreshToken(result.refreshToken);
          token = result.accessToken;
          console.log('[API Interceptor] Token refreshed successfully.');
        } catch (err) {
          console.error('[API Interceptor] Silent refresh failed:', err);
          clearAuthStorage();
          window.dispatchEvent(new CustomEvent('medisphere:auth-expired'));
          return Promise.reject(new axios.Cancel('Session expired'));
        }
      } else {
        clearAuthStorage();
        window.dispatchEvent(new CustomEvent('medisphere:auth-expired'));
        return Promise.reject(new axios.Cancel('Session expired'));
      }
    }
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      clearAuthStorage();
      window.dispatchEvent(new CustomEvent('medisphere:auth-expired'));
    }
    return Promise.reject(error);
  },
);

export default apiClient;