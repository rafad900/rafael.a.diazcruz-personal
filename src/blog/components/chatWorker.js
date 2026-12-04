/* global globalThis */
import { pipeline, TextStreamer } from '@huggingface/transformers';

let generatorPromise;

globalThis.onmessage = async ({ data }) => {
  try {
    if (!generatorPromise) {
      globalThis.postMessage({ type: 'loading' });
      generatorPromise = pipeline('text-generation', 'HuggingFaceTB/SmolLM2-135M-Instruct', {
        dtype: 'q8',
        progress_callback: (progress) => {
          if (progress.status === 'progress' && progress.file?.endsWith('model_quantized.onnx')) {
            globalThis.postMessage({ type: 'download', progress: Math.round(progress.progress) });
          }
        },
      }).then((generator) => {
        globalThis.postMessage({ type: 'ready' });
        return generator;
      }).catch((error) => {
        generatorPromise = undefined;
        throw error;
      });
    }

    const generator = await generatorPromise;
    const streamer = new TextStreamer(generator.tokenizer, {
      skip_prompt: true,
      callback_function: (chunk) => globalThis.postMessage({ type: 'chunk', chunk }),
    });
    const output = await generator(data.messages, {
      max_new_tokens: 192,
      do_sample: false,
      repetition_penalty: 1.12,
      streamer,
    });
    const conversation = output[0]?.generated_text;
    const text = Array.isArray(conversation) ? conversation[conversation.length - 1]?.content?.trim() : '';
    if (!text) throw new Error('The model returned an empty response.');
    globalThis.postMessage({ type: 'done', text });
  } catch (error) {
    globalThis.postMessage({ type: 'error', message: error.message });
  }
};
