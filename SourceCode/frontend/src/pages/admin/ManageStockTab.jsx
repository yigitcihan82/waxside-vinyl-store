import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert, Box, Button, IconButton, InputAdornment, Paper, Skeleton, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import SearchIcon from '@mui/icons-material/Search';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import { api } from '../../api/client';
import AlbumCover from '../../components/AlbumCover';
import StockBadge from '../../components/StockBadge';
import { useNotify } from '../../context/NotifyContext';
import { colors, fonts } from '../../theme';
import { formatPrice, genreLabel } from '../../utils/format';

export default function ManageStockTab({ onChanged }) {
  const notify = useNotify();
  const [products, setProducts] = useState(null);
  const [drafts, setDrafts] = useState({}); // id -> edited stock (string)
  const [saving, setSaving] = useState({});
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [order, setOrder] = useState('artist');

  useEffect(() => {
    api.adminProducts({ sort: 'artist' }).then(setProducts).catch((e) => setError(e.message));
  }, []);

  const rows = useMemo(() => {
    if (!products) return [];
    const term = q.trim().toLowerCase();
    const list = products.filter((p) => !term || `${p.artist} ${p.title} ${p.catalogNumber}`.toLowerCase().includes(term));
    return order === 'low' ? [...list].sort((a, b) => a.stock - b.stock) : list;
  }, [products, q, order]);

  const valueOf = (p) => (drafts[p.id] ?? String(p.stock));
  const setDraft = (id, v) => setDrafts((d) => ({ ...d, [id]: v }));
  const bump = (p, delta) => setDraft(p.id, String(Math.max(0, (parseInt(valueOf(p), 10) || 0) + delta)));

  const save = async (p) => {
    const raw = valueOf(p);
    const value = Number(raw);
    if (raw === '' || !Number.isInteger(value) || value < 0 || value > 10000) {
      notify('Stock must be a whole number between 0 and 10000', 'error');
      return;
    }
    setSaving((s) => ({ ...s, [p.id]: true }));
    try {
      const updated = await api.updateStock(p.id, value);
      setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, stock: updated.stock } : x)));
      setDrafts((d) => {
        const { [p.id]: _, ...rest } = d;
        return rest;
      });
      notify(`Stock for "${p.title}" set to ${updated.stock}`);
      onChanged?.();
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setSaving((s) => ({ ...s, [p.id]: false }));
    }
  };

  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} sx={{ mb: 2 }} justifyContent="space-between">
        <TextField
          size="small"
          placeholder="Filter records…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          sx={{ maxWidth: { sm: 320 } }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
        />
        <ToggleButtonGroup size="small" exclusive value={order} onChange={(_, v) => v && setOrder(v)} sx={{ '& .MuiToggleButton-root': { fontFamily: fonts.mono, fontSize: 12 } }}>
          <ToggleButton value="artist">A–Z</ToggleButton>
          <ToggleButton value="low">LOW STOCK FIRST</ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto' }}>
        <Table size="small" sx={{ minWidth: 760 }}>
          <TableHead>
            <TableRow>
              <TableCell>Record</TableCell>
              <TableCell>Catalog #</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center" sx={{ width: 230 }}>Stock</TableCell>
              <TableCell align="right" sx={{ width: 110 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {!products && Array.from({ length: 6 }).map((_, i) => (
              <TableRow key={i}><TableCell colSpan={6}><Skeleton height={40} /></TableCell></TableRow>
            ))}
            {rows.map((p) => {
              const dirty = drafts[p.id] !== undefined && drafts[p.id] !== String(p.stock);
              return (
                <TableRow key={p.id} hover sx={{ bgcolor: dirty ? 'rgba(245,20,30,0.06)' : undefined }}>
                  <TableCell>
                    <Stack direction="row" gap={1.5} alignItems="center">
                      <Box sx={{ width: 42, flexShrink: 0 }}><AlbumCover product={p} size="sm" /></Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} component={RouterLink} to={`/records/${p.id}`} sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: colors.accent } }}>
                          {p.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">{p.artist} · {genreLabel(p.genre)} · {p.pressing}</Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ fontFamily: fonts.mono, fontSize: 12 }}>{p.catalogNumber}</TableCell>
                  <TableCell align="right" sx={{ fontFamily: fonts.mono }}>{formatPrice(p.price)}</TableCell>
                  <TableCell><StockBadge stock={p.stock} /></TableCell>
                  <TableCell align="center">
                    <Stack direction="row" alignItems="center" justifyContent="center" gap={0.5}>
                      <IconButton size="small" aria-label="Decrease stock" onClick={() => bump(p, -1)}><RemoveIcon fontSize="small" /></IconButton>
                      <TextField
                        size="small"
                        value={valueOf(p)}
                        onChange={(e) => setDraft(p.id, e.target.value.replace(/[^\d]/g, ''))}
                        onKeyDown={(e) => e.key === 'Enter' && save(p)}
                        inputProps={{ inputMode: 'numeric', 'aria-label': `Stock for ${p.title}`, style: { textAlign: 'center', fontFamily: fonts.mono, width: 56 } }}
                      />
                      <IconButton size="small" aria-label="Increase stock" onClick={() => bump(p, 1)}><AddIcon fontSize="small" /></IconButton>
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" variant={dirty ? 'contained' : 'outlined'} disabled={!dirty || saving[p.id]} startIcon={<SaveOutlinedIcon />} onClick={() => save(p)}>
                      {saving[p.id] ? '…' : 'Save'}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {products && rows.length === 0 && (
              <TableRow><TableCell colSpan={6} align="center" sx={{ py: 5, color: 'text.secondary' }}>No records match.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
        Tip: type a number and press Enter to save. Records with 5 or fewer copies show a low-stock sticker in the shop.
      </Typography>
    </Box>
  );
}
