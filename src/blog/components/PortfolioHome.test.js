import React from 'react';
import { render, screen } from '@testing-library/react';
import PortfolioHome from './PortfolioHome';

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

test('leads with recruiter identity, proof, and direct contact', () => {
  render(<PortfolioHome />);

  expect(screen.getByRole('heading', { name: 'Rafael A. Diaz Cruz' })).toBeTruthy();
  expect(screen.getByText('Software Engineer at American Express')).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Fixed a gadgetfs use-after-free' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Email Rafael' }).getAttribute('href')).toBe(
    'mailto:rafad900@gmail.com',
  );
  expect(screen.getByRole('link', { name: 'View selected work' }).getAttribute('href')).toBe(
    '#selected-work',
  );
});

test('links to experience and all-experiments routes', () => {
  render(<PortfolioHome />);

  expect(screen.getByRole('link', { name: 'Experience & education' }).getAttribute('href')).toBe('/aboutme');
  expect(screen.getByRole('link', { name: 'Open all experiments' }).getAttribute('href')).toBe('/workbench');
});
