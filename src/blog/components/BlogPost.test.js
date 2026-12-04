import React from 'react';
import { render, screen } from '@testing-library/react';
import { useLocation } from 'react-router-dom';
import BlogPost from './BlogPost';

jest.mock('react-router-dom', () => ({ useLocation: jest.fn() }), { virtual: true });

const renderPost = (overrides = {}) => {
  const post = {
    id: 'ai-applications-math',
    title: 'Math article',
    authors: [{ name: 'Rafael', avatar: '' }],
    img: '',
    content_blocks: [{ id: 'formula', type: 'latex', data: { formula: 'E=mc^2' } }],
    ...overrides,
  };
  useLocation.mockReturnValue({ state: post });
  return render(<BlogPost />);
};

test('shows the article source for posts containing LaTeX', () => {
  renderPost();
  const link = screen.getByText('View source code').closest('a');
  expect(link.getAttribute('href')).toBe(
    'https://github.com/rafad900/rafael.a.diazcruz-personal/blob/main/src/blog/blogcontent/AI.js'
  );
});

test('does not show a source button for posts without math', () => {
  renderPost({ id: 'plain-article', content_blocks: [{ id: 'text', type: 'paragraph', data: { text: 'Plain text' } }] });
  expect(screen.queryByText('View source code')).toBeNull();
});
