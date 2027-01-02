import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { tokenStorage, SESSION_EXPIRED_EVENT } from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState('');

  // Restore the session on first load using the stored JWT.
  useEffect(() => {
    let active = true;
    async function restore() {
      if (!tokenStorage.get()) {
        setLoading(false);
        return;
      }
      try {
        const { user: profile } = await authService.getMe();
        if (active) setUser(profile);
      } catch {
        tokenStorage.clear();
      } finally {
        if (active) setLoading(false);
      }
    }
    restore();
    return () => { active = false; };
  }, []);

  // Any API call that gets a dead-session 401 lands here.
  useEffect(() => {
    const handleExpired = () => {
      setUser(null);
      setSessionMessage('Your session has expired. Please sign in again.');
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
  }, []);

  const completeLogin = useCallback((payload) => {
    tokenStorage.set(payload.token);
    setSessionMessage('');
    setUser(payload.user);
    return payload.user;
  }, []);

  const login = useCallback(
    async (email, password) => completeLogin(await authService.login(email, password)),
    [completeLogin]
  );

  const loginWithGoogle = useCallback(
    async (idToken) => completeLogin(await authService.googleLogin(idToken)),
    [completeLogin]
  );

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setSessionMessage('');
  }, []);

  // Refresh the profile after changes such as password reset (mustChangePassword).
  const updateUser = useCallback((changes) => {
    setUser((current) => (current ? { ...current, ...changes } : current));
  }, []);

  const value = useMemo(
    () => ({ user, loading, sessionMessage, login, loginWithGoogle, logout, updateUser, setSessionMessage }),
    [user, loading, sessionMessage, login, loginWithGoogle, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
