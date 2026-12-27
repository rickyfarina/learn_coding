---
summary: Do maths on whole arrays at once. pandas and every risk model sit on top of this.
video: 9p_Q-KlOsqo | NumPy Full Course in 30 Minutes
---
## slide: Maths on everything at once
An array holds many values of **one type**. Arithmetic applies to every item, with no loop. This is called vectorisation, and it often runs 10 to 100 times faster than a Python loop.

A list behaves differently: `[1, 2] * 2` repeats the list.

```python
import numpy as np
prices = np.array([10.0, 20.0, 30.0])
qty = np.array([100, -50, 10])
print(prices * 2)
print(prices * qty)
print((prices * qty).sum())
print([1, 2] * 2)
```

## slide: Pick items with a condition
Comparing an array gives an array of `True` and `False`, called a **mask**. Put it in square brackets to keep the matching items.

Combine masks with `&` and `|`, and wrap each condition in brackets. `and` and `or` don't work here.

`np.where(cond, a, b)` chooses item by item.

```python
import numpy as np
pnl = np.array([120, -40, 300, -10])
print(pnl < 0)
print(pnl[pnl < 0])
print(pnl[(pnl > 0) & (pnl < 200)])
print(np.where(pnl < 0, 0, pnl))
print((pnl < 0).sum(), (pnl < 0).mean())
```

## slide: Rows, columns and axis
`shape` is (rows, columns). Index with `[row, column]`, where `:` means all.

`axis` names the direction that **gets collapsed**. `axis=0` goes down the rows and leaves one result per column. `axis=1` goes across and leaves one per row.

```python
import numpy as np
# 3 days (rows), 2 desks (columns)
pnl = np.array([[10, -5], [20, 5], [-60, 0]])
print(pnl.shape)
print(pnl[0], pnl[:, 1])
print("per desk", pnl.sum(axis=0))
print("per day ", pnl.sum(axis=1))
```

## slide: Broadcasting
When shapes differ, NumPy stretches the smaller one if it fits. It lines the shapes up **from the right**, and each pair must be equal or contain a 1.

So (3, 2) works with (2,), but not with (3,). Turn the (3,) into a column with `[:, None]`, or keep the dimension with `keepdims=True`.

```python
import numpy as np
values = np.array([[100., 300.], [50., 50.], [10., 90.]])
print(values * np.array([2, 1]))
weights = values / values.sum(axis=1, keepdims=True)
print(weights)
```

## slide: Tools you will use in risk work
`np.cumsum` and `np.maximum.accumulate` replace running loops. `np.diff` gives changes. `@` multiplies matrices, so `weights @ returns` is a portfolio return.

Slices of an array are **views**: changing one changes the original. Use `.copy()` to be safe.

`np.std` divides by n. Pass `ddof=1` for the sample version that pandas uses.

```python
import numpy as np
v = np.array([100., 120., 90., 130.])
peak = np.maximum.accumulate(v)
print(peak, (1 - v / peak).max())
print(np.diff(v) / v[:-1])
print(np.array([0.6, 0.4]) @ np.array([0.01, -0.02]))
print(v.std(), v.std(ddof=1))
```

## quiz: `x` has shape (250, 5): 250 days, 5 assets. What shape is `x.mean(axis=0)`?
- [x] (5,)
- [ ] (250,)
- [ ] (1, 250)
> `axis=0` collapses the 250 rows and leaves one mean per asset.

## quiz: Which one picks returns between -1% and 1%?
- [ ] `r[r > -0.01 and r < 0.01]`
- [x] `r[(r > -0.01) & (r < 0.01)]`
- [ ] `r[r > -0.01 & r < 0.01]`
> `and` can't compare arrays item by item. `&` can, but it binds tightly, so each condition needs brackets.

## quiz: What does this print?
```python
a = np.array([1, 2, 3])
b = a[:2]
b[0] = 99
print(a[0])
```
- [ ] `1`
- [x] `99`
- [ ] An error
> A slice of an array is a view of the same memory. A list slice would have been a copy.

## quiz: How do you get the share of days with a loss?
- [ ] `pnl.count(pnl < 0)`
- [x] `(pnl < 0).mean()`
- [ ] `len(pnl < 0)`
> True counts as 1, so the mean of a mask is a fraction.

## problem simple-returns | Returns without a loop
Write `returns(prices)` that takes a list of prices and returns a NumPy array of the simple returns: today divided by yesterday, minus 1. The result has one item fewer than the input. Don't use a loop.
```python starter
import numpy as np

def returns(prices):
    pass
```
```python tests
returns([100, 110, 99]).round(6).tolist() ==> [0.1, -0.1]
type(returns([1, 2])).__name__ ==> "ndarray"
returns([50]).tolist() ==> []
"for " in CODE ==> False
```
```python solution
import numpy as np

def returns(prices):
    p = np.array(prices, dtype=float)
    return p[1:] / p[:-1] - 1
```
> hint: `p[1:]` is every price but the first. `p[:-1]` is every price but the last. They line up as today and yesterday.

