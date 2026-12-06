import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import LinuxContributions from './LinuxContributions';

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

test('shows the verified upstream commit and advances the cleanup walkthrough', () => {
  render(<LinuxContributions />);

  expect(screen.getByRole('heading', { name: 'USB: gadget: Fix UAF in gadgetfs_fill_super()' })).toBeTruthy();
  expect(screen.getByText('the_device → allocated device')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Next step' }));

  expect(screen.getByRole('heading', { name: 'Clear the global reference' })).toBeTruthy();
  expect(screen.getByText('the_device → NULL')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Linux Digital Twin' }).getAttribute('href')).toBe('/linux');
});
