export const DEBATE_ROLES = [
  { id: 'for', label: 'Advocate', instruction: 'Argue in favor of the topic. Give one clear reason and one concrete example.' },
  { id: 'against', label: 'Challenger', instruction: 'Argue against the topic. Respond to the advocate with one clear counterargument.' },
  { id: 'review', label: 'Reviewer', instruction: 'Compare the two arguments fairly. Note one strength and one limitation of each. Do not invent evidence.' },
];

export async function runDebate(generator, topic, onTurn, createStreamer) {
  const turns = [];
  for (const role of DEBATE_ROLES) {
    const startedAt = performance.now();
    let generatedTokens = 0;
    let firstTokenMs = null;
    onTurn({ type: 'start', role: role.id, startedAt });
    const prior = turns.map((turn) => `${turn.label}: ${turn.text}`).join('\n\n');
    const messages = [
      { role: 'system', content: 'You are participating in a short, respectful debate. Write a concise response in plain English. Do not claim to have checked sources.' },
      { role: 'user', content: `Topic: ${topic}\n\n${prior ? `Earlier arguments:\n${prior}\n\n` : ''}Your task: ${role.instruction}` },
    ];
    const streamer = createStreamer?.((tokens) => {
      const now = performance.now();
      generatedTokens += tokens.length;
      if (firstTokenMs === null) firstTokenMs = now - startedAt;
      const elapsedMs = now - startedAt;
      onTurn({
        type: 'token',
        role: role.id,
        generatedTokens,
        elapsedMs,
        firstTokenMs,
        tokensPerSecond: elapsedMs > 0 ? generatedTokens / (elapsedMs / 1000) : 0,
      });
    });
    const output = await generator(messages, {
      max_new_tokens: 96,
      do_sample: false,
      repetition_penalty: 1.1,
      ...(streamer ? { streamer } : {}),
    });
    const conversation = output[0]?.generated_text;
    const text = Array.isArray(conversation) ? conversation[conversation.length - 1]?.content?.trim() : '';
    if (!text) throw new Error('The model returned an empty response.');
    const turn = { id: role.id, label: role.label, text };
    turns.push(turn);
    const durationMs = performance.now() - startedAt;
    onTurn({
      type: 'complete',
      turn,
      metrics: {
        durationMs,
        generatedTokens: createStreamer ? generatedTokens : null,
        firstTokenMs,
        tokensPerSecond: createStreamer && durationMs > 0 ? generatedTokens / (durationMs / 1000) : null,
      },
    });
  }
  return turns;
}