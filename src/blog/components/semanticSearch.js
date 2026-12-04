export function articleChunks(articles) {
  return articles.flatMap((article) => {
    const blockText = (article.content_blocks || []).flatMap((block) => {
      const data = block.data || {};
      if (['heading', 'paragraph', 'quote', 'callout', 'collapsible'].includes(block.type)) {
        return [data.title, data.text, data.attribution];
      }
      if (block.type === 'list') return (data.items || []).map((item) => item.text);
      if (block.type === 'table') return [data.caption, ...(data.columns || []), ...(data.rows || []).flat()];
      return [];
    });
    const text = [
      article.title,
      article.tag,
      article.description,
      ...blockText,
    ].filter(Boolean).join(' ');
    const words = text.split(/\s+/);
    const chunks = [];

    for (let index = 0; index < words.length; index += 160) {
      chunks.push({ article, text: words.slice(index, index + 160).join(' ') });
    }
    return chunks;
  });
}

export function rankArticles(chunks, vectors, queryVector) {
  const scores = new Map();
  chunks.forEach((chunk, index) => {
    const score = vectors[index].reduce(
      (sum, value, dimension) => sum + value * queryVector[dimension],
      0,
    );
    const previous = scores.get(chunk.article);
    if (previous === undefined || score > previous) scores.set(chunk.article, score);
  });
  return [...scores.entries()]
    .sort((first, second) => second[1] - first[1])
    .map(([article]) => article);
}

let indexPromise;

async function createIndex(articles) {
  const { pipeline } = await import('@huggingface/transformers');
  const embed = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' });
  const chunks = articleChunks(articles);
  const vectors = [];

  for (let index = 0; index < chunks.length; index += 8) {
    const batch = chunks.slice(index, index + 8).map((chunk) => chunk.text);
    const embeddings = await embed(batch, { pooling: 'mean', normalize: true });
    vectors.push(...embeddings.tolist());
  }
  return { embed, chunks, vectors };
}

export async function searchArticles(articles, query) {
  if (!indexPromise) {
    indexPromise = createIndex(articles).catch((error) => {
      indexPromise = undefined;
      throw error;
    });
  }
  const { embed, chunks, vectors } = await indexPromise;
  const embedding = await embed(query, { pooling: 'mean', normalize: true });
  return rankArticles(chunks, vectors, embedding.tolist()[0]);
}