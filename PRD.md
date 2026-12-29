# Learn Python: product requirements

Status: 36 days and six larger projects written. Last updated 29 December 2026.

## Goal

Go from introductory Python to being confident in a coding exam or an in-person interview, first for risk management roles, then for software engineering roles at a hedge fund. Target: about six months.

The app succeeds if its user can:

1. Solve an unseen medium-difficulty problem in under 25 minutes, without hints.
2. Clean, join and summarise messy position and trade data in pandas and in SQL without looking up syntax.
3. Compute and explain returns, volatility, correlation, VaR and expected shortfall.
4. Explain out loud why a solution works, how fast it is, and where it breaks.

## Principles

- **Write code, don't just watch it.** Every day ends in a project that is checked automatically.
- **Move at the learner's speed.** Nothing is locked. Passing the quiz and the project finishes a day, even if the slides were never opened.
- **Depth where interviews probe, nothing where they don't.** Each topic must earn its place by appearing in risk or engineering interviews, or by being needed for something that does.
- **Remember it in month six.** Finished material comes back for review at growing intervals.

## How a day works

A "day" is one study session, or a few. It is not a calendar deadline.

| Step | What it is | Device |
| --- | --- | --- |
| Slides | A short lecture with code you can edit and run | Both |
| Video | An optional outside video on the same topic | Both |
| Quiz | Four questions, mostly "what does this print?" | Both |
| Problems | Two or three small functions, checked by tests | Laptop |
| Project | One realistic task that combines the day's ideas | Laptop |
| Sheet | A one-page summary that prints cleanly | Both |

**Finishing a day** takes 3 of 4 on the quiz and a project solved without opening the solution.

**How the pace adapts**

- A perfect quiz on the first try sends you straight to the project. The problems become optional.
- A quiz under 3 of 4 sends you to the slides.
- Opening a solution doesn't end the day. The task comes back the next day to be solved again from a blank editor.

## Curriculum

| Days | Phase | Topics |
| --- | --- | --- |
| 1 to 11 | Core Python | numbers, strings, loops, lists, dictionaries, functions, comprehensions, errors, classes, speed, files and tests |
| 12 to 24 | Risk and data | NumPy, pandas (five days), returns, SQL (three days), portfolio risk, VaR, probability by simulation |
| 25 to 36 | Interview algorithms | two pointers, sliding window, stacks, binary search, recursion, linked lists, trees, graphs, heaps, dynamic programming (two days), mixed practice |

The number of days follows the topics. Extra days went where timed tests are hardest: pandas, SQL, dynamic programming, probability, and choosing the right pattern without being told.

## Larger projects

The project at the end of a day is a short exercise. These are complete programs, built on a laptop in their own repositories. Each has a brief, stages, and the numbers the program should produce. There is no published solution. No project needs outside data: sample files are included, or the program creates its own.

| After day | Project | Weeks |
| --- | --- | --- |
| 11 | Laptop setup, then a trade ledger | 4 and 5 |
| 16 | Reconciliation tool | 8 and 9 |
| 21 | Market database | 12 and 13 |
| 24 | Risk report | 16 and 17 |
| 29 | Strategy backtester | 20 and 21 |
| 36 | Exchange simulator | 25 and 26 |

The weeks assume about 5 hours a week over six months. The home page recommends a project once the days before it are finished. It can be skipped.

Left out on purpose: web frameworks, GUI programming, packaging, metaclasses, decorators beyond recognising one, async, and machine learning.

## Features

### Version 1

- Day map, slides, quiz, problems, project and sheet, as above.
- Real Python in the browser, including NumPy, pandas and SQLite. Nothing to install.
- Error messages with a plain-English explanation next to Python's own.
- Review queue: flashcards for the phone, repeat problems for the laptop.
- Mock tests: timed, unseen problems, results only at the end.
- "Say it out loud" interview questions after each project, with a model answer.
- "Ask about this" on every slide, quiz answer and problem. You type a question or pick a common one, and it opens a Claude chat that already contains the slide or problem, your code and the error. It asks for hints and explanations, not the finished answer.
- Progress sync through a secret GitHub Gist, plus a backup file.
- Works on a laptop and an iPhone, in light and dark mode.

### Later

- Longer mock tests modelled on specific hedge fund assessments.
- Offline use.

### Not planned

- User accounts, a server, or anything that costs money.
- A chat box built into the page. It would need a paid API key, so questions open in Claude under an existing subscription instead.

## Technical decisions

| Decision | Why | Cost of the choice |
| --- | --- | --- |
| Static site on GitHub Pages | Free, no server to maintain | No private server-side storage |
| Pyodide (Python compiled for the browser) | Real Python and pandas on any device | First run downloads several megabytes. pandas days download more |
| Plain JavaScript, no framework or build step | Any file can be opened, read and changed | More hand-written code |
| Lessons are Markdown files in `content/` | Lessons can be edited without touching the app | Needs its own small parser |
| Sync through a secret Gist | Free, uses an existing GitHub account | One access token pasted per device. Secret Gists are unlisted, not encrypted: anyone with the link can read them |

The token is kept only in that browser's storage and is sent only to GitHub. It needs permission for Gists and nothing else.

When two devices both have changes, they are merged item by item: the most recent change wins, and a solved problem never becomes unsolved.

## Quality bar for lessons

An automated check runs every lesson before release:

- Every reference solution passes its own tests, and every blank starter fails them.
- Every code sample on a slide runs.
- Every quiz question has exactly one right answer and an explanation.

## Open questions

- Is one project per day the right size, or should some days be split?
- Which assessment format matters most (HackerRank, CodeSignal, live pairing)? That decides how the longer mock tests are built.
