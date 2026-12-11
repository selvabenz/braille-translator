export function createTranslator({workerFactory = () => new Worker(new URL('translator-worker.js',document.baseURI))} = {}) {
  let sequence = 0;
  return (request, {signal, onProgress, document: wholeDocument = false, timeoutMs = wholeDocument ? 120000 : 30000} = {}) => new Promise((resolve,reject) => {
    if (signal?.aborted) { reject(new DOMException('Translation cancelled.','AbortError')); return; }
    const id = ++sequence;
    const worker = workerFactory();
    let settled = false, timer;
    function finish(error,result) {
      if (settled) return;
      settled = true;
      clearTimeout(timer); signal?.removeEventListener('abort',abort);
      worker.terminate();
      error ? reject(error) : resolve(result);
    }
    function abort() { finish(new DOMException('Translation cancelled.','AbortError')); }
    signal?.addEventListener('abort',abort,{once:true});
    timer = setTimeout(() => finish(new Error('Translation timed out. Try a shorter document.')),timeoutMs);
    worker.onmessage = ({data}) => {
      if (data.id !== id || settled) return;
      if (data.progress) { onProgress?.(data.progress); return; }
      data.error ? finish(new Error(data.error)) : finish(null,data.result);
    };
    worker.onerror = () => finish(new Error('The Braille engine could not load. Reload the page and try again.'));
    worker.postMessage({id,request,document:wholeDocument});
  });
}
