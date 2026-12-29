import {days, mock, phases, projects, loadContent, dayByN, dayById, projectById} from './content.js';
import {get, set, items, settings, saveSettings, mergeIn, onChange, today} from './store.js';
import * as P from './progress.js';
import {esc, md, mdi, highlight, makeEditor, textOf, setText} from './editor.js';
import {runPython, stop, warmUp, setStatusListener} from './runner.js';
import {drawSnake} from './snake.js';
import {openAsk} from './ask.js';
import {startSync, syncNow, onSync} from './sync.js';
import * as sync from './sync.js';

const main = document.getElementById('main');
const $ = (s, root = main) => root.querySelector(s);
const $$ = (s, root = main) => [...root.querySelectorAll(s)];
let leave = () => {};           // cleanup for the page being left
let keys = null;                // keyboard handler of the current page

const page = (html, title) => {
  leave(); leave = () => {}; keys = null;
  main.innerHTML = html;
  document.title = title ? `${title} | Learn Python` : 'Learn Python';
};

/* ---------- Days ---------- */
function home() {
  const now = P.currentDay(), written = days.filter(d => d.ready), done = written.filter(P.isDone).length;
  const cards = P.dueCards().length, code = P.dueCode().length, week = P.weekCount();
  const next = now && P.nextStep(now), due = P.dueProject();
  page(`<section class="field hero"><div class="wrap">
      <div class="lead">
        ${due ? `<h1>${due.n ? `Project ${due.n}: ` : ''}${esc(due.title)}</h1><p>${esc(due.summary)} You've finished the days it needs.</p>
          <div class="row"><a class="btn sun" href="#/project/${due.id}">${P.stagesDone(due) ? 'Continue the project' : 'Open the project'}</a>${now ? `<a class="btn ghost" href="${next.href}">Carry on with Day ${now.n}</a>` : ''}</div>`
        : `<h1>${now ? `Day ${now.n}: ${esc(now.title)}` : 'Every day and project is finished'}</h1>
        ${now ? `<p>${next.why || esc(now.summary)}</p><div class="row"><a class="btn sun" href="${next.href}">${esc(next.label)}</a>
          ${P.quizPassed(now) ? '' : `<a class="btn ghost" href="#/day/${now.n}/quiz">I know this, test me</a>`}</div>`
        : '<p>Keep your review queue clear and take a mock test each week.</p><div class="row"><a class="btn sun" href="#/mock">Take a mock test</a></div>'}`}
      </div>
      <dl class="tally">
        <div><dt>Days finished</dt><dd>${done}<small> of ${days.length}</small></dd></div>
        <div><dt>Done this week</dt><dd>${week}</dd></div>
        <div><dt>Due for review</dt><dd>${cards + code}</dd></div>
      </dl>
      <div class="snake" id="snake"></div>
    </div></section>
    <section class="wrap phases">${phases.map(f => {
      const mine = days.slice(f.from - 1, f.to), n = mine.filter(P.isDone).length;
      return `<div><h2>${f.name}</h2><p class="when">Days ${f.from} to ${f.to}</p><p>${f.about}</p>
        <div class="meter" role="img" aria-label="${n} of ${mine.length} finished"><i style="width:${n / mine.length * 100}%"></i></div></div>`;
    }).join('')}</section>
    <section class="wrap plan"><h2>When to build the bigger projects</h2>${planTable()}</section>`);
  const box = $('#snake'), ro = new ResizeObserver(() => drawSnake(box));
  ro.observe(box.parentElement);
  drawSnake(box);
  leave = () => ro.disconnect();
}

/* ---------- Bigger projects ---------- */
const PLAN = [['1 to 3', 1, 11], ['6 and 7', 12, 16], ['10 and 11', 17, 21], ['14 and 15', 22, 24], ['18 and 19', 25, 29], ['22 to 24', 30, 36]];
const status = p => { const n = P.stagesDone(p); return P.projectDone(p) ? 'Finished' : n ? `${n} of ${p.stages.length} stages done` : P.projectReady(p) ? 'Ready to start' : `After day ${dayById(p.after).n}`; };
const planTable = () => `<p class="lede">This spreads everything over 26 weeks at about 5 hours a week. Build a project as soon as you reach it, while the material is fresh. If you move faster, go by the days and ignore the weeks.</p>
  <ol class="route">${PLAN.map(([weeks, from, to], i) => { const p = projects[i + 1];
    return `<li><p class="when">Weeks ${weeks}</p><p>Days ${from} to ${to}</p></li><li class="build ${P.projectDone(p) ? 'done' : ''}"><p class="when">Weeks ${p.weeks}</p><p><a href="#/project/${p.id}">Project ${p.n}: ${esc(p.title)}</a><small>${status(p)}</small></p></li>`; }).join('')}</ol>`;

