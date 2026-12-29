---
summary: Split, summarise and combine. The most tested pandas skill there is.
video: txMdrV1Ut64 | Python Pandas Tutorial (Part 8): Grouping and Aggregating - Analyzing and Exploring Your Data
---
## setup
```python
import numpy as np
import pandas as pd
pnl = pd.DataFrame({
    "date": ["03-02", "03-02", "03-02", "03-03", "03-03", "03-03", "03-04", "03-04"],
    "desk": ["Rates", "Credit", "Equity", "Rates", "Credit", "Equity", "Rates", "Equity"],
    "region": ["US", "US", "EU", "US", "EU", "EU", "US", "US"],
    "pnl": [120, -40, 75, -200, 60, 25, 90, -10],
})
```
## slide: Split, summarise, combine
`groupby` splits the rows by a key, runs a calculation on each group, and puts the results back together. Read it as "**for each** desk, add up pnl".

The group key becomes the **index** of the result. Use `reset_index()`, or `as_index=False`, to keep it as a column.

```python
print(pnl.groupby("desk")["pnl"].sum())
print(pnl.groupby("desk", as_index=False)["pnl"].sum())
```

## slide: Several summaries at once
Named aggregation is the clearest form: `new_name=("column", "function")`.

`size` counts rows, and `count` counts values that aren't missing. A `lambda` works too, but the built-in names are much faster.

```python
out = pnl.groupby("desk").agg(
    total=("pnl", "sum"),
    worst=("pnl", "min"),
    days=("pnl", "size"),
    hit_rate=("pnl", lambda s: (s > 0).mean()),
)
print(out.sort_values("total", ascending=False))
```

## slide: Transform keeps every row
`agg` gives **one row per group**. `transform` gives **one value per original row**, so the result lines up with the table. Use it for "share of the group total" or "difference from the group average".

Interviewers ask about this difference often.

```python
total = pnl.groupby("date")["pnl"].transform("sum")
print(pnl.assign(day_total=total, vs_day=pnl["pnl"] - total))
```

## slide: Top rows in each group
Sort first, then take `head(n)` of each group. This is the pandas answer to the common question "the top two per category".

`cumsum` and `rank` also work within groups.

```python
ranked = pnl.sort_values("pnl", ascending=False)
print(ranked.groupby("desk").head(1))
print(pnl.assign(running=pnl.groupby("desk")["pnl"].cumsum()))
```

## slide: Pivot into a grid
`pivot_table` turns long data into a grid, with one key down the side, another across the top, and a summary in each cell. The default is the **mean**, so say `aggfunc="sum"` when you want totals.

`melt` goes the other way, from a grid to long rows.

```python
grid = pnl.pivot_table(index="date", columns="desk", values="pnl", aggfunc="sum", fill_value=0)
print(grid)
print(grid.sum())
print(grid.reset_index().melt(id_vars="date", value_name="pnl").head(3))
```

## quiz: You want each trade's share of its desk's total, one value per trade. What do you use?
- [ ] `groupby("desk")["v"].sum()`
- [x] `groupby("desk")["v"].transform("sum")`
- [ ] `groupby("desk")["v"].size()`
> `transform` returns one value per original row, so you can divide the column by it.

## quiz: What does `pivot_table` do when you don't give it `aggfunc`?
- [ ] Adds
- [x] Averages
- [ ] Counts
- [ ] Takes the first value
> The default is the mean, which gives a wrong total without any warning.

## quiz: How do `size` and `count` differ in a groupby?
- [x] `size` counts all rows, and `count` skips missing values
- [ ] They are the same
- [ ] `count` counts all rows, and `size` skips missing values
> If they differ, that group has missing values.

## quiz: After `t = df.groupby("desk")["pnl"].sum()`, why does `t["desk"]` fail?
- [x] `desk` is now the index, not a column
- [ ] `sum` removed the desks
- [ ] `t` is a list
> Use `reset_index()`, or pass `as_index=False`.

## problem desk-summary | Desk summary
Write `summary(df)` that returns a table with one row per desk and the columns `desk`, `total`, `average` (rounded to 2 decimals) and `losing_days` (the number of rows with negative pnl). Sort by total, highest first, and number the index from 0.
```python starter
def summary(df):
    pass
```
```python tests
s = summary(pnl)
list(s.columns) ==> ["desk", "total", "average", "losing_days"]
s["desk"].tolist() ==> ["Equity", "Credit", "Rates"]
s["total"].tolist() ==> [90, 20, 10]
s["average"].tolist() ==> [30.0, 10.0, 3.33]
s["losing_days"].tolist() ==> [1, 1, 1]
s.index.tolist() ==> [0, 1, 2]
```
```python solution
def summary(df):
    out = (
        df.assign(loss=df["pnl"] < 0)
        .groupby("desk", as_index=False)
        .agg(total=("pnl", "sum"), average=("pnl", "mean"), losing_days=("loss", "sum"))
        .sort_values("total", ascending=False)
        .reset_index(drop=True)
    )
    return out.round({"average": 2})
```
> hint: Named aggregation: `.agg(total=("pnl", "sum"), ...)`.
> hint: To count losses, add a True/False column first and sum it.

