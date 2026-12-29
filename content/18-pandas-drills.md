---
summary: The table questions that come up in timed tests: reshaping, streaks, buckets and ranking, built from small steps.
---
## setup
```python
import pandas as pd
import numpy as np
pnl = pd.DataFrame({
    "day": pd.to_datetime(["2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05", "2026-03-06"] * 2),
    "desk": ["Rates"] * 5 + ["Equity"] * 5,
    "pnl": [40, -10, -25, -5, 30, 15, 20, -60, 10, -5],
})
```
## slide: Long and wide
**Wide** tables have one column per desk and are good for reading. **Long** tables have one row per fact and are good for `groupby`.

`pivot` makes it wide, `melt` makes it long again. `pivot` fails if a cell would hold two values. `pivot_table` combines them.

If a groupby feels awkward, the table is probably wide. Melt it first.

```python
wide = pnl.pivot(index="day", columns="desk", values="pnl")
print(wide)
long = wide.reset_index().melt(id_vars="day", var_name="desk", value_name="pnl")
print(long.head(3))
```

## slide: Running values inside groups
`cumsum`, `cummax`, `shift`, `diff` and `rank` all work **per group** and keep every row.

**Drawdown** is how far you are below the best point so far. It's two of these in a row. Sort by date first, or the result is meaningless.

```python
df = pnl.sort_values(["desk", "day"])
df["total"] = df.groupby("desk")["pnl"].cumsum()
df["peak"] = df.groupby("desk")["total"].cummax().clip(lower=0)
df["drawdown"] = df["total"] - df["peak"]
print(df.drop(columns="day").to_string(index=False))
```

## slide: Streaks
"Longest losing streak" looks hard until you know the trick: **number the blocks**.

A new block starts when the value differs from the row above. That gives True or False, and `cumsum` turns it into 1, 1, 2, 3, 3. Then group by the block number.

```python
r = pnl[pnl["desk"] == "Rates"].copy()
r["loss"] = r["pnl"] < 0
r["block"] = (r["loss"] != r["loss"].shift()).cumsum()
print(r[["pnl", "loss", "block"]])
print(r[r["loss"]].groupby("block").size().max(), "losing days in a row")
```

## slide: Buckets
`pd.cut` puts numbers into ranges **you** choose, such as size bands. `pd.qcut` makes groups with **equal counts**, such as quartiles.

The right edge is included by default, so 100 goes in (0, 100]. Use `right=False` for the opposite. Ask which one they want.

```python
qty = pd.Series([50, 100, 101, 5000, 900])
print(pd.cut(qty, [0, 100, 1000, np.inf], labels=["small", "medium", "large"]).tolist())
print(pd.qcut(qty, 5, labels=False).tolist())
```

## slide: Build it in steps
In a timed test, don't aim for one long line. For each question:

1. Say what **one row** of the answer is: one per desk, or one per desk and day?
2. Add helper columns until the answer is a filter or a groupby.
3. Check the row count and one value by hand.

Then sort, reset the index and match the column names exactly. Many right answers lose marks there.

```python
# "For each desk, the worst day and its P&L, worst desk first"
worst = pnl.loc[pnl.groupby("desk")["pnl"].idxmin()]
answer = worst.sort_values("pnl").reset_index(drop=True)
print(answer)
```

## quiz: Your table has one column per desk and you need totals by month and desk. What helps first?
- [x] `melt`
- [ ] `pivot`
- [ ] `merge`
> One row per day and desk makes it a normal groupby.

## quiz: `s` is True, True, False, True. What does `(s != s.shift()).cumsum()` give?
- [ ] 1, 1, 0, 1
- [x] 1, 1, 2, 3
- [ ] 1, 2, 3, 4
> The number goes up each time the value changes, so every block gets its own number.

## quiz: You want ten groups with the same number of trades in each. What do you use?
- [ ] `pd.cut`
- [x] `pd.qcut`
- [ ] `groupby(10)`
> The q is for quantile. `cut` uses equal or chosen ranges, whatever the counts.

