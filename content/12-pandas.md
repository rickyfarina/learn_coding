---
summary: Load, look, select and calculate. The first ten minutes of every data interview.
video: zmdjNSmRXF4 | Python Pandas Tutorial (Part 2): DataFrame and Series Basics - Selecting Rows and Columns
---
## setup
```python
import numpy as np
import pandas as pd
df = pd.DataFrame({
    "ticker": ["AAPL", "MSFT", "TSLA", "JPM", "XOM"],
    "sector": ["Tech", "Tech", "Autos", "Banks", "Energy"],
    "qty": [100, 50, -80, 200, 0],
    "price": [187.5, 410.0, 250.0, 195.0, 110.0],
})
```
## slide: A table with named columns
A **DataFrame** is a table. Each column is a **Series**: an array with a label, called the index, on each row.

Look at new data before anything else: its shape, its types and a few rows. A number column with a text type means there's a bad value in it.

The slides today share a small table called `df`.

```python
print(df.shape)
print(df.dtypes)
print(df.head(3))
print(df["price"].describe())
```

## slide: Choose columns and rows
- `df["price"]` gives one column. `df[["ticker", "price"]]` gives a smaller table.
- `df[condition]` keeps the rows where the condition is true.
- `.loc[rows, columns]` selects by **label** or condition.
- `.iloc[rows, columns]` selects by **position**.

As in NumPy, use `&` and `|` with brackets. `~` means not, and `isin` checks against a list.

```python
print(df[df["price"] > 190])
print(df.loc[(df["qty"] > 0) & (df["sector"] == "Tech"), ["ticker", "qty"]])
print(df[df["sector"].isin(["Banks", "Energy"])])
print(df.iloc[0, 0], df.iloc[-1]["ticker"])
```

## slide: New columns
Calculate with whole columns. `assign` returns a **new table**, which keeps your input safe and lets steps be chained.

Avoid `df.apply(..., axis=1)` and loops over rows. They run Python once per row and can be hundreds of times slower.

```python
out = df.assign(
    value=df["qty"] * df["price"],
    side=np.where(df["qty"] < 0, "short", "long"),
)
print(out)
```

## slide: Change values safely
Set values with a single `.loc[rows, column] = ...`.

`df[df.qty == 0]["price"] = 1` changes **nothing** in `df`. The first bracket makes a separate table, and the change lands there. This is called chained assignment.

```python
copy = df.copy()
copy.loc[copy["qty"] == 0, "price"] = np.nan
print(copy.tail(2))
print(copy["price"].isna().sum(), "missing")
```

## slide: Sort, count, summarise
`sort_values` orders rows, and `value_counts` counts categories. `nlargest` is a shortcut for the top rows.

After sorting or filtering, rows **keep their old index labels**. `reset_index(drop=True)` numbers them again.

```python
print(df.sort_values(["sector", "price"], ascending=[True, False]))
print(df["sector"].value_counts())
print(df.nlargest(2, "price")["ticker"].tolist())
print((df["qty"] * df["price"]).abs().sum())
```

## quiz: What does `df[["price"]]` give?
- [ ] A Series
- [x] A DataFrame with one column
- [ ] A list of prices
> One pair of brackets gives a Series. A list inside the brackets gives a DataFrame.

## quiz: After `top = df.sort_values("price")`, what does `top.loc[0]` give?
- [ ] The cheapest row
- [x] The row labelled 0, wherever it now sits
- [ ] An error
> `.loc` uses labels, and sorting keeps them. `top.iloc[0]` gives the first row.

## quiz: Which one reliably sets the price to 0 where qty is 0?
- [ ] `df[df["qty"] == 0]["price"] = 0`
- [x] `df.loc[df["qty"] == 0, "price"] = 0`
- [ ] `df["price"][df["qty"] == 0] = 0`
> The other two change a temporary object and leave `df` as it was.

## quiz: A `price` column loads as text (`str` or `object`). What is the likely cause?
- [x] At least one value isn't a clean number
- [ ] The file is too large
- [ ] The prices have decimals
> One "n/a" or "1,250" turns the whole column into text. Day 13 covers the fix.

## problem longs | Long positions
Write `long_book(df)` that returns the tickers with a positive quantity as a list, ordered by market value (`qty * price`), largest first. Don't add columns to the table you were given.
```python starter
def long_book(df):
    pass
```
```python tests
long_book(df) ==> ["JPM", "MSFT", "AAPL"]
long_book(df[df["qty"] <= 0]) ==> []
list(df.columns) ==> ["ticker", "sector", "qty", "price"]
```
```python solution
def long_book(df):
    longs = df[df["qty"] > 0]
    longs = longs.assign(value=longs["qty"] * longs["price"])
    return longs.sort_values("value", ascending=False)["ticker"].tolist()
```
> hint: Filter, add a value column with `assign`, sort, then take the `ticker` column.
> hint: `.tolist()` turns a column into a list.

