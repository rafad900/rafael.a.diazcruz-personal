import React from 'react';
import {
  Activity,
  ArrowRight,
  Braces,
  Cpu,
  GitCommitHorizontal,
  HardDrive,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  addProcess,
  createLinuxSystem,
  injectUsbFailure,
  PROCESS_COLORS,
  setScheduler,
  stepLinuxSystem,
} from './linuxSystem';

const TEXT_TEAL = 'text-teal';
const TEXT_ACCENT = 'text-accent';
const TEXT_MUTED = 'text-muted';
const PROCESS_STATE_TEXT = {
  running: TEXT_TEAL,
  blocked: TEXT_ACCENT,
  default: TEXT_MUTED,
};

function Metric({ label, value, detail, icon: Icon }) {
  return (
    <div className="border border-line bg-panel p-4">
      <div className="flex items-center justify-between text-muted">
        <span className="text-xs font-bold uppercase">{label}</span>
        <Icon size={16} aria-hidden="true" />
      </div>
      <p className="mt-3 text-3xl font-bold tabular-nums text-ink">{value}</p>
      <p className="mt-1 text-xs text-muted">{detail}</p>
    </div>
  );
}

function ProcessCard({ process, runningId }) {
  const isRunning = process.id === runningId;
  const stateColor =
    process.state === 'running'
      ? 'border-teal bg-teal/10'
      : process.state === 'blocked'
        ? 'border-accent bg-accent/10'
        : 'border-line bg-paper';
  return (
    <div className={`relative min-w-0 border p-3 transition-all ${stateColor}`}>
      {isRunning && <span className="absolute right-2 top-2 h-2 w-2 animate-pulse rounded-full bg-teal" />}
      <div className="flex items-center gap-2">
        <span
          className="h-2 w-2 shrink-0 rounded-sm"
          style={{ backgroundColor: PROCESS_COLORS[process.id % PROCESS_COLORS.length] }}
        />
        <span className="truncate font-mono text-xs font-bold text-ink">{process.name}</span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <span className="text-[10px] font-bold uppercase text-muted">PID {process.id}</span>
        <span
          className={`text-xs font-bold ${PROCESS_STATE_TEXT[process.state] || PROCESS_STATE_TEXT.default}`}
        >
          {process.state}
        </span>
      </div>
      <div className="mt-2 h-1 bg-elevated">
        <div
          className="h-full bg-teal/60 transition-[width]"
          style={{ width: `${Math.max(8, process.remaining * 5)}%` }}
        />
      </div>
    </div>
  );
}

