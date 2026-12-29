---
summary: Join tables safely, and find out why two systems disagree.
---
## setup
```python
import numpy as np
import pandas as pd
positions = pd.DataFrame({"ticker": ["AAPL", "MSFT", "TSLA"], "qty": [100, 50, -80]})
prices = pd.DataFrame({"ticker": ["AAPL", "MSFT", "GOOG"], "price": [187.5, 410.0, 170.0]})
```
## slide: Match rows on a key
`merge` puts two tables side by side wherever a key matches. `how` decides what happens to rows with **no match**:

- `inner`: drop them (the default)
- `left`: keep every row of the left table, with NaN for what's missing
- `outer`: keep everything

The default is dangerous for risk work. A position with no price just disappears.

```python
print(positions.merge(prices, on="ticker"))
print(positions.merge(prices, on="ticker", how="left"))
```

## slide: Keys that repeat multiply rows
If a key appears twice on the right, each matching left row comes out **twice**, and your totals double.

Pass `validate` to say what you expect: `"one_to_one"`, `"many_to_one"` or `"one_to_many"`. pandas raises an error if the data disagrees.

```python
double = pd.concat([prices, pd.DataFrame({"ticker": ["AAPL"], "price": [187.6]})])
print(positions.merge(double, on="ticker"))
try:
    positions.merge(double, on="ticker", validate="many_to_one")
except pd.errors.MergeError as e:
    print("Caught:", str(e)[:60])
```

## slide: See where each row came from
`indicator=True` adds a `_merge` column that says `both`, `left_only` or `right_only`. With an outer join, that is a complete reconciliation of what's missing where.

```python
check = positions.merge(prices, on="ticker", how="outer", indicator=True)
print(check)
print(check["_merge"].value_counts())
```

## slide: Different names, shared names
Use `left_on` and `right_on` when the key columns have different names. When other columns share a name, pandas adds `_x` and `_y`, so pass clear `suffixes`.

You can also merge on several columns, such as date **and** ticker.

```python
ours = pd.DataFrame({"id": [1, 2], "qty": [100, 50]})
theirs = pd.DataFrame({"trade_id": [1, 2], "qty": [100, 55]})
m = ours.merge(theirs, left_on="id", right_on="trade_id", suffixes=("_ours", "_broker"))
print(m)
print(m[m["qty_ours"] != m["qty_broker"]])
```

## slide: The latest value before a time
`merge_asof` matches each row with the most recent earlier row in the other table. Both tables must be **sorted by time**. It is the standard way to attach a quote to a trade.

`concat` stacks tables that have the same columns, such as one file per day.

```python
trades = pd.DataFrame({"time": [931, 945], "qty": [10, 20]})
quotes = pd.DataFrame({"time": [930, 940, 950], "mid": [10.0, 10.2, 10.4]})
print(pd.merge_asof(trades, quotes, on="time"))
print(pd.concat([trades, trades], ignore_index=True))
```

## quiz: You attach prices to positions. Which `how` makes a missing price visible?
- [ ] `inner`
- [x] `left`
- [ ] `right`
> A left join keeps every position and shows NaN for the price. An inner join would drop the position.

## quiz: Your positions table has 100 rows. After a left join with prices it has 103. Why?
- [ ] Three prices were missing
- [x] Some tickers appear more than once in prices
- [ ] A left join adds the unmatched prices
> Each repeated key adds rows. `validate="many_to_one"` would have raised an error.

## quiz: What does `indicator=True` add?
- [x] A column saying whether each row was in the left table, the right one or both
- [ ] A True or False column for equal values
- [ ] The number of matches
> Filter on `_merge` to list what is missing on each side.

## quiz: What must be true before using `merge_asof`?
- [ ] The keys must be unique
- [x] Both tables must be sorted by the time column
- [ ] Both tables must have the same length
> It walks both tables in time order, so it raises an error if they aren't sorted.

## problem value-book | Value the book
Write `value_book(positions, prices)` that returns a tuple `(total, missing)`: the total market value of the positions that have a price, and a sorted list of the tickers that don't have one. If a ticker appears twice in `prices`, raise an error, which `validate` does for you.
```python starter
import pandas as pd

def value_book(positions, prices):
    pass
```
```python tests
value_book(positions, prices) ==> (39250.0, ["TSLA"])
value_book(positions.head(2), prices) ==> (39250.0, [])
raises(pd.errors.MergeError, value_book, positions, pd.concat([prices, prices])) ==> True
```
```python solution
import pandas as pd

def value_book(positions, prices):
    m = positions.merge(prices, on="ticker", how="left", validate="many_to_one")
    missing = sorted(m.loc[m["price"].isna(), "ticker"])
    return (m["qty"] * m["price"]).sum(), missing
```
> hint: Left join, then look at the rows where `price` is missing.
> hint: `sum` skips NaN, so the total only includes priced positions. That's why reporting the missing ones matters.

## problem anti-join | Only in the first table
Write `only_in_first(a, b, key)` that returns the rows of `a` whose `key` doesn't appear in `b`, with only `a`'s columns and the index numbered from 0. This is called an anti-join.
```python starter
def only_in_first(a, b, key):
    pass
```
```python tests
only_in_first(positions, prices, "ticker").to_dict("records") ==> [{"ticker": "TSLA", "qty": -80}]
only_in_first(prices, positions, "ticker").to_dict("records") ==> [{"ticker": "GOOG", "price": 170.0}]
len(only_in_first(prices, prices, "ticker")) ==> 0
```
```python solution
def only_in_first(a, b, key):
    return a[~a[key].isin(b[key])].reset_index(drop=True)
```
> hint: You don't need a merge. `isin` with `~` does it in one line.

