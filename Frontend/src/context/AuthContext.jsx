import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithPassword, refreshAccessToken } from '../services/authService.js';
import {
  clearAuthStorage,
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  isTokenExpired,
  setAccessToken,
  setRefreshToken,
  setStoredUser,
} from '../utils/storage.js';
import { normalizeError } from '../utils/formatters.js';
import { useNotification } from './NotificationContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [token, setToken] = useState(() => getAccessToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [authLoading, setAuthLoading] = useState(false);

  const logout = useCallback((message) => {
    clearAuthStorage();
    setToken(null);
    setUser(null);
    if (message) {
      showNotification(message, 'warning');
    }
    navigate('/login', { replace: true });
  }, [navigate, showNotification]);

  const login = useCallback(async (username, password) => {
    setAuthLoading(true);
    try {
      const result = await loginWithPassword(username, password);
      setAccessToken(result.accessToken);
      setRefreshToken(result.refreshToken);
      setStoredUser(result.user);
      setToken(result.accessToken);
      setUser(result.user);
      navigate('/', { replace: true });
    } catch (error) {
      throw new Error(normalizeError(error));
    } finally {
      setAuthLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const handleExpired = () => logout('Your session expired. Please sign in again.');
    window.addEventListener('medisphere:auth-expired', handleExpired);
    return () => window.removeEventListener('medisphere:auth-expired', handleExpired);
  }, [logout]);

  useEffect(() => {
    if (!token) return undefined;
    
    const checkOrRefresh = async () => {
      if (isTokenExpired(token)) {
        const refresh = getRefreshToken();
        if (refresh) {
          try {
            console.log('[AuthContext] Token expired in check. Attempting silent refresh...');
            const result = await refreshAccessToken(refresh);
            setAccessToken(result.accessToken);
            setRefreshToken(result.refreshToken);
            setToken(result.accessToken);
            console.log('[AuthContext] Periodic token refresh complete.');
            return;
          } catch (err) {
            console.error('[AuthContext] Periodic token refresh failed:', err);
          }
        }
        logout('Your session expired. Please sign in again.');
      }
    };

    checkOrRefresh();

    const interval = window.setInterval(checkOrRefresh, 30000);
    return () => window.clearInterval(interval);
  }, [logout, token]);

  const value = useMemo(() => ({
    token,
    user,
    isAuthenticated: Boolean(token) && !isTokenExpired(token),
    authLoading,
    login,
    logout,
  }), [authLoading, login, logout, token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}