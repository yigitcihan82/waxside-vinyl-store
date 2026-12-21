import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import {
  Alert, Box, Breadcrumbs, Button, Chip, Container, Divider, Link, Paper, Skeleton, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import { api } from '../api/client';
import RecordViewer from '../components/RecordViewer';
import StockBadge from '../components/StockBadge';
import QuantityStepper from '../components/QuantityStepper';
import ProductQA from '../components/ProductQA';
import EmptyState from '../components/EmptyState';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotifyContext';
import { colors, fonts } from '../theme';
import { formatPrice, genreLabel } from '../utils/format';

const Spec = ({ label, value }) => (
  <Box>
    <Typography sx={{ fontFamily: fonts.mono, fontSize: 10.5, color: 'text.secondary', letterSpacing: '0.14em' }}>{label}</Typography>
    <Typography sx={{ fontFamily: fonts.mono, fontSize: 14, mt: 0.25 }}>{value || '—'}</Typography>
  </Box>
);

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add, items } = useCart();
  const notify = useNotify();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    let alive = true;
    setProduct(null);
    setError(null);
    setQty(1);
    api.product(id)
      .then((p) => alive && setProduct(p))
      .catch((e) => alive && setError(e));
    return () => { alive = false; };
  }, [id]);

  if (error) {
    return error.status === 404 ? (
      <EmptyState label="404" title="Record not found" text="This record may have left the shop." action={<Button component={RouterLink} to="/" variant="contained">Back to the crates</Button>} />
    ) : (
      <Container sx={{ py: 6 }}><Alert severity="error">{error.message}</Alert></Container>
    );
  }

  if (!product) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 6 }}>
          <Skeleton variant="rectangular" sx={{ aspectRatio: '1/1', height: 'auto' }} />
          <Box>
            <Skeleton width="30%" /><Skeleton height={64} /><Skeleton width="50%" /><Skeleton height={120} sx={{ mt: 3 }} />
          </Box>
        </Box>
      </Container>
    );
  }

  const inCart = items.find((i) => i.id === product.id)?.quantity || 0;
  const available = Math.max(0, product.stock - inCart);
  const soldOut = product.stock <= 0;

  const addToCart = () => {
    const total = add(product, qty);
    notify(`${qty} × ${product.title} added to cart (${total} in cart)`);
    setQty(1);
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Breadcrumbs sx={{ mb: 3, fontFamily: fonts.mono, fontSize: 12 }}>
        <Link component={RouterLink} to="/" underline="hover" color="text.secondary">CRATES</Link>
        <Link component={RouterLink} to={`/?genre=${product.genre}`} underline="hover" color="text.secondary">{genreLabel(product.genre).toUpperCase()}</Link>
        <Typography sx={{ fontFamily: fonts.mono, fontSize: 12 }} color="text.primary">{product.catalogNumber}</Typography>
      </Breadcrumbs>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: { xs: 4, md: 7 }, alignItems: 'start' }}>
        <RecordViewer product={product} />

        {/* Info */}
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mb: 1.5 }}>
            <Chip label={genreLabel(product.genre).toUpperCase()} sx={{ bgcolor: colors.accent, color: '#FFFFFF', fontWeight: 700 }} size="small" />
            <Chip label={product.pressing} size="small" variant="outlined" />
            <StockBadge stock={product.stock} />
          </Stack>
          <Typography variant="h3" sx={{ fontSize: { xs: '2.2rem', md: '3rem' }, lineHeight: 1, wordBreak: 'break-word' }}>{product.title}</Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mt: 1, fontFamily: fonts.body, fontWeight: 500 }}>
            {product.artist}
          </Typography>

          <Typography sx={{ fontFamily: fonts.mono, fontSize: 34, fontWeight: 600, color: colors.accent, mt: 3 }}>
            {formatPrice(product.price)}
          </Typography>

          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 2, my: 3, p: 2, border: `1px dashed ${colors.line}` }}>
            <Spec label="CATALOG #" value={product.catalogNumber} />
            <Spec label="YEAR" value={product.releaseYear} />
            <Spec label="SPEED" value={product.rpm} />
            <Spec label="CONDITION" value={product.conditionGrade} />
          </Box>

          {product.description && <Typography color="text.secondary" sx={{ lineHeight: 1.7, mb: 3 }}>{product.description}</Typography>}

          {soldOut ? (
            <Alert severity="error" variant="outlined">Sold out. Ask a question below to hear about a restock.</Alert>
          ) : (
            <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap">
              <QuantityStepper value={Math.min(qty, Math.max(1, available))} max={Math.max(1, available)} onChange={setQty} />
              <Button
                variant="contained"
                size="large"
                startIcon={<AddShoppingCartIcon />}
                onClick={addToCart}
                disabled={available <= 0}
                sx={{ flex: { xs: 1, sm: 'none' } }}
              >
                {available <= 0 ? 'All copies in your cart' : 'Add to cart'}
              </Button>
              {inCart > 0 && (
                <Button onClick={() => navigate('/cart')} color="secondary">View cart ({inCart})</Button>
              )}
            </Stack>
          )}

          {/* Tracklist */}
          <Typography variant="h6" sx={{ mt: 5, mb: 1.5 }}>Tracklist</Typography>
          {product.tracklist?.length ? (
            <TableContainer component={Paper} elevation={0}>
              <Table size="small" aria-label="Tracklist">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: 64 }}>Side</TableCell>
                    <TableCell>Title</TableCell>
                    <TableCell align="right">Time</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {product.tracklist.map((t, i) => {
                    const half = Math.ceil(product.tracklist.length / 2);
                    const side = i < half ? 'A' : 'B';
                    const n = i < half ? i + 1 : i - half + 1;
                    return (
                      <TableRow key={i} hover>
                        <TableCell sx={{ fontFamily: fonts.mono, color: colors.accent }}>{side}{n}</TableCell>
                        <TableCell>{t.title}</TableCell>
                        <TableCell align="right" sx={{ fontFamily: fonts.mono, color: 'text.secondary' }}>{t.duration || '—'}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography color="text.secondary">Tracklist coming soon.</Typography>
          )}
        </Box>
      </Box>

      <Divider sx={{ my: { xs: 5, md: 7 } }} />
      <ProductQA productId={product.id} />
    </Container>
  );
}