## problem normalise | Weights by day
`values` is a 2-D array: one row per day, one column per asset. Write `weights(values)` that divides each row by its own total. A row whose total is 0 should become all zeros.
```python starter
import numpy as np

def weights(values):
    pass
```
```python tests
weights(np.array([[1., 3.], [5., 5.]])).tolist() ==> [[0.25, 0.75], [0.5, 0.5]]
weights(np.array([[0., 0.], [2., 0.]])).tolist() ==> [[0.0, 0.0], [1.0, 0.0]]
weights(np.array([[2., 2., 4.]])).tolist() ==> [[0.25, 0.25, 0.5]]
```
```python solution
import numpy as np

def weights(values):
    total = values.sum(axis=1, keepdims=True)
    safe = np.where(total == 0, 1, total)    # 0 / 1 is 0
    return values / safe
```
> hint: `values.sum(axis=1, keepdims=True)` gives a column of totals that broadcasts across each row.
> hint: Replace zero totals with 1 before dividing. Zeros divided by 1 stay zero.

## project stress | Stress test grid
A stress test asks "what would we lose if this happened?"

- `exposures` is an array of the dollar value held in each of A assets
- `scenarios` is a 2-D array, S scenarios by A assets, of the return each asset would have

Write `stress(exposures, scenarios)` that returns a dictionary:

- `"pnl"`: list of the total P&L in each scenario
- `"worst"`: position of the worst scenario, as an int
- `"driver"`: position of the asset that **loses the most** in that worst scenario, as an int

No loops.
```python starter
import numpy as np

def stress(exposures, scenarios):
    pass
```
```python tests
exp = np.array([1000., -500., 200.])
scen = np.array([[-0.10, -0.10, 0.0], [0.05, 0.20, -0.5], [0.0, 0.0, 0.1]])
stress(exp, scen)["pnl"] ==> [-50.0, -150.0, 20.0]
stress(exp, scen)["worst"] ==> 1
stress(exp, scen)["driver"] ==> 1
type(stress(exp, scen)["worst"]) ==> int
stress(np.array([10., 20.]), np.array([[-1., 0.], [0., -1.]])) ==> {"pnl": [-10.0, -20.0], "worst": 1, "driver": 1}
"for " in CODE ==> False
```
```python solution
import numpy as np

def stress(exposures, scenarios):
    by_asset = scenarios * exposures       # (S, A) * (A,) broadcasts across rows
    pnl = by_asset.sum(axis=1)
    worst = int(pnl.argmin())
    return {
        "pnl": pnl.tolist(),
        "worst": worst,
        "driver": int(by_asset[worst].argmin()),
    }
```
> hint: `scenarios * exposures` gives the P&L of each asset in each scenario. Which axis do you sum over?
> hint: `argmin()` gives the position of the smallest value.
> talk: `scenarios @ exposures` gives the same totals. Why does the solution multiply and then sum? :: Because the driver needs the P&L by asset. The matrix product adds that detail away.
> talk: What does this simple stress test leave out? :: It assumes P&L moves in a straight line with returns, which is wrong for options. It also assumes you hold everything through the shock and that prices are available to trade.

## cards
- What does `axis=0` do in `x.sum(axis=0)`? :: Collapses the rows, leaving one result per column
- How do you combine two conditions on an array? :: `(a > 0) & (a < 5)`, with brackets around each
- Is an array slice a copy? :: No, it is a view. Changing it changes the original. Use `.copy()`.
- What is the broadcasting rule? :: Line shapes up from the right. Each pair must be equal or contain a 1.
- How do you get the running maximum of an array? :: `np.maximum.accumulate(v)`
- Which `ddof` gives the sample standard deviation? :: `ddof=1`. NumPy's default is 0, and pandas uses 1.

## sheet
| Task | Code |
| --- | --- |
| Filter | `x[(x > 0) & (x < 5)]` |
| Choose | `np.where(cond, a, b)` |
| Count, share | `(x < 0).sum()`, `(x < 0).mean()` |
| Per column, per row | `x.sum(axis=0)`, `x.sum(axis=1)` |
| Keep the dimension | `x.sum(axis=1, keepdims=True)` |
| Position of the smallest | `x.argmin()` |
| Changes | `np.diff(x)` |
| Running total, running peak | `np.cumsum(x)`, `np.maximum.accumulate(x)` |
| Weighted sum | `w @ x` |
| Percentile | `np.percentile(x, 5)` |

- Returns: `p[1:] / p[:-1] - 1`
- Drawdown: `1 - v / np.maximum.accumulate(v)`
- Slices are views. Use `.copy()` before changing one.
