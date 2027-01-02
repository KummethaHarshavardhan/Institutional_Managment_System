import { createContext, useCallback, useMemo, useState } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext(null);

// Keeps "who is signed in" and shares it with the whole app.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getStoredUser());
  const [sessionMessage, setSessionMessage] = useState('');

  const login = useCallback(async (email, password) => {
    const { user: signedIn } = await authService.login(email, password);
    setSessionMessage('');
    setUser(signedIn);
    return signedIn;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setSessionMessage('');
  }, []);

  const updateUser = useCallback((changes) => {
    setUser((current) => (current ? { ...current, ...changes } : current));
  }, []);

  // loading is always false: the demo session is read instantly from the browser.
  const value = useMemo(
    () => ({ user, loading: false, sessionMessage, login, logout, updateUser, setSessionMessage }),
    [user, sessionMessage, login, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