function ContributionCallout() {
  return (
    <section className="flex flex-col justify-between gap-5 border border-line bg-panel p-6 sm:flex-row sm:items-center">
      <div className="flex gap-4">
        <GitCommitHorizontal size={22} className="shrink-0 text-teal" aria-hidden="true" />
        <div>
          <p className="text-xs font-bold uppercase text-teal">Upstream Linux contribution</p>
          <h2 className="mt-1 text-xl font-bold text-ink">USB gadget use-after-free fix</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Explore the accepted one-line ownership fix, commit context, and an interactive cleanup
            walkthrough on its dedicated page.
          </p>
        </div>
      </div>
      <Link
        to="/contributions/linux"
        className="inline-flex shrink-0 items-center gap-2 bg-teal px-4 py-2 text-sm font-bold text-paper hover:opacity-90"
      >
        View contribution <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}

export default function LinuxSystemLab() {
  const [system, setSystem] = React.useState(() => createLinuxSystem());
  const [playing, setPlaying] = React.useState(false);
  const running = system.processes.find((process) => process.id === system.running);
  const readyCount = system.processes.filter((process) => process.state === 'ready').length;

  React.useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => setSystem((current) => stepLinuxSystem(current)), 700);
    return () => window.clearInterval(timer);
  }, [playing]);

  const reset = () => {
    setPlaying(false);
    setSystem(createLinuxSystem());
  };

  const replayFault = () => {
    setSystem((current) => injectUsbFailure(current));
    setPlaying(true);
    window.setTimeout(() => setPlaying(false), 2500);
  };

  return (
    <div className="space-y-10">
      <header className="border-b border-line pb-8">
        <p className="text-xs font-bold uppercase text-teal">Interactive lab / 07 · Educational simulation</p>
        <div className="mt-3 grid gap-5 lg:grid-cols-[1fr_24rem] lg:items-end">
          <div>
            <h1 className="text-4xl font-bold text-ink sm:text-5xl">Inside a Linux system.</h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
              Watch processes travel through CPU execution, memory allocation, and syscall boundaries. The
              model is deterministic and illustrative; it does not inspect your computer or represent kernel
              internals at hardware fidelity.
            </p>
          </div>
          <div className="border-l-2 border-teal pl-4">
            <p className="text-sm font-bold text-ink">Current policy</p>
            <p className="mt-1 text-sm capitalize text-muted">
              {system.scheduler} scheduling · {system.quantum}-tick quantum
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Clock" value={system.tick} detail="simulated ticks" icon={Activity} />
        <Metric
          label="Runnable"
          value={readyCount}
          detail={`${system.processes.length} total processes`}
          icon={Cpu}
        />
        <Metric
          label="Memory"
          value={`${system.memoryPressure}%`}
          detail={`${system.memory.filter(Boolean).length} / ${system.memory.length} pages`}
          icon={HardDrive}
        />
        <Metric
          label="Context switches"
          value={system.contextSwitches}
          detail={`${system.syscalls} syscall crossings`}
          icon={Zap}
        />
      </div>

      <section aria-labelledby="system-map-title" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 border border-line bg-panel">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <p className="text-xs font-bold uppercase text-teal">Live process map</p>
              <h2 id="system-map-title" className="mt-1 text-xl font-bold text-ink">
                Kernel digital twin
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-2 text-xs font-bold ${playing ? 'text-teal' : 'text-muted'}`}
            >
              <span className={`h-2 w-2 rounded-full ${playing ? 'animate-pulse bg-teal' : 'bg-line'}`} />
              {playing ? 'SIMULATING' : 'PAUSED'}
            </span>
          </div>
          <div className="border-b border-line bg-paper p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-muted">CPU execution lanes</span>
              <span className="font-mono text-xs text-teal">
                {running ? `PID ${running.id} · ${running.name}` : 'idle'}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2" aria-label="CPU lanes">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className={`flex h-14 items-center justify-center border font-mono text-xs transition ${index === ((running?.id || 1) - 1) % 4 ? 'border-teal bg-teal/10 text-teal' : 'border-line bg-elevated text-muted'}`}
                >
                  {index === ((running?.id || 1) - 1) % 4 && running ? running.name : `core ${index}`}
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4 p-5 xl:grid-cols-[minmax(0,1fr)_13rem]">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-muted">Runnable work</span>
                <span className="text-xs text-muted">priority 1 is highest</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {system.processes.slice(0, 12).map((process) => (
                  <ProcessCard key={process.id} process={process} runningId={system.running} />
                ))}
              </div>
            </div>
            <div className="border-t border-line pt-4 xl:border-l xl:border-t-0 xl:pl-4 xl:pt-0">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-muted">Physical pages</span>
                <HardDrive size={15} className="text-muted" aria-hidden="true" />
              </div>
              <div className="grid w-fit grid-cols-8 gap-1">
                {system.memory.map((owner, index) => (
                  <div
                    key={index}
                    title={owner ? `Owned by PID ${owner}` : 'Free page'}
                    className="h-3 w-3 border border-line"
                    style={{
                      backgroundColor: owner ? PROCESS_COLORS[owner % PROCESS_COLORS.length] : '#0d1210',
                      opacity: owner ? 0.8 : 1,
                    }}
                  />
                ))}
              </div>
              <p className="mt-3 text-xs leading-5 text-muted">
                Colors show page ownership. Completed processes release their frames.
              </p>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-muted">Simulation controls</p>
            <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
              <button
                type="button"
                onClick={() => setPlaying(!playing)}
                className="inline-flex items-center justify-center gap-2 bg-teal px-3 py-2 font-bold text-paper"
              >
                {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                {playing ? 'Pause' : 'Run system'}
              </button>
              <button
                type="button"
                onClick={reset}
                aria-label="Reset simulation"
                className="border border-line p-2 text-muted hover:border-teal hover:text-teal"
              >
                <RotateCcw size={17} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 border border-line p-1">
              <button
                type="button"
                onClick={() => setSystem((current) => setScheduler(current, 'round-robin'))}
                className={`px-2 py-2 text-xs font-bold ${system.scheduler === 'round-robin' ? 'bg-elevated text-teal' : 'text-muted'}`}
              >
                Round robin
              </button>
              <button
                type="button"
                onClick={() => setSystem((current) => setScheduler(current, 'priority'))}
                className={`px-2 py-2 text-xs font-bold ${system.scheduler === 'priority' ? 'bg-elevated text-teal' : 'text-muted'}`}
              >
                Priority
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSystem((current) => addProcess(current, 'worker'))}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 border border-line px-3 py-2 text-sm font-bold text-ink hover:border-teal"
            >
              <Plus size={15} aria-hidden="true" /> Fork worker
            </button>
            <button
              type="button"
              onClick={replayFault}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 border border-accent/50 px-3 py-2 text-sm font-bold text-accent hover:bg-accent/10"
            >
              <Braces size={15} aria-hidden="true" /> Inject USB fault
            </button>
          </div>
          <div className="border border-line bg-panel p-4">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck size={16} className="text-teal" aria-hidden="true" />
              <h3 className="text-sm font-bold text-ink">Kernel event trace</h3>
            </div>
            <div className="space-y-3">
              {system.events.map((event) => (
                <div key={`${event.id}-${event.type}`} className="border-l border-line pl-3">
                  <p className="font-mono text-[10px] uppercase text-muted">
                    t+{Number(event.id).toFixed(1)} · {event.type}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-ink">{event.text}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>

      <ContributionCallout />
    </div>
  );
}
