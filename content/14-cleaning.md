---
summary: Fix types, handle missing values and remove duplicates without hiding problems.
video: KdmPHEnPJPs | Python Pandas Tutorial (Part 9): Cleaning Data - Casting Datatypes and Handling Missing Values
---
## setup
```python
import io
import numpy as np
import pandas as pd
RAW = """date,ticker,qty,price
2026-03-02,aapl,"1,000",187.5
2026-03-02, MSFT ,50,n/a
2026-03-03,AAPL,-200,188.1
2026-03-03,AAPL,-200,188.1
03/04/2026,tsla,ten,250
2026-03-04,MSFT,75,411
"""
raw = pd.read_csv(io.StringIO(RAW))
```
## slide: Look for damage first
Real files arrive with text in number columns, blanks, repeats and mixed formats. Count the problems **before** fixing them, so you can report what you changed.

Today's slides share a small broken file called `raw`. pandas already read `n/a` as missing, but `qty` is text because of `1,000` and `ten`.

```python
print(raw)
print(raw.dtypes)
print(raw.isna().sum())
print("repeated rows:", raw.duplicated().sum())
```

## slide: Turn text into numbers and dates
`pd.to_numeric(..., errors="coerce")` turns anything unreadable into `NaN`, the marker for missing. Then look at **what** failed. Coercing without looking hides bad data.

`pd.to_datetime` does the same for dates. Give it a `format`. Otherwise it may guess wrong between day and month.

```python
qty = pd.to_numeric(raw["qty"].str.replace(",", ""), errors="coerce")
print(qty.tolist())
print("could not read:", raw.loc[qty.isna(), "qty"].tolist())
dates = pd.to_datetime(raw["date"], format="%Y-%m-%d", errors="coerce")
print("could not read:", raw.loc[dates.isna(), "date"].tolist())
```

## slide: Clean a text column
`.str` applies string methods to a whole column. Spaces and mixed case silently split one ticker into several groups, so **normalise keys before you group or join**.

```python
print(raw["ticker"].nunique())
clean = raw["ticker"].str.strip().str.upper()
print(clean.nunique(), clean.unique().tolist())
print(clean.str.startswith("A").tolist())
```

## slide: Decide what missing means
- `dropna(subset=["price"])` removes rows with no price.
- `fillna(0)` suits a missing **quantity traded**. It is terrible for a missing price.
- `ffill()` carries the last value forward. That is normal for prices, but only **within one ticker**, and with a limit.

`NaN` is never equal to anything, itself included. Test with `isna()`. Sums and means skip it silently.

```python
px = pd.DataFrame({"t": ["A", "A", "B", "B"], "p": [10, np.nan, np.nan, 5]})
print(px["p"].ffill().tolist())                  # wrong: A's price leaks into B
print(px.groupby("t")["p"].ffill().tolist())     # right
print(np.nan == np.nan, px["p"].mean())
```

## slide: Remove duplicates on purpose
`drop_duplicates()` removes rows that match in **every** column. With `subset`, only those columns are compared, and `keep="last"` keeps the latest version.

Ask first whether repeats are errors. Two identical trades on one day can both be real. A trade id settles it.

```python
print(len(raw), len(raw.drop_duplicates()))
v = pd.DataFrame({"id": [1, 2, 1], "status": ["new", "new", "fixed"]})
print(v.drop_duplicates(subset="id", keep="last"))
```

## quiz: What does `pd.to_numeric(s, errors="coerce")` do with `"ten"`?
- [ ] Raises an error
- [x] Turns it into NaN
- [ ] Turns it into 10
- [ ] Leaves the text as it is
> Coerce means "force": anything unreadable becomes missing. Count those values afterwards.

## quiz: How do you find rows where `price` is missing?
- [ ] `df[df["price"] == np.nan]`
- [x] `df[df["price"].isna()]`
- [ ] `df[df["price"] is None]`
> NaN isn't equal to anything, not even itself, so `==` never matches.

## quiz: A price table has rows for many tickers. What is the danger in `df["price"].ffill()`?
- [x] One ticker's last price can fill the next ticker's gap
- [ ] It fills with zeros
- [ ] It changes the row order
> Group by ticker first: `df.groupby("ticker")["price"].ffill()`.

## quiz: `s` holds 10, NaN and 20. What is `s.mean()`?
- [ ] NaN
- [ ] 10
- [x] 15
> pandas skips missing values. Check how many there are, because the mean won't tell you.

## problem to-number | Clean a number column
Write `clean_numbers(s)`. `s` is a Series of text. Remove commas, `$` signs and spaces, treat brackets as negative, and turn anything unreadable into NaN. Return a Series of floats.
```python starter
import pandas as pd

def clean_numbers(s):
    pass
```
```python tests
clean_numbers(pd.Series(["1,250.5", " $30 ", "(75)", "-4"])).tolist() ==> [1250.5, 30.0, -75.0, -4.0]
clean_numbers(pd.Series(["abc", "7"])).tolist() ==> [float("nan"), 7.0]
clean_numbers(pd.Series(["(1,000.25)"])).tolist() ==> [-1000.25]
```
```python solution
import pandas as pd

def clean_numbers(s):
    text = s.str.replace(r"[,$\s]", "", regex=True)
    text = text.str.replace(r"^\((.*)\)$", r"-\1", regex=True)
    return pd.to_numeric(text, errors="coerce").astype(float)
```
> hint: `.str.replace(",", "")` can be repeated once for each character you want gone.
> hint: For brackets you can swap `"("` for `"-"` and `")"` for nothing. The model solution uses a regular expression, which is stricter.

