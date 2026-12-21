import { useState } from 'react';
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Link, Stack, TextField, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotifyContext';
import AuthShell from './AuthShell';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { register, user } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const validate = () => {
    const e = {};
    if (form.fullName.trim().length < 2) e.fullName = 'Full name must be at least 2 characters';
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) e.password = 'Use at least one letter and one number';
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setBusy(true);
    try {
      const u = await register({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password });
      notify(`Account created. Welcome to WaxSide, ${u.fullName.split(' ')[0]}!`);
      navigate(from, { replace: true });
    } catch (e) {
      setServerError(e.message);
      if (e.fieldErrors) setErrors(e.fieldErrors);
    } finally {
      setBusy(false);
    }
  };

  const change = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  return (
    <AuthShell kicker="Join the shop" title="Create account">
      <Box component="form" onSubmit={submit} noValidate>
        <Stack gap={2}>
          {serverError && <Alert severity="error">{serverError}</Alert>}
          <TextField label="Full name" autoComplete="name" value={form.fullName} onChange={change('fullName')} error={!!errors.fullName} helperText={errors.fullName} autoFocus fullWidth />
          <TextField label="Email" type="email" autoComplete="email" value={form.email} onChange={change('email')} error={!!errors.email} helperText={errors.email} fullWidth />
          <TextField label="Password" type="password" autoComplete="new-password" value={form.password} onChange={change('password')} error={!!errors.password} helperText={errors.password || 'Min. 8 characters, letters and numbers'} fullWidth />
          <TextField label="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={change('confirm')} error={!!errors.confirm} helperText={errors.confirm} fullWidth />
          <Button type="submit" variant="contained" size="large" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</Button>
          <Typography variant="body2" color="text.secondary">
            Already a member? <Link component={RouterLink} to="/login" state={location.state}>Log in</Link>
          </Typography>
        </Stack>
      </Box>
    </AuthShell>
  );
}
