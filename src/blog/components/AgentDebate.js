import React from 'react';
import { Alert, Box, Button, Link, LinearProgress, Stack, TextField, Typography } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import { DEBATE_ROLES } from './debateFlow';
import createDebateWorker from './createDebateWorker';
import RuntimeMetrics from './RuntimeMetrics';

const EXAMPLES = [
  'Should cities prioritize public transit over parking?',
  'Should schools limit smartphone use?',
  'Is remote work better than office work?',
];

const roleColors = { for: '#16816d', against: '#ba6b29', review: '#5372a6' };
const emptyTelemetry = () => ({
  modelDurationMs: null,
  durationMs: null,
  generatedTokens: 0,
  totalTokens: 0,
  tokensPerSecond: null,
  firstTokenMs: null,
  workerHeartbeatAt: null,
  roleMetrics: {},
  cached: false,
});

export default function AgentDebate() {
  const [topic, setTopic] = React.useState(EXAMPLES[0]);
  const [turns, setTurns] = React.useState([]);
  const [phase, setPhase] = React.useState('idle');
  const [activeRole, setActiveRole] = React.useState(null);
  const [progress, setProgress] = React.useState(null);
  const [sessionStartedAt, setSessionStartedAt] = React.useState(null);
  const [telemetry, setTelemetry] = React.useState(emptyTelemetry);
  const workerRef = React.useRef(null);
  const busy = phase === 'loading' || phase === 'running';

  React.useEffect(() => () => {
    const worker = workerRef.current;
    workerRef.current = null;
    if (worker) {
      worker.onmessage = null;
      worker.onerror = (event) => event.preventDefault();
      worker.terminate();
    }
  }, []);

  const stop = () => {
    const worker = workerRef.current;
    workerRef.current = null;
    if (worker) {
      worker.onmessage = null;
      worker.onerror = (event) => event.preventDefault();
      worker.terminate();
    }
    setPhase('stopped');
    setActiveRole(null);
    setTelemetry((current) => ({ ...current, durationMs: Date.now() - (sessionStartedAt || Date.now()) }));
  };

  const start = (event) => {
    event.preventDefault();
    if (!topic.trim() || busy) return;
    const startedAt = Date.now();
    setTurns([]);
    setProgress(null);
    setActiveRole(null);
    setSessionStartedAt(startedAt);
    setTelemetry(emptyTelemetry());
    setPhase('loading');
    try {
      if (!workerRef.current) workerRef.current = createDebateWorker();
      const worker = workerRef.current;
      worker.onmessage = ({ data }) => {
        if (workerRef.current !== worker) return;
        if (data.type === 'loading') setPhase('loading');
        if (data.type === 'download') setProgress(data.progress);
        if (data.type === 'heartbeat') setTelemetry((current) => ({ ...current, workerHeartbeatAt: data.timestamp }));
        if (data.type === 'model-ready') setTelemetry((current) => ({ ...current, modelDurationMs: data.durationMs, cached: Boolean(data.cached) }));
        if (data.type === 'start') {
          setActiveRole(data.role);
          setTelemetry((current) => ({ ...current, generatedTokens: 0, tokensPerSecond: null, firstTokenMs: null }));
          setPhase('running');
        }
        if (data.type === 'token') setTelemetry((current) => ({
          ...current,
          generatedTokens: data.generatedTokens,
          tokensPerSecond: data.tokensPerSecond,
          firstTokenMs: data.firstTokenMs,
        }));
        if (data.type === 'complete') {
          const metrics = data.metrics || {
            durationMs: null,
            generatedTokens: null,
            tokensPerSecond: null,
            firstTokenMs: null,
          };
          setTurns((current) => [...current, data.turn]);
          setTelemetry((current) => ({
            ...current,
            generatedTokens: metrics.generatedTokens ?? current.generatedTokens,
            totalTokens: current.totalTokens + (metrics.generatedTokens ?? 0),
            tokensPerSecond: metrics.tokensPerSecond,
            firstTokenMs: metrics.firstTokenMs,
            roleMetrics: { ...current.roleMetrics, [data.turn.id]: metrics },
          }));
        }
        if (data.type === 'done') {
          setActiveRole(null);
          setTelemetry((current) => ({ ...current, durationMs: data.durationMs }));
          setPhase('done');
        }
        if (data.type === 'error') {
          workerRef.current = null;
          worker.terminate();
          setActiveRole(null);
          setTelemetry((current) => ({ ...current, durationMs: Date.now() - startedAt }));
          setPhase('error');
        }
      };
      worker.onerror = (event) => {
        event.preventDefault();
        if (workerRef.current !== worker) return;
        workerRef.current = null;
        worker.terminate();
        setActiveRole(null);
        setTelemetry((current) => ({ ...current, durationMs: Date.now() - startedAt }));
        setPhase('error');
      };
      worker.postMessage({ topic: topic.trim() });
    } catch (error) {
      setTelemetry((current) => ({ ...current, durationMs: Date.now() - startedAt }));
      setPhase('error');
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box component="header" sx={{ mb: 4 }}>
        <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>Interactive lab / 02</Typography>
        <Typography component="h1" variant="h3" sx={{ mt: 0.5, mb: 1 }}>Agent Debate</Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 720, lineHeight: 1.7 }}>
          Three roles, one small local model. The advocate and challenger make their case, then the reviewer compares both.
        </Typography>
      </Box>

      <Box component="form" onSubmit={start} sx={{ borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider', py: 3 }}>
        <Typography component="h2" variant="h6" sx={{ mb: 2 }}>Debate topic</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <TextField fullWidth size="small" label="Topic" value={topic} onChange={(event) => setTopic(event.target.value)} disabled={busy} inputProps={{ maxLength: 180 }} />
          {busy ? (
            <Button type="button" variant="outlined" startIcon={<StopIcon />} onClick={stop} sx={{ flexShrink: 0 }}>Stop</Button>
          ) : (
            <Button type="submit" variant="contained" startIcon={<PlayArrowIcon />} disabled={!topic.trim()} sx={{ flexShrink: 0 }}>Start debate</Button>
          )}
        </Stack>
        <Stack direction="row" flexWrap="wrap" useFlexGap gap={1} sx={{ mt: 2 }}>
          {EXAMPLES.map((example) => <Button key={example} size="small" variant="outlined" disabled={busy} onClick={() => setTopic(example)}>{example}</Button>)}
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2, lineHeight: 1.6 }}>
          The first run downloads about 137 MB from Hugging Face. Generation stays on your device and may be slow. This small model can make mistakes; its arguments are not fact-checked.
        </Typography>
      </Box>

      <Box aria-live="polite" sx={{ minHeight: 40, pt: 2 }}>
        {phase === 'loading' && <Box><Typography variant="body2" color="text.secondary">Loading local model{progress !== null ? `: ${progress}%` : '...'}</Typography><LinearProgress variant={progress === null ? 'indeterminate' : 'determinate'} value={progress || 0} sx={{ mt: 1 }} /></Box>}
        {phase === 'running' && <Typography variant="body2" color="text.secondary">{DEBATE_ROLES.find((role) => role.id === activeRole)?.label} is composing a response...</Typography>}
        {phase === 'stopped' && <Typography variant="body2" color="text.secondary">Debate stopped.</Typography>}
        {phase === 'error' && <Alert severity="error">The local model could not finish. Check your connection or device resources and try again.</Alert>}
      </Box>

      <RuntimeMetrics phase={phase} activeRole={activeRole} sessionStartedAt={sessionStartedAt} telemetry={telemetry} />

      <Box component="section" aria-label="Debate transcript" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: { xs: 3, md: 4 }, mt: 3 }}>
        {DEBATE_ROLES.map((role, index) => {
          const turn = turns.find((item) => item.id === role.id);
          return (
            <Box component="article" key={role.id} sx={{ borderTop: '3px solid', borderColor: roleColors[role.id], pt: 2, minWidth: 0 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Typography component="h2" variant="h6">{role.label}</Typography>
                <Typography variant="caption" color="text.secondary">0{index + 1}</Typography>
              </Stack>
              <Typography variant="body1" color={turn ? 'text.primary' : 'text.secondary'} sx={{ lineHeight: 1.8, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {turn?.text || (activeRole === role.id ? 'Thinking...' : 'Waiting')}
              </Typography>
            </Box>
          );
        })}
      </Box>
      <Box component="section" aria-labelledby="debate-technology" sx={{ mt: { xs: 6, md: 8 }, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
        <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>Under the hood</Typography>
        <Typography component="h2" variant="h5" id="debate-technology" sx={{ mt: 0.5, mb: 3 }}>How the debate works</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 3 }}>
          <Box>
            <Typography component="h3" variant="h6" sx={{ mb: 1 }}>Model & runtime</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              <Link href="https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct" target="_blank" rel="noopener noreferrer">SmolLM2-135M-Instruct</Link> runs locally through <Link href="https://huggingface.co/docs/transformers.js" target="_blank" rel="noopener noreferrer">Transformers.js</Link> 3.x and <Link href="https://onnxruntime.ai/docs/get-started/with-javascript/web.html" target="_blank" rel="noopener noreferrer">ONNX Runtime Web</Link>, using an 8-bit model and WebAssembly on the CPU.
            </Typography>
          </Box>
          <Box>
            <Typography component="h3" variant="h6" sx={{ mb: 1 }}>Role workflow</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              The same model is prompted three times in sequence, with up to 96 new tokens per response. The challenger receives the advocate's argument; the reviewer receives both. This JavaScript workflow uses neither LangChain nor LangGraph.
            </Typography>
          </Box>
          <Box>
            <Typography component="h3" variant="h6" sx={{ mb: 1 }}>Browser & data</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              React 18 and Material UI 7 provide the interface; a Web Worker runs inference away from the interface thread. Model files are downloaded from Hugging Face and may be cached. No API key or inference server is used, and the debate does not browse or verify sources.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}