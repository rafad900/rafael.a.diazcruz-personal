export const PROCESS_COLORS = ['#68d6bd', '#f47a5c', '#f2c14e', '#83a6ff'];
const READY = 'ready';
const WAITING = 'waiting';
const USB_GADGET = 'usb-gadget';

function cloneSystem(system) {
  return {
    ...system,
    memory: [...system.memory],
    blocked: [...system.blocked],
    events: system.events.map((event) => ({ ...event })),
    processes: system.processes.map((process) => ({ ...process })),
  };
}

export function createLinuxSystem(processCount = 12) {
  return {
    tick: 0,
    scheduler: 'round-robin',
    quantum: 3,
    cpuCursor: 0,
    running: null,
    blocked: [],
    contextSwitches: 0,
    syscalls: 0,
    memory: Array.from({ length: 48 }, () => null),
    memoryPressure: 0,
    faultMode: false,
    processes: Array.from({ length: processCount }, (_, index) => ({
      id: index + 1,
      name: ['web-renderer', 'audio', 'worker', USB_GADGET, 'terminal', 'indexer'][index % 6],
      state: index % 5 === 0 ? WAITING : READY,
      priority: (index % 4) + 1,
      remaining: 8 + ((index * 5) % 15),
      quantumUsed: 0,
      memoryPages: 2 + (index % 4),
      syscall: 0,
    })),
    events: [{ id: 0, type: 'boot', text: 'Userspace ready; scheduler online.' }],
  };
}

function allocateMemory(system, process) {
  let allocated = 0;
  system.memory = system.memory.map((owner) => {
    if (owner === null && allocated < process.memoryPages) {
      allocated += 1;
      return process.id;
    }
    return owner;
  });
}

function releaseMemory(system, process) {
  system.memory = system.memory.map((owner) => (owner === process.id ? null : owner));
}

function appendEvent(system, type, text) {
  system.events = [{ id: system.tick, type, text }, ...system.events].slice(0, 6);
}

function selectProcess(system) {
  const ready = system.processes.filter((process) => process.state === READY);
  if (ready.length === 0) return null;
  if (system.scheduler === 'priority')
    return [...ready].sort((left, right) => left.priority - right.priority || left.id - right.id)[0];
  const afterCursor = ready.filter((process) => process.id >= system.cpuCursor);
  return (afterCursor.length > 0 ? afterCursor : ready).sort((left, right) => left.id - right.id)[0];
}

export function setScheduler(system, scheduler) {
  return {
    ...system,
    scheduler,
    running: null,
    cpuCursor: 0,
    processes: system.processes.map((process) => ({
      ...process,
      quantumUsed: 0,
      state: process.state === 'running' ? READY : process.state,
    })),
    events: [
      { id: system.tick + 0.1, type: 'scheduler', text: `Switched scheduler to ${scheduler}.` },
      ...system.events,
    ].slice(0, 6),
  };
}

export function addProcess(system, type = 'worker') {
  const id = system.processes.length + 1;
  return {
    ...system,
    processes: [
      ...system.processes,
      {
        id,
        name: type,
        state: READY,
        priority: type === 'irq-worker' ? 1 : (id % 4) + 1,
        remaining: 10 + (id % 8),
        quantumUsed: 0,
        memoryPages: 3 + (id % 4),
        syscall: 0,
      },
    ],
    events: [
      { id: system.tick + 0.2, type: 'process', text: `forked PID ${id}: ${type}` },
      ...system.events,
    ].slice(0, 6),
  };
}

export function injectUsbFailure(system) {
  const next = cloneSystem(system);
  next.faultMode = true;
  next.tick += 1;
  next.syscalls += 3;
  const process = next.processes.find((entry) => entry.name === USB_GADGET);
  if (process) process.state = 'blocked';
  appendEvent(next, 'fault', 'gadgetfs mount failed; cleanup path entered.');
  appendEvent(next, 'fix', 'the_device cleared before release; stale pointer cannot escape.');
  return next;
}

export function stepLinuxSystem(input) {
  const system = cloneSystem(input);
  system.tick += 1;

  if (system.faultMode && system.tick % 3 === 0) {
    system.faultMode = false;
    system.processes.forEach((process) => {
      if (process.name === USB_GADGET && process.state === 'blocked') process.state = READY;
    });
  }

  system.processes.forEach((process) => {
    if (process.state === WAITING && system.tick % 4 === 0) process.state = READY;
  });

  const running = system.processes.find((process) => process.state === 'running');
  const selected = running || selectProcess(system);
  if (!selected) {
    system.running = null;
    appendEvent(system, 'idle', 'No runnable process; CPU entered idle.');
    return system;
  }

  system.processes.forEach((process) => {
    if (process.state === 'running') process.state = READY;
  });
  selected.state = 'running';
  selected.remaining -= 1;
  selected.quantumUsed += 1;
  selected.syscall += 1;
  system.running = selected.id;
  system.cpuCursor = selected.id + 1;

  if (!system.memory.includes(selected.id)) allocateMemory(system, selected);
  if (system.tick % 3 === 0) {
    system.syscalls += 1;
    appendEvent(system, 'syscall', `PID ${selected.id} crossed the user/kernel boundary.`);
  }

  const higherPriorityReady = system.processes.some(
    (process) => process.state === READY && process.priority < selected.priority,
  );
  const preempted =
    selected.quantumUsed >= system.quantum || (system.scheduler === 'priority' && higherPriorityReady);
  if (selected.remaining <= 0) {
    selected.state = 'exiting';
    releaseMemory(system, selected);
    selected.remaining = 8 + (selected.id % 7);
    system.contextSwitches += 1;
    appendEvent(system, 'exit', `PID ${selected.id} completed and released ${selected.memoryPages} pages.`);
    if (system.tick % 2 === 0) selected.state = READY;
  } else if (preempted || (selected.state === 'running' && system.tick % 7 === 0)) {
    selected.state = WAITING;
    selected.quantumUsed = 0;
    system.contextSwitches += 1;
    system.running = null;
    appendEvent(system, 'switch', `Scheduler moved PID ${selected.id} off CPU.`);
  }

  system.memoryPressure = Math.round((system.memory.filter(Boolean).length / system.memory.length) * 100);
  return system;
}
