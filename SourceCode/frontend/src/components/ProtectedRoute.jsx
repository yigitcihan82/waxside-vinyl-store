import { Navigate, useLocation } from 'react-router-dom';
import { Box, Button, CircularProgress } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EmptyState from './EmptyState';

/** Redirects guests to /login (and back afterwards). With role="ADMIN" also blocks normal users. */
export function ProtectedRoute({ children, role }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (role && user.role !== role) {
    return (
      <EmptyState
        label="403"
        title="Staff only behind this counter"
        text="This area is restricted to WaxSide admins."
        action={<Button component={RouterLink} to="/" variant="contained">Back to the crates</Button>}
      />
    );
  }
  return children;
}
