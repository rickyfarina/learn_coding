---
title: Set up your laptop
summary: Python, an editor and Git on your own machine. You do this once, right before the first project.
weeks: 4
hours: 1 to 2
---
## brief
So far, Python has run inside this website. For real projects you need it on your own computer, along with an **editor** to write in and **Git** to save versions of your work.

Every coding job assumes you know these three, and most courses skip them. Type the commands below in a terminal: **PowerShell** on Windows, **Terminal** on a Mac.

## stage: Install Python
Download it from [python.org](https://www.python.org/downloads/) and run the installer with its default options. If a Windows installer offers to add Python to PATH, say yes. That lets the terminal find it.

Open a **new** terminal and check it.

Windows:
```bash
py --version
```
Mac:
```bash
python3 --version
```

**Done when** you see `Python 3.` followed by a number of 12 or more.

## stage: Install the editor
Install [Visual Studio Code](https://code.visualstudio.com/), which is free. Open its Extensions tab, search for **Python** and install the one by Microsoft.

**Done when** you can create `hello.py` with `print("hello")`, and the Run button at the top right prints it.

## stage: Install Git and connect GitHub
On Windows, install [Git](https://git-scm.com/downloads) with the default options. On a Mac, run `git --version` and accept the offer to install it.

Tell Git who you are. This name and email are **visible in every public repo**, so use the private address that GitHub gives you under Settings, then Emails:

```bash
git config --global user.name "Your Name"
```
```bash
git config --global user.email "12345678+yourname@users.noreply.github.com"
```

**Done when** `git config --global user.name` prints your name.

## stage: Make a practice repo
On GitHub, create a new repository named `practice`. Tick the box to add a README. In VS Code, open the Command Palette (`Ctrl+Shift+P`, or `Cmd+Shift+P` on a Mac), choose **Git: Clone** and pick the repo.

Add your `hello.py`, then save a version and upload it:

```bash
git add hello.py
```
```bash
git commit -m "Add hello"
```
```bash
git push
```

`add` picks what goes into the version, `commit` saves it on your laptop, and `push` sends it to GitHub.

**Done when** `hello.py` shows up on the repo's GitHub page.

## stage: Use a virtual environment
Each project gets its own folder of installed packages, called a **virtual environment**. Then one project's packages can't break another's.

In the project folder on Windows:
```bash
py -m venv .venv
```
```bash
.venv\Scripts\Activate.ps1
```
On a Mac:
```bash
python3 -m venv .venv
```
```bash
source .venv/bin/activate
```

If PowerShell says that running scripts is disabled, allow it for your own user, then try again:
```bash
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

With the environment active, install pytest and save the list of packages:
```bash
python -m pip install pytest
```
```bash
python -m pip freeze > requirements.txt
```

Last, create a file named `.gitignore` with these lines, so Git leaves those files out:
```text
.venv/
__pycache__/
*.db
```

**Done when** your terminal line starts with `(.venv)` and `python -m pytest` says that it found no tests.

## talk
- What is a virtual environment for? :: It gives each project its own packages and versions, so updating one project can't break another. `requirements.txt` lets someone else install the same set.
- What is the difference between a commit and a push? :: A commit saves a version on my machine. A push uploads my commits to the shared copy.
