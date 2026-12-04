import { articleChunks, rankArticles } from './semanticSearch';

test('indexes article text in bounded chunks', () => {
  const article = {
    title: 'Computing',
    description: 'Parallel algorithms',
    content_blocks: [{ type: 'paragraph', data: { text: Array(200).fill('threads').join(' ') } }],
  };
  const chunks = articleChunks([article]);

  expect(chunks).toHaveLength(2);
  expect(chunks[0].text).toContain('Parallel algorithms');
  expect(chunks[1].article).toBe(article);
  expect(chunks[0].text.split(' ')).toHaveLength(160);
});

test('ranks each article by its best matching normalized chunk', () => {
  const first = { title: 'First' };
  const second = { title: 'Second' };
  const chunks = [{ article: first }, { article: second }, { article: first }];

  expect(rankArticles(chunks, [[0, 1], [0.8, 0.6], [1, 0]], [1, 0])).toEqual([first, second]);
});

test('indexes text from extended blocks and lists', () => {
  const article = {
    title: 'Examples',
    content_blocks: [
      { type: 'quote', data: { text: 'Quoted idea', attribution: 'Author' } },
      { type: 'callout', data: { title: 'Note', text: 'Important detail' } },
      { type: 'collapsible', data: { title: 'More', text: 'Hidden detail' } },
      { type: 'table', data: { caption: 'Benchmarks', columns: ['Method', 'Time'], rows: [['GPU', 12]] } },
      { type: 'list', data: { items: [{ text: 'A list item' }] } },
    ],
  };
  const text = articleChunks([article])[0].text;
  expect(text).toContain('Quoted idea Author');
  expect(text).toContain('Note Important detail');
  expect(text).toContain('More Hidden detail');
  expect(text).toContain('Benchmarks Method Time GPU 12');
  expect(text).toContain('A list item');
});