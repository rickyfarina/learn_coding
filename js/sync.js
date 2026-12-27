// Keeps progress in one secret Gist on the user's own GitHub account.
import {items, settings, saveSettings, mergeIn, onChange} from './store.js';
const FILE = 'python30-progress.json', API = 'https://api.github.com/gists';
let timer, busy, again;
export let state = {text: settings.token ? 'Not synced yet' : 'Sync is off', ok: true};
let notify = () => {};
export const onSync = fn => { notify = fn; };
const say = (text, ok = true) => { state = {text, ok}; notify(state); };

async function call(url, method = 'GET', body) {
  const r = await fetch(url, {method, cache: 'no-store', body: body && JSON.stringify(body),
    headers: {Authorization: `Bearer ${settings.token}`, Accept: 'application/vnd.github+json'}});
  if (!r.ok) throw Object.assign(new Error(), {status: r.status});
  return r.json();
}
async function findGist() {
  for (let page = 1; page <= 10; page++) {
    const list = await call(`${API}?per_page=100&page=${page}`);
    const hit = list.find(g => g.files[FILE]);
    if (hit) return hit.id;
    if (list.length < 100) break;
  }
  return null;
}
const pack = () => ({files: {[FILE]: {content: JSON.stringify({version: 1, items})}}});

// Returns true when changes from another device came in.
export async function syncNow() {
  if (!settings.token) return false;
  if (busy) { again = true; return false; }
  busy = true;
  clearTimeout(timer);
  let changed = false;
  say('Syncing');
  try {
    if (!settings.gist) saveSettings({gist: await findGist()});
    if (!settings.gist) {
      saveSettings({gist: (await call(API, 'POST', {description: 'Python in 30 progress', public: false, ...pack()})).id});
    } else {
      const file = (await call(`${API}/${settings.gist}`)).files[FILE];
      const text = file?.truncated ? await (await fetch(file.raw_url)).text() : file?.content;
      const remote = text ? JSON.parse(text).items : {};
      const before = JSON.stringify(items);
      mergeIn(remote);
      changed = JSON.stringify(items) !== before;
      if (JSON.stringify(items) !== JSON.stringify(remote)) await call(`${API}/${settings.gist}`, 'PATCH', pack());
    }
    say('Synced ' + new Date().toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'}));
  } catch (e) {
    if (e.status === 404 && settings.gist) { saveSettings({gist: null}); say('The progress Gist is missing. Sync again to create a new one.', false); }
    else if (e.status === 401) say('GitHub rejected the token. It may have expired.', false);
    else if (e.status === 403 || e.status === 404) say('This token isn\'t allowed to use Gists.', false);
    else say('Could not reach GitHub. Progress is saved on this device.', false);
  }
  busy = false;
  if (again) { again = false; schedule(); }
  return changed;
}
function schedule() { clearTimeout(timer); timer = setTimeout(syncNow, 4000); }
export function startSync(refresh) {
  onChange(() => { if (settings.token) schedule(); });
  const pull = async () => { if (await syncNow()) refresh(); };
  document.addEventListener('visibilitychange', () => { if (settings.token && (document.visibilityState === 'visible' || timer)) pull(); });
  pull();
}
export const turnedOff = () => { clearTimeout(timer); say('Sync is off'); };
