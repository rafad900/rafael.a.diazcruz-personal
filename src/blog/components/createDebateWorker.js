export default function createDebateWorker() {
  return new Worker(new URL('./debateWorker.js', import.meta.url), { type: 'module' });
}