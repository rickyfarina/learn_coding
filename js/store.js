// All progress lives in one flat object: key -> {t: last change, ...fields}.
// Keys: day:<id>  quiz:<id>  ex:<day>/<problem>  card:<hash>  log:<date>  mock:<time>  build:<project>/<stage>
const KEY = 'python30.progress', DRAFTS = 'python30.settings';
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export let items = read(KEY, {});
export const settings = read(DRAFTS, {});
const listeners = new Set();
export const onChange = fn => listeners.add(fn);

export const get = key => items[key] ?? {};
export function set(key, patch) {
  items[key] = {...items[key], ...patch, t: Date.now()};
  save();
  listeners.forEach(fn => fn(key));
}
function save() { localStorage.setItem(KEY, JSON.stringify(items)); }
export function saveSettings(patch) {
  Object.assign(settings, patch);
  localStorage.setItem(DRAFTS, JSON.stringify(settings));
}

// Newest change wins, except facts that must never be undone.
export function merge(a, b) {
  const out = {...a};
  for (const [k, y] of Object.entries(b)) {
    const x = a[k];
    if (!x) { out[k] = y; continue; }
    const m = (y.t ?? 0) > (x.t ?? 0) ? {...x, ...y} : {...y, ...x};
    for (const f of ['solvedAt', 'cleanAt', 'doneAt']) {
      const v = [x[f], y[f]].filter(Boolean);
      if (v.length) m[f] = Math.min(...v);
    }
    for (const f of ['best', 'attempts', 'n', 'seen']) {
      if (f in x || f in y) m[f] = Math.max(x[f] ?? 0, y[f] ?? 0);
    }
    out[k] = m;
  }
  return out;
}
export function mergeIn(other) { items = merge(items, other); save(); }

export function today(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export const logWork = () => set('log:' + today(), {n: (get('log:' + today()).n ?? 0) + 1});
