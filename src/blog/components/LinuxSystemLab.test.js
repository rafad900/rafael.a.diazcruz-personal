import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import LinuxSystemLab from './LinuxSystemLab';

jest.mock(
  'react-router-dom',
  () => {
    const ReactModule = require('react');
    return {
      Link: ReactModule.forwardRef(({ to, children, ...props }, ref) => (
        <a href={to} ref={ref} {...props}>
          {children}
        </a>
      )),
    };
  },
  { virtual: true },
);

afterEach(() => jest.useRealTimers());

test('links to the dedicated kernel contribution and runs the system model', () => {
  jest.useFakeTimers();
  render(<LinuxSystemLab />);

  expect(screen.getByRole('heading', { name: 'USB gadget use-after-free fix' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'View contribution' }).getAttribute('href')).toBe(
    '/contributions/linux',
  );

  fireEvent.click(screen.getByRole('button', { name: 'Run system' }));
  act(() => jest.advanceTimersByTime(700));

  expect(screen.getByText('1', { selector: 'p.text-3xl' })).toBeTruthy();
});

test('replays the contributed USB cleanup failure into the event trace', () => {
  jest.useFakeTimers();
  render(<LinuxSystemLab />);

  fireEvent.click(screen.getByRole('button', { name: 'Inject USB fault' }));

  expect(screen.getByText('gadgetfs mount failed; cleanup path entered.')).toBeTruthy();
  expect(screen.getByText('the_device cleared before release; stale pointer cannot escape.')).toBeTruthy();
});
