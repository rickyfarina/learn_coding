# Learn Python

Python for risk and software engineering interviews: 36 study days and six larger projects. Each day has short slides, a quiz, a few problems and a project, all checked in the browser. Nothing to install.

The days cover core Python, risk and data, then interview algorithms. The projects are built on your own computer, with briefs in `content/projects/`. See [PRD.md](PRD.md).

## Run it on your computer

```bash
npm start
```

Then open http://localhost:8000. Opening `index.html` directly won't work, because browsers block parts of the app for files opened from disk.

## Change a lesson

Each day is one Markdown file in `content/`. After an edit, check it (this needs Node and Python with pandas):

```bash
npm run check
```

It runs every solution, every blank starter, every slide example and the quiz questions that ask what code prints.

## Where things are

| Path | What it does |
| --- | --- |
| `content/` | Lessons, mock test problems, and the list of days |
| `js/main.js` | The pages |
| `js/progress.js` | The rules for finishing a day, pacing and review |
| `js/store.js`, `js/sync.js` | Saved progress, and copying it to a GitHub Gist |
| `js/runner.js`, `js/worker.js` | Runs Python in the browser with Pyodide |
| `py/harness.py` | Runs tests and explains errors |
| `vendor/` | Editor, Markdown reader and fonts, bundled from `tools/vendor-entry.js` |

Bundled software: CodeMirror, Lezer and marked (MIT), Figtree and JetBrains Mono (SIL Open Font License). Pyodide (MPL 2.0) loads from jsDelivr.
