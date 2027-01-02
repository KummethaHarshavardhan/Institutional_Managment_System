import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../utils/errorHandler';
import useToast from './useToast';

// Runs an async loader and tracks loading/error state.
// Pass deps that should trigger a reload (e.g. filter values).
export default function useFetch(loader, deps = []) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const [version, setVersion] = useState(0);
  const { notify } = useToast();

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, loading: true, error: '' }));
    loader()
      .then((data) => {
        if (active) setState({ data, error: '', loading: false });
      })
      .catch((error) => {
        if (!active) return;
        const message = getErrorMessage(error);
        setState({ data: null, error: message, loading: false });
        notify(message, 'error');
      });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...deps]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { ...state, reload };
}
