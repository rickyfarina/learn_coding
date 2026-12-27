import {parseLesson} from './parse.js';
export const phases = [
  {name: 'Core Python', from: 1, to: 10, about: 'The language itself, taught through trades, prices and positions. Quick if you know it already.'},
  {name: 'Risk and data', from: 11, to: 20, about: 'NumPy, pandas and SQL, then returns, portfolio risk and VaR. This is what risk interviews test.'},
  {name: 'Interview algorithms', from: 21, to: 30, about: 'The patterns behind software engineering coding rounds. These days are planned and not written yet.'},
];
export let days = [];
export let mock = [];
export async function loadContent() {
  const get = async f => { const r = await fetch('content/' + f); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r; };
  const list = await (await get('days.json')).json();
  [days, mock] = await Promise.all([
    Promise.all(list.map(async (d, i) => d.file
      ? {...parseLesson(await (await get(d.file)).text()), n: i + 1, id: d.id, title: d.title, ready: true}
      : {n: i + 1, id: d.id, title: d.title, ready: false})),
    get('mock.md').then(r => r.text()).then(t => parseLesson(t).problems),
  ]);
}
export const dayByN = n => days[n - 1];
export const dayById = id => days.find(d => d.id === id);
