import { Box, IconButton, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { fonts } from '../theme';

export default function QuantityStepper({ value, min = 1, max = 20, onChange, size = 'medium' }) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', border: 1, borderColor: 'divider', borderRadius: '2px' }}>
      <IconButton size={size} aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(value - 1)}>
        <RemoveIcon fontSize="small" />
      </IconButton>
      <Typography sx={{ fontFamily: fonts.mono, minWidth: 32, textAlign: 'center' }} aria-live="polite">
        {value}
      </Typography>
      <IconButton size={size} aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <AddIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
