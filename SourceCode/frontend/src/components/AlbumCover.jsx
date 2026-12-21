import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import SleevePlaceholder from './SleevePlaceholder';
import { imageSrc } from '../utils/format';

/** Shows the cover image; falls back to the CSS sleeve if the file is missing or broken. */
export default function AlbumCover({ product, size = 'md', sx }) {
  const src = imageSrc(product?.imageUrl);
  const [failed, setFailed] = useState(!src);

  useEffect(() => setFailed(!src), [src]);

  if (failed) {
    return (
      <Box sx={sx}>
        <SleevePlaceholder artist={product?.artist} title={product?.title} genre={product?.genre} size={size} />
      </Box>
    );
  }
  return (
    <Box
      component="img"
      src={src}
      alt={`${product.artist} - ${product.title} album cover`}
      loading="lazy"
      onError={() => setFailed(true)}
      sx={{ display: 'block', width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: '2px', border: '1px solid', borderColor: 'divider', ...sx }}
    />
  );
}
