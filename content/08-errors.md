---
summary: Catch the right errors, read broken data files, and work with dates.
video: 8sz3NpUJ6bk | Python Error Handling: try, except, finally Explained
---
## slide: Read the error from the bottom
The **last line** names the error and says what went wrong. The lines above show how Python got there, and the lowest one in your own code is usually where to look.

Run this one, which fails on purpose. Then fix it.

```python error
prices = {"AAPL": 187.5}

def value(ticker, qty):
    return prices[ticker] * qty

print(value("MSFT", 10))
```

## slide: Catch only what you expect
Put the risky line in `try`, and name the error you know how to handle.

A bare `except:` also hides typos and real bugs. In risk code, a hidden error means a wrong number that nobody notices.

`else` runs if nothing failed. `finally` always runs.

```python
def to_number(text):
    try:
        return float(text)
    except ValueError:
        return None

print(to_number("12.5"), to_number("n/a"))
```

## slide: Raise your own
When input makes no sense, stop straight away with a message that says **what** was wrong and shows the value. An early failure beats a strange number three steps later.

```python
def set_price(ticker, price):
    if price <= 0:
        raise ValueError(f"{ticker}: price must be positive, got {price}")
    return price

try:
    set_price("AAPL", -3)
except ValueError as e:
    print("Rejected:", e)
```

## slide: Read a CSV the right way
Don't split CSV lines on commas yourself. A field like `"1,250"` in quotes would be cut in half. The `csv` module knows the rules.

`DictReader` gives each row as a dictionary, with **every value as text**.

`with open(...)` closes the file even if an error happens. Here `io.StringIO` stands in for a file.

```python
import csv, io
data = '''ticker,qty,price
AAPL,"1,250",187.50
MSFT,50,410
'''
# with a real file: with open("trades.csv", newline="") as f:
f = io.StringIO(data)
for row in csv.DictReader(f):
    qty = int(row["qty"].replace(",", ""))
    print(row["ticker"], qty * float(row["price"]))
```

## slide: Dates
`strptime` **p**arses text into a date, and `strftime` **f**ormats a date as text. Subtracting two dates gives a `timedelta`, which has `.days`.

`weekday()` gives 0 for Monday through 6 for Sunday.

```python
from datetime import date, datetime, timedelta
trade = datetime.strptime("12/24/2026", "%m/%d/%Y").date()
print(trade, trade.strftime("%A"))
print((date(2027, 1, 15) - trade).days)
print(trade + timedelta(days=2))
print(trade.weekday())
```

## quiz: What is wrong with a bare `except:` that does nothing?
- [ ] It is slower
- [x] It hides every error, including real bugs
- [ ] It only catches `ValueError`
> Typos, missing keys and even Ctrl+C disappear without a trace. Name the error you expect.

## quiz: What does this print?
```python
try:
    x = int("5")
except ValueError:
    print("A")
else:
    print("B")
finally:
    print("C")
```
- [ ] `A` then `C`
- [x] `B` then `C`
- [ ] `C` only
- [ ] `B` only
> Nothing failed, so `else` runs. `finally` always runs.

## quiz: What type is `row["qty"]` when `row` comes from `csv.DictReader`?
- [x] `str`
- [ ] `int`
- [ ] `float`
> A CSV file is only text. Convert numbers yourself.

## quiz: Which one turns the text `"2026-12-24"` into a date?
- [x] `datetime.strptime("2026-12-24", "%Y-%m-%d")`
- [ ] `datetime.strftime("2026-12-24", "%Y-%m-%d")`
- [ ] `date("2026-12-24")`
> `strptime` parses text. `strftime` goes the other way.

## problem parse-amount | Read an accounting number
Reports write numbers in many ways. Write `parse_amount(text)` that handles commas, a `$` sign, surrounding spaces, and brackets that mean **negative**. Return a float, or `None` if it isn't a number.

`"(1,250.50)"` is `-1250.5`.
```python starter
def parse_amount(text):
    pass
```
```python tests
parse_amount("(1,250.50)") ==> -1250.5
parse_amount(" $3,000 ") ==> 3000.0
parse_amount("-12.5") ==> -12.5
parse_amount("n/a") ==> None
parse_amount("") ==> None
parse_amount("($40)") ==> -40.0
```
```python solution
def parse_amount(text):
    text = text.strip().replace(",", "").replace("$", "")
    sign = 1
    if text.startswith("(") and text.endswith(")"):
        sign = -1
        text = text[1:-1]
    try:
        return sign * float(text)
    except ValueError:
        return None
```
> hint: Remove the decoration first, then check for brackets, then convert.
> hint: `float("")` and `float("n/a")` both raise `ValueError`.

