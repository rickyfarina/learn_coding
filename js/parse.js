// Turns a lesson's Markdown into data. Also used by tests/check_content.mjs.
function splitFile(text) {
  const [, head, body] = text.replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const fields = {}, sections = [];
  for (const line of head.split('\n')) {
    const i = line.indexOf(':');
    fields[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  // Split on "## " headings that are outside code fences.
  let fence = false;
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) fence = !fence;
    if (!fence && line.startsWith('## ')) sections.push({head: line.slice(3).trim(), lines: []});
    else sections.at(-1)?.lines.push(line);
  }
  return {fields, sections};
}

// A bigger project: a brief, stages to tick off, extras and interview questions.
export function parseProject(text) {
  const {fields, sections} = splitFile(text), p = {brief: '', data: '', stages: [], stretch: '', talk: [], ...fields};
  p.files = (fields.files ?? '').split(',').map(f => f.trim()).filter(Boolean);
  for (const {head, lines} of sections) {
    const src = lines.join('\n').trim(), [, kind, title] = head.match(/^(\w+):?\s*(.*)$/);
    if (kind === 'stage') p.stages.push({title, text: src});
    else if (kind === 'talk') p.talk = lines.filter(l => l.startsWith('- ')).map(l => { const [q, a] = l.slice(2).split(' :: '); return {q, a}; });
    else if (['brief', 'data', 'stretch'].includes(kind)) p[kind] = src;
    else throw new Error(`Unknown section "${head}"`);
  }
  return p;
}

export function parseLesson(text) {
  const {fields, sections} = splitFile(text);
  const lesson = {slides: [], quiz: [], problems: [], cards: [], sheet: '', setup: '', ...fields};
  if (lesson.video) {
    const [id, title] = lesson.video.split('|').map(s => s.trim());
    lesson.video = {id, title};
  }

  for (const {head, lines} of sections) {
    const src = lines.join('\n').trim();
    const [, kind, rest = ''] = head.match(/^(\w+):?\s*(.*)$/);
    if (kind === 'setup') lesson.setup = splitCode(src).code[0].body;
    else if (kind === 'slide') lesson.slides.push({title: rest, ...splitCode(src)});
    else if (kind === 'quiz') lesson.quiz.push(parseQuiz(rest, lines));
    else if (kind === 'problem' || kind === 'project') lesson.problems.push(parseProblem(kind, rest, src));
    else if (kind === 'cards') {
      lesson.cards = lines.filter(l => l.startsWith('- ')).map(l => {
        const [front, back] = l.slice(2).split(' :: ');
        return {front, back};
      });
    } else if (kind === 'sheet') lesson.sheet = src;
    else throw new Error(`Unknown section "${head}"`);
  }
  // Problems share the day's data unless they bring their own.
  for (const p of lesson.problems) p.setup ||= lesson.setup;
  return lesson;
}

// Pulls fenced code out of a slide so it can sit beside the text.
function splitCode(src) {
  const code = [];
  const text = src.replace(/```python ?(\w*)\n([\s\S]*?)\n?```/g, (_, mode, body) => {
    code.push({mode: mode || 'run', body});
    return '';
  }).trim();
  return {text, code};
}

function parseQuiz(title, lines) {
  const q = {question: title, body: '', options: [], why: ''};
  const body = [];
  for (const l of lines) {
    const m = l.match(/^- \[(x| )\] (.*)$/);
    if (m) q.options.push({text: m[2], right: m[1] === 'x'});
    else if (l.startsWith('> ')) q.why += (q.why ? ' ' : '') + l.slice(2);
    else body.push(l);
  }
  q.body = body.join('\n').trim();
  return q;
}

function parseProblem(kind, rest, src) {
  const [, id, title] = rest.match(/^([\w-]+)\s*\|\s*(.*)$/);
  const p = {kind, id, title, hints: [], talk: [], setup: '', starter: '', tests: '', solution: ''};
  src = src.replace(/```python (setup|starter|tests|solution)\n([\s\S]*?)\n?```/g, (_, k, body) => { p[k] = body; return ''; });
  p.prompt = src.split('\n').filter(l => {
    const m = l.match(/^> (hint|talk|track|minutes): (.*)$/);
    if (!m) return true;
    if (m[1] === 'hint') p.hints.push(m[2]);
    else if (m[1] === 'talk') { const [q, a] = m[2].split(' :: '); p.talk.push({q, a}); }
    else p[m[1]] = m[2];
    return false;
  }).join('\n').trim();
  return p;
}
