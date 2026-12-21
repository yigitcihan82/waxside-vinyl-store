import { Box, Typography } from '@mui/material';
import VinylDisc from './VinylDisc';

export default function EmptyState({ title, text, action, label = 'EMPTY' }) {
  return (
    <Box className="wx-rise" sx={{ textAlign: 'center', py: { xs: 6, md: 9 }, px: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <VinylDisc size={120} label={label} sublabel="—" labelColor="#2A2A31" />
      <Typography variant="h5" sx={{ mt: 1 }}>{title}</Typography>
      {text && <Typography color="text.secondary" sx={{ maxWidth: 420 }}>{text}</Typography>}
      {action}
    </Box>
  );
}
