import React from 'react';
import { Typography } from '@mui/material';

function HeadingBlock({ data, blockId }) {
  const { level, text } = data;
  const Component = `h${level}`;

  return (
    <Typography
      id={blockId ? `article-${blockId}` : undefined}
      variant={Component}
      component={Component}
      sx={{ scrollMarginTop: 120, mt: level === 2 ? 5 : 3, mb: 1.5, fontWeight: 750 }}
    >
      {text}
    </Typography>
  );
}

export default HeadingBlock;