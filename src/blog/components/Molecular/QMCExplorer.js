import React from 'react';
import { Alert, Box, Button, IconButton, Slider, Stack, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { defineModel } from 'mcmc-ts';
import { meanEnergy } from './qmcMath';
import SourceCodeButton from '../SourceCodeButton';

const STEPS = 600;
const WARMUP = 150;

function makeRun(alpha, walkers) {
  const model = defineModel({
    dim: 3,
    logDensity: (position) => -2 * alpha * Math.hypot(...position),
  });
  const result = model.sample({
    iterations: STEPS,
    warmup: WARMUP,
    chains: walkers,
    stepSize: 0.9,
    adaptSteps: 0,
    start: [1, 0, 0],
    seed: window.BigInt(Math.floor(Math.random() * 1000000000)),
  });
  let total = 0;
  const history = [];
  for (let step = 0; step < STEPS; step += 1) {
    total += meanEnergy(result.draws.map((chain) => chain[step]), alpha);
    history.push(total / (step + 1));
  }
  return { draws: result.draws, history, acceptance: result.acceptanceRates.reduce((sum, value) => sum + value, 0) / walkers };
}

function WalkerScene({ positions }) {
  const containerRef = React.useRef(null);
  const positionsRef = React.useRef(positions);
  const [unavailable, setUnavailable] = React.useState(false);
  positionsRef.current = positions;

  React.useEffect(() => {
    const container = containerRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    } catch (error) {
      setUnavailable(true);
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x101b1b);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(6, 5, 9);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = 24;
    controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotateSpeed = 0.5;

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(4, 8, 6);
    scene.add(light);
    const nucleusGeometry = new THREE.SphereGeometry(0.19, 24, 16);
    const nucleusMaterial = new THREE.MeshStandardMaterial({ color: 0xffc66d, emissive: 0x7d3909, emissiveIntensity: 0.6 });
    scene.add(new THREE.Mesh(nucleusGeometry, nucleusMaterial));
    const grid = new THREE.GridHelper(12, 12, 0x46635c, 0x293d39);
    grid.position.y = -2.7;
    scene.add(grid);

    const geometry = new THREE.BufferGeometry();
    const coordinates = new Float32Array(64 * 3);
    geometry.setAttribute('position', new THREE.BufferAttribute(coordinates, 3));
    const material = new THREE.PointsMaterial({ color: 0x7de6bd, size: 0.2, sizeAttenuation: true });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const resize = () => {
      const { clientWidth, clientHeight } = container;
      if (!clientWidth || !clientHeight) return;
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    let animation;
    const render = () => {
      const current = positionsRef.current;
      current.forEach((position, index) => coordinates.set(position, index * 3));
      geometry.setDrawRange(0, current.length);
      geometry.attributes.position.needsUpdate = true;
      controls.update();
      renderer.render(scene, camera);
      animation = requestAnimationFrame(render);
    };
    render();
    return () => {
      cancelAnimationFrame(animation);
      observer.disconnect();
      controls.dispose();
      geometry.dispose();
      material.dispose();
      nucleusGeometry.dispose();
      nucleusMaterial.dispose();
      grid.geometry.dispose();
      grid.material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <Box ref={containerRef} role="img" aria-label="Three-dimensional view of electron sample positions around a hydrogen nucleus" sx={{ width: '100%', height: { xs: 360, sm: 440, md: 500 }, position: 'relative', bgcolor: '#101b1b', '& canvas': { display: 'block', width: '100%', height: '100%', touchAction: 'none' } }}>
      {unavailable && <Alert severity="warning">3D graphics are unavailable in this browser. The energy data remains available below.</Alert>}
      <Box sx={{ position: 'absolute', top: 20, left: 20, pointerEvents: 'none', color: '#d8eee4' }}>
        <Typography variant="overline" sx={{ color: '#87d7b4', fontWeight: 700 }}>Sample playback</Typography>
        <Typography variant="body2">Hydrogen atom · atomic units</Typography>
      </Box>
      <Box sx={{ position: 'absolute', bottom: 20, left: 20, display: 'flex', gap: 2, color: '#d8eee4', pointerEvents: 'none' }}>
        <Typography variant="caption"><Box component="span" sx={{ color: '#ffc66d' }}>●</Box> Nucleus</Typography>
        <Typography variant="caption"><Box component="span" sx={{ color: '#7de6bd' }}>●</Box> Walker positions</Typography>
      </Box>
    </Box>
  );
}

function EnergyPlot({ history }) {
  const width = 600;
  const height = 150;
  const minimum = Math.min(-0.5, ...history) - 0.025;
  const maximum = Math.max(-0.5, ...history) + 0.025;
  const pointList = history.map((value, index) => {
    const horizontal = 12 + (index / (STEPS - 1)) * (width - 24);
    const vertical = 10 + (1 - (value - minimum) / (maximum - minimum)) * (height - 20);
    return `${horizontal},${vertical}`;
  }).join(' ');
  const exactY = 10 + (1 - (-0.5 - minimum) / (maximum - minimum)) * (height - 20);
  return (
    <Box component="svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Running mean energy and exact hydrogen ground-state energy" sx={{ display: 'block', width: '100%', height: 150, overflow: 'visible' }}>
      <line x1="12" x2={width - 12} y1={exactY} y2={exactY} stroke="#b6812c" strokeDasharray="5 5" />
      <polyline points={pointList} fill="none" stroke="#16816d" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
    </Box>
  );
}

export default function QMCExplorer() {
  const [alpha, setAlpha] = React.useState(0.8);
  const [draftAlpha, setDraftAlpha] = React.useState(0.8);
  const [walkers, setWalkers] = React.useState(32);
  const [run, setRun] = React.useState(() => makeRun(0.8, 32));
  const [step, setStep] = React.useState(0);
  const [playing, setPlaying] = React.useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const restart = (nextAlpha = alpha, nextWalkers = walkers) => {
    setRun(makeRun(nextAlpha, nextWalkers));
    setStep(0);
  };

  React.useEffect(() => {
    if (!playing) return undefined;
    if (step >= STEPS - 1) {
      setPlaying(false);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setStep((current) => Math.min(current + 1, STEPS - 1));
    }, 120);
    return () => window.clearInterval(timer);
  }, [playing, step]);

  const positions = run.draws.map((chain) => chain[step]);
  const history = run.history.slice(0, step + 1);
  const energy = history[history.length - 1];

  return (
    <Box sx={{ width: '100%' }}>
      <Box component="header" sx={{ pb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" gap={2}>
          <Box>
            <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>Interactive lab / 01</Typography>
            <Typography component="h1" variant="h3" sx={{ mt: 0.5, mb: 1 }}>Quantum Monte Carlo</Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 740, lineHeight: 1.7 }}>
              A simplified hydrogen VMC demonstration inspired by QMCPACK. This runs in your browser; it is not QMCPACK or research data.
            </Typography>
          </Box>
          <SourceCodeButton sourcePath="src/blog/components/Molecular/QMCExplorer.js" />
        </Stack>
      </Box>
      <WalkerScene positions={positions} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 300px' }, gap: { xs: 4, md: 6 }, py: 4 }}>
        <Box component="section" aria-labelledby="energy-heading" sx={{ minWidth: 0 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
            <Box>
              <Typography variant="overline" color="text.secondary">Running mean</Typography>
              <Typography component="h2" variant="h5" id="energy-heading">Energy convergence</Typography>
            </Box>
            <Typography variant="h5" sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{energy.toFixed(4)} Ha</Typography>
          </Stack>
          <Box sx={{ mt: 3, borderBottom: '1px solid', borderColor: 'divider' }}><EnergyPlot history={history} /></Box>
          <Stack direction="row" justifyContent="space-between" sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">Step 1</Typography>
            <Typography variant="caption" color="text.secondary">Step {STEPS}</Typography>
          </Stack>
          <Stack direction="row" spacing={3} useFlexGap flexWrap="wrap" sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary"><Box component="span" sx={{ color: '#16816d' }}>●</Box> Sample mean</Typography>
            <Typography variant="caption" color="text.secondary"><Box component="span" sx={{ color: '#b6812c' }}>●</Box> Exact ground state: -0.5 Ha</Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 3, lineHeight: 1.7 }}>
            Each point is one independent chain sampling a possible electron position, not a separate electron. The trial wavefunction is exp(-αr); the samples shown are after {WARMUP} warm-up steps.
          </Typography>
        </Box>
        <Box component="section" aria-labelledby="controls-heading" sx={{ borderTop: { xs: '1px solid', md: 0 }, borderLeft: { md: '1px solid' }, borderColor: 'divider', pt: { xs: 3, md: 0 }, pl: { md: 4 } }}>
          <Typography variant="overline" color="text.secondary">Simulation controls</Typography>
          <Typography component="h2" variant="h5" id="controls-heading" sx={{ mb: 2 }}>Experiment</Typography>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
            <Button variant="contained" startIcon={playing ? <PauseIcon /> : <PlayArrowIcon />} onClick={() => { if (step === STEPS - 1) setStep(0); setPlaying(!playing); }}>
              {playing ? 'Pause' : 'Play'}
            </Button>
            <Tooltip title="Generate a new run"><IconButton aria-label="Generate a new run" onClick={() => restart()}><RestartAltIcon /></IconButton></Tooltip>
            <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>{step + 1} / {STEPS}</Typography>
          </Stack>
          <Typography id="alpha-label" variant="body2" sx={{ fontWeight: 600 }}>Wavefunction α: {draftAlpha.toFixed(2)}</Typography>
          <Slider aria-labelledby="alpha-label" value={draftAlpha} min={0.5} max={1.5} step={0.05} onChange={(event, value) => setDraftAlpha(value)} onChangeCommitted={(event, value) => { setAlpha(value); restart(value, walkers); }} sx={{ mt: 1, mb: 2 }} />
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>Walkers</Typography>
          <ToggleButtonGroup exclusive size="small" value={walkers} aria-label="Number of walkers" onChange={(event, value) => { if (value !== null) { setWalkers(value); restart(alpha, value); } }}>
            {[16, 32, 64].map((value) => <ToggleButton key={value} value={value}>{value}</ToggleButton>)}
          </ToggleButtonGroup>
          <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="body2" color="text.secondary">Acceptance rate (including warm-up)</Typography>
            <Typography variant="h6" sx={{ mt: 0.5 }}>{(run.acceptance * 100).toFixed(1)}%</Typography>
          </Box>
        </Box>
      </Box>
      <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 3 }}>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>For this one-electron model, the exact variational energy for α is α²/2 − α Ha. Samples are correlated; this demonstration does not calculate uncertainty or perform a QMCPACK calculation.</Typography>
      </Box>
    </Box>
  );
}