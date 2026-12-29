import {parseLesson, parseProject} from './parse.js';
export const phases = [
  {name: 'Core Python', from: 1, to: 11, about: 'The language itself, taught through trades, prices and positions. Quick if you know it already.'},
  {name: 'Risk and data', from: 12, to: 24, about: 'NumPy, pandas and SQL, then returns, portfolio risk, VaR and simulation. This is what risk interviews test.'},
  {name: 'Interview algorithms', from: 25, to: 36, about: 'The patterns behind software engineering coding rounds.'},
];
export let days = [];
export let mock = [];
export let projects = [];
export async function loadContent() {
  const get = async f => { const r = await fetch('content/' + f); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r; };
  const [list, builds] = await Promise.all(['days.json', 'projects/projects.json'].map(async f => (await get(f)).json()));
  [days, mock, projects] = await Promise.all([
    Promise.all(list.map(async (d, i) => d.file
      ? {...parseLesson(await (await get(d.file)).text()), n: i + 1, id: d.id, title: d.title, ready: true}
      : {n: i + 1, id: d.id, title: d.title, ready: false})),
    get('mock.md').then(r => r.text()).then(t => parseLesson(t).problems),
    Promise.all(builds.map(async (b, n) => ({...parseProject(await (await get('projects/' + b.file)).text()), n, id: b.id, after: b.after}))),
  ]);
}
export const projectById = id => projects.find(p => p.id === id);
export const dayByN = n => days[n - 1];
export const dayById = id => days.find(d => d.id === id);
