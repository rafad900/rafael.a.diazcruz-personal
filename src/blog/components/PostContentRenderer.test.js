import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import PostContentRenderer from './PostContentRenderer';

test('renders quote, callout, and accessible table blocks', () => {
  render(<PostContentRenderer blocks={[
    { id: 'quote', type: 'quote', data: { text: 'A quoted thought', attribution: 'Author' } },
    { id: 'note', type: 'callout', data: { severity: 'warning', title: 'Caution', text: 'Check the result.' } },
    { id: 'table', type: 'table', data: { caption: 'Results', columns: ['Method', 'Time'], rows: [['CPU', '3 ms'], ['GPU', '1 ms']] } },
  ]} />);

  expect(screen.getByText('A quoted thought').tagName).toBe('BLOCKQUOTE');
  expect(screen.getByText('Author').tagName).toBe('FIGCAPTION');
  expect(within(screen.getByRole('note')).getByText('Caution')).toBeTruthy();
  const table = screen.getByRole('table', { name: 'Results' });
  expect(within(table).getByRole('columnheader', { name: 'Method' })).toBeTruthy();
  expect(within(table).getByRole('cell', { name: '1 ms' })).toBeTruthy();
});

test('expands and collapses a details block', () => {
  render(<PostContentRenderer blocks={[{ type: 'collapsible', data: { title: 'Details', text: 'More information' } }]} />);
  const button = screen.getByRole('button', { name: 'Details' });
  expect(button.getAttribute('aria-expanded')).toBe('false');
  fireEvent.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getByText('More information')).toBeTruthy();
  fireEvent.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('false');
});