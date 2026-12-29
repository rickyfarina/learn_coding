// The rules: what counts as finished, what comes next, what is due for review.
import {items, get, set, today, logWork} from './store.js';
import {days, projects} from './content.js';

export const PASS = 0.75;
const CARD_STEPS = [1, 3, 7, 16, 35, 70], CODE_STEPS = [3, 10, 30];
const exKey = (day, p) => `ex:${day.id}/${p.id}`;
export const ex = (day, p) => get(exKey(day, p));
export const project = day => day.problems.find(p => p.kind === 'project');
export const quizPassed = day => (get('quiz:' + day.id).best ?? 0) >= PASS;
export const isDone = day => day.ready && quizPassed(day) && !!ex(day, project(day)).cleanAt;
export const isStarted = day => day.ready && ['day:', 'quiz:'].some(k => items[k + day.id]) || (day.problems ?? []).some(p => ex(day, p).attempts);
export const currentDay = () => days.find(d => d.ready && !isDone(d));

// Bigger projects, built on the laptop. The learner ticks off each stage.
const stageKey = (p, i) => `build:${p.id}/${i}`;
export const stageDone = (p, i) => !!get(stageKey(p, i)).done;
export const setStage = (p, i, done) => { if (done && !stageDone(p, i)) logWork(); set(stageKey(p, i), {done}); };
export const stagesDone = p => p.stages.filter((_, i) => stageDone(p, i)).length;
export const projectDone = p => stagesDone(p) === p.stages.length;
// Recommended once every day up to its place in the plan is finished.
export const projectReady = p => days.slice(0, days.findIndex(d => d.id === p.after) + 1).every(isDone);
export const dueProject = () => projects.find(p => projectReady(p) && !projectDone(p));

// The single most useful next step for a day.
export function nextStep(day) {
  const seen = get('day:' + day.id).seen ?? 0, quiz = get('quiz:' + day.id);
  const link = s => `#/day/${day.n}/${s}`;
  if (isDone(day)) return {href: link('sheet'), label: 'Review the sheet', why: 'This day is finished.'};
  if (!quizPassed(day)) {
    if (quiz.taken && seen < day.slides.length) return {href: link('slides'), label: 'Go through the slides', why: `The quiz came out at ${Math.round(quiz.best * 4)} of 4. The slides cover what it asked.`};
    if (seen >= day.slides.length) return {href: link('quiz'), label: 'Take the quiz', why: 'You have been through the slides.'};
    return {href: link('slides'), label: seen ? 'Continue the slides' : 'Start the slides', why: seen ? `Slide ${seen} of ${day.slides.length}.` : ''};
  }
  const left = day.problems.filter(p => p.kind === 'problem' && !ex(day, p).solvedAt);
  if (left.length && !quiz.perfectFirst) return {href: `#/day/${day.n}/code/${left[0].id}`, label: `Solve "${left[0].title}"`, why: 'Quiz passed. A few short problems, then the project.'};
  const p = project(day), st = ex(day, p);
  if (st.revealed && st.due > today()) return {href: `#/day/${day.n}/sheet`, label: 'Read the sheet', why: 'You opened the project solution. Solve it from a blank editor tomorrow to finish the day.'};
  if (st.revealed) return {href: `#/again/${day.n}/${p.id}`, label: 'Solve the project from scratch', why: 'You saw the solution last time. Solving it from a blank editor finishes the day.'};
  return {href: `#/day/${day.n}/code/${p.id}`, label: 'Do the project', why: quiz.perfectFirst && left.length ? 'Perfect quiz on the first try, so the problems are optional.' : 'This finishes the day.'};
}

export function recordQuiz(day, right) {
  const old = get('quiz:' + day.id), score = right / day.quiz.length;
  set('quiz:' + day.id, {best: Math.max(old.best ?? 0, score), taken: (old.taken ?? 0) + 1,
    perfectFirst: old.taken ? !!old.perfectFirst : score === 1});
  logWork();
}

// review: true when the problem came from the review queue (blank editor).
export function recordAttempt(day, p, passed, code, review) {
  const st = ex(day, p), patch = {attempts: (st.attempts ?? 0) + 1, code};
  if (passed) {
    const now = Date.now();
    patch.solvedAt = st.solvedAt ?? now;
    const peeked = st.revealed;
    if (!peeked) patch.cleanAt = st.cleanAt ?? now;
    if (review && !peeked) {
      const step = (st.step ?? 0) + 1;
      patch.step = step;
      patch.due = step < CODE_STEPS.length ? today(CODE_STEPS[step]) : null;
    } else if (!st.solvedAt || peeked) {
      const hard = p.kind === 'project' || peeked || st.hints || patch.attempts > 3;
      patch.step = 0;
      patch.due = hard ? today(peeked ? 1 : CODE_STEPS[0]) : null;
    }
    if (!st.solvedAt || review) logWork();
  }
  set(exKey(day, p), patch);
}
export const reveal = (day, p) => set(exKey(day, p), {revealed: true, due: today(1)});
export const useHint = (day, p, n) => set(exKey(day, p), {hints: Math.max(n, ex(day, p).hints ?? 0)});
export const saveDraft = (day, p, code) => set(exKey(day, p), {code});
// A repeat starts clean: no draft, and the earlier look at the solution is forgiven.
export const startRepeat = (day, p) => set(exKey(day, p), {code: null, revealed: false, hints: 0});

const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
export const cardKey = c => 'card:' + hash(c.front);
export function dueCards() {
  return days.filter(d => d.ready && quizPassed(d))
    .flatMap(day => day.cards.map(card => ({day, card, due: get(cardKey(card)).due ?? ''})))
    .filter(c => c.due <= today()).sort((a, b) => a.due < b.due ? -1 : 1);
}
export function gradeCard(card, knew) {
  const step = knew ? Math.min((get(cardKey(card)).step ?? -1) + 1, CARD_STEPS.length - 1) : -1;
  set(cardKey(card), {step, due: today(knew ? CARD_STEPS[step] : 0)});
}
export const dueCode = () => days.filter(d => d.ready)
  .flatMap(day => day.problems.map(p => ({day, p, due: ex(day, p).due})))
  .filter(x => x.due && x.due <= today());

export function weekCount() {
  let n = 0;
  for (let i = 0; i < 7; i++) n += get('log:' + today(-i)).n ?? 0;
  return n;
}
