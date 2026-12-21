import { useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert, Box, Button, CircularProgress, Divider, InputAdornment, MenuItem, Stack, TextField, Typography,
} from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import { api } from '../../api/client';
import AlbumCover from '../../components/AlbumCover';
import { useNotify } from '../../context/NotifyContext';
import { colors, fonts } from '../../theme';
import { formatPrice, genreLabel } from '../../utils/format';

const PRESSINGS = ['LP', '2LP', '2LP Deluxe', 'Limited Color', 'Picture Disc', '7" Single'];
const CONDITIONS = ['Mint / Sealed', 'Near Mint / Used', 'VG+ / Used', 'VG / Used'];
const RPMS = ['33 RPM', '45 RPM'];

const EMPTY = {
  artist: '', title: '', genre: 'RAP', price: '', stock: '', releaseYear: '', pressing: 'LP',
  conditionGrade: 'Mint / Sealed', rpm: '33 RPM', catalogNumber: '', description: '', imageUrl: '', tracklist: '',
};

/** "Title - 3:45" per line -> [{title, duration}] */
function parseTracklist(text) {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^(.*?)(?:\s+[-–—]\s+|\s+)(\d{1,2}:\d{2})$/);
      return m ? { title: m[1].trim(), duration: m[2] } : { title: line, duration: null };
    });
}

