import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './authContextValue';
import { authService } from '../services/authService';

const IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 menit tanpa aktivitas

function getStoredUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem('accessToken') && getStoredUser())
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  useEffect(() => {
    const handleExpired = () => clearSession();
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, [clearSession]);

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    try {
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
    } catch {
      // Tetap hapus sesi lokal meskipun request logout gagal
    } finally {
      clearSession();
    }
  }, [clearSession]);

  // Auto-logout jika user biasa tidak ada aktivitas selama 5 menit (admin keluar manual)
  useEffect(() => {
    if (!isAuthenticated || user?.role === 'admin') return;

    let timerId;
    const resetTimer = () => {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        sessionStorage.setItem(
          'idleLogoutMessage',
          'Sesi Anda berakhir karena tidak ada aktivitas selama 5 menit. Silakan login kembali.'
        );
        logout();
      }, IDLE_TIMEOUT_MS);
    };

    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((event) => window.addEventListener(event, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timerId);
      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, [isAuthenticated, user?.role, logout]);

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    const { accessToken, refreshToken, user: userData } = res.data || {};
    if (accessToken) {
      localStorage.setItem('accessToken', accessToken);
    }
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    if (userData) {
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    }
    setIsAuthenticated(Boolean(accessToken));
    return userData;
  };

  const register = async (nama, email, password) => {
    return await authService.register({ nama, email, password });
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