## quiz: A drawdown calculation gives odd numbers, but the code matches the slide. What do you check first?
- [ ] The data types
- [x] The sort order
- [ ] The number of desks
> Running totals follow row order. Sort by group and date before `cumsum`.

## problem losing-streak | Longest losing streak
`df` has the columns `desk`, `day` and `pnl`, in **any order**. Write `losing_streaks(df)` that returns a dictionary from desk to its longest run of days in a row with a loss. A desk without losses gets 0.
```python starter
def losing_streaks(df):
    pass
```
```python tests
losing_streaks(pnl) ==> {"Equity": 1, "Rates": 3}
losing_streaks(pnl.sample(frac=1, random_state=1)) ==> {"Equity": 1, "Rates": 3}
up = pd.DataFrame({"desk": ["A", "A"], "day": pd.to_datetime(["2026-01-02", "2026-01-05"]), "pnl": [1, 0]})
losing_streaks(up) ==> {"A": 0}
two = pd.DataFrame({"desk": ["A", "A", "B", "B"], "day": pd.to_datetime(["2026-01-02", "2026-01-05"] * 2), "pnl": [1, -1, -1, 1]})
losing_streaks(two) ==> {"A": 1, "B": 1}
```
```python solution
def losing_streaks(df):
    def longest(pnl):
        loss = pnl < 0
        block = (loss != loss.shift()).cumsum()
        # Adding up True values counts the losses in each block.
        return int(loss.groupby(block).sum().max())

    ordered = df.sort_values(["desk", "day"])
    return {desk: longest(g["pnl"]) for desk, g in ordered.groupby("desk")}
```
> hint: Solve it for one desk first, with the block trick. Then loop over `df.groupby("desk")`.
> hint: `loss.groupby(block).sum()` gives the length of each losing block, and 0 for the others.

## problem size-bands | Trades by size band
Write `by_band(trades)`. `trades` has the columns `qty` (always above 0) and `price`. Return a DataFrame with the columns `band`, `trades` and `value`, one row for each band **in this order**, including empty ones:

- `small`: up to and including 100 shares
- `medium`: up to and including 1,000
- `large`: more than that

`value` is the total of quantity × price.
```python starter
def by_band(trades):
    pass
```
```python tests
t = pd.DataFrame({"qty": [100, 101, 5000, 20], "price": [10.0, 10.0, 2.0, 5.0]})
r = by_band(t)
r["band"].astype(str).tolist() ==> ["small", "medium", "large"]
r["trades"].tolist() ==> [2, 1, 1]
r["value"].tolist() ==> [1100, 1010, 10000]
list(r.columns) ==> ["band", "trades", "value"]
by_band(t.head(1))["trades"].tolist() ==> [1, 0, 0]
t.columns.tolist() ==> ["qty", "price"]
```
```python solution
def by_band(trades):
    df = trades.assign(
        value=trades["qty"] * trades["price"],
        band=pd.cut(trades["qty"], [0, 100, 1000, np.inf],
                    labels=["small", "medium", "large"]),
    )
    # observed=False keeps bands with no trades.
    return (df.groupby("band", observed=False)
              .agg(trades=("qty", "size"), value=("value", "sum"))
              .reset_index())
```
> hint: `pd.cut` with three labels gives the bands in the right order.
> hint: Grouping by a category column with `observed=False` keeps the empty groups.

## project drawdowns | Drawdown report
Risk wants to know how bad each desk's worst stretch was. `df` has the columns `day`, `desk` and `pnl`, in any order, with one row per desk and day.

Write `drawdown_report(df)` that returns a DataFrame with one row per desk:

- `desk`
- `total`: total P&L
- `max_drawdown`: the largest fall of the running total from its highest point so far, as a **positive** number. The starting point of 0 counts as a high.
- `trough`: the day the largest drawdown was reached, the first one if tied. `NaT` if there was no drawdown.
- `recovered`: `True` if the running total got back to its earlier high on or after that day. Also `True` if there was no drawdown.

