import * as React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  IconButton,
  LinearProgress,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

const TASKS = 48;

function ParallelWorkbench() {
  const [mode, setMode] = React.useState('parallel');
  const [completed, setCompleted] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const lanes = mode === 'parallel' ? 8 : 1;

  React.useEffect(() => {
    if (!playing) return undefined;
    if (completed >= TASKS) {
      setPlaying(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setCompleted((count) => Math.min(TASKS, count + lanes)), 350);
    return () => window.clearTimeout(timer);
  }, [completed, lanes, playing]);

  const changeMode = (event, nextMode) => {
    if (!nextMode) return;
    setMode(nextMode);
    setCompleted(0);
    setPlaying(false);
  };

  return (
    <Box
      component="section"
      aria-labelledby="workbench-heading"
      sx={{
        bgcolor: '#101b1b',
        color: '#edf6f1',
        p: { xs: 2.5, sm: 4 },
        backgroundImage:
          'repeating-linear-gradient(90deg, transparent 0, transparent 71px, rgba(255,255,255,0.025) 72px)',
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="overline" sx={{ color: '#8bd9b7', fontWeight: 700 }}>
            Interactive experiment
          </Typography>
          <Typography component="h2" variant="h5" id="workbench-heading" sx={{ mt: 0.5 }}>
            A queue of work
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: '#a9beb4', whiteSpace: 'nowrap', pt: 1 }}>
          48 TASKS
        </Typography>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 250px' },
          gap: { xs: 3, md: 5 },
          alignItems: 'start',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(8, minmax(0, 1fr))',
              gap: { xs: 0.75, sm: 1 },
              maxWidth: 620,
            }}
            aria-label={`${completed} of ${TASKS} tasks completed`}
          >
            {Array.from({ length: TASKS }, (_, index) => {
              const state =
                index < completed ? 'done' : index < completed + lanes && playing ? 'active' : 'waiting';
              return (
                <Box
                  key={index}
                  aria-hidden="true"
                  sx={{
                    aspectRatio: '1.6 / 1',
                    border: '1px solid',
                    borderColor: state === 'done' ? '#70d4a9' : state === 'active' ? '#f5c46c' : '#41534d',
                    bgcolor: state === 'done' ? '#70d4a9' : state === 'active' ? '#f5c46c' : '#192925',
                    transition: 'background-color 180ms ease, border-color 180ms ease',
                    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                  }}
                />
              );
            })}
          </Box>
          <LinearProgress
            variant="determinate"
            value={(completed / TASKS) * 100}
            aria-label="Tasks completed"
            sx={{
              maxWidth: 620,
              mt: 2,
              height: 3,
              bgcolor: '#31453d',
              '& .MuiLinearProgress-bar': { bgcolor: '#8bd9b7' },
            }}
          />
          <Stack direction="row" justifyContent="space-between" sx={{ maxWidth: 620, mt: 1 }}>
            <Typography variant="caption" sx={{ color: '#b8cfc4' }}>
              {completed} / {TASKS} completed
            </Typography>
            <Typography variant="caption" sx={{ color: '#b8cfc4' }}>
              {Math.ceil(completed / lanes)} cycles
            </Typography>
          </Stack>
        </Box>

        <Box
          sx={{
            borderTop: { xs: '1px solid #41534d', md: 0 },
            borderLeft: { md: '1px solid #41534d' },
            pt: { xs: 2, md: 0 },
            pl: { md: 3 },
          }}
        >
          <Typography variant="caption" sx={{ color: '#b8cfc4' }}>
            Tasks per cycle
          </Typography>
          <Typography variant="h4" sx={{ mt: 0.5, fontVariantNumeric: 'tabular-nums' }}>
            {lanes}
          </Typography>
          <Stack direction="row" alignItems="center" flexWrap="wrap" useFlexGap gap={1} sx={{ mt: 2 }}>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={mode}
              onChange={changeMode}
              aria-label="Scheduling mode"
              sx={{
                '& .MuiToggleButton-root': {
                  color: '#d8e9df',
                  borderColor: '#566b61',
                  '&.Mui-selected': {
                    color: '#10251d',
                    bgcolor: '#8bd9b7',
                    '&:hover': { bgcolor: '#a7e6c9' },
                  },
                },
              }}
            >
              <ToggleButton value="serial">Serial</ToggleButton>
              <ToggleButton value="parallel">Parallel</ToggleButton>
            </ToggleButtonGroup>
            <Tooltip title={playing ? 'Pause' : 'Run'}>
              <IconButton
                aria-label={playing ? 'Pause queue' : 'Run queue'}
                onClick={() => {
                  if (completed === TASKS) setCompleted(0);
                  setPlaying(!playing);
                }}
                sx={{ color: '#edf6f1', border: '1px solid #566b61', borderRadius: 1 }}
              >
                {playing ? <PauseIcon /> : <PlayArrowIcon />}
              </IconButton>
            </Tooltip>
            <Tooltip title="Reset queue">
              <IconButton
                aria-label="Reset queue"
                onClick={() => {
                  setPlaying(false);
                  setCompleted(0);
                }}
                sx={{ color: '#edf6f1', border: '1px solid #566b61', borderRadius: 1 }}
              >
                <RestartAltIcon />
              </IconButton>
            </Tooltip>
          </Stack>
          <Typography variant="caption" sx={{ display: 'block', mt: 2, color: '#b8cfc4' }}>
            An illustrative schedule, not a hardware benchmark.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default function Home() {
  return (
    <Box sx={{ width: '100%' }}>
      <Box component="header" sx={{ pb: { xs: 4, md: 5 } }}>
        <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
          Software engineering · scientific computing
        </Typography>
        <Typography component="h1" variant="h1" sx={{ mt: 1, mb: 2, letterSpacing: 0 }}>
          Rafael A. Diaz Cruz
        </Typography>
        <Typography
          variant="h5"
          color="text.secondary"
          sx={{ maxWidth: 780, lineHeight: 1.5, fontWeight: 400 }}
        >
          Exploring how software, simulation, and computing come together.
        </Typography>
      </Box>

      <ParallelWorkbench />

      <Box component="section" aria-labelledby="explore-heading" sx={{ pt: { xs: 5, md: 7 } }}>
        <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
          Explore
        </Typography>
        <Typography component="h2" variant="h4" id="explore-heading" sx={{ mt: 0.5, mb: 3 }}>
          Projects &amp; writing
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(4, minmax(0, 1fr))',
            },
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
        >
          {[
            {
              title: 'Agent Debate',
              description: 'Watch different viewpoints discuss a topic.',
              path: '/debate',
              number: '01',
            },
            {
              title: 'QMC Lab',
              description: 'Explore a hydrogen Monte Carlo simulation.',
              path: '/qmc',
              number: '02',
            },
            {
              title: 'Molecular Viewer',
              description: 'Examine a molecular structure in three dimensions.',
              path: '/molecular',
              number: '03',
            },
            {
              title: 'Matrix Rain',
              description: 'A green digital rain experiment.',
              path: '/matrix',
              number: '04',
            },
            {
              title: 'City Drive',
              description: 'Cruise a procedurally generated city with live traffic.',
              path: '/drive',
              number: '05',
            },
            {
              title: 'Linux Digital Twin',
              description: 'Explore scheduling, memory, and syscall behavior.',
              path: '/linux',
              number: '06',
            },
            {
              title: 'Kernel Contribution',
              description: 'Walk through the accepted Linux use-after-free fix.',
              path: '/contributions/linux',
              number: '07',
            },
            {
              title: 'Market Microstructure Lab',
              description: 'Simulate an order book, place trades, and analyze option expiries.',
              path: '/market',
              number: '08',
            },
            {
              title: 'Live World Monitor',
              description: 'Track London transit status and global natural events.',
              path: '/live',
              number: '09',
            },
            {
              title: 'Path-traced Bedroom',
              description: 'Walk through a physically based, progressively rendered room.',
              path: '/bedroom',
              number: '10',
            },
            {
              title: 'Local AI Chat',
              description: 'Chat with a language model running entirely in your browser.',
              path: '/chat',
              number: '11',
            },
            {
              title: 'Web3 Lab',
              description: 'Explore live blockchain data and interact with smart contracts.',
              path: '/web3',
              number: '12',
            },
            {
              title: 'Articles',
              description: 'Writing on computing, AI, and scientific software.',
              path: '/articles',
              number: '13',
            },
          ].map((item) => (
            <Box
              key={item.path}
              sx={{ py: 3, pr: { md: 3 }, borderBottom: '1px solid', borderColor: 'divider' }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {item.number}
              </Typography>
              <Typography component="h3" variant="h6" sx={{ mt: 1 }}>
                {item.title}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1, minHeight: { md: 44 }, lineHeight: 1.6 }}
              >
                {item.description}
              </Typography>
              <Button
                component={RouterLink}
                to={item.path}
                endIcon={<ArrowForwardIcon />}
                sx={{ mt: 1.5, px: 0 }}
              >
                Explore {item.title}
              </Button>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
