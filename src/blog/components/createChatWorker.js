export default function createChatWorker() {
  return new Worker(new URL('./chatWorker.js', import.meta.url), { type: 'module' });
}
