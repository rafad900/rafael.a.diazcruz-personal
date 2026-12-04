/* global globalThis */
import { pipeline, TextStreamer } from '@huggingface/transformers';
import { runDebate } from './debateFlow';

let generatorPromise;

globalThis.setInterval(() => {
  globalThis.postMessage({ type: 'heartbeat', timestamp: Date.now() });
}, 1000);

globalThis.onmessage = async (event) => {
  const sessionStartedAt = performance.now();
  try {
    if (!generatorPromise) {
      const modelStartedAt = performance.now();
      globalThis.postMessage({ type: 'loading', startedAt: Date.now() });
      generatorPromise = pipeline('text-generation', 'HuggingFaceTB/SmolLM2-135M-Instruct', {
        dtype: 'q8',
        progress_callback: (progress) => {
          if (progress.status === 'progress' && progress.file?.endsWith('model_quantized.onnx')) {
            globalThis.postMessage({ type: 'download', progress: Math.round(progress.progress) });
          }
        },
      }).then((generator) => {
        globalThis.postMessage({ type: 'model-ready', durationMs: performance.now() - modelStartedAt });
        return generator;
      }).catch((error) => {
        generatorPromise = undefined;
        throw error;
      });
    } else {
      globalThis.postMessage({ type: 'model-ready', durationMs: 0, cached: true });
    }
    const generator = await generatorPromise;
    const createStreamer = (onToken) => new TextStreamer(generator.tokenizer, {
      skip_prompt: true,
      callback_function: () => {},
      token_callback_function: onToken,
    });
    await runDebate(generator, event.data.topic, (update) => globalThis.postMessage(update), createStreamer);
    globalThis.postMessage({ type: 'done', durationMs: performance.now() - sessionStartedAt });
  } catch (error) {
    globalThis.postMessage({ type: 'error', message: error.message });
  }
};