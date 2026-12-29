// Checks every lesson with real Python: node tests/check_content.mjs
import {readFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseLesson, parseProject} from '../js/parse.js';
const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8');
const list = JSON.parse(read('content/days.json'));
const lessons = list.filter(d => d.file).map(d => ({file: d.file, ...parseLesson(read('content/' + d.file))}));
lessons.push({file: 'mock.md', isMock: true, ...parseLesson(read('content/mock.md'))});
const bad = [], jobs = [], fronts = new Set();
const expect = (ok, where, what) => { if (!ok) bad.push(`${where}: ${what}`); };
for (const l of lessons) {
  if (!l.isMock) {
    expect(l.summary, l.file, 'no summary');
    expect(l.slides.length >= 4, l.file, 'fewer than 4 slides');
    expect(l.quiz.length === 4, l.file, `${l.quiz.length} quiz questions, not 4`);
    expect(l.problems.filter(p => p.kind === 'project').length === 1, l.file, 'needs one project');
    expect(l.cards.length >= 4 && l.sheet, l.file, 'cards or sheet missing');
  }
  for (const q of l.quiz) expect(q.options.filter(o => o.right).length === 1 && q.options.length >= 3 && q.why, l.file, `quiz "${q.question}" is malformed`);
  for (const q of l.quiz) {   // when the answer is literal output, run the code and compare
    const code = q.body.match(/```python\n([\s\S]*?)```/)?.[1], right = q.options.find(o => o.right)?.text.match(/^`([^`]*)`$/)?.[1];
    if (code?.includes('print(') && right !== undefined) jobs.push({kind: 'quiz', where: `${l.file} quiz`, setup: 'import numpy as np', code, right});
  }
  for (const c of l.cards) { expect(c.back && !fronts.has(c.front), l.file, `card "${c.front}" is broken or repeated`); fronts.add(c.front); }
  l.slides.forEach(s => s.code.forEach(c => c.mode !== 'static' && jobs.push({kind: c.mode, where: `${l.file} slide "${s.title}"`, setup: l.setup, code: c.body})));
  const ids = new Set();
  for (const p of l.problems) {
    const where = `${l.file} ${p.id}`;
    expect(!ids.has(p.id), where, 'repeated id'); ids.add(p.id);
    expect(p.prompt && p.starter && p.tests && p.solution, where, 'missing a part');
    expect(!p.prompt.includes('```python setup'), where, 'unparsed block');
    if (l.isMock) expect(p.track && +p.minutes, where, 'needs track and minutes');
    jobs.push({kind: 'solution', where, setup: p.setup, code: p.solution, tests: p.tests});
    jobs.push({kind: 'starter', where, setup: p.setup, code: p.starter, tests: p.tests});
  }
}
list.forEach((d, i) => expect(+d.file.slice(0, 2) === i + 1, d.file, `file number is not day ${i + 1}`));
for (const b of JSON.parse(read('content/projects/projects.json'))) {
  const p = parseProject(read('content/projects/' + b.file));
  expect(list.some(d => d.id === b.after), b.file, 'unknown day in "after"');
  expect(p.title && p.summary && p.weeks && p.hours && p.brief && p.stages.length >= 4 && p.talk.length && p.talk.every(t => t.a), b.file, 'missing a part');
  for (const s of p.stages) expect(s.text.includes('**Done when**'), b.file, `stage "${s.title}" has no finish line`);
  expect(p.data || b.id === 'setup', b.file, 'does not say where its data comes from');
  for (const f of p.files) expect(p.data.includes(f), b.file, `${f} is not explained`);
  for (const f of p.files) expect(existsSync(new URL('content/projects/data/' + f, root)), b.file, `${f} is missing`);
}
const py = `
import sys, json
sys.path.insert(0, 'py')
import harness
out = []
for j in json.load(sys.stdin):
    try: out.append(json.loads(harness.run(j.get('setup') or '', j['code'], j.get('tests'))))
    except Exception as e: out.append({'crash': repr(e)})
print(json.dumps(out))`;
const results = JSON.parse(execFileSync('python3', ['-c', py], {cwd: root, input: JSON.stringify(jobs), maxBuffer: 1e8}));
results.forEach((r, i) => {
  const j = jobs[i];
  if (r.crash) return bad.push(`${j.where} (${j.kind}): ${r.crash}`);
  const failed = r.tests.filter(t => !t.ok);
  if (j.kind === 'run') { expect(!r.error, j.where, JSON.stringify(r.error)); expect(r.stdout, j.where, 'prints nothing'); }
  if (j.kind === 'quiz') expect(r.stdout.trim() === j.right, j.where, `prints ${r.stdout.trim()}, marked answer is ${j.right}`);
  if (j.kind === 'error') expect(r.error, j.where, 'should raise an error');
  if (j.kind === 'solution') expect(!r.error && r.tests.length && !failed.length, j.where, `solution fails: ${JSON.stringify(r.error ?? failed)}`);
  if (j.kind === 'starter') expect(r.error || failed.length, j.where, 'the blank starter passes');
});
if (process.argv.includes('--print')) results.forEach((r, i) => jobs[i].kind === 'run' && console.log(`\n## ${jobs[i].where}\n${r.stdout}`));
console.log(`${lessons.length - 1} days, ${jobs.length} code checks, ${bad.length} problems found`);
bad.forEach(b => console.log(' - ' + b));
process.exit(bad.length ? 1 : 0);
