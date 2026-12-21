import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, tokenStore } from '../api/client';
import { useNotify } from './NotifyContext';

const AuthContext = createContext(null);
const USER_KEY = 'waxside.user';

function readUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const notify = useNotify();
  const [user, setUser] = useState(() => (tokenStore.get() ? readUser() : null));
  const [ready, setReady] = useState(!tokenStore.get());

  const saveSession = useCallback((res) => {
    tokenStore.set(res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  }, []);

  const clearSession = useCallback(() => {
    tokenStore.clear();
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  // Validate a stored token once on load.
  useEffect(() => {
    if (!tokenStore.get()) return;
    api.me()
      .then((u) => {
        localStorage.setItem(USER_KEY, JSON.stringify(u));
        setUser(u);
      })
      .catch((e) => {
        if (e.status === 401) clearSession();
      })
      .finally(() => setReady(true));
  }, [clearSession]);

  // Expired / revoked token anywhere in the app -> sign out.
  useEffect(() => {
    const onUnauthorized = () => {
      clearSession();
      notify('Your session expired. Please log in again.', 'warning');
    };
    window.addEventListener('waxside:unauthorized', onUnauthorized);
    return () => window.removeEventListener('waxside:unauthorized', onUnauthorized);
  }, [clearSession, notify]);

  const login = useCallback(async (email, password) => saveSession(await api.login(email, password)), [saveSession]);
  const register = useCallback(async (data) => saveSession(await api.register(data)), [saveSession]);
  const logout = useCallback(async () => {
    try {
      await api.logout(); // server revokes the token id
    } catch {
      /* ignore network errors on logout */
    }
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ user, ready, isAdmin: user?.role === 'ADMIN', login, register, logout }),
    [user, ready, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