export default function AddProductTab({ onCreated }) {
  const notify = useNotify();
  const fileRef = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');
  const [created, setCreated] = useState(null);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = () => {
    const e = {};
    const year = Number(form.releaseYear);
    if (!form.artist.trim()) e.artist = 'Artist is required';
    if (!form.title.trim()) e.title = 'Album title is required';
    if (!(Number(form.price) > 0)) e.price = 'Price must be greater than 0';
    if (form.stock === '' || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) e.stock = 'Stock must be a whole number ≥ 0';
    if (!Number.isInteger(year) || year < 1948 || year > new Date().getFullYear() + 1) e.releaseYear = `Year between 1948 and ${new Date().getFullYear() + 1}`;
    if (form.description.length > 4000) e.description = 'Max 4000 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      notify('Only JPG, PNG or WEBP images are allowed', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify('Image is too large (max 5 MB)', 'error');
      return;
    }
    setUploading(true);
    try {
      const res = await api.uploadCover(file);
      setForm((f) => ({ ...f, imageUrl: res.url }));
      notify('Cover uploaded');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setSaving(true);
    try {
      const body = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        releaseYear: Number(form.releaseYear),
        tracklist: parseTracklist(form.tracklist),
      };
      const product = await api.createProduct(body);
      setCreated(product);
      setForm(EMPTY);
      notify(`"${product.title}" added to the catalogue`);
      onCreated?.();
    } catch (err) {
      setServerError(err.message);
      if (err.fieldErrors) setErrors(err.fieldErrors);
    } finally {
      setSaving(false);
    }
  };

  const preview = {
    artist: form.artist || 'Artist',
    title: form.title || 'Album title',
    genre: form.genre,
    imageUrl: form.imageUrl,
  };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 280px' }, gap: 4 }}>
      <Box component="form" onSubmit={submit} noValidate>
        {serverError && <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>}
        {created && (
          <Alert severity="success" sx={{ mb: 2 }} action={<Button component={RouterLink} to={`/records/${created.id}`} color="inherit" size="small">View</Button>}>
            {created.artist} – {created.title} is live ({created.catalogNumber}).
          </Alert>
        )}

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <TextField label="Artist *" value={form.artist} onChange={set('artist')} error={!!errors.artist} helperText={errors.artist} />
          <TextField label="Album title *" value={form.title} onChange={set('title')} error={!!errors.title} helperText={errors.title} />
          <TextField select label="Genre *" value={form.genre} onChange={set('genre')}>
            <MenuItem value="RAP">Rap</MenuItem>
            <MenuItem value="RNB">R&amp;B</MenuItem>
          </TextField>
          <TextField label="Release year *" type="number" value={form.releaseYear} onChange={set('releaseYear')} error={!!errors.releaseYear} helperText={errors.releaseYear} inputProps={{ min: 1948 }} />
          <TextField
            label="Price *" type="number" value={form.price} onChange={set('price')} error={!!errors.price} helperText={errors.price}
            inputProps={{ min: 0, step: '0.01' }} InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
          />
          <TextField label="Stock *" type="number" value={form.stock} onChange={set('stock')} error={!!errors.stock} helperText={errors.stock} inputProps={{ min: 0, step: 1 }} />
          <TextField select label="Pressing type *" value={form.pressing} onChange={set('pressing')}>
            {PRESSINGS.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          </TextField>
          <TextField select label="Condition *" value={form.conditionGrade} onChange={set('conditionGrade')}>
            {CONDITIONS.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          </TextField>
          <TextField select label="Speed *" value={form.rpm} onChange={set('rpm')}>
            {RPMS.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          </TextField>
          <TextField label="Catalog # (optional)" value={form.catalogNumber} onChange={set('catalogNumber')} helperText="Auto-generated if empty" inputProps={{ style: { fontFamily: fonts.mono } }} />
        </Box>

        <TextField label="Description" value={form.description} onChange={set('description')} error={!!errors.description} helperText={errors.description || `${form.description.length}/4000`} multiline minRows={3} fullWidth sx={{ mt: 2 }} />
        <TextField
          label="Tracklist"
          value={form.tracklist}
          onChange={set('tracklist')}
          multiline
          minRows={5}
          fullWidth
          sx={{ mt: 2, '& textarea': { fontFamily: fonts.mono, fontSize: 13 } }}
          placeholder={'One track per line, e.g.\nHyaena - 3:42\nThank God - 3:04'}
          helperText={`${parseTracklist(form.tracklist).length} tracks · format "Title - m:ss" (time optional)`}
        />

        <Divider sx={{ my: 3 }} />
        <Typography variant="h6" sx={{ mb: 1.5 }}>Cover image</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} alignItems={{ sm: 'flex-start' }}>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleFile} />
          <Button
            variant="outlined"
            color="secondary"
            startIcon={uploading ? <CircularProgress size={16} /> : <CloudUploadOutlinedIcon />}
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            sx={{ whiteSpace: 'nowrap', py: 1.8 }}
          >
            {uploading ? 'Uploading…' : 'Upload image'}
          </Button>
          <TextField
            label="…or image path / URL"
            value={form.imageUrl}
            onChange={set('imageUrl')}
            fullWidth
            helperText="e.g. /images/albums/my-album.jpg or an uploaded /uploads/… path"
            inputProps={{ style: { fontFamily: fonts.mono, fontSize: 13 } }}
          />
        </Stack>

        <Stack direction="row" gap={1.5} justifyContent="flex-end" sx={{ mt: 3 }}>
          <Button color="secondary" onClick={() => { setForm(EMPTY); setErrors({}); }}>Reset</Button>
          <Button type="submit" variant="contained" size="large" disabled={saving || uploading}>
            {saving ? 'Saving…' : 'Add record'}
          </Button>
        </Stack>
      </Box>

      {/* Live preview */}
      <Box>
        <Typography sx={{ fontFamily: fonts.mono, fontSize: 11, color: 'text.secondary', letterSpacing: '0.14em', mb: 1 }}>LIVE PREVIEW</Typography>
        <Box sx={{ position: { md: 'sticky' }, top: 100, border: `1px solid ${colors.line}`, p: 1.5 }}>
          <AlbumCover product={preview} />
          <Typography sx={{ fontFamily: fonts.mono, fontSize: 11, color: 'text.secondary', mt: 1.5 }}>
            {genreLabel(form.genre).toUpperCase()} · {form.pressing.toUpperCase()} · {form.rpm}
          </Typography>
          <Typography variant="h6" noWrap>{preview.title}</Typography>
          <Typography color="text.secondary" noWrap>{preview.artist}{form.releaseYear ? ` · ${form.releaseYear}` : ''}</Typography>
          <Typography sx={{ fontFamily: fonts.mono, color: colors.accent, fontWeight: 600, mt: 1 }}>
            {form.price ? formatPrice(form.price) : '$—'}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