## project reconcile | Reconcile two books
Compare our positions with the prime broker's. Both tables have the columns `account`, `ticker`, `qty` and `price`, with one row for each pair of account and ticker.

Write `reconcile(ours, broker)` that returns a table of the **breaks only**, with the columns `account`, `ticker`, `qty_ours`, `qty_broker`, `status` and `impact`.

`status` is the first that applies:

1. `"missing at broker"`: only we have it
2. `"missing here"`: only the broker has it
3. `"quantity"`: quantities differ
4. `"price"`: prices differ by more than 0.01

A missing quantity counts as 0. `impact` is the absolute difference in market value (`qty * price`), where a missing side is worth 0, rounded to 2 decimals.

Sort by impact, largest first, and number the index from 0.
```python starter
import numpy as np
import pandas as pd

def reconcile(ours, broker):
    pass
```
```python tests
a = pd.DataFrame({"account": ["A1", "A1", "A2", "A2"], "ticker": ["AAPL", "MSFT", "AAPL", "F"], "qty": [100, 50, 30, 10], "price": [187.5, 410.0, 187.5, 12.0]})
b = pd.DataFrame({"account": ["A1", "A1", "A2", "A2"], "ticker": ["AAPL", "MSFT", "F", "GM"], "qty": [100, 55, 10, 20], "price": [187.5, 410.0, 12.5, 40.0]})
r = reconcile(a, b)
list(r.columns) ==> ["account", "ticker", "qty_ours", "qty_broker", "status", "impact"]
r["status"].tolist() ==> ["missing at broker", "quantity", "missing here", "price"]
r["impact"].tolist() ==> [5625.0, 2050.0, 800.0, 5.0]
r["ticker"].tolist() ==> ["AAPL", "MSFT", "GM", "F"]
r["qty_ours"].tolist() ==> [30, 50, 0, 10]
r.index.tolist() ==> [0, 1, 2, 3]
len(reconcile(a, a)) ==> 0
```
```python solution
import numpy as np
import pandas as pd

def reconcile(ours, broker):
    m = ours.merge(
        broker, on=["account", "ticker"], how="outer",
        suffixes=("_ours", "_broker"), indicator=True, validate="one_to_one",
    )
    price_gap = (m["price_ours"] - m["price_broker"]).abs()
    m = m.fillna({"qty_ours": 0, "qty_broker": 0, "price_ours": 0, "price_broker": 0})
    m["status"] = np.select(
        [
            m["_merge"] == "left_only",
            m["_merge"] == "right_only",
            m["qty_ours"] != m["qty_broker"],
            price_gap > 0.01,
        ],
        ["missing at broker", "missing here", "quantity", "price"],
        default="ok",
    )
    m["impact"] = (
        (m["qty_ours"] * m["price_ours"] - m["qty_broker"] * m["price_broker"]).abs().round(2)
    )
    breaks = m[m["status"] != "ok"].sort_values("impact", ascending=False)
    columns = ["account", "ticker", "qty_ours", "qty_broker", "status", "impact"]
    return breaks[columns].reset_index(drop=True)
```
> hint: An outer merge on `["account", "ticker"]` with `indicator=True` gives you statuses 1 and 2.
> hint: `np.select` takes the first condition that is true, which matches "the first that applies".
> hint: Fill missing quantities and prices with 0 before you calculate the impact.
> talk: Why sort by impact and not by account? :: The person fixing breaks should start where the most money is at stake. A thousand small rounding breaks matter less than one missing position.
> talk: What usually causes breaks in practice? :: Trades booked late or twice, a wrong account, splits and dividends applied on different days, timing differences around settlement, and different price sources.

## cards
- Which join keeps every position and shows missing prices? :: A left join: `positions.merge(prices, on="ticker", how="left")`
- Why can a join increase the number of rows? :: The key repeats in the other table. Guard with `validate="many_to_one"`.
- What does `indicator=True` tell you? :: Whether each row came from the left table, the right one or both, in the `_merge` column
- How do you attach the latest earlier quote to each trade? :: `pd.merge_asof(trades, quotes, on="time")`, with both sorted by time
- What is an anti-join, and how do you write one? :: Rows with no match: `a[~a[key].isin(b[key])]`

## sheet
| Task | Code |
| --- | --- |
| Attach data, keep all rows | `a.merge(b, on="k", how="left", validate="many_to_one")` |
| Different key names | `left_on="id", right_on="trade_id"` |
| Two-column key | `on=["account", "ticker"]` |
| Label shared columns | `suffixes=("_ours", "_broker")` |
| What's missing where | `how="outer", indicator=True` |
| Only in a | `a[~a.k.isin(b.k)]` |
| Latest earlier row | `pd.merge_asof(a, b, on="time", by="ticker")` |
| Stack tables | `pd.concat([a, b], ignore_index=True)` |

**After every merge:** compare the row count with what you expected, count the missing values, and check the total.

- The default is `inner`, which drops unmatched rows without telling you.
- Normalise keys (case, spaces, type) before joining.
