import axios from 'axios';
import { clearAuthStorage, getAccessToken, getRefreshToken, isTokenExpired, setAccessToken, setRefreshToken } from '../utils/storage.js';
import { refreshAccessToken } from '../services/authService.js';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_GATEWAY_BASE_URL || 'http://localhost:8080',
  timeout: 15000,
});

let refreshPromise = null;

apiClient.interceptors.request.use(async (config) => {
  let token = getAccessToken();
  const refreshToken = getRefreshToken();

  if (token) {
    if (isTokenExpired(token)) {
      if (refreshToken) {
        if (!refreshPromise) {
          console.log('[API Interceptor] Token expired. Initiating silent token refresh...');
          refreshPromise = refreshAccessToken(refreshToken)
            .then((result) => {
              setAccessToken(result.accessToken);
              setRefreshToken(result.refreshToken);
              console.log('[API Interceptor] Token refreshed successfully.');
              return result.accessToken;
            })
            .catch((err) => {
              console.error('[API Interceptor] Silent refresh failed:', err);
              clearAuthStorage();
              window.dispatchEvent(new CustomEvent('medisphere:auth-expired'));
              throw new axios.Cancel('Session expired');
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        try {
          token = await refreshPromise;
        } catch (err) {
          return Promise.reject(err);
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