---
summary: Move from one script to a real program: files on disk, code split into modules, and tests that catch mistakes.
---
## setup
```python
import os, sys, tempfile
os.chdir(tempfile.mkdtemp())
sys.path.insert(0, os.getcwd())
```
## slide: Read and write files
`with open(...)` opens a file and **closes it for you**, even if an error happens halfway. The mode is `"r"` to read, `"w"` to write and `"a"` to add to the end. Careful: `"w"` wipes the file first.

Always give `encoding="utf-8"`. Windows may otherwise pick another one, and names with accents break.

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("Bought 100 AAPL\n")
    f.write("Sold 50 MSFT\n")

with open("notes.txt", encoding="utf-8") as f:
    for number, line in enumerate(f, 1):
        print(number, line.strip())
```

## slide: Use the csv module
Splitting on commas breaks as soon as a field contains one, as in `"Smith, Lee"`. The `csv` module handles that.

`DictReader` gives one dictionary per row. **Every value is text**, so convert numbers yourself. Open CSV files with `newline=""`, or Windows adds blank lines when you write.

```python
import csv
rows = [{"trader": "Smith, Lee", "qty": 100}, {"trader": "Kim", "qty": -40}]
with open("t.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["trader", "qty"])
    w.writeheader()
    w.writerows(rows)

with open("t.csv", newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        print(row, int(row["qty"]) * 2)
```

## slide: One job per file
A module is just a `.py` file. `import` runs it once and gives you its names.

Split by **job**: one file reads data, one calculates, one prints. Keep the calculating part free of files and printing. Then you can test it with plain values and reuse it anywhere.

```python
from pathlib import Path
Path("fees.py").write_text('''
RATE = 0.001
def fee(value):
    return abs(value) * RATE
''')

import fees
from fees import fee
print(fees.RATE, fee(-20_000))
```

## slide: Code that runs only when asked
Importing a file runs **everything** at its top level. If your file also prints a report, every import prints the report.

Put the action in `main()` and call it under this check. `__name__` is `"__main__"` only in the file you started.

```python
from pathlib import Path
Path("report.py").write_text('''
def total(xs):
    return sum(xs)

def main():
    print("report:", total([1, 2, 3]))

if __name__ == "__main__":
    main()
''')

import report                 # prints nothing
print(report.total([5, 5]))
```

## slide: Tests are small functions
A test calls your code with an input whose answer you **worked out yourself**, and uses `assert` to check it. The tool `pytest` finds every function named `test_...` and runs them all.

Test the normal case, the edges (empty, zero, one item) and the inputs that should be refused.

```python
def average_price(fills):
    qty = sum(q for q, _ in fills)
    return sum(q * p for q, p in fills) / qty if qty else None

def test_weighted():
    assert average_price([(100, 10), (300, 20)]) == 17.5

def test_no_fills():
    assert average_price([]) is None

for test in (test_weighted, test_no_fills):
    test()
    print(test.__name__, "passed")
```

## slide: Find a bug on purpose
Don't change lines at random. Work through it:

1. **Repeat it.** Find an input that fails every time.
2. **Shrink it.** Remove rows until the smallest failing input is left.
3. **Look.** Print the values halfway, or put `breakpoint()` in the code. Which is the first wrong one?
4. **Fix it, and keep the small input as a test**, so the bug can't come back.

```python
def running(xs, out=[]):          # can you see it?
    total = 0
    for x in xs:
        total += x
        out.append(total)
    return out
print(running([1, 2]))
print(running([5]))               # expected [5]
```

## quiz: Why use `with open(...)`?
- [ ] It makes reading faster
- [x] It closes the file even if an error happens
- [ ] It creates the file if it's missing
> An open file can stay locked, or lose what you wrote. `with` always closes it.

## quiz: `DictReader` reads a row with qty 100. What is `row["qty"]`?
- [ ] `100`
- [x] `"100"`
- [ ] `100.0`
> A CSV file holds only text. Converting is your job.

## quiz: What does `if __name__ == "__main__":` do?
- [x] Runs the block only when this file is started directly
- [ ] Runs the block first, before the imports
- [ ] Marks the function called `main` as private
> When another file imports this one, the block is skipped.

## quiz: You fixed a bug. What should happen to the input that showed it?
- [ ] Delete it
- [x] Turn it into a test
- [ ] Add a comment about it
> A test fails if the bug returns. A comment doesn't.

## problem save-load | Save and load positions
Write `save(path, positions)`, which writes a dictionary such as `{"AAPL": 100}` to a CSV file with the header `ticker,qty`, sorted by ticker. Write `load(path)`, which reads it back into the same dictionary with whole-number quantities.
```python starter
import csv

def save(path, positions):
    pass

def load(path):
    pass
```
```python tests
save("p.csv", {"MSFT": -5, "AAPL": 100})
load("p.csv") ==> {"AAPL": 100, "MSFT": -5}
open("p.csv").read().split() ==> ["ticker,qty", "AAPL,100", "MSFT,-5"]
save("p.csv", {})
load("p.csv") ==> {}
save("q.csv", {"BRK, B": 3})
load("q.csv") ==> {"BRK, B": 3}
```
```python solution
import csv

def save(path, positions):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["ticker", "qty"])
        w.writerows(sorted(positions.items()))

def load(path):
    with open(path, newline="", encoding="utf-8") as f:
        return {row["ticker"]: int(row["qty"]) for row in csv.DictReader(f)}
```
> hint: `csv.writer` has `writerow` for one row and `writerows` for many. `positions.items()` already gives pairs.

## problem split-rows | Keep the good rows, report the bad
Write `read_trades(path)` for a CSV file with the columns `id,ticker,qty,price`. Return a tuple `(trades, problems)`:

- `trades`: a list of `(id, ticker, qty, price)` with `qty` as an int and `price` as a float
- `problems`: a list of the **line numbers** in the file that couldn't be used. The header is line 1.

A row is bad if `qty` or `price` isn't a number, the price isn't above 0, or the ticker is blank.
```python starter
import csv

def read_trades(path):
    pass
```
```python tests
_ = open("a.csv", "w").write("id,ticker,qty,price\n1,AAPL,100,187.5\n2,MSFT,ten,410\n3,,5,10\n4,F,-20,12\n5,GM,5,0\n")
read_trades("a.csv") ==> ([("1", "AAPL", 100, 187.5), ("4", "F", -20, 12.0)], [3, 4, 6])
_ = open("b.csv", "w").write("id,ticker,qty,price\n")
read_trades("b.csv") ==> ([], [])
```
```python solution
import csv

def read_trades(path):
    trades, problems = [], []
    with open(path, newline="", encoding="utf-8") as f:
        for line, row in enumerate(csv.DictReader(f), 2):
            try:
                qty, price = int(row["qty"]), float(row["price"])
            except ValueError:
                problems.append(line)
                continue
            if price <= 0 or not row["ticker"].strip():
                problems.append(line)
            else:
                trades.append((row["id"], row["ticker"], qty, price))
    return trades, problems
```
> hint: `enumerate(reader, 2)` counts from 2, because the header is line 1.
> hint: Put only the two conversions in the `try`, so that it can't hide other mistakes.

## project write-tests | Write the tests
This time the code is written for you, and your job is to **catch the broken versions**. A broker's fee follows these rules:

- `fee(qty, price)` is 0.1% of the trade's value.
- It is at least 1 and at most 50.
- A sell has a negative `qty` and pays the same as a buy.
- A `qty` of 0 costs 0.

Write `check(fee)`. It gets a fee **function** and returns `True` if the function follows every rule for the inputs you try, and `False` otherwise. If the function raises an error, that also counts as `False`.

The tests hand your `check` one correct version and six broken ones.
```python starter
def check(fee):
    # Example: fee(100, 100) should be 10
    pass
```
```python tests
def good(q, p): return 0 if q == 0 else min(max(abs(q) * p * 0.001, 1), 50)
def no_minimum(q, p): return min(abs(q) * p * 0.001, 50)
def no_maximum(q, p): return 0 if q == 0 else max(abs(q) * p * 0.001, 1)
def wrong_rate(q, p): return 0 if q == 0 else min(max(abs(q) * p * 0.01, 1), 50)
def sells_cheap(q, p): return 0 if q == 0 else min(max(q * p * 0.001, 1), 50)
def zero_pays(q, p): return min(max(abs(q) * p * 0.001, 1), 50)
def crashes(q, p): return 0 if q == 0 else min(max(abs(q) * p * 0.001, 1), 50) / (0 if q < 0 else 1)
check(good) ==> True
check(no_minimum) ==> False
check(no_maximum) ==> False
check(wrong_rate) ==> False
check(sells_cheap) ==> False
check(zero_pays) ==> False
check(crashes) ==> False
```
```python solution
import math

CASES = [               # qty, price, the fee worked out by hand
    (100, 100, 10),     # normal
    (-100, 100, 10),    # a sell pays the same
    (1, 10, 1),         # below the minimum
    (10_000, 100, 50),  # above the maximum
    (0, 100, 0),        # nothing traded
]

def check(fee):
    for qty, price, expected in CASES:
        try:
            if not math.isclose(fee(qty, price), expected, abs_tol=1e-9):
                return False
        except Exception:
            return False
    return True
```
> hint: Use one case per rule. Which input would show that the minimum is missing?
> hint: A table of `(qty, price, expected)` with one loop is easier to extend than many `if` lines.
> hint: Compare floats with `math.isclose`, not `==`.
> talk: How do you choose what to test? :: One case for each rule, plus both sides of every limit. I also test zero, negative and empty inputs, because that's where most mistakes are.
> talk: Can passing tests prove that the code is right? :: No. They only show that it works for the inputs I tried. Good cases make mistakes unlikely to stay hidden.

## cards
- Why open files with `with`? :: The file is closed even if an error happens
- What type is every value from `csv.DictReader`? :: Text. Convert numbers and dates yourself.
- What does `if __name__ == "__main__":` prevent? :: The file's main action running when another file imports it
- What are the four steps for finding a bug? :: Repeat it, shrink the input, find the first wrong value, then fix it and keep a test
- Which inputs should every test set include? :: A normal case, the edges (empty, zero, one item) and inputs that should be refused

## sheet
```python
with open("t.csv", newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))

with open("out.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["ticker", "qty"])
    w.writeheader()
    w.writerows(rows)
```

A layout that works for most small projects:

```text
ledger/
  README.md        what it does and how to run it
  loader.py        reads files, reports bad rows
  positions.py     calculates, no files or printing
  main.py          connects the parts, prints
  test_positions.py
  data/
```

- Run a program: `python main.py`. Run the tests: `python -m pytest`.
- A test: `def test_name(): assert result == expected`.
- `"w"` wipes the file. `"a"` adds to it.
