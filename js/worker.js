// Runs Python off the main thread, so an endless loop can't freeze the page.
const BASE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
let py;
const status = text => postMessage({status: text});

const ready = (async () => {
  status('Loading Python. The first time takes a few seconds.');
  const {loadPyodide} = await import(BASE + 'pyodide.mjs');
  py = await loadPyodide({indexURL: BASE});
  const src = await (await fetch(new URL('../py/harness.py', import.meta.url))).text();
  py.FS.writeFile('/home/pyodide/harness.py', src);
  py.runPython('import harness');
  status('');
})();

onmessage = async ({data}) => {
  const {id, setup = '', code, tests = null} = data;
  try {
    await ready;
    const loading = {messageCallback: m => { if (m.startsWith('Loading')) status(m.replace('Loading', 'Downloading')); }, errorCallback() {}};
    try { await py.loadPackagesFromImports(setup + '\n' + code, loading); } catch { /* a syntax error is reported by the run itself */ }
    postMessage({id, started: true});
    const h = py.globals.get('harness') ?? py.pyimport('harness');
    postMessage({id, result: JSON.parse(h.run(setup, code, tests ?? undefined))});
  } catch (e) {
    postMessage({id, failed: String(e.message || e)});
  }
};
