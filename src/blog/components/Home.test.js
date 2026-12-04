import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import Home from './Home';

jest.mock('react-router-dom', () => {
  const React = require('react');
  return { Link: React.forwardRef(({ to, children, ...props }, ref) => <a href={to} ref={ref} {...props}>{children}</a>) };
}, { virtual: true });

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('runs parallel work and resets when switching modes', () => {
  render(<Home />);
  fireEvent.click(screen.getByRole('button', { name: 'Run queue' }));
  act(() => jest.advanceTimersByTime(350));
  expect(screen.getByLabelText('8 of 48 tasks completed')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Serial' }));
  expect(screen.getByLabelText('0 of 48 tasks completed')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Run queue' }));
  act(() => jest.advanceTimersByTime(350));
  expect(screen.getByLabelText('1 of 48 tasks completed')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Reset queue' }));
  expect(screen.getByLabelText('0 of 48 tasks completed')).toBeTruthy();
});

test('links to the article and interactive project pages', () => {
  render(<Home />);
  expect(screen.getByRole('link', { name: 'Explore Articles' }).getAttribute('href')).toBe('/articles');
  expect(screen.getByRole('link', { name: 'Explore QMC Lab' }).getAttribute('href')).toBe('/qmc');
});