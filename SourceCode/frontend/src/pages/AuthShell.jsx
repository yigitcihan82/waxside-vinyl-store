import { Box, Container, Paper, Typography } from '@mui/material';
import VinylDisc from '../components/VinylDisc';
import { colors } from '../theme';

/** Shared frame for the login and register forms. */
export default function AuthShell({ kicker, title, children }) {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
      <Paper elevation={0} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, overflow: 'hidden' }}>
        <Box sx={{ display: { xs: 'none', md: 'grid' }, placeItems: 'center', bgcolor: '#121215', borderRight: `1px solid ${colors.line}`, p: 4, position: 'relative', overflow: 'hidden' }}>
          <VinylDisc size={300} spin label="WaxSide" sublabel="MEMBERS · SIDE B" />
        </Box>
        <Box sx={{ p: { xs: 3, sm: 5 } }} className="wx-rise">
          <Typography variant="overline" sx={{ color: colors.accent }}>{kicker}</Typography>
          <Typography variant="h4" sx={{ mb: 3 }}>{title}</Typography>
          {children}
        </Box>
      </Paper>
    </Container>
  );
}