function projectList() {
  page(`<div class="wrap narrow"><h1>Projects</h1><p>These are larger programs that you build on your laptop, each in its own GitHub repo. You get the brief, the stages, and the numbers your program should produce. You don't get a finished solution, because the design is what you're practising.</p>
    <p><b>You don't need any data of your own.</b> Each project comes with its files, or creates its data itself.</p>
    <p>They need blocks of two to three hours, so weekends suit them best. On other days, keep up your reviews, about 10 minutes at a time. Don't start new days until the project's stages are done.</p>
    ${projects.map(p => `<a class="proj" href="#/project/${p.id}"><h2>${p.n ? `<span>${p.n}</span> ` : ''}${esc(p.title)}</h2><p>${esc(p.summary)}</p><p class="when">${status(p)}. ${p.hours} hours.</p></a>`).join('')}</div>`, 'Projects');
}

function projectPage(p) {
  page(`<div class="wrap narrow project"><p class="when"><a href="#/projects">All projects</a></p><h1>${p.n ? `Project ${p.n}: ` : ''}${esc(p.title)}</h1>
    <p class="when">Best after day ${dayById(p.after).n}, in week${/\D/.test(p.weeks) ? 's' : ''} ${p.weeks}. About ${p.hours} hours.</p>
    ${md(p.brief)}
    ${p.data ? `<h2>Your data</h2>${p.files.length ? `<p>Everything you need is here. Put the files in a folder named <code>data</code> inside your project. All names and prices are invented.</p><div class="row">${p.files.map(f => `<a class="btn quiet" href="content/projects/data/${f}" download>${f}</a>`).join('')}</div>` : ''}${md(p.data)}` : ''}
    <h2>Stages</h2>${p.stages.map((s, i) => `<section class="stage"><h3>${i + 1}. ${esc(s.title)}</h3>${md(s.text)}
      <div class="row"><label class="tick"><input type="checkbox" data-stage="${i}" ${P.stageDone(p, i) ? 'checked' : ''}> Stage finished</label><button class="btn quiet small" data-help="${i}">Ask about this stage</button></div></section>`).join('')}
    ${p.stretch ? `<h2>If you want to go further</h2>${md(p.stretch)}` : ''}
    <h2>Questions you should be able to answer</h2>${p.talk.map(t => `<details><summary>${mdi(t.q)}</summary><p>${mdi(t.a)}</p></details>`).join('')}</div>`, p.title);
  $$('[data-stage]').forEach(b => b.onchange = () => P.setStage(p, +b.dataset.stage, b.checked));
  $$('[data-help]').forEach(b => b.onclick = () => { const s = p.stages[b.dataset.help];
    openAsk('this stage', `I'm building a project on my laptop: "${p.title}".\n\n${p.brief}\n\n${p.data}\n\nThe stage I'm on: ${s.title}\n${s.text}`, ['How should I start?', 'My numbers don\'t match. How do I find out why?', 'Explain the ideas behind this stage', 'Review my plan before I write code']); });
}

/* ---------- One day ---------- */
const steps = [['slides', 'Slides'], ['quiz', 'Quiz'], ['code', 'Problems'], ['project', 'Project'], ['sheet', 'Sheet']];
function dayHead(day, step) {
  const seen = (get('day:' + day.id).seen ?? 0) >= day.slides.length, probs = day.problems.filter(p => p.kind === 'problem');
  const ok = {slides: seen, quiz: P.quizPassed(day), code: probs.every(p => P.ex(day, p).solvedAt), project: !!P.ex(day, P.project(day)).cleanAt};
  const href = s => s === 'project' ? `#/day/${day.n}/code/${P.project(day).id}` : `#/day/${day.n}/${s}`;
  return `<section class="field dayhead"><div class="wrap">
    <h1><span>Day ${day.n}</span> ${esc(day.title)}</h1>
    <nav class="steps" aria-label="Steps in this day">${steps.map(([s, name]) =>
      `<a href="${href(s)}" ${s === step ? 'aria-current="page"' : ''}>${ok[s] ? '<i aria-hidden="true">✓</i><span class="sr">Done: </span>' : ''}${name}</a>`).join('')}</nav>
  </div></section>`;
}