## problem exposure | Gross and net exposure
**Net** exposure is the sum of market values, where shorts subtract. **Gross** exposure is the sum of their absolute sizes. Write `exposure(df)` that returns the tuple `(gross, net)`.
```python starter
def exposure(df):
    pass
```
```python tests
exposure(df) ==> (98250.0, 58250.0)
exposure(df[df["ticker"] == "TSLA"]) ==> (20000.0, -20000.0)
exposure(df.head(0)) ==> (0, 0)
```
```python solution
def exposure(df):
    value = df["qty"] * df["price"]
    return value.abs().sum(), value.sum()
```
> hint: Work out one Series of market values, and use it twice.

## project risk-flags | Position limit report
Write `flag_positions(df, limit)` that returns a **new table**, leaving `df` unchanged:

- drop positions with a quantity of 0
- `value`: `qty * price`
- `weight`: the absolute value divided by gross exposure, rounded to 4 decimals
- `flag`: `"BREACH"` if the weight is above `limit`, `"WATCH"` if it is above 80% of `limit`, otherwise `"OK"`
- columns in the order `ticker`, `value`, `weight`, `flag`
- sorted by weight, largest first, with the index numbered from 0

Compare the unrounded weight with the limit.
```python starter
import numpy as np
import pandas as pd

def flag_positions(df, limit):
    pass
```
```python tests
r = flag_positions(df, 0.25)
list(r.columns) ==> ["ticker", "value", "weight", "flag"]
r["ticker"].tolist() ==> ["JPM", "MSFT", "TSLA", "AAPL"]
r["weight"].tolist() ==> [0.3969, 0.2087, 0.2036, 0.1908]
r["flag"].tolist() ==> ["BREACH", "WATCH", "WATCH", "OK"]
r["value"].tolist() ==> [39000.0, 20500.0, -20000.0, 18750.0]
r.index.tolist() ==> [0, 1, 2, 3]
list(df.columns) ==> ["ticker", "sector", "qty", "price"]
len(df) ==> 5
```
```python solution
import numpy as np
import pandas as pd

def flag_positions(df, limit):
    out = df[df["qty"] != 0].copy()
    out["value"] = out["qty"] * out["price"]
    weight = out["value"].abs() / out["value"].abs().sum()
    out["flag"] = np.select(
        [weight > limit, weight > 0.8 * limit],   # first match wins
        ["BREACH", "WATCH"],
        default="OK",
    )
    out["weight"] = weight.round(4)
    out = out.sort_values("weight", ascending=False)
    return out[["ticker", "value", "weight", "flag"]].reset_index(drop=True)
```
> hint: Filter first and take a `.copy()`. Then add columns one at a time.
> hint: `np.select([cond1, cond2], [a, b], default=c)` works like if, elif, else for whole columns.
> talk: Why divide by gross exposure and not net? :: Longs and shorts cancel in net exposure, so it can be close to zero and make weights huge or meaningless. Gross reflects how much is really at risk.
> talk: Why take a `.copy()` after filtering? :: It makes clear that this is a separate table, so adding columns can't affect the caller's data.

## cards
- How do `.loc` and `.iloc` differ? :: `.loc` uses labels and conditions. `.iloc` uses positions.
- How do you set values on some rows safely? :: `df.loc[condition, "col"] = value`, in one step
- How do you filter rows by a list of values? :: `df[df["col"].isin([...])]`
- How do gross and net exposure differ? :: Gross sums absolute values. Net lets shorts offset longs.
- What does `np.select` do? :: If, elif, else for whole columns: a list of conditions, a list of results and a default
- What do you look at first in a new table? :: `df.shape`, `df.dtypes`, `df.head()` and `df.isna().sum()`

## sheet
| Task | Code |
| --- | --- |
| First look | `df.shape`, `df.dtypes`, `df.head()` |
| One column, several | `df["a"]`, `df[["a", "b"]]` |
| Filter | `df[(df.a > 0) & (df.b == "x")]` |
| Rows and columns | `df.loc[cond, ["a", "b"]]` |
| By position | `df.iloc[0]`, `df.iloc[-1]` |
| New column | `df.assign(v=df.q * df.p)` |
| Two-way choice | `np.where(cond, a, b)` |
| Many-way choice | `np.select([c1, c2], [a, b], default=c)` |
| Set values | `df.loc[cond, "a"] = 0` |
| Sort | `df.sort_values(["a", "b"], ascending=[True, False])` |
| Number rows again | `df.reset_index(drop=True)` |

- Avoid loops and `apply(axis=1)`. Work with whole columns.
- Never write `df[cond]["a"] = x`.