Sort by `max_drawdown`, largest first, then by desk, with a fresh index.
```python starter
def drawdown_report(df):
    pass
```
```python tests
r = drawdown_report(pnl)
list(r.columns) ==> ["desk", "total", "max_drawdown", "trough", "recovered"]
r["desk"].tolist() ==> ["Equity", "Rates"]
r["max_drawdown"].tolist() ==> [60, 40]
r["total"].tolist() ==> [-20, 30]
r["trough"].dt.day.tolist() ==> [4, 5]
[bool(x) for x in r["recovered"]] ==> [False, False]
d = pd.to_datetime(["2026-01-02", "2026-01-05", "2026-01-06"])
b = pd.DataFrame({"day": list(d) * 2, "desk": ["X"] * 3 + ["Y"] * 3, "pnl": [-5, 5, 1, 1, 2, 3]})
q = drawdown_report(b.sample(frac=1, random_state=2))
q["max_drawdown"].tolist() ==> [5, 0]
[bool(x) for x in q["recovered"]] ==> [True, True]
bool(q["trough"].isna()[1]) ==> True
q["trough"][0].day ==> 2
```
```python solution
def drawdown_report(df):
    rows = []
    for desk, g in df.sort_values("day").groupby("desk"):
        total = g.set_index("day")["pnl"].cumsum()
        peak = total.cummax().clip(lower=0)
        drawdown = peak - total
        worst = drawdown.max()
        trough, recovered = pd.NaT, True
        if worst > 0:
            trough = drawdown.idxmax()                 # the first, if tied
            later = total[total.index >= trough]
            recovered = bool((later >= peak[trough]).any())
        rows.append({"desk": desk, "total": total.iloc[-1], "max_drawdown": worst,
                     "trough": trough, "recovered": recovered})
    out = pd.DataFrame(rows)
    return (out.sort_values(["max_drawdown", "desk"], ascending=[False, True])
               .reset_index(drop=True))
```
> hint: For one desk: running total, then the highest so far with `cummax`, then the gap between them.
> hint: `.clip(lower=0)` makes the start count as a high, for a desk that loses on day one.
> hint: `drawdown.idxmax()` gives the first day of the largest gap if the days are the index.
> talk: Why report the maximum drawdown and not only volatility? :: Volatility ignores order. Ten small losses in a row and ten spread out give the same volatility, but the first is a much bigger hole. Funds often cut a desk at a drawdown limit.
> talk: What is a weakness of maximum drawdown? :: It's one number from one history, so it depends a lot on luck and gets larger the longer you measure.

## cards
- How do you number blocks of equal values in pandas? :: `(s != s.shift()).cumsum()`
- What do `melt` and `pivot` do? :: `melt` turns wide into long, with one row per fact. `pivot` turns long into wide.
- How do `pd.cut` and `pd.qcut` differ? :: `cut` uses ranges you choose. `qcut` makes groups with equal counts.
- How do you calculate drawdown? :: Running total minus its highest value so far (`cumsum`, then `cummax`)
- What should you say first about any table question? :: What one row of the answer stands for

## sheet
| Question | Pattern |
| --- | --- |
| Longest streak | `(s != s.shift()).cumsum()`, then group by it |
| Drawdown | `cumsum`, `cummax`, subtract |
| Worst row per group | `df.loc[df.groupby(k)[v].idxmin()]` |
| Rank within a group | `groupby(k)[v].rank(ascending=False, method="dense")` |
| Size bands | `pd.cut(s, edges, labels=...)` |
| Quartiles | `pd.qcut(s, 4, labels=False)` |
| Wide to long | `df.melt(id_vars=..., var_name=..., value_name=...)` |
| Long to wide | `df.pivot(index=..., columns=..., values=...)` |

- Sort by group and date before anything that runs down the rows.
- Finish with `sort_values`, `reset_index(drop=True)` and the exact column names.
- Check the row count, and one value by hand.