function slides(day, at) {
  const total = day.slides.length + 1;    // the last one is the wrap-up
  let i = Math.min(Math.max(at ?? Math.min(get('day:' + day.id).seen ?? 0, day.slides.length - 1), 0), total - 1), views = [];
  page(dayHead(day, 'slides') + `<div class="wrap"><div class="deck" id="deck"></div>
    <div class="decknav"><button class="btn quiet" id="prev">Back</button><div class="dots" id="dots"></div><button class="btn" id="next">Next</button></div></div>`, `Day ${day.n} slides`);
  const draw = () => {
    views.forEach(v => v.destroy()); views = [];
    const s = day.slides[i];
    if (s) {
      if ((get('day:' + day.id).seen ?? 0) < i + 1) set('day:' + day.id, {seen: i + 1});
      $('#deck').innerHTML = `<article class="slide ${s.code.length ? 'two' : ''}"><div class="say"><h2>${mdi(s.title)}</h2>${md(s.text)}
        <button class="ask" id="ask-slide">Ask about this slide</button></div>
        ${s.code.length ? `<div class="show">${s.code.map((c, k) => `<div class="cell"><div class="ed" id="ed${k}"></div>
          ${c.mode === 'static' ? '' : `<div class="cellbar"><button class="btn small" data-run="${k}">Run</button><span>Edit it and run it again.</span></div><pre class="out" id="out${k}" hidden></pre>`}</div>`).join('')}</div>` : ''}</article>`;
      s.code.forEach((c, k) => {
        const run = () => runCell(k, views[k], day.setup);
        views[k] = makeEditor($('#ed' + k), c.body, {onRun: run, label: `Example ${k + 1}`});
      });
      $$('[data-run]').forEach(b => b.onclick = () => runCell(b.dataset.run, views[b.dataset.run], day.setup));
      $('#ask-slide').onclick = () => openAsk('this slide', `Slide "${s.title}" from the lesson "${day.title}":\n\n${s.text}\n\n${views.map(v => '```python\n' + textOf(v) + '\n```').join('\n\n')}`,
        ['Explain this more simply', 'Show me another example', 'Why does this matter in interviews?', 'Quiz me on this']);
    } else {
      $('#deck').innerHTML = `<article class="slide end"><div class="say"><h2>That's the lecture</h2>
        <p>Next is the quiz: four questions, and three right passes. A perfect score sends you straight to the project.</p>
        <p><a class="btn" href="#/day/${day.n}/quiz">Take the quiz</a></p></div>
        ${day.video ? `<div class="show"><button class="video" id="play" style="background-image:url(https://i.ytimg.com/vi/${day.video.id}/hqdefault.jpg)"><span>▶</span></button>
          <p class="cap">Want it explained another way? <a href="https://www.youtube.com/watch?v=${day.video.id}" target="_blank" rel="noopener">${esc(day.video.title)}</a> on YouTube.</p></div>` : ''}</article>`;
      const play = $('#play');
      if (play) play.onclick = () => { play.outerHTML = `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${day.video.id}?autoplay=1" title="${esc(day.video.title)}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`; };
    }
    $('#prev').disabled = i === 0;
    $('#next').hidden = i === total - 1;
    $('#dots').innerHTML = Array.from({length: total}, (_, k) => `<button aria-label="${k < total - 1 ? `Slide ${k + 1}` : 'Wrap-up'}" ${k === i ? 'aria-current="true"' : ''} data-go="${k}"></button>`).join('');
    $$('[data-go]').forEach(b => b.onclick = () => go(+b.dataset.go));
    history.replaceState(null, '', `#/day/${day.n}/slides/${i + 1}`);
  };
  const go = k => { if (k < 0 || k >= total) return; i = k; draw(); $('.steps').scrollIntoView({block: 'nearest'}); if (scrollY > $('.deck').offsetTop) scrollTo(0, $('.deck').offsetTop - 70); };
  $('#prev').onclick = () => go(i - 1);
  $('#next').onclick = () => go(i + 1);
  keys = e => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); };
  leave = () => views.forEach(v => v.destroy());
  draw();
}
async function runCell(k, view, setup) {
  const out = $('#out' + k);
  if (!out) return;
  out.hidden = false; out.className = 'out'; out.textContent = 'Running';
  const r = await runPython({setup, code: textOf(view)});
  if (!out.isConnected) return;
  out.innerHTML = esc(r.stdout || '') + (r.failed ? esc(r.failed) : r.error ? errorHtml(r.error) : r.stdout ? '' : '(nothing printed)');
}
const errorHtml = e => `<span class="err"><b>${esc(e.type)}${e.line ? ` on line ${e.line}` : ''}:</b> ${esc(e.message)}</span>${e.explain ? `<span class="explain">${esc(e.explain)}</span>` : ''}`;

