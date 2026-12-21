import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, CardActionArea, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import AlbumCover from './AlbumCover';
import StockBadge from './StockBadge';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotifyContext';
import { colors, fonts } from '../theme';
import { formatPrice, genreLabel } from '../utils/format';

export default function ProductCard({ product, index = 0 }) {
  const { add, items } = useCart();
  const notify = useNotify();
  const inCart = items.find((i) => i.id === product.id)?.quantity || 0;
  const soldOut = product.stock <= 0;

  const quickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCart >= product.stock) {
      notify(`You already have all ${product.stock} available copies in your cart.`, 'warning');
      return;
    }
    add(product, 1);
    notify(`${product.title} added to cart`);
  };

  return (
    <Card
      className="wx-rise"
      elevation={0}
      sx={{
        animationDelay: `${Math.min(index, 8) * 45}ms`,
        height: '100%',
        bgcolor: 'background.paper',
        transition: 'border-color .2s, transform .2s',
        '&:hover': { borderColor: colors.accent, transform: 'translateY(-2px)' },
      }}
    >
      <CardActionArea component={RouterLink} to={`/records/${product.id}`} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <Box sx={{ position: 'relative', p: 1.5, pb: 0, overflow: 'hidden' }}>
          <Box sx={{ position: 'relative', filter: soldOut ? 'grayscale(0.85) brightness(0.7)' : 'none' }}>
            <AlbumCover product={product} />
          </Box>
          <Box sx={{ position: 'absolute', top: 20, left: 20 }}>
            <StockBadge stock={product.stock} hideInStock />
          </Box>
        </Box>

        <Box sx={{ p: 1.75, pt: 1.5, display: 'flex', flexDirection: 'column', flexGrow: 1, gap: 0.4 }}>
          <Typography sx={{ fontFamily: fonts.mono, fontSize: 11, color: 'text.secondary', letterSpacing: '0.1em' }}>
            {product.catalogNumber} · {genreLabel(product.genre).toUpperCase()} · {product.pressing.toUpperCase()}
          </Typography>
          <Typography variant="h6" sx={{ fontSize: '1.08rem', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={product.title}>
            {product.title}
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {product.artist} · {product.releaseYear}
          </Typography>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 'auto', pt: 1 }}>
            <Typography sx={{ fontFamily: fonts.mono, fontWeight: 600, fontSize: 17, color: soldOut ? 'text.secondary' : colors.accent }}>
              {formatPrice(product.price)}
            </Typography>
            <Tooltip title={soldOut ? 'Sold out' : 'Add to cart'}>
              <span>
                <IconButton
                  size="small"
                  onClick={quickAdd}
                  onMouseDown={(e) => e.stopPropagation()}
                  disabled={soldOut}
                  aria-label={`Add ${product.title} to cart`}
                  sx={{ border: 1, borderColor: 'divider', borderRadius: '2px', '&:hover': { bgcolor: colors.accent, color: '#FFFFFF' } }}
                >
                  <AddShoppingCartIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Box>
      </CardActionArea>
    </Card>
  );
}
