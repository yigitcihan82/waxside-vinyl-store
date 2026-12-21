import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Alert, Box, Button, Container, FormControl, InputAdornment, InputLabel, MenuItem, Select, Skeleton, Stack,
  TextField, ToggleButton, ToggleButtonGroup, Typography, FormControlLabel, Switch,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';
import VinylDisc from '../components/VinylDisc';
import { colors, fonts } from '../theme';

const gridSx = {
  display: 'grid',
  gap: { xs: 1.5, sm: 2.5 },
  gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
};

export default function ShopPage() {
  const [params, setParams] = useSearchParams();
  const genre = params.get('genre') || 'ALL';
  const pressing = params.get('pressing') || 'ALL';
  const sort = params.get('sort') || 'newest';
  const inStock = params.get('inStock') === 'true';
  const [query, setQuery] = useState(params.get('q') || '');
  const [debounced, setDebounced] = useState(query);
  const [products, setProducts] = useState(null);
  const [pressings, setPressings] = useState([]);
  const [error, setError] = useState('');

  const setParam = (key, value, fallback) => {
    const next = new URLSearchParams(params);
    if (value === fallback || value === '' || value == null) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  // debounce search typing
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    setParam('q', debounced.trim(), '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  useEffect(() => {
    api.pressings().then(setPressings).catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    setProducts(null);
    setError('');
    api.products({ q: debounced.trim(), genre, pressing, sort, inStock: inStock || undefined })
      .then((p) => alive && setProducts(p))
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [debounced, genre, pressing, sort, inStock]);

  const hasFilters = genre !== 'ALL' || pressing !== 'ALL' || debounced || inStock;
  const resultLabel = useMemo(() => (products ? `${products.length} record${products.length === 1 ? '' : 's'}` : '…'), [products]);

  const resetFilters = () => {
    setQuery('');
    setDebounced('');
    setParams({}, { replace: true });
  };

  return (
    <>
      {/* Hero */}
      <Box sx={{ borderBottom: `1px solid ${colors.line}`, overflow: 'hidden', position: 'relative' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 }, display: 'flex', alignItems: 'center', gap: 4 }}>
          <Box sx={{ flex: 1, minWidth: 0, position: 'relative', zIndex: 1 }}>
            <Typography variant="overline" sx={{ color: colors.accent }}>Crate No. 01 · Rap / R&amp;B</Typography>
            <Typography variant="h2" sx={{ fontSize: { xs: '2.4rem', sm: '3.2rem', md: '4rem' }, lineHeight: 0.98, mt: 1 }}>
              Records that<br />hit different<Box component="span" sx={{ color: colors.accent }}>.</Box>
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 470, fontSize: { xs: 15, md: 17 } }}>
              New pressings and graded second-hand copies. Every sleeve checked, every record cleaned before it leaves the shop.
            </Typography>
          </Box>
          <Box sx={{ display: { xs: 'none', md: 'block' }, mr: -14 }}>
            <VinylDisc size={360} spin label="WaxSide" sublabel="SIDE A · 33⅓ RPM" />
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
        {/* Filter bar */}
        <Stack direction={{ xs: 'column', md: 'row' }} gap={1.5} alignItems={{ md: 'center' }} sx={{ mb: 2 }}>
          <TextField
            placeholder="Search artist, album or catalog #"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            size="small"
            sx={{ flex: 1, minWidth: 0 }}
            inputProps={{ 'aria-label': 'Search records' }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
          />
          <ToggleButtonGroup
            exclusive
            size="small"
            value={genre}
            onChange={(_, v) => v && setParam('genre', v, 'ALL')}
            aria-label="Genre filter"
            sx={{ '& .MuiToggleButton-root': { fontFamily: fonts.mono, px: 2, borderRadius: '2px' }, '& .Mui-selected': { bgcolor: `${colors.accent} !important`, color: '#FFFFFF !important' } }}
          >
            <ToggleButton value="ALL">ALL</ToggleButton>
            <ToggleButton value="RAP">RAP</ToggleButton>
            <ToggleButton value="RNB">R&amp;B</ToggleButton>
          </ToggleButtonGroup>
          <Stack direction="row" gap={1.5}>
            <FormControl size="small" sx={{ minWidth: 150, flex: { xs: 1, md: 'none' } }}>
              <InputLabel id="pressing-label">Pressing</InputLabel>
              <Select labelId="pressing-label" label="Pressing" value={pressings.includes(pressing) ? pressing : 'ALL'} onChange={(e) => setParam('pressing', e.target.value, 'ALL')}>
                <MenuItem value="ALL">All pressings</MenuItem>
                {pressings.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 150, flex: { xs: 1, md: 'none' } }}>
              <InputLabel id="sort-label">Sort</InputLabel>
              <Select labelId="sort-label" label="Sort" value={sort} onChange={(e) => setParam('sort', e.target.value, 'newest')}>
                <MenuItem value="newest">Newest in</MenuItem>
                <MenuItem value="price_asc">Price: low → high</MenuItem>
                <MenuItem value="price_desc">Price: high → low</MenuItem>
                <MenuItem value="year_desc">Release year</MenuItem>
                <MenuItem value="artist">Artist A–Z</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2.5 }}>
          <Typography sx={{ fontFamily: fonts.mono, fontSize: 12, color: 'text.secondary', letterSpacing: '0.1em' }}>
            {resultLabel.toUpperCase()} IN THE CRATES
          </Typography>
          <FormControlLabel
            control={<Switch size="small" checked={inStock} onChange={(e) => setParam('inStock', e.target.checked ? 'true' : '', '')} />}
            label={<Typography variant="body2" color="text.secondary">In stock only</Typography>}
          />
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        {!products && !error && (
          <Box sx={gridSx}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Box key={i}>
                <Skeleton variant="rectangular" sx={{ aspectRatio: '1 / 1', height: 'auto' }} />
                <Skeleton width="40%" sx={{ mt: 1 }} />
                <Skeleton width="80%" />
                <Skeleton width="30%" />
              </Box>
            ))}
          </Box>
        )}

        {products && products.length === 0 && (
          <EmptyState
            label="404"
            title="Nothing in this crate"
            text={hasFilters ? 'No records match those filters. Try another search or clear the filters.' : 'The shop has no records yet.'}
            action={hasFilters && <Button variant="outlined" color="secondary" onClick={resetFilters}>Clear filters</Button>}
          />
        )}

        {products && products.length > 0 && (
          <Box sx={gridSx}>
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </Box>
        )}
      </Container>
    </>
  );
}