## problem settle | Settlement date
US stock trades settle one **business day** after the trade (T+1). Write `settle_date(text, days=1, holidays=())` that takes a date as `"YYYY-MM-DD"` and returns the settlement date in the same format. Skip Saturdays, Sundays, and any dates in `holidays`, which are text in the same format.
```python starter
from datetime import date, datetime, timedelta

def settle_date(text, days=1, holidays=()):
    pass
```
```python tests
settle_date("2026-12-22") ==> "2026-12-23"
settle_date("2026-12-18") ==> "2026-12-21"
settle_date("2026-12-24", holidays=["2026-12-25"]) ==> "2026-12-28"
settle_date("2026-12-22", days=2) ==> "2026-12-24"
settle_date("2026-12-31", holidays=["2027-01-01"]) ==> "2027-01-04"
```
```python solution
from datetime import date, datetime, timedelta

def settle_date(text, days=1, holidays=()):
    day = date.fromisoformat(text)
    while days > 0:
        day += timedelta(days=1)
        if day.weekday() < 5 and day.isoformat() not in holidays:
            days -= 1
    return day.isoformat()
```
> hint: Step forward one calendar day at a time, and count only business days.
> hint: `day.weekday() < 5` means Monday to Friday. `date.fromisoformat` and `.isoformat()` convert this format.

## project trade-file | Load a messy trade file
Write `load_trades(text)`. `text` is a CSV with the columns `id,ticker,qty,price`. Return a tuple `(trades, problems)`.

- `trades`: a list of dictionaries with `id` and `ticker` as text, `qty` as an int and `price` as a float
- `problems`: a list of `(line_number, reason)`, where the header is line 1

Check each row in this order, and report only the first problem:

1. Ticker is blank: `"missing ticker"`
2. Quantity isn't a whole number: `"bad quantity"`
3. Price isn't a number, or isn't above zero: `"bad price"`
4. The id was already used by a **good** row: `"duplicate id"`

Quantities may contain commas. Strip spaces from every field and uppercase the ticker.
```python starter
import csv
import io

def load_trades(text):
    pass
```
```python tests
sample = 'id,ticker,qty,price\n1,aapl,"1,000",187.5\n2,,5,10\n3,MSFT,ten,410\n4,F,10,-2\n1,TSLA,5,250\n5, tsla ,-20,250\n'
good, bad = load_trades(sample)
good ==> [{"id": "1", "ticker": "AAPL", "qty": 1000, "price": 187.5}, {"id": "5", "ticker": "TSLA", "qty": -20, "price": 250.0}]
bad ==> [(3, "missing ticker"), (4, "bad quantity"), (5, "bad price"), (6, "duplicate id")]
load_trades("id,ticker,qty,price\n") ==> ([], [])
load_trades("id,ticker,qty,price\n7,X,1,abc\n7,X,1,2\n") ==> ([{"id": "7", "ticker": "X", "qty": 1, "price": 2.0}], [(2, "bad price")])
```
```python solution
import csv
import io

def check_row(row, used):
    """Return (trade, None) for a good row, or (None, reason)."""
    ticker = row["ticker"].strip().upper()
    if not ticker:
        return None, "missing ticker"
    try:
        qty = int(row["qty"].strip().replace(",", ""))
    except ValueError:
        return None, "bad quantity"
    try:
        price = float(row["price"])
    except ValueError:
        return None, "bad price"
    if not price > 0:
        return None, "bad price"
    trade_id = row["id"].strip()
    if trade_id in used:
        return None, "duplicate id"
    return {"id": trade_id, "ticker": ticker, "qty": qty, "price": price}, None

def load_trades(text):
    trades, problems, used = [], [], set()
    for line, row in enumerate(csv.DictReader(io.StringIO(text)), start=2):
        trade, reason = check_row(row, used)
        if reason:
            problems.append((line, reason))
        else:
            trades.append(trade)
            used.add(trade["id"])
    return trades, problems
```
> hint: `enumerate(csv.DictReader(io.StringIO(text)), start=2)` gives line numbers that match the file.
> hint: Put the checks for one row in their own function. It can return as soon as it finds a problem.
> hint: Keep a set of the ids that belong to good rows.
> talk: Why collect problems and not stop at the first bad row? :: One bad row shouldn't block a day of trades, and whoever fixes the file wants the full list at once. If any bad row makes the result unsafe to use, stopping is the right choice.
> talk: Why does the solution say `if not price > 0` and not `if price <= 0`? :: `float("nan")` is accepted, and every comparison with NaN is false. `price <= 0` would let NaN through, and `not price > 0` rejects it.

## cards
- Which line of a traceback do you read first? :: The last. It names the error and explains it.
- Why avoid a bare `except:`? :: It hides every error, including real bugs. Name the one you expect.
- When do `else` and `finally` run after a `try`? :: `else` runs if nothing failed. `finally` always runs.
- `strptime` or `strftime`: which one reads text into a date? :: `strptime`. P for parse, f for format.
- Why use the `csv` module and not `line.split(",")`? :: Quoted fields can contain commas, such as `"1,250"`.
- What does `date.weekday()` give for a Saturday? :: 5. Monday is 0.

## sheet
```python
try:
    x = float(text)
except ValueError:
    x = None
```

| Task | Code |
| --- | --- |
| Reject bad input | `raise ValueError(f"bad price: {p}")` |
| Read a file | `with open(path, newline="") as f:` |
| Rows as dictionaries | `csv.DictReader(f)`, all values are text |
| Text to date | `datetime.strptime(s, "%m/%d/%Y")` |
| Date to text | `d.strftime("%Y-%m-%d")` |
| ISO dates | `date.fromisoformat(s)`, `d.isoformat()` |
| Days between | `(d2 - d1).days` |
| Is it a weekday? | `d.weekday() < 5` |

- Keep the `try` block small. Catch only errors you can handle.
- NaN fails every comparison. `not x > 0` catches it, and `x <= 0` doesn't.
