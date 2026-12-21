import { useState } from 'react';
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, IconButton, InputAdornment, Link, Stack, TextField, Typography } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotifyContext';
import AuthShell from './AuthShell';
import { fonts } from '../theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login, user } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const validate = () => {
    const e = {};
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setBusy(true);
    try {
      const u = await login(form.email.trim(), form.password);
      notify(`Welcome back, ${u.fullName.split(' ')[0]}!`);
      navigate(u.role === 'ADMIN' && from === '/' ? '/admin' : from, { replace: true });
    } catch (e) {
      setServerError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const change = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  return (
    <AuthShell kicker="Members" title="Log in">
      <Box component="form" onSubmit={submit} noValidate>
        <Stack gap={2}>
          {location.state?.from && <Alert severity="info">Please log in to continue.</Alert>}
          {serverError && <Alert severity="error">{serverError}</Alert>}
          <TextField label="Email" type="email" autoComplete="email" value={form.email} onChange={change('email')} error={!!errors.email} helperText={errors.email} autoFocus fullWidth />
          <TextField
            label="Password"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            value={form.password}
            onChange={change('password')}
            error={!!errors.password}
            helperText={errors.password}
            fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShow((s) => !s)} edge="end" aria-label={show ? 'Hide password' : 'Show password'}>
                    {show ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Button type="submit" variant="contained" size="large" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</Button>
          <Typography variant="body2" color="text.secondary">
            New here? <Link component={RouterLink} to="/register" state={location.state}>Create an account</Link>
          </Typography>
          <Box sx={{ p: 1.5, border: 1, borderColor: 'divider', borderStyle: 'dashed', fontFamily: fonts.mono, fontSize: 12, color: 'text.secondary' }}>
            DEMO · demo@waxside.com / User123!<br />ADMIN · admin@waxside.com / Admin123!
          </Box>
        </Stack>
      </Box>
    </AuthShell>
  );
}
