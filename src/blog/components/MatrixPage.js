import React from 'react';
import { Box, IconButton, Slider, Stack, Tooltip, Typography } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import MatrixRain from './MatrixRain';

export default function MatrixPage() {
  const [playing, setPlaying] = React.useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [speed, setSpeed] = React.useState(20);
  const [density, setDensity] = React.useState(1);
  const [resetKey, setResetKey] = React.useState(0);

  return (
    <Box sx={{ width: '100%' }}>
      <Box component="header" sx={{ mb: 3 }}>
        <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>Interactive lab / 03</Typography>
        <Typography component="h1" variant="h3" sx={{ mt: 0.5 }}>Matrix Rain</Typography>
      </Box>
      <Box role="img" aria-label="Animated green characters falling over a black background" sx={{ width: '100%', height: { xs: 360, sm: 480, md: 560 }, bgcolor: '#000804', overflow: 'hidden' }}>
        <MatrixRain playing={playing} speed={speed} density={density} resetKey={resetKey} />
      </Box>
      <Box component="section" aria-label="Animation controls" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'auto minmax(0, 1fr) minmax(0, 1fr)' }, gap: { xs: 3, md: 5 }, alignItems: 'center', py: 3 }}>
        <Stack direction="row" spacing={1}>
          <Tooltip title={playing ? 'Pause rain' : 'Play rain'}>
            <IconButton aria-label={playing ? 'Pause rain' : 'Play rain'} onClick={() => setPlaying(!playing)}>
              {playing ? <PauseIcon /> : <PlayArrowIcon />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Reset rain">
            <IconButton aria-label="Reset rain" onClick={() => setResetKey((current) => current + 1)}><RestartAltIcon /></IconButton>
          </Tooltip>
        </Stack>
        <Box>
          <Typography id="matrix-speed" variant="body2" sx={{ fontWeight: 600 }}>Speed: {speed}</Typography>
          <Slider aria-labelledby="matrix-speed" min={5} max={40} step={1} value={speed} onChange={(event, value) => setSpeed(value)} />
        </Box>
        <Box>
          <Typography id="matrix-density" variant="body2" sx={{ fontWeight: 600 }}>Density: {density.toFixed(1)}×</Typography>
          <Slider aria-labelledby="matrix-density" min={0.5} max={1.5} step={0.1} value={density} onChange={(event, value) => setDensity(value)} />
        </Box>
      </Box>
    </Box>
  );
}