function quiz(day) {
  let i = 0, right = 0;
  page(dayHead(day, 'quiz') + '<div class="wrap narrow" id="q"></div>', `Day ${day.n} quiz`);
  const draw = () => {
    const q = day.quiz[i];
    if (!q) return end();
    // Shuffled, so a retake can't be passed by position.
    const opts = q.options.map((o, k) => ({...o, r: Math.random()})).sort((a, b) => a.r - b.r);
    $('#q').innerHTML = `<p class="when">Question ${i + 1} of ${day.quiz.length}</p><h2 class="qtitle">${mdi(q.question)}</h2>${q.body ? md(q.body) : ''}
      <div class="options">${opts.map((o, k) => `<button data-k="${k}"><kbd>${k + 1}</kbd><span>${mdi(o.text)}</span></button>`).join('')}</div><div id="why" aria-live="polite"></div>`;
    const pick = k => {
      if ($('#why').innerHTML || !opts[k]) return;
      const ok = opts[k].right;
      right += ok;
      $$('.options button').forEach((b, j) => { b.disabled = true; if (opts[j].right) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
      $('#why').innerHTML = `<div class="why ${ok ? 'good' : 'bad'}"><b>${ok ? 'Right.' : 'Not quite.'}</b> ${mdi(q.why)}</div>
        <div class="row"><button class="btn" id="go">${i + 1 < day.quiz.length ? 'Next question' : 'See the result'}</button><button class="btn quiet" id="askq">Ask about this</button></div>`;
      $('#go').onclick = () => { i++; draw(); };
      $('#go').focus({preventScroll: true});
      $('#why').scrollIntoView({block: 'nearest'});
      $('#askq').onclick = () => openAsk('this question', `Quiz question: ${q.question}\n${q.body}\n\nOptions:\n${opts.map(o => '- ' + o.text + (o.right ? ' (correct)' : '')).join('\n')}\n\nI picked: ${opts[k].text}\nThe explanation given: ${q.why}`,
        [ok ? 'Explain why this works' : 'Why is my answer wrong?', 'Show me a similar question', 'Explain the idea behind this']);
    };
    $$('.options button').forEach(b => b.onclick = () => pick(+b.dataset.k));
    keys = e => { if (/^[1-6]$/.test(e.key)) pick(+e.key - 1); };
  };
  const end = () => {
    keys = null;
    P.recordQuiz(day, right);
    const pass = right / day.quiz.length >= P.PASS, n = P.nextStep(day);
    page(dayHead(day, 'quiz') + `<div class="wrap narrow result"><p class="big">${right}<small> of ${day.quiz.length}</small></p>
      <h2>${pass ? right === day.quiz.length ? 'Perfect score' : 'Passed' : 'Three right are needed to pass'}</h2><p>${n.why}</p>
      <div class="row"><a class="btn" href="${n.href}">${esc(n.label)}</a><button class="btn quiet" id="again">Take it again</button></div></div>`, `Day ${day.n} quiz`);
    $('#again').onclick = () => quiz(day);
  };
  draw();
}

function problems(day) {
  page(dayHead(day, 'code') + `<div class="wrap narrow"><ul class="list">${day.problems.map(p => {
    const st = P.ex(day, p);
    return `<li><a href="#/day/${day.n}/code/${p.id}"><i class="mark ${st.solvedAt ? 'on' : ''}">${st.solvedAt ? '✓' : ''}</i><span><b>${esc(p.title)}</b>
      <small>${p.kind === 'project' ? 'Project' : 'Problem'}${st.solvedAt ? st.cleanAt ? ', solved' : ', solved after seeing the solution' : st.attempts ? `, ${st.attempts} ${st.attempts === 1 ? 'try' : 'tries'} so far` : ''}</small></span></a></li>`;
  }).join('')}</ul></div>`, `Day ${day.n} problems`);
}

function testRows(tests) {
  return `<ul class="tests">${tests.map(t => `<li class="${t.ok ? 'pass' : 'fail'}"><i aria-hidden="true">${t.ok ? '✓' : '✕'}</i><div><span class="sr">${t.ok ? 'Passed' : 'Failed'}: </span><code>${highlight(t.call)}</code>
    ${t.ok ? '' : t.error ? `<p>${errorHtml(t.error)}</p>` : `<dl><dt>Expected</dt><dd><code>${esc(t.want)}</code></dd><dt>Got</dt><dd><code>${esc(t.got)}</code></dd></dl>`}</div></li>`).join('')}</ul>`;
}

function solve(day, p, review) {
  if (review) P.startRepeat(day, p);
  const st = P.ex(day, p);
  let last = '';
  page((review ? `<section class="field dayhead"><div class="wrap"><h1><span>Repeat</span> ${esc(p.title)}</h1></div></section>` : dayHead(day, p.kind === 'project' ? 'project' : 'code'))
    + `<div class="wrap split"><section class="brief"><h2>${esc(p.title)}</h2>${md(p.prompt)}
      ${p.setup ? `<details><summary>Already loaded for you</summary><pre class="code"><code>${highlight(p.setup)}</code></pre></details>` : ''}
      <div id="hints"></div>
      <div class="row help">${p.hints.length ? '<button class="btn quiet" id="hint">Hint</button>' : ''}<button class="btn quiet" id="askp">Ask about this</button><button class="btn quiet" id="sol">Solution</button></div>
      <div id="solution"></div></section>
    <section class="work"><div class="ed tall" id="ed"></div>
      <div class="row workbar"><button class="btn" id="check">Check</button><button class="btn quiet" id="run">Run only</button><button class="btn quiet" id="reset">Start over</button><kbd class="tip">Ctrl or ⌘ + Enter checks</kbd></div>
      <div id="result" aria-live="polite"></div></section></div>`, p.title);
  let save;
  const view = makeEditor($('#ed'), st.code ?? p.starter, {onRun: () => check(), label: 'Your code',
    onChange: code => { clearTimeout(save); save = setTimeout(() => { P.saveDraft(day, p, code); save = 0; }, 800); }});
  leave = () => { if (save) { clearTimeout(save); P.saveDraft(day, p, textOf(view)); } view.destroy(); };
  let shown = 0;
  const showHint = () => { shown++; P.useHint(day, p, shown); $('#hints').insertAdjacentHTML('beforeend', `<div class="hint">${mdi(p.hints[shown - 1])}</div>`); if (shown >= p.hints.length) $('#hint').disabled = true; else $('#hint').textContent = 'Another hint'; };
  if ($('#hint')) $('#hint').onclick = showHint;
  const busy = on => { $('#check').disabled = $('#run').disabled = on; if (on) $('#result').innerHTML = '<p class="when">Running your code</p>'; };
  const run = async tests => {
    busy(true);
    const code = textOf(view), r = await runPython({setup: p.setup, code, tests});
    if (!$('#result')) return null;
    busy(false);
    return {code, r};
  };
  const output = r => r.stdout ? `<h3>Output</h3><pre class="out">${esc(r.stdout)}</pre>` : '';
  const check = async () => {
    if ($('#check').disabled) return;
    const got = await run(p.tests);
    if (!got) return;
    const {code, r} = got;
    clearTimeout(save); save = 0;
    if (r.failed) { last = r.failed; $('#result').innerHTML = `<div class="why bad">${esc(r.failed)}</div>`; return; }
    if (r.error) { last = `${r.error.type}: ${r.error.message}`; P.recordAttempt(day, p, false, code, review); $('#result').innerHTML = `<div class="why bad">${errorHtml(r.error)}</div>` + output(r); return; }
    const good = r.tests.filter(t => t.ok).length, all = good === r.tests.length;
    last = r.tests.filter(t => !t.ok).map(t => `${t.call}: expected ${t.want}, got ${t.error ? t.error.type + ': ' + t.error.message : t.got}`).join('\n');
    const wasDone = P.isDone(day);
    P.recordAttempt(day, p, all, code, review);
    const n = P.nextStep(day), peeked = P.ex(day, p).revealed;
    $('#result').innerHTML = `<div class="why ${all ? 'good' : 'bad'}"><b>${all ? !wasDone && P.isDone(day) ? `Day ${day.n} finished.` : 'All tests pass.' : `${good} of ${r.tests.length} tests pass.`}</b>
        ${all && peeked ? ' You saw the solution, so this comes back tomorrow to solve from scratch.' : ''}</div>
      ${all && p.talk.length ? `<div class="talk"><h3>Say it out loud</h3><p>Interviewers ask these. Answer in your own words before you look.</p>${p.talk.map(t => `<details><summary>${mdi(t.q)}</summary><p>${mdi(t.a)}</p></details>`).join('')}</div>` : ''}
      ${all ? `<div class="row"><a class="btn" href="${review ? '#/review' : P.isDone(day) ? '#/' : n.href}">${review ? 'Back to review' : P.isDone(day) ? 'Back to the days' : esc(n.label)}</a>
        <button class="btn quiet" id="compare">Compare with the model solution</button></div>` : ''}
      ${testRows(all ? r.tests : [...r.tests].sort((a, b) => a.ok - b.ok))}${output(r)}`;
    if ($('#compare')) $('#compare').onclick = () => { showSolution(); $('#solution').scrollIntoView({block: 'nearest'}); };
  };
  const showSolution = () => { $('#solution').innerHTML = `<h3>Model solution</h3><pre class="code"><code>${highlight(p.solution)}</code></pre>`; $('#sol').disabled = true; };
  $('#check').onclick = check;
  $('#run').onclick = async () => { const got = await run(null); if (got) $('#result').innerHTML = got.r.failed ? `<div class="why bad">${esc(got.r.failed)}</div>` : (got.r.error ? `<div class="why bad">${errorHtml(got.r.error)}</div>` : '') + (output(got.r) || (got.r.error ? '' : '<p class="when">It ran and printed nothing. Add print() to see values.</p>')); };
  confirmButton($('#reset'), 'Erase my code?', () => setText(view, p.starter));
  if (st.cleanAt && !review) $('#sol').onclick = showSolution;
  else confirmButton($('#sol'), 'Show it? This comes back tomorrow', () => { P.reveal(day, p); showSolution(); });
  $('#askp').onclick = () => openAsk('this problem', `Problem "${p.title}":\n${p.prompt}\n\nMy code:\n\`\`\`python\n${textOf(view)}\n\`\`\`${last ? '\n\nWhat went wrong when I checked it:\n' + last : ''}`,
    last ? ['Why is my code failing?', 'Give me a small hint', 'Explain this error'] : ['Give me a small hint', 'Help me plan an approach', 'Explain what the problem is asking']);
  warmUp();
}
// First press asks, second press within 4 seconds does it.
function confirmButton(b, ask, act) {
  const label = b.textContent; let t;
  b.onclick = () => { if (t) { clearTimeout(t); t = 0; b.textContent = label; act(); return; } b.textContent = ask; t = setTimeout(() => { t = 0; b.textContent = label; }, 4000); };
}

const sheetHtml = day => `<article class="sheet"><h2>Day ${day.n}: ${esc(day.title)}</h2>${md(day.sheet)}</article>`;
function sheet(day) {
  page(dayHead(day, 'sheet') + `<div class="wrap narrow">${sheetHtml(day)}<div class="row noprint"><button class="btn quiet" id="print">Print or save as PDF</button></div></div>`, `Day ${day.n} sheet`);
  $('#print').onclick = () => print();
}
function sheets() {
  page(`<div class="wrap narrow"><h1>Review sheets</h1><p>One page per day. Good on the phone before an interview.</p>
    <label for="find" class="sr">Search the sheets</label><input id="find" type="search" placeholder="Search, for example: groupby">
    <div id="all">${days.filter(d => d.ready).map(d => `<details><summary>Day ${d.n}: ${esc(d.title)}</summary>${sheetHtml(d)}</details>`).join('')}</div><p id="none" hidden>No sheet mentions that.</p></div>`, 'Sheets');
  $('#find').oninput = e => {
    const q = e.target.value.trim().toLowerCase();
    let n = 0;
    $$('#all details').forEach(d => { const hit = !q || d.textContent.toLowerCase().includes(q); d.hidden = !hit; n += hit; d.open = !!q && hit && q.length > 2; });
    $('#none').hidden = n > 0;
  };
}

/* ---------- Review ---------- */
function review() {
  const cards = P.dueCards(), code = P.dueCode();
  page(`<div class="wrap narrow"><h1>Review</h1>
    ${cards.length || code.length ? '' : `<p>Nothing is due. Flashcards join this list when you pass a day's quiz, and problems you found hard come back after a few days.</p><p><a class="btn" href="#/">Back to the days</a></p>`}
    ${cards.length ? `<section class="due"><h2>${cards.length} flashcard${cards.length > 1 ? 's' : ''}</h2><p>Quick recall. Works well on the phone.</p><button class="btn" id="cards">Start the cards</button></section>` : ''}
    ${code.length ? `<section class="due"><h2>${code.length} problem${code.length > 1 ? 's' : ''} to solve again</h2><p>You start from a blank editor.</p><ul class="list">${code.map(({day, p}) =>
      `<li><a href="#/again/${day.n}/${p.id}"><i class="mark"></i><span><b>${esc(p.title)}</b><small>Day ${day.n}: ${esc(day.title)}</small></span></a></li>`).join('')}</ul></section>` : ''}</div>`, 'Review');
  if ($('#cards')) $('#cards').onclick = () => flash(cards);
}
function flash(queue) {
  const total = queue.length; let done = 0;
  page('<div class="wrap narrow" id="f"></div>', 'Flashcards');
  const draw = () => {
    if (!queue.length) { review(); return; }
    const {card, day} = queue[0];
    $('#f').innerHTML = `<p class="when">${done} of ${total} done</p><div class="flash"><p class="when">Day ${day.n}: ${esc(day.title)}</p><div class="front">${mdi(card.front)}</div><div id="back"></div></div>
      <div class="row" id="acts"><button class="btn" id="flip">Show the answer</button></div>`;
    const flip = () => {
      if (!$('#flip')) return;
      $('#back').innerHTML = `<div class="answer">${mdi(card.back)}</div>`;
      $('#acts').innerHTML = '<button class="btn quiet" id="no">Missed it</button><button class="btn" id="yes">Knew it</button><button class="btn quiet" id="askc">Ask about this</button>';
      const grade = knew => { P.gradeCard(card, knew); const c = queue.shift(); if (knew) done++; else queue.push(c); draw(); };
      $('#no').onclick = () => grade(false); $('#yes').onclick = () => grade(true); $('#yes').focus();
      $('#askc').onclick = () => openAsk('this card', `Flashcard from "${day.title}".\nQuestion: ${card.front}\nAnswer: ${card.back}`, ['Explain this answer', 'Show me an example', 'Help me remember it']);
    };
    $('#flip').onclick = flip; $('#flip').focus();
  };
  draw();
}

/* ---------- Mock test ---------- */
const TRACKS = {core: 'Core Python', risk: 'Risk and data', algo: 'Algorithms'};
function mockHome() {
  const past = Object.entries(items).filter(([k]) => k.startsWith('mock:')).sort((a, b) => b[0].localeCompare(a[0]));
  page(`<div class="wrap narrow"><h1>Mock test</h1><p>Timed problems that don't appear in the lessons. No hints, and you see only the first two tests until you hand it in, as in a real assessment.</p>
    <form id="mk"><fieldset><legend>Topic</legend>${Object.entries(TRACKS).map(([k, v], i) => `<label><input type="radio" name="track" value="${k}" ${i ? '' : 'checked'}> ${v} <small>(after day ${phases[i].to})</small></label>`).join('')}</fieldset>
    <fieldset><legend>Length</legend><label><input type="radio" name="n" value="2" checked> 2 problems</label><label><input type="radio" name="n" value="4"> 4 problems</label></fieldset>
    <button class="btn">Start the clock</button></form>
    ${past.length ? `<h2>Past tests</h2><div class="scroll"><table><thead><tr><th>Date</th><th>Topic</th><th>Solved</th><th>Time used</th></tr></thead><tbody>${past.map(([k, m]) =>
      `<tr><td>${new Date(+k.slice(5)).toLocaleDateString()}</td><td>${TRACKS[m.track]}</td><td>${m.solved} of ${m.total}</td><td>${Math.round(m.used / 60)} min</td></tr>`).join('')}</tbody></table></div>` : ''}</div>`, 'Mock test');
  $('#mk').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target), track = f.get('track');
    // Least recently used problems first, random among equals.
    const used = p => get('mockp:' + p.id).at ?? 0;
    const picks = mock.filter(p => p.track === track).map(p => ({p, k: used(p) + Math.random()})).sort((a, b) => a.k - b.k).slice(0, +f.get('n')).map(x => x.p).sort((a, b) => a.minutes - b.minutes);
    mockRun(track, picks);
  };
}
function mockRun(track, picks) {
  const limit = picks.reduce((s, p) => s + +p.minutes, 0) * 60, began = Date.now(), code = picks.map(p => p.starter);
  let at = 0, view, over = false, asked = false;
  page(`<div class="mockbar"><div class="wrap"><div class="tabs">${picks.map((p, i) => `<button data-i="${i}">Problem ${i + 1}</button>`).join('')}</div><output id="clock"></output><button class="btn sun" id="hand">Hand it in</button></div></div>
    <div class="wrap split"><section class="brief" id="brief"></section><section class="work"><div class="ed tall" id="ed"></div>
    <div class="row workbar"><button class="btn" id="try">Run the sample tests</button></div><div id="result" aria-live="polite"></div></section></div>`, 'Mock test');
  picks.forEach(p => set('mockp:' + p.id, {at: Date.now()}));
  const samples = p => { let n = 0; return p.tests.split('\n').filter(l => !l.includes('==>') || n++ < 2).join('\n'); };
  const draw = () => {
    view?.destroy(); const p = picks[at];
    $('#brief').innerHTML = `<h2>${esc(p.title)}</h2>${md(p.prompt)}${p.setup ? `<details><summary>Already loaded for you</summary><pre class="code"><code>${highlight(p.setup)}</code></pre></details>` : ''}`;
    $('#ed').innerHTML = ''; $('#result').innerHTML = '';
    view = makeEditor($('#ed'), code[at], {onRun: tryIt, onChange: c => { code[at] = c; }, label: 'Your code'});
    $$('.tabs button').forEach((b, i) => b.setAttribute('aria-current', i === at));
  };
  const tryIt = async () => {
    const i = at; $('#result').innerHTML = '<p class="when">Running your code</p>';
    const r = await runPython({setup: picks[i].setup, code: code[i], tests: samples(picks[i])});
    if (over || at !== i || !$('#result')) return;
    $('#result').innerHTML = r.failed ? `<div class="why bad">${esc(r.failed)}</div>` : (r.error ? `<div class="why bad">${errorHtml(r.error)}</div>` : testRows(r.tests)) + (r.stdout ? `<h3>Output</h3><pre class="out">${esc(r.stdout)}</pre>` : '');
  };
  const finish = async () => {
    if (over) return; over = true; clearInterval(tick);
    const used = Math.min(limit, Math.round((Date.now() - began) / 1000)), results = [];
    view.destroy();
    page('<div class="wrap narrow"><h1>Mock test</h1><p>Checking every test.</p></div>', 'Mock test');
    const marker = main.firstElementChild;
    for (const [i, p] of picks.entries()) results.push(await runPython({setup: p.setup, code: code[i], tests: p.tests}));
    const ok = r => !!r.tests?.length && r.tests.every(t => t.ok), solved = results.filter(ok).length;
    set('mock:' + began, {track, solved, total: picks.length, used});
    if (!marker.isConnected) return;
    page(`<div class="wrap narrow result"><p class="big">${solved}<small> of ${picks.length}</small></p><h1>${solved === picks.length ? 'Everything solved' : 'Test finished'}</h1><p>You used ${Math.round(used / 60)} of ${limit / 60} minutes.</p>
      ${picks.map((p, i) => { const r = results[i]; return `<details class="marked" ${ok(r) ? '' : 'open'}><summary>${ok(r) ? '✓' : '✕'} ${esc(p.title)}</summary>${r.failed ? `<div class="why bad">${esc(r.failed)}</div>` : r.error ? `<div class="why bad">${errorHtml(r.error)}</div>` : testRows(r.tests)}
        <h3>Model solution</h3><pre class="code"><code>${highlight(p.solution)}</code></pre>${p.talk.map(t => `<p><b>${mdi(t.q)}</b> ${mdi(t.a)}</p>`).join('')}<button class="btn quiet" data-ask="${i}">Ask about this problem</button></details>`; }).join('')}
      <div class="row"><a class="btn" href="#/">Back to the days</a></div></div>`, 'Mock test');
    $$('[data-ask]').forEach(b => b.onclick = () => { const p = picks[b.dataset.ask]; openAsk('this problem', `I just finished a mock test. Problem "${p.title}":\n${p.prompt}\n\nMy code:\n\`\`\`python\n${code[b.dataset.ask]}\n\`\`\`\n\nModel solution:\n\`\`\`python\n${p.solution}\n\`\`\``, ['What should I have noticed first?', 'Compare my approach with the model', 'Give me a similar problem']); });
  };
  const paint = () => { const left = Math.max(0, limit - Math.floor((Date.now() - began) / 1000)); $('#clock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; $('#clock').classList.toggle('low', left < 120); if (!left) finish(); };
  const tick = setInterval(paint, 1000);
  leave = () => { over = true; clearInterval(tick); };
  $$('.tabs button').forEach(b => b.onclick = () => { at = +b.dataset.i; draw(); });
  $('#try').onclick = tryIt;
  confirmButton($('#hand'), 'Finish now?', finish);
  draw(); paint(); warmUp();
}

/* ---------- Sync ---------- */
function settingsPage() {
  page(`<div class="wrap narrow"><h1>Sync</h1><p id="state" class="why ${sync.state.ok ? '' : 'bad'}">${esc(sync.state.text)}</p>
    ${settings.token ? '<div class="row"><button class="btn" id="now">Sync now</button><button class="btn quiet" id="off">Turn off on this device</button></div>' : `
    <p>Progress saves in this browser. To carry it between your laptop and phone, let the app keep a copy in a secret Gist on your GitHub account. Do this once on each device.</p>
    <ol class="guide"><li>Open <a href="https://github.com/settings/tokens/new?scopes=gist&description=Learn%20Python%20progress" target="_blank" rel="noopener">GitHub's new token page</a>. The <b>gist</b> box is already ticked. Leave every other box empty.</li>
      <li>Pick an expiration, press <b>Generate token</b>, and copy it.</li><li>Paste it here.</li></ol>
    <form id="tok"><label for="token">GitHub token</label><input id="token" type="password" autocomplete="off" required placeholder="ghp_..."><button class="btn">Turn on sync</button></form>
    <p class="when">The token stays in this browser and goes only to GitHub. A secret Gist is unlisted, not private: anyone who had its link could read your progress.</p>`}
    <h2>Backup file</h2><p>Works without GitHub. Loading a file adds to your progress and never erases it.</p>
    <div class="row"><button class="btn quiet" id="save">Download a backup</button><label class="btn quiet" for="load">Load a backup</label><input class="sr" id="load" type="file" accept=".json,application/json"></div><p id="msg" role="status"></p></div>`, 'Sync');
  if ($('#tok')) $('#tok').onsubmit = async e => { e.preventDefault(); saveSettings({token: $('#token').value.trim(), gist: null}); $('#tok button').disabled = true; await syncNow(); if (!sync.state.ok) saveSettings({token: null}); if (location.hash === '#/settings') settingsPage(); };
  if ($('#now')) $('#now').onclick = async () => { await syncNow(); };
  if ($('#off')) $('#off').onclick = () => { saveSettings({token: null, gist: null}); sync.turnedOff(); settingsPage(); };
  $('#save').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({version: 1, items})], {type: 'application/json'})); a.download = `python30-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  $('#load').onchange = async e => {
    try { const d = JSON.parse(await e.target.files[0].text()); if (typeof d.items !== 'object' || !d.items) throw 0; mergeIn(d.items); syncNow(); badge(); $('#msg').textContent = 'Backup loaded.'; }
    catch { $('#msg').textContent = 'That file isn\'t a backup from this app.'; }
  };
}

/* ---------- Routing ---------- */
function route() {
  const [a, b, c, d] = location.hash.replace(/^#\/?/, '').split('/');
  const day = dayByN(+b);
  let nav = 'days';
  if ((a === 'day' || a === 'again') && day?.ready) {
    const p = day.problems.find(p => p.id === (a === 'again' ? c : d));
    if (a === 'again' && p) { nav = 'review'; solve(day, p, true); }
    else if (!c) { location.replace(P.nextStep(day).href); return; }
    else if (c === 'quiz') quiz(day);
    else if (c === 'code') p ? solve(day, p) : problems(day);
    else if (c === 'sheet') sheet(day);
    else slides(day, d ? +d - 1 : undefined);
  } else if (a === 'project' && projectById(b)) { nav = 'projects'; projectPage(projectById(b)); }
  else if (a === 'projects') { nav = a; projectList(); }
  else if (a === 'review') { nav = a; review(); }
  else if (a === 'mock') { nav = a; mockHome(); }
  else if (a === 'sheets') { nav = a; sheets(); }
  else if (a === 'settings') { nav = a; settingsPage(); }
  else home();
  document.querySelectorAll('[data-nav]').forEach(l => l.dataset.nav === nav ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
  scrollTo(0, 0);
  badge();
}
function badge() { const n = P.dueCards().length + P.dueCode().length, el = document.getElementById('due'); el.hidden = !n; el.textContent = n; }

document.addEventListener('keydown', e => { if (keys && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]') && !e.target.closest('input,textarea,.cm-editor')) keys(e); });
const statusBox = document.getElementById('status');
let statusTimer;
setStatusListener(t => { clearTimeout(statusTimer); if (!t) { statusBox.hidden = true; return; } statusTimer = setTimeout(() => { statusBox.textContent = t; statusBox.hidden = false; }, 250); });
onSync(s => { const el = document.getElementById('state'); if (el) { el.textContent = s.text; el.className = 'why ' + (s.ok ? '' : 'bad'); } });
let badgeTimer;
onChange(() => { clearTimeout(badgeTimer); badgeTimer = setTimeout(badge, 300); });

try {
  await loadContent();
  addEventListener('hashchange', route);
  route();
  // Don't redraw a page someone is working on when changes arrive from another device.
  startSync(() => { badge(); if (/^#?\/?$/.test(location.hash) || location.hash === '#/review') route(); });
} catch (e) {
  main.innerHTML = `<div class="wrap narrow"><h1>The lessons didn't load</h1><p>Check your connection and reload the page.</p><p class="when">${esc(e.message)}</p></div>`;
}
