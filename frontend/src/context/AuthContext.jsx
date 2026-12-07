import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { adminApi, basicToken } from '../api.js';

const AuthContext = createContext(null);
const KEY = 'kdpz-admin';

function readToken() {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/**
 * Keeps the admin login for this browser tab only (sessionStorage),
 * so closing the tab logs you out.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken);

  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    setToken(null);
  }, []);

  const login = useCallback(async (username, password) => {
    const t = basicToken(username, password);
    await adminApi(t).me(); // throws on a wrong password
    try {
      sessionStorage.setItem(KEY, t);
    } catch {
      /* ignore */
    }
    setToken(t);
  }, []);

  // Every admin call goes through here; a 401 means the login expired or changed.
  const admin = useMemo(() => {
    if (!token) return null;
    const raw = adminApi(token);
    const wrapped = {};
    for (const [name, fn] of Object.entries(raw)) {
      wrapped[name] = async (...args) => {
        try {
          return await fn(...args);
        } catch (e) {
          if (e.status === 401) logout();
          throw e;
        }
      };
    }
    return wrapped;
  }, [token, logout]);

  const value = useMemo(() => ({ loggedIn: !!token, login, logout, admin }), [token, login, logout, admin]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
