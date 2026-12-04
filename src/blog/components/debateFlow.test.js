import { runDebate } from './debateFlow';

test('runs three roles in order and passes arguments to later roles', async () => {
  const generator = jest.fn()
    .mockResolvedValueOnce([{ generated_text: [{ role: 'assistant', content: 'First argument' }] }])
    .mockResolvedValueOnce([{ generated_text: [{ role: 'assistant', content: 'Counterargument' }] }])
    .mockResolvedValueOnce([{ generated_text: [{ role: 'assistant', content: 'Balanced review' }] }]);
  const onTurn = jest.fn();

  const turns = await runDebate(generator, 'Should cities plant more trees?', onTurn);
  expect(turns.map((turn) => turn.id)).toEqual(['for', 'against', 'review']);
  expect(generator.mock.calls[1][0][1].content).toContain('Advocate: First argument');
  expect(generator.mock.calls[2][0][1].content).toContain('Challenger: Counterargument');
  expect(onTurn).toHaveBeenCalledTimes(6);
});

test('streams token telemetry with generation timing', async () => {
  const generator = jest.fn().mockImplementation(async (messages, options) => {
    options.streamer.onToken([1n, 2n]);
    return [{ generated_text: [{ role: 'assistant', content: 'A streamed argument' }] }];
  });
  const onTurn = jest.fn();
  const createStreamer = (onToken) => ({ onToken });

  await runDebate(generator, 'A topic', onTurn, createStreamer);

  const tokenUpdates = onTurn.mock.calls.map(([update]) => update).filter((update) => update.type === 'token');
  expect(tokenUpdates).toHaveLength(3);
  expect(tokenUpdates[0]).toEqual(expect.objectContaining({
    role: 'for',
    generatedTokens: 2,
    tokensPerSecond: expect.any(Number),
  }));
  expect(onTurn.mock.calls.some(([update]) => update.type === 'complete' && update.metrics.generatedTokens === 2)).toBe(true);
});

test('stops if the model returns an empty response', async () => {
  const generator = jest.fn().mockResolvedValue([{ generated_text: [{ role: 'assistant', content: ' ' }] }]);
  await expect(runDebate(generator, 'A topic', jest.fn())).rejects.toThrow('empty response');
  expect(generator).toHaveBeenCalledTimes(1);
});