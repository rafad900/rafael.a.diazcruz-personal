import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import MarketSimulator from './MarketSimulator';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('submits a simulated stock order into the trade tape', () => {
  render(<MarketSimulator />);

  fireEvent.click(screen.getByRole('button', { name: 'Place simulated buy order' }));

  expect(screen.getAllByText('You').length).toBeGreaterThan(0);
  expect(screen.getByText('5 shares')).toBeTruthy();
});

test('creates a call with an expiry marker and five settlement scenarios', () => {
  render(<MarketSimulator />);

  fireEvent.click(screen.getByRole('button', { name: 'Buy simulated call' }));

  expect(screen.getByRole('heading', { name: 'Your contracts & expiry scenarios' })).toBeTruthy();
  expect(screen.getByText('call × 1')).toBeTruthy();
  expect(screen.getByText('20 ticks left')).toBeTruthy();
  expect(screen.getAllByText(/% spot/)).toHaveLength(5);
  expect(screen.getByLabelText(/Simulated price chart/)).toBeTruthy();
});
