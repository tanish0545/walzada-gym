import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setCsrfToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const res = await api.getSession();
      if (res?.csrf_token) {
        setCsrfToken(res.csrf_token);
      }
      setAdmin(res?.authenticated ? res.admin : null);
    } catch {
      setAdmin(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (email, password) => {
    // Ensure fresh CSRF token before POST login
    try {
      const sessionMeta = await api.getSession();
      if (sessionMeta?.csrf_token) setCsrfToken(sessionMeta.csrf_token);
    } catch {
      // ignore preflight error and attempt login
    }
    const res = await api.login(email, password);
    if (res?.csrf_token) setCsrfToken(res.csrf_token);
    setAdmin(res.admin);
    return res;
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setAdmin(null);
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    const res = await api.changePassword(currentPassword, newPassword);
    if (res?.admin) {
      setAdmin(res.admin);
    } else if (admin) {
      setAdmin({ ...admin, must_change_password: 0 });
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        checking,
        login,
        logout,
        changePassword,
        checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
