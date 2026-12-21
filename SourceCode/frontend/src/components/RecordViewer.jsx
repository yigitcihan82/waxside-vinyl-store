import { useEffect, useState } from 'react';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import AlbumCover from './AlbumCover';
import VinylDisc from './VinylDisc';
import { colors, fonts } from '../theme';
import { imageSrc, vinylPhotoUrl } from '../utils/format';

/**
 * Product page picture. Shows the photo of the actual vinyl first, with small
 * buttons to switch to the plain cover. Records without a vinyl photo (e.g. added
 * from the admin panel) get the cover with a CSS record spinning behind it.
 */
export default function RecordViewer({ product }) {
  const vinylSrc = imageSrc(vinylPhotoUrl(product.imageUrl));
  const [hasPhoto, setHasPhoto] = useState(Boolean(vinylSrc));
  const [view, setView] = useState('vinyl');
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    setHasPhoto(Boolean(vinylSrc));
    setView('vinyl');
  }, [vinylSrc]);

  if (!hasPhoto) {
    return (
      <Box sx={{ position: 'relative', pr: '30%' }}>
        <Box
          onClick={() => setPlaying((p) => !p)}
          title={playing ? 'Pause the record' : 'Play the record'}
          sx={{ position: 'absolute', top: '1%', right: 0, width: '68%', aspectRatio: '1', cursor: 'pointer' }}
        >
          <VinylDisc size="100%" spin paused={!playing} label={product.artist} sublabel={product.rpm} sx={{ width: '100%', height: '100%' }} />
        </Box>
        <Box sx={{ position: 'relative', boxShadow: '18px 0 40px rgba(0,0,0,0.6)' }}>
          <AlbumCover product={product} size="lg" />
        </Box>
        <Typography variant="caption" sx={{ display: 'block', mt: 1.5, fontFamily: fonts.mono, color: 'text.secondary' }}>
          {playing ? '▶ NOW SPINNING — click the record to pause' : '❚❚ PAUSED — click the record to play'}
        </Typography>
      </Box>
    );
  }

  const photoSx = { display: 'block', width: '100%', aspectRatio: '1 / 1', objectFit: 'contain', bgcolor: '#fff', borderRadius: '2px' };

  return (
    <Box>
      {view === 'vinyl' ? (
        <Box
          component="img"
          src={vinylSrc}
          alt={`${product.artist} - ${product.title} vinyl record`}
          onError={() => setHasPhoto(false)}
          sx={photoSx}
        />
      ) : (
        <AlbumCover product={product} size="lg" />
      )}
      <Stack direction="row" gap={1.25} sx={{ mt: 1.5 }}>
        {[
          { key: 'vinyl', label: 'Vinyl' },
          { key: 'cover', label: 'Cover' },
        ].map(({ key, label }) => (
          <ButtonBase
            key={key}
            onClick={() => setView(key)}
            aria-label={`Show ${label.toLowerCase()}`}
            aria-pressed={view === key}
            sx={{ width: 76, display: 'block', p: '3px', borderRadius: '2px', border: `2px solid ${view === key ? colors.accent : colors.line}` }}
          >
            {key === 'vinyl' ? (
              <Box component="img" src={vinylSrc} alt="" sx={photoSx} />
            ) : (
              <AlbumCover product={product} size="sm" />
            )}
            <Typography sx={{ fontFamily: fonts.mono, fontSize: 11, mt: 0.5, color: view === key ? colors.accent : 'text.secondary' }}>{label}</Typography>
          </ButtonBase>
        ))}
      </Stack>
    </Box>
  );
}
