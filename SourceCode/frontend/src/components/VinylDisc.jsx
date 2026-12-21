import { Box } from '@mui/material';
import { colors, fonts } from '../theme';

/** Pure-CSS vinyl record. `spin` makes it rotate like it's on a turntable. */
export default function VinylDisc({ size = 220, spin = false, paused = false, label = 'WAX', sublabel = '33', labelColor = colors.accent, sx, className = '' }) {
  const n = typeof size === 'number' ? size : 160; // used for label font sizing
  return (
    <Box
      className={`wx-vinyl ${spin ? 'spin' : ''} ${paused ? 'paused' : ''} ${className}`}
      sx={{ width: size, height: size, flexShrink: 0, ...sx }}
      aria-hidden
    >
      <Box className="wx-label" sx={{ background: labelColor }}>
        <Box sx={{ lineHeight: 1, color: '#FFFFFF', px: '8%' }}>
          <Box sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: Math.max(7, n * 0.045), letterSpacing: '0.08em', textTransform: 'uppercase', mb: `${n * 0.05}px` }}>
            {label}
          </Box>
          <Box sx={{ fontFamily: fonts.mono, fontSize: Math.max(6, n * 0.032), opacity: 0.75, mt: `${n * 0.05}px` }}>{sublabel}</Box>
        </Box>
      </Box>
    </Box>
  );
}
