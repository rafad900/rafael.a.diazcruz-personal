import { localEnergy, meanEnergy } from './qmcMath';

test('the exact hydrogen trial wavefunction has constant energy', () => {
  expect(localEnergy([1, 0, 0], 1)).toBeCloseTo(-0.5);
  expect(localEnergy([0, 3, 0], 1)).toBeCloseTo(-0.5);
});

test('local energy reflects the trial wavefunction parameter and radius', () => {
  expect(localEnergy([2, 0, 0], 0.8)).toBeCloseTo(-0.42);
  expect(meanEnergy([[1, 0, 0], [2, 0, 0]], 0.8)).toBeCloseTo(-0.47);
  expect(meanEnergy([], 0.8)).toBeNull();
});