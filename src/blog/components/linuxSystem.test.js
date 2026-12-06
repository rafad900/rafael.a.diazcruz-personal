import {
  addProcess,
  createLinuxSystem,
  injectUsbFailure,
  setScheduler,
  stepLinuxSystem,
} from './linuxSystem';

test('round-robin simulation advances and accounts for memory', () => {
  const initial = createLinuxSystem(4);
  const next = stepLinuxSystem(initial);

  expect(next.tick).toBe(1);
  expect(next.running).toBe(2);
  expect(next.memory.filter((owner) => owner === 2)).toHaveLength(initial.processes[1].memoryPages);
  expect(next.events[0].type).toBeTruthy();
  expect(initial.tick).toBe(0);
});

test('priority scheduling can be changed without mutating the input', () => {
  const initial = createLinuxSystem(5);
  const changed = setScheduler(initial, 'priority');

  expect(changed.scheduler).toBe('priority');
  expect(changed.tick).toBe(initial.tick);
  expect(initial.scheduler).toBe('round-robin');
});

test('round-robin selects the next ready PID after the cursor', () => {
  const system = createLinuxSystem(4);
  system.cpuCursor = 3;
  system.processes.forEach((process) => {
    process.state = process.id === 2 || process.id === 4 ? 'ready' : 'waiting';
  });

  expect(stepLinuxSystem(system).running).toBe(4);
});

test('new work enters the ready queue and USB fault records both failure and fix', () => {
  const withWorker = addProcess(createLinuxSystem(6), 'irq-worker');
  const worker = withWorker.processes.at(-1);
  const failed = injectUsbFailure(withWorker);

  expect(worker.name).toBe('irq-worker');
  expect(worker.state).toBe('ready');
  expect(failed.faultMode).toBe(true);
  expect(failed.events.map((event) => event.type)).toEqual(expect.arrayContaining(['fault', 'fix']));
  expect(failed.processes.find((process) => process.name === 'usb-gadget').state).toBe('blocked');
});
