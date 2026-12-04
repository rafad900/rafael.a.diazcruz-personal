import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import MatrixPage from './MatrixPage';

jest.mock('./MatrixRain', () => ({ playing, resetKey }) => <div data-testid="rain" data-playing={String(playing)} data-reset={resetKey} />);

test('respects reduced motion and supports play and reset', () => {
  const originalMatchMedia = window.matchMedia;
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  render(<MatrixPage />);

  expect(screen.getByTestId('rain').getAttribute('data-playing')).toBe('false');
  fireEvent.click(screen.getByRole('button', { name: 'Play rain' }));
  expect(screen.getByTestId('rain').getAttribute('data-playing')).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: 'Reset rain' }));
  expect(screen.getByTestId('rain').getAttribute('data-reset')).toBe('1');
  window.matchMedia = originalMatchMedia;
});