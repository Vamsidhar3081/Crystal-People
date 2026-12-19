import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { authenticate, findUser } from '../lib/users.js';

const AuthContext = createContext(null);
const KEY = 'cp_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const id = sessionStorage.getItem(KEY);
      return id ? findUser(id) : null;
    } catch {
      return null;
    }
  });

  const login = useCallback((email, password) => {
    const found = authenticate(email, password);
    if (found) {
      try { sessionStorage.setItem(KEY, found.id); } catch { /* ignore */ }
      setUser(found);
    }
    return found;
  }, []);

  const logout = useCallback(() => {
    try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
