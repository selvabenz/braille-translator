export function createTranslator() {
  const worker = new Worker(new URL(`${import.meta.env.BASE_URL}translator-worker.js`, location.href));
  let sequence = 0;
  const pending = new Map();
  worker.onmessage = ({ data }) => {
    const job = pending.get(data.id);
    if (!job) return;
    clearTimeout(job.timer);
    pending.delete(data.id);
    data.error ? job.reject(new Error(data.error)) : job.resolve(data.result);
  };
  worker.onerror = () => {
    for (const job of pending.values()) {
      clearTimeout(job.timer);
      job.reject(new Error('The Braille engine could not load. Reload the page and try again.'));
    }
    pending.clear();
  };
  return request => new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('Translation timed out. Reload the page and try a shorter passage.')); }, 30000);
    pending.set(id, { resolve, reject, timer });
    worker.postMessage({ id, request });
  });
}