## problem fill-gaps | Fill short price gaps
Write `fill_prices(px, limit)`. `px` has the columns `date`, `ticker` and `price`, in any order. Return a new table sorted by ticker and date, with the index numbered from 0, where gaps are filled from the last known price **of the same ticker**, for at most `limit` rows in a row.
```python starter
def fill_prices(px, limit):
    pass
```
```python tests
px = pd.DataFrame({"date": ["d2", "d1", "d3", "d1", "d2", "d4"], "ticker": ["A", "A", "A", "B", "B", "A"], "price": [np.nan, 10.0, np.nan, np.nan, 5.0, np.nan]})
fill_prices(px, 2)["price"].tolist() ==> [10.0, 10.0, 10.0, float("nan"), float("nan"), 5.0]
fill_prices(px, 1)["price"].tolist() ==> [10.0, 10.0, float("nan"), float("nan"), float("nan"), 5.0]
fill_prices(px, 1)["ticker"].tolist() ==> ["A", "A", "A", "A", "B", "B"]
fill_prices(px, 1).index.tolist() ==> [0, 1, 2, 3, 4, 5]
int(px["price"].isna().sum()) ==> 4
```
```python solution
def fill_prices(px, limit):
    out = px.sort_values(["ticker", "date"]).reset_index(drop=True)
    out["price"] = out.groupby("ticker")["price"].ffill(limit=limit)
    return out
```
> hint: Sort first. "The last known price" only makes sense when dates are in order.
> hint: `groupby("ticker")["price"].ffill(limit=limit)` keeps tickers apart.

## project clean-file | Clean the trade file
Write `clean_trades(raw)` that returns a tuple `(clean, report)`.

Apply these steps **in order**:

1. Normalise `ticker`: strip spaces and uppercase
2. Drop rows that are repeated in every column
3. Convert `date` (accept only `YYYY-MM-DD`), `qty` (may have commas) and `price`. Anything unreadable becomes missing.
4. Drop rows where any of the three is missing

`clean` has `qty` as integers, is sorted by date and then ticker, and has its index numbered from 0.

`report` is a dictionary with `"rows_in"`, `"duplicates"`, `"bad_date"`, `"bad_qty"`, `"bad_price"` and `"rows_out"`. Count the bad values after removing duplicates. One row can count in several places.
```python starter
import pandas as pd

def clean_trades(raw):
    pass
```
```python tests
clean, report = clean_trades(raw)
report ==> {"rows_in": 6, "duplicates": 1, "bad_date": 1, "bad_qty": 1, "bad_price": 1, "rows_out": 3}
clean["ticker"].tolist() ==> ["AAPL", "AAPL", "MSFT"]
clean["qty"].tolist() ==> [1000, -200, 75]
str(clean["qty"].dtype) ==> "int64"
clean["date"].dt.strftime("%d %b").tolist() ==> ["02 Mar", "03 Mar", "04 Mar"]
clean.index.tolist() ==> [0, 1, 2]
raw["ticker"].tolist()[1] ==> " MSFT "
```
```python solution
import pandas as pd

def clean_trades(raw):
    df = raw.assign(ticker=raw["ticker"].str.strip().str.upper())
    unique = df.drop_duplicates()
    out = unique.assign(
        date=pd.to_datetime(unique["date"], format="%Y-%m-%d", errors="coerce"),
        qty=pd.to_numeric(unique["qty"].astype(str).str.replace(",", ""), errors="coerce"),
        price=pd.to_numeric(unique["price"], errors="coerce"),
    )
    bad = out[["date", "qty", "price"]].isna()
    clean = (
        out[~bad.any(axis=1)]
        .astype({"qty": "int64"})
        .sort_values(["date", "ticker"])
        .reset_index(drop=True)
    )
    report = {
        "rows_in": len(raw),
        "duplicates": len(raw) - len(unique),
        "bad_date": int(bad["date"].sum()),
        "bad_qty": int(bad["qty"].sum()),
        "bad_price": int(bad["price"].sum()),
        "rows_out": len(clean),
    }
    return clean, report
```
> hint: Convert all three columns with `errors="coerce"`, then build one True/False table with `.isna()`.
> hint: `bad.any(axis=1)` marks each row with at least one problem. `~` flips it.
> hint: A column containing NaN can't be integer. Convert `qty` after dropping the bad rows.
> talk: Why return a report as well as the clean data? :: Dropping rows changes the risk numbers. Whoever uses them needs to know that, for example, 5% of trades were removed, and which source to chase.
> talk: Why normalise tickers before removing duplicates? :: Otherwise `aapl` and `AAPL` look different, and a real duplicate survives.

## cards
- How do you turn a messy column into numbers, marking the failures? :: `pd.to_numeric(s, errors="coerce")`, then check `isna()`
- Why does `s == np.nan` never match? :: NaN isn't equal to anything, itself included. Use `isna()`.
- How do you forward-fill prices safely? :: Sort, then `df.groupby("ticker")["price"].ffill(limit=n)`
- How do you keep the latest version of each id? :: `df.drop_duplicates(subset="id", keep="last")`, after sorting by time
- When is `fillna(0)` dangerous? :: For prices and returns. A missing value isn't a zero.

## sheet
| Task | Code |
| --- | --- |
| Count missing | `df.isna().sum()` |
| Text to number | `pd.to_numeric(s, errors="coerce")` |
| Text to date | `pd.to_datetime(s, format="%Y-%m-%d", errors="coerce")` |
| Normalise a key | `s.str.strip().str.upper()` |
| Drop if missing | `df.dropna(subset=["price"])` |
| Carry forward | `df.groupby("t")["p"].ffill(limit=3)` |
| Repeats | `df.duplicated().sum()`, `df.drop_duplicates(subset="id", keep="last")` |

**Order that works:** look, normalise keys, remove duplicates, convert types, count failures, decide on missing values, report.

- Never coerce without counting what failed.
- `sum` and `mean` skip NaN without telling you.