## problem top-per-group | Top contributors
Write `top_two(df)` that returns a dictionary from each desk to a list of its two best pnl values, highest first. A desk with one row gives a list of one.
```python starter
def top_two(df):
    pass
```
```python tests
top_two(pnl) ==> {"Rates": [120, 90], "Credit": [60, -40], "Equity": [75, 25]}
top_two(pnl.head(1)) ==> {"Rates": [120]}
```
```python solution
def top_two(df):
    best = df.sort_values("pnl", ascending=False).groupby("desk").head(2)
    return {desk: rows["pnl"].tolist() for desk, rows in best.groupby("desk")}
```
> hint: Sort by pnl, then `groupby("desk").head(2)` keeps two rows per desk.
> hint: Looping over a groupby gives pairs of (name, table for that group).

## project pnl-report | Daily P&L report
Write `pnl_report(df)` that returns a grid with one row per date in order:

- one column per desk, holding its total pnl for that date, with 0 where it had none
- `total`: the sum across desks
- `cumulative`: the running total over dates
- `driver`: the name of the desk with the **largest absolute** pnl that day

Desk columns are in alphabetical order, followed by `total`, `cumulative` and `driver`.
```python starter
def pnl_report(df):
    pass
```
```python tests
r = pnl_report(pnl)
list(r.columns) ==> ["Credit", "Equity", "Rates", "total", "cumulative", "driver"]
r.index.tolist() ==> ["03-02", "03-03", "03-04"]
r["total"].tolist() ==> [155, -115, 80]
r["cumulative"].tolist() ==> [155, 40, 120]
r["driver"].tolist() ==> ["Rates", "Rates", "Rates"]
r["Credit"].tolist() ==> [-40, 60, 0]
extra = pd.DataFrame({"date": ["b", "a", "a"], "desk": ["X", "Y", "Y"], "region": ["", "", ""], "pnl": [5, -4, -3]})
pnl_report(extra)["driver"].tolist() ==> ["Y", "X"]
pnl_report(extra)["Y"].tolist() ==> [-7, 0]
```
```python solution
def pnl_report(df):
    grid = df.pivot_table(index="date", columns="desk", values="pnl", aggfunc="sum", fill_value=0)
    out = grid.copy()
    out["total"] = grid.sum(axis=1)
    out["cumulative"] = out["total"].cumsum()
    out["driver"] = grid.abs().idxmax(axis=1)
    return out
```
> hint: Start with `pivot_table`, using `aggfunc="sum"` and `fill_value=0`.
> hint: Keep the desk grid in its own variable, so `total` doesn't get included in the next calculation.
> hint: `grid.abs().idxmax(axis=1)` gives the name of the column with the largest value in each row.
> talk: How do you check that a pivot didn't lose anything? :: Compare the grand total of the grid with the sum of the original column. Rows with a missing key are dropped silently, and this check catches that.
> talk: When would you keep data long and not pivoted? :: For storage, joins and more grouping. Long data takes new desks without new columns. Pivot at the end, for people to read.

## cards
- How do `agg` and `transform` differ? :: `agg` gives one row per group. `transform` gives one value per original row.
- How do you get the top n rows in each group? :: `df.sort_values(...).groupby("g").head(n)`
- What is the default `aggfunc` of `pivot_table`? :: The mean
- Write a named aggregation for a total. :: `df.groupby("desk").agg(total=("pnl", "sum"))`
- What happens to rows with a missing group key? :: They are dropped silently. Pass `dropna=False` to keep them.

## sheet
| Task | Code |
| --- | --- |
| Total by group | `df.groupby("g", as_index=False)["x"].sum()` |
| Several summaries | `.agg(total=("x", "sum"), n=("x", "size"))` |
| Share of group | `df.x / df.groupby("g")["x"].transform("sum")` |
| Top n per group | `df.sort_values("x", ascending=False).groupby("g").head(n)` |
| Running total | `df.groupby("g")["x"].cumsum()` |
| Grid | `df.pivot_table(index=, columns=, values=, aggfunc="sum", fill_value=0)` |
| Grid to long | `df.melt(id_vars="date")` |
| Column of the row's maximum | `df.idxmax(axis=1)` |

- The group key becomes the index unless you say `as_index=False`.
- After every group or pivot, check the grand total against the source.
