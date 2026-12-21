import { Box } from '@mui/material';
import VinylDisc from './VinylDisc';
import { colors, fonts } from '../theme';
import { genreLabel } from '../utils/format';

/** Drawn sleeve used when a cover image is missing: title, artist, genre + a record sliding out. */
export default function SleevePlaceholder({ artist, title, genre, size = 'md' }) {
  const big = size === 'lg';
  const tiny = size === 'sm'; // thumbnails: no text, just the record
  return (
    <Box className="wx-sleeve" role="img" aria-label={`${artist} - ${title} (no cover image)`}>
      {/* record half out of the sleeve (skipped on the product page, which has its own spinning disc) */}
      {!big && (
        <Box className="wx-sleeve-disc">
          <VinylDisc size="100%" label={genreLabel(genre)} sublabel="33⅓" sx={{ width: '100%', height: '100%' }} />
        </Box>
      )}
      {/* sleeve edge shadow over the disc */}
      <Box sx={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '2px', background: 'rgba(0,0,0,0.4)' }} />
      {!tiny && (<>
      <Box sx={{ position: 'absolute', top: '7%', left: '7%', fontFamily: fonts.mono, fontSize: big ? 12 : 10, letterSpacing: '0.18em', color: colors.accent }}>
        WAXSIDE · {genreLabel(genre)?.toUpperCase()}
      </Box>
      <Box className="wx-sleeve-text">
        <Box sx={{ fontFamily: fonts.display, fontWeight: 700, lineHeight: 1.02, fontSize: big ? { xs: 28, md: 40 } : { xs: 18, sm: 20 }, color: colors.text, letterSpacing: '-0.02em', wordBreak: 'break-word' }}>
          {title}
        </Box>
        <Box sx={{ mt: 0.75, fontFamily: fonts.body, fontSize: big ? 15 : 12, color: colors.muted }}>{artist}</Box>
      </Box>
      </>)}
    </Box>
  );
}
