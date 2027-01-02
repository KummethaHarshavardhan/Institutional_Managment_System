import { createContext, useCallback, useMemo, useRef, useState } from 'react';

export const ToastContext = createContext(null);

// How long each popup stays on screen before it closes by itself.
export const TOAST_DURATION_MS = 15000;
const MAX_TOASTS = 5;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  // type: 'success' | 'error' | 'info' | 'warning'
  const notify = useCallback((message, type = 'success') => {
    const id = nextId.current++;
    // A repeated message replaces its old popup, so identical errors do not stack.
    setToasts((current) => [
      ...current.filter((toast) => toast.message !== message || toast.type !== type),
      { id, message, type },
    ].slice(-MAX_TOASTS));
    setTimeout(() => dismiss(id), TOAST_DURATION_MS);
  }, [dismiss]);

  const value = useMemo(() => ({ toasts, notify, dismiss }), [toasts, notify, dismiss]);

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}
