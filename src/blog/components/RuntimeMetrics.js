import React from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { DEBATE_ROLES } from './debateFlow';

const formatDuration = (milliseconds) => {
  if (milliseconds === null || milliseconds === undefined) return 'Unavailable';
  if (milliseconds < 1000) return `${Math.round(milliseconds)} ms`;
  return `${(milliseconds / 1000).toFixed(1)} s`;
};

const formatRate = (rate) => rate === null || rate === undefined
  ? 'Waiting'
  : `${rate.toFixed(rate >= 10 ? 0 : 1)} tok/s`;

function Metric({ label, value, hint }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.25 }}>{label}</Typography>
      <Typography variant="body1" sx={{ fontWeight: 650, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }}>{value}</Typography>
      {hint && <Typography variant="caption" color="text.secondary">{hint}</Typography>}
    </Box>
  );
}

export default function RuntimeMetrics({ phase, activeRole, sessionStartedAt, telemetry }) {
  const [now, setNow] = React.useState(Date.now());
  const [eventLoopLag, setEventLoopLag] = React.useState(null);
  const [battery, setBattery] = React.useState(null);
  const [connection, setConnection] = React.useState(null);
  const busy = phase === 'loading' || phase === 'running';

  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, []);

  React.useEffect(() => {
    let expected = performance.now() + 1000;
    const timer = window.setInterval(() => {
      const measuredNow = performance.now();
      setEventLoopLag(Math.max(0, measuredNow - expected));
      expected = measuredNow + 1000;
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  React.useEffect(() => {
    const network = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (network) {
      const update = () => setConnection({
        type: network.effectiveType || network.type || 'Unknown',
        downlink: Number.isFinite(network.downlink) ? network.downlink : null,
        saveData: Boolean(network.saveData),
      });
      update();
      network.addEventListener?.('change', update);
      return () => network.removeEventListener?.('change', update);
    }
  }, []);

  React.useEffect(() => {
    let mounted = true;
    let manager;
    let updateBattery;
    if (!navigator.getBattery) return undefined;
    navigator.getBattery().then((value) => {
      if (!mounted) return;
      manager = value;
      updateBattery = () => setBattery({
        level: Math.round(manager.level * 100),
        charging: manager.charging,
      });
      updateBattery();
      manager.addEventListener('chargingchange', updateBattery);
      manager.addEventListener('levelchange', updateBattery);
    }).catch(() => setBattery(null));
    return () => {
      mounted = false;
      manager?.removeEventListener('chargingchange', updateBattery);
      manager?.removeEventListener('levelchange', updateBattery);
    };
  }, []);

  const elapsedMs = telemetry.durationMs ?? (sessionStartedAt ? now - sessionStartedAt : null);
  const heartbeatAge = telemetry.workerHeartbeatAt ? Math.max(0, now - telemetry.workerHeartbeatAt) : null;
  const memoryBytes = performance.memory?.usedJSHeapSize;
  const deviceMemory = navigator.deviceMemory;
  const logicalProcessors = navigator.hardwareConcurrency;
  const memoryLimit = performance.memory?.jsHeapSizeLimit;

  return (
    <Box component="section" aria-labelledby="runtime-metrics-title" sx={{ mt: 4, py: 3, borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} sx={{ mb: 2.5 }}>
        <Box>
          <Typography component="h2" variant="h6" id="runtime-metrics-title">Runtime telemetry</Typography>
          <Typography variant="body2" color="text.secondary">Measured by this page and its inference worker.</Typography>
        </Box>
        <Chip size="small" label={busy ? 'Live' : phase === 'done' ? 'Complete' : 'Idle'} color={busy ? 'success' : 'default'} variant={busy ? 'filled' : 'outlined'} />
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 2.5, mb: 3 }}>
        <Metric label="Session elapsed" value={sessionStartedAt || telemetry.durationMs !== null ? formatDuration(elapsedMs) : 'Not started'} />
        <Metric label="Generated tokens" value={telemetry.totalTokens || 0} hint={`${telemetry.generatedTokens || 0} in current role`} />
        <Metric label="Generation rate" value={formatRate(telemetry.tokensPerSecond)} />
        <Metric label="First-token latency" value={telemetry.firstTokenMs === null ? 'Waiting' : formatDuration(telemetry.firstTokenMs)} />
        <Metric label="Model load" value={telemetry.modelDurationMs === null ? 'Not measured' : telemetry.cached ? 'Worker memory' : formatDuration(telemetry.modelDurationMs)} />
        <Metric label="UI event-loop lag" value={eventLoopLag === null ? 'Measuring' : formatDuration(eventLoopLag)} />
        <Metric label="Worker heartbeat" value={heartbeatAge === null ? 'Unavailable' : heartbeatAge < 2500 ? `${Math.round(heartbeatAge)} ms ago` : `Stale: ${formatDuration(heartbeatAge)}`} />
        <Metric label="JavaScript heap" value={memoryBytes ? `${(memoryBytes / 1048576).toFixed(0)} MiB` : 'Unavailable'} hint={memoryLimit ? `${(memoryLimit / 1048576).toFixed(0)} MiB browser limit` : undefined} />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        <Box>
          <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>Worker / task activity</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            Reflects worker and debate workflow state, not physical CPU-core utilization.
          </Typography>
          <Stack spacing={1}>
            {DEBATE_ROLES.map((role) => {
              const isActive = activeRole === role.id;
              const complete = Boolean(telemetry.roleMetrics[role.id]);
              return (
                <Stack key={role.id} direction="row" alignItems="center" spacing={1.5}>
                  <Typography variant="caption" sx={{ width: 76 }}>{role.label}</Typography>
                  <Box aria-label={`${role.label}: ${isActive ? 'generating' : complete ? 'complete' : 'waiting'}`} sx={{ height: 8, flex: 1, bgcolor: 'action.hover', overflow: 'hidden' }}>
                    <Box sx={{ height: '100%', width: isActive ? '100%' : complete ? '100%' : '0%', bgcolor: isActive ? 'primary.main' : complete ? 'success.main' : 'transparent', transition: 'width 180ms ease, background-color 180ms ease', opacity: isActive ? 0.85 : 1, ...(isActive && { animation: 'runtimePulse 1.1s ease-in-out infinite alternate' }), '@keyframes runtimePulse': { from: { opacity: 0.45 }, to: { opacity: 1 } } }} />
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ width: 68, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {telemetry.roleMetrics[role.id]?.durationMs !== null && telemetry.roleMetrics[role.id]
                      ? `${(telemetry.roleMetrics[role.id].durationMs / 1000).toFixed(1)} s`
                      : complete ? 'Complete' : isActive ? 'Working' : 'Waiting'}
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
        </Box>

        <Box>
          <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>Browser-reported context</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 2 }}>
            <Metric label="Logical processors" value={logicalProcessors || 'Unavailable'} hint="Not physical cores or per-core usage" />
            <Metric label="Cross-origin isolated" value={window.crossOriginIsolated ? 'Yes' : 'No'} hint="Shared-memory eligibility" />
            <Metric label="Device memory" value={deviceMemory ? `${deviceMemory} GiB` : 'Unavailable'} />
            <Metric label="Connection" value={connection ? connection.type : 'Unavailable'} hint={connection?.downlink ? `${connection.downlink} Mbps downlink${connection.saveData ? ', data saver' : ''}` : undefined} />
            <Metric label="Battery" value={battery ? `${battery.level}%${battery.charging ? ' charging' : ''}` : 'Unavailable'} />
            <Metric label="Memory estimate" value={memoryBytes ? 'Browser API' : 'Not exposed'} hint="OS process and model memory are not visible here." />
          </Box>
        </Box>
      </Box>

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 3, lineHeight: 1.6 }}>
        The browser does not expose physical core usage, temperature, power draw, scheduler placement, or complete model-memory usage. Unsupported values are shown as unavailable; no values are fabricated.
      </Typography>
    </Box>
  );
}
