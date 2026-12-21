import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Chip, Container, Paper, Skeleton, Stack, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { api } from '../api/client';
import EmptyState from '../components/EmptyState';
import AlbumCover from '../components/AlbumCover';
import { colors, fonts } from '../theme';
import { formatDateTime, formatPrice } from '../utils/format';

const STATUS = {
  CONFIRMED: { label: 'CONFIRMED', sx: { bgcolor: colors.text, color: colors.bg } },
  SHIPPED: { label: 'SHIPPED', sx: { bgcolor: '#1e3a5f', color: '#9cc7ff' } },
  DELIVERED: { label: 'DELIVERED', sx: { bgcolor: '#1d3a22', color: colors.green } },
  CANCELLED: { label: 'CANCELLED', sx: { bgcolor: '#3a1d1d', color: colors.red } },
};

/** Transaction History: every past purchase of the logged-in user. */
export default function OrdersPage() {
  const location = useLocation();
  const highlight = location.state?.highlight;
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.myOrders().then(setOrders).catch((e) => setError(e.message));
  }, []);

  const totalSpent = orders?.reduce((s, o) => s + Number(o.totalAmount), 0) || 0;
  const totalRecords = orders?.reduce((s, o) => s + o.itemCount, 0) || 0;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Typography variant="overline" sx={{ color: colors.accent }}>Account</Typography>
      <Typography variant="h3" sx={{ fontSize: { xs: '2rem', md: '2.6rem' } }}>Transaction history</Typography>

      {orders && orders.length > 0 && (
        <Stack direction="row" gap={2} sx={{ mt: 2.5, mb: 3 }} flexWrap="wrap">
          <Stat label="ORDERS" value={orders.length} />
          <Stat label="RECORDS BOUGHT" value={totalRecords} />
          <Stat label="TOTAL SPENT" value={formatPrice(totalSpent)} />
        </Stack>
      )}

      {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}
      {!orders && !error && (
        <Stack gap={1.5} sx={{ mt: 3 }}>
          {[0, 1, 2].map((i) => <Skeleton key={i} variant="rectangular" height={72} />)}
        </Stack>
      )}
      {orders && orders.length === 0 && (
        <EmptyState
          title="No orders yet"
          text="Once you buy your first record it will show up here with date, items and status."
          action={<Button component={RouterLink} to="/" variant="contained">Browse records</Button>}
        />
      )}

      <Stack gap={1.5}>
        {orders?.map((o, idx) => (
          <Accordion
            key={o.id}
            defaultExpanded={o.orderNumber === highlight || (idx === 0 && !highlight)}
            disableGutters
            elevation={0}
            sx={{ border: `1px solid ${o.orderNumber === highlight ? colors.accent : colors.line}`, '&::before': { display: 'none' } }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'grid', width: '100%', gap: 1, alignItems: 'center', gridTemplateColumns: { xs: '1fr auto', sm: '1.3fr 1.3fr 0.7fr 0.8fr auto' }, pr: 1 }}>
                <Box>
                  <Typography sx={{ fontFamily: fonts.mono, fontSize: 10.5, color: 'text.secondary', letterSpacing: '0.12em' }}>ORDER #</Typography>
                  <Typography sx={{ fontFamily: fonts.mono, fontWeight: 600 }}>{o.orderNumber}</Typography>
                </Box>
                <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                  <Typography sx={{ fontFamily: fonts.mono, fontSize: 10.5, color: 'text.secondary', letterSpacing: '0.12em' }}>DATE</Typography>
                  <Typography>{formatDateTime(o.createdAt)}</Typography>
                </Box>
                <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                  <Typography sx={{ fontFamily: fonts.mono, fontSize: 10.5, color: 'text.secondary', letterSpacing: '0.12em' }}>ITEMS</Typography>
                  <Typography>{o.itemCount}</Typography>
                </Box>
                <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                  <Typography sx={{ fontFamily: fonts.mono, fontSize: 10.5, color: 'text.secondary', letterSpacing: '0.12em' }}>TOTAL</Typography>
                  <Typography sx={{ fontFamily: fonts.mono, color: colors.accent, fontWeight: 600 }}>{formatPrice(o.totalAmount)}</Typography>
                </Box>
                <Chip size="small" label={STATUS[o.status]?.label || o.status} sx={{ fontWeight: 700, ...STATUS[o.status]?.sx }} />
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0 }}>
              <Typography variant="body2" color="text.secondary" sx={{ display: { sm: 'none' }, mb: 1 }}>
                {formatDateTime(o.createdAt)} · {formatPrice(o.totalAmount)}
              </Typography>
              <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto' }}>
                <Table size="small" aria-label={`Items in order ${o.orderNumber}`}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Record</TableCell>
                      <TableCell align="center">Qty</TableCell>
                      <TableCell align="right">Unit price</TableCell>
                      <TableCell align="right">Line total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {o.items.map((it) => (
                      <TableRow key={it.productId}>
                        <TableCell>
                          <Stack direction="row" gap={1.5} alignItems="center" component={RouterLink} to={`/records/${it.productId}`} sx={{ textDecoration: 'none', color: 'inherit' }}>
                            <Box sx={{ width: 44, flexShrink: 0 }}>
                              <AlbumCover product={{ artist: it.artist, title: it.title, imageUrl: it.imageUrl }} size="sm" />
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography fontWeight={600} variant="body2">{it.title}</Typography>
                              <Typography variant="caption" color="text.secondary">{it.artist}</Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell align="center" sx={{ fontFamily: fonts.mono }}>{it.quantity}</TableCell>
                        <TableCell align="right" sx={{ fontFamily: fonts.mono }}>{formatPrice(it.unitPrice)}</TableCell>
                        <TableCell align="right" sx={{ fontFamily: fonts.mono }}>{formatPrice(it.lineTotal)}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={3} align="right" sx={{ fontWeight: 700, borderBottom: 0 }}>Total</TableCell>
                      <TableCell align="right" sx={{ fontFamily: fonts.mono, fontWeight: 700, color: colors.accent, borderBottom: 0 }}>{formatPrice(o.totalAmount)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
              {o.shippingAddress && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5, fontFamily: fonts.mono }}>
                  SHIP TO: {o.shippingAddress}
                </Typography>
              )}
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
    </Container>
  );
}

function Stat({ label, value }) {
  return (
    <Paper elevation={0} sx={{ px: 2.5, py: 1.5, minWidth: 150 }}>
      <Typography sx={{ fontFamily: fonts.mono, fontSize: 10.5, color: 'text.secondary', letterSpacing: '0.12em' }}>{label}</Typography>
      <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 24 }}>{value}</Typography>
    </Paper>
  );
}
