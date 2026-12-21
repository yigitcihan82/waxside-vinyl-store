import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Container, Divider, IconButton, Paper, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { api } from '../api/client';
import AlbumCover from '../components/AlbumCover';
import EmptyState from '../components/EmptyState';
import QuantityStepper from '../components/QuantityStepper';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotifyContext';
import { colors, fonts } from '../theme';
import { formatPrice, genreLabel } from '../utils/format';

export default function CartPage() {
  const { items, subtotal, setQuantity, remove, clear, updateStock } = useCart();
  const { user } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [addressError, setAddressError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your crate is empty"
        text="Dig through the shelves and add a few records - they'll wait for you here."
        action={<Button component={RouterLink} to="/" variant="contained">Start digging</Button>}
      />
    );
  }

  const checkout = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    if (address.trim().length < 10) {
      setAddressError('Please enter a full shipping address (min. 10 characters).');
      return;
    }
    setPlacing(true);
    setError('');
    try {
      const order = await api.checkout(items.map((i) => ({ productId: i.id, quantity: i.quantity })), address.trim());
      clear();
      notify(`Order ${order.orderNumber} confirmed!`);
      navigate('/orders', { state: { highlight: order.orderNumber } });
    } catch (e) {
      setError(e.message);
      // refresh stock numbers so the user sees what is left
      Promise.all(items.map((i) => api.product(i.id).then((p) => updateStock(p.id, p.stock)).catch(() => {})));
    } finally {
      setPlacing(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Typography variant="overline" sx={{ color: colors.accent }}>Checkout</Typography>
      <Typography variant="h3" sx={{ fontSize: { xs: '2rem', md: '2.6rem' }, mb: 3 }}>Your crate</Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 360px' }, gap: 3, alignItems: 'start' }}>
        <Paper elevation={0}>
          {items.map((item, idx) => {
            const over = item.quantity > item.stock;
            return (
              <Box key={item.id}>
                {idx > 0 && <Divider />}
                <Stack direction="row" gap={2} sx={{ p: 2 }} alignItems="center">
                  <Box component={RouterLink} to={`/records/${item.id}`} sx={{ width: { xs: 72, sm: 96 }, flexShrink: 0 }}>
                    <AlbumCover product={item} size="sm" />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontFamily: fonts.mono, fontSize: 11, color: 'text.secondary' }}>
                      {genreLabel(item.genre).toUpperCase()} · {item.pressing?.toUpperCase()}
                    </Typography>
                    <Typography fontWeight={600} noWrap>{item.title}</Typography>
                    <Typography color="text.secondary" variant="body2" noWrap>{item.artist}</Typography>
                    {over && (
                      <Typography variant="caption" sx={{ color: colors.red }}>
                        {item.stock === 0 ? 'Sold out - please remove' : `Only ${item.stock} left in stock`}
                      </Typography>
                    )}
                    <Stack direction="row" alignItems="center" gap={1} sx={{ mt: 1, display: { xs: 'flex', sm: 'none' } }}>
                      <QuantityStepper size="small" value={item.quantity} max={Math.max(1, Math.min(20, item.stock))} onChange={(v) => setQuantity(item.id, v)} />
                    </Stack>
                  </Box>
                  <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                    <QuantityStepper size="small" value={item.quantity} max={Math.max(1, Math.min(20, item.stock))} onChange={(v) => setQuantity(item.id, v)} />
                  </Box>
                  <Typography sx={{ fontFamily: fonts.mono, fontWeight: 600, minWidth: 78, textAlign: 'right' }}>
                    {formatPrice(item.price * item.quantity)}
                  </Typography>
                  <Tooltip title="Remove">
                    <IconButton aria-label={`Remove ${item.title}`} onClick={() => { remove(item.id); notify(`${item.title} removed`, 'info'); }}>
                      <DeleteOutlineIcon />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>
            );
          })}
        </Paper>

        <Paper elevation={0} sx={{ p: 2.5, position: { md: 'sticky' }, top: { md: 100 } }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Order summary</Typography>
          <Stack gap={1} sx={{ fontFamily: fonts.mono }}>
            <Row label="Subtotal" value={formatPrice(subtotal)} />
            <Row label="Shipping" value="FREE" />
            <Divider sx={{ my: 1 }} />
            <Row label="Total" value={formatPrice(subtotal)} strong />
          </Stack>

          {user && (
            <TextField
              label="Shipping address"
              fullWidth
              multiline
              minRows={2}
              sx={{ mt: 2.5 }}
              value={address}
              onChange={(e) => { setAddress(e.target.value); setAddressError(''); }}
              error={Boolean(addressError)}
              helperText={addressError || 'Street, district, city'}
            />
          )}

          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

          <Button fullWidth size="large" variant="contained" sx={{ mt: 2.5 }} onClick={checkout} disabled={placing} startIcon={!user && <LockOutlinedIcon />}>
            {placing ? 'Placing order…' : user ? 'Place order' : 'Log in to checkout'}
          </Button>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5, textAlign: 'center' }}>
            Demo store - no real payment is taken.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
}

function Row({ label, value, strong }) {
  return (
    <Stack direction="row" justifyContent="space-between">
      <Typography color={strong ? 'text.primary' : 'text.secondary'} fontWeight={strong ? 700 : 400}>{label}</Typography>
      <Typography sx={{ fontFamily: fonts.mono, fontWeight: strong ? 700 : 500, color: strong ? colors.accent : 'text.primary', fontSize: strong ? 18 : 15 }}>{value}</Typography>
    </Stack>
  );
}
