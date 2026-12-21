import { createContext, useCallback, useContext, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

const NotifyContext = createContext(() => {});

/** Global confirmation / error Snackbar: notify('Saved', 'success') */
export function NotifyProvider({ children }) {
  const [state, setState] = useState({ open: false, message: '', severity: 'success', key: 0 });

  const notify = useCallback((message, severity = 'success') => {
    setState({ open: true, message, severity, key: Date.now() });
  }, []);

  const close = (_, reason) => {
    if (reason === 'clickaway') return;
    setState((s) => ({ ...s, open: false }));
  };

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <Snackbar
        key={state.key}
        open={state.open}
        autoHideDuration={3500}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert onClose={close} severity={state.severity} variant="filled" sx={{ fontWeight: 500, minWidth: 280 }}>
          {state.message}
        </Alert>
      </Snackbar>
    </NotifyContext.Provider>
  );
}

export const useNotify = () => useContext(NotifyContext);
