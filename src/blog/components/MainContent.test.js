import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import MainContent from './MainContent';
import blogPosts from '../blogcontent/BlogCollector';
import { searchArticles } from './semanticSearch';

jest.mock('./semanticSearch', () => ({ searchArticles: jest.fn() }));
jest.mock('./ContentCard', () => ({ cardData }) => <div>{cardData.title}</div>);

beforeEach(() => searchArticles.mockReset());

test('shows ranked results and restores the article list when cleared', async () => {
  searchArticles.mockResolvedValue([blogPosts[1], blogPosts[0]]);
  render(<MainContent />);

  fireEvent.change(screen.getByLabelText('Search articles by meaning'), { target: { value: 'web hosting' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  await screen.findByText('Closest matches for “web hosting”');

  expect(searchArticles).toHaveBeenCalledWith(blogPosts, 'web hosting');
  expect(screen.queryByText(blogPosts[2].title)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
  expect(screen.getByText(blogPosts[2].title)).toBeTruthy();
});

test('keeps articles visible and allows retry when search fails', async () => {
  searchArticles.mockRejectedValue(new Error('offline'));
  render(<MainContent />);

  fireEvent.change(screen.getByLabelText('Search articles by meaning'), { target: { value: 'computing' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  await screen.findByRole('alert');

  expect(screen.getByText(blogPosts[0].title)).toBeTruthy();
  await waitFor(() => expect(screen.getByRole('button', { name: 'Search' }).disabled).toBe(false));
});