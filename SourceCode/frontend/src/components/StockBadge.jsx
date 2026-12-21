import { Chip } from '@mui/material';
import { colors } from '../theme';
import { LOW_STOCK } from '../utils/format';

/** "Sold out" / "Only 3 left!" / "In stock" sticker. */
export default function StockBadge({ stock, size = 'small', hideInStock = false }) {
  if (stock <= 0) {
    return <Chip size={size} label="SOLD OUT" sx={{ bgcolor: '#2a1515', color: colors.red, border: `1px solid ${colors.red}`, fontWeight: 600 }} />;
  }
  if (stock <= LOW_STOCK) {
    return (
      <Chip
        size={size}
        label={`Only ${stock} left!`}
        sx={{ bgcolor: colors.red, color: '#fff', fontWeight: 700, transform: 'rotate(-2deg)', boxShadow: '0 2px 0 rgba(0,0,0,0.4)' }}
      />
    );
  }
  if (hideInStock) return null;
  return <Chip size={size} label="IN STOCK" variant="outlined" sx={{ color: colors.green, borderColor: 'rgba(123,196,127,0.4)' }} />;
}
