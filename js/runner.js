// Talks to the Python worker. One run at a time.
const LIMIT_MS = 10000;
let worker, current, nextId = 1;
let onStatus = () => {};
export const setStatusListener = fn => { onStatus = fn; };

function start() {
  worker = new Worker(new URL('./worker.js', import.meta.url), {type: 'module'});
  worker.onmessage = ({data}) => {
    if ('status' in data) return onStatus(data.status);
    if (!current || data.id !== current.id) return;
    if (data.started) {
      onStatus('Running');
      current.timer = setTimeout(() => stop('Stopped after 10 seconds. There is probably a loop that never ends, or a much slower approach than needed.'), LIMIT_MS);
      return;
    }
    finish(data.failed ? {failed: data.failed} : data.result);
  };
  worker.onerror = e => {
    worker.terminate(); worker = null;
    finish({failed: 'Python could not load. Check your internet connection and try again. ' + (e.message || '')});
  };
}
function finish(result) {
  if (!current) return;
  clearTimeout(current.timer);
  const {resolve} = current;
  current = null;
  onStatus('');
  resolve(result);
}
export function stop(message = 'Stopped.') {
  worker?.terminate(); worker = null;
  finish({failed: message});
}
export const warmUp = () => { if (!worker) start(); };
export function runPython({setup, code, tests}) {
  if (current) stop('Replaced by a newer run.');
  if (!worker) start();
  return new Promise(resolve => {
    current = {id: nextId++, resolve};
    worker.postMessage({id: current.id, setup, code, tests});
  });
}
