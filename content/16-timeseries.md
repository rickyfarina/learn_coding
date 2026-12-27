---
summary: Dates as an index, simple and log returns, rolling windows, and the look-ahead mistake.
---
## setup
```python
import numpy as np
import pandas as pd
days = pd.bdate_range("2026-03-02", periods=8)
px = pd.DataFrame({
    "AAPL": [100, 102, 101, 105, 104, 108, 107, 110],
    "MSFT": [400, 396, 404, 400, 410, 405, 415, 420],
}, index=days, dtype=float)
```
## slide: Let dates be the index
With a date index you can select by date text, and pandas lines tables up **by date** for you.

`bdate_range` gives weekdays. It doesn't know about market holidays.

Unlike number slices, a slice of date labels **includes both ends**.

```python
print(px.head(3))
print(px.loc["2026-03-04":"2026-03-06", "AAPL"])
print(px.index[0].day_name(), px.index.max().date())
```

## slide: Two kinds of return
**Simple return:** today / yesterday - 1. It adds up **across assets**, so a portfolio return is a weighted sum.

**Log return:** the log of today / yesterday. It adds up **across time**, so a week is the sum of its days.

The first row is NaN, because it has no yesterday. To combine simple returns over time, multiply `(1 + r)`.

```python
r = px.pct_change()
log_r = np.log(px / px.shift(1))
print(r.head(3).round(4))
print((1 + r["AAPL"]).prod() - 1)
print(np.exp(log_r["AAPL"].sum()) - 1)
print(px["AAPL"].iloc[-1] / px["AAPL"].iloc[0] - 1)
```

## slide: Rolling windows
`rolling(n)` calculates over the last n rows. The first n - 1 results are NaN, because the window isn't full yet.

Volatility is the standard deviation of returns. Multiply daily volatility by the **square root of 252**, the number of trading days in a year, to annualise it.

`ewm` weights recent days more heavily, so it reacts faster.

```python
r = px["AAPL"].pct_change()
print(px["AAPL"].rolling(3).mean().tolist())
vol = r.rolling(5).std() * np.sqrt(252)
print(vol.round(3).tolist())
print(r.ewm(span=5).std().iloc[-1] * np.sqrt(252))
```

## slide: Shift, and the look-ahead mistake
`shift(1)` moves values down one row, so each day sees **yesterday's** value.

A signal calculated from today's close can only be traded **after** today. Multiplying today's signal by today's return uses information you didn't have. This is look-ahead bias, and it makes a bad strategy look brilliant.

```python
r = px["AAPL"].pct_change()
signal = (px["AAPL"] > px["AAPL"].rolling(3).mean()).astype(int)
print("wrong:", round((signal * r).sum(), 4))
print("right:", round((signal.shift(1) * r).sum(), 4))
```

## slide: Change the frequency
`resample` is groupby for time. For prices, take the **last** value of each period. For P&L, take the **sum**. For returns, compound them.

`"W-FRI"` means weeks that end on Friday, and `"ME"` means month end.

```python
print(px["AAPL"].resample("W-FRI").last())
daily_pnl = px["AAPL"].diff() * 100
print(daily_pnl.resample("W-FRI").sum())
```

## quiz: A stock gains 10% and then loses 10%. What is the total simple return?
- [ ] 0%
- [x] -1%
- [ ] +1%
> 1.10 × 0.90 = 0.99. Simple returns multiply over time. They don't add.

## quiz: Daily volatility is 1%. What is the annual volatility, roughly?
- [ ] 252%
- [x] 16%
- [ ] 1%
- [ ] 21%
> 1% × √252 is about 15.9%. Volatility grows with the square root of time.

## quiz: A signal uses today's closing price. Which gives an honest backtest?
- [ ] `signal * returns`
- [x] `signal.shift(1) * returns`
- [ ] `signal.shift(-1) * returns`
> The position held today must come from yesterday's signal. `shift(-1)` would use tomorrow's.

## quiz: How should daily **prices** become weekly prices?
- [ ] `resample("W-FRI").sum()`
- [x] `resample("W-FRI").last()`
- [ ] `resample("W-FRI").mean()`
> A weekly close is the last price of the week. You sum P&L, not prices.

## problem total-return | Growth of 1 dollar
Write `growth(px)` that takes a table of prices and returns a table showing what 1 dollar invested in each asset on the first day is worth on every day. The first row is all 1.0.
```python starter
def growth(px):
    pass
```
```python tests
growth(px)["AAPL"].round(4).tolist() ==> [1.0, 1.02, 1.01, 1.05, 1.04, 1.08, 1.07, 1.1]
growth(px).iloc[-1].round(4).tolist() ==> [1.1, 1.05]
growth(px).shape ==> (8, 2)
```
```python solution
def growth(px):
    return px / px.iloc[0]
```
> hint: You could compound the returns, but there is a much shorter way with the first row.

## problem rolling-vol | Rolling volatility
Write `rolling_vol(prices, window)` for one Series of prices. Use **log returns**, the sample standard deviation over `window` returns, and annualise with 252 days. Return a Series with the missing values dropped.
```python starter
import numpy as np

def rolling_vol(prices, window):
    pass
```
```python tests
rolling_vol(px["AAPL"], 5).round(4).tolist() ==> [0.3831, 0.4162, 0.3903]
len(rolling_vol(px["AAPL"], 3)) ==> 5
rolling_vol(px["MSFT"], 7).round(4).tolist() ==> [0.2718]
```
```python solution
import numpy as np

def rolling_vol(prices, window):
    log_returns = np.log(prices / prices.shift(1))
    return (log_returns.rolling(window).std() * np.sqrt(252)).dropna()
```
> hint: Three steps: log returns with `shift(1)`, then `rolling(window).std()`, then multiply by the square root of 252.

## project backtest | Moving average backtest
Test a simple trend rule. Hold the asset when the short moving average is above the long one, and hold cash otherwise.

Write `backtest(prices, short, long, cost=0.0)` that returns a dictionary:

- `"total_return"`: compounded return, after costs
- `"max_drawdown"`: worst fall from a peak, as a positive number. Count the starting value of 1 as a peak.
- `"trades"`: how many times the position changed, as an int. You start with no position.

Rules:

- The signal at a close decides the position for the **next** day.
- Each position change costs `cost`, subtracted from that day's return.
- Days without a full moving average mean no position.

Round both returns to 6 decimals.
```python starter
import numpy as np
import pandas as pd

def backtest(prices, short, long, cost=0.0):
    pass
```
```python tests
up = pd.Series([10., 11., 12., 13., 14., 13., 12., 11., 12., 14.])
backtest(up, 1, 3) ==> {"total_return": 0.263889, "max_drawdown": 0.071429, "trades": 3}
backtest(up, 1, 3, cost=0.01) ==> {"total_return": 0.229074, "max_drawdown": 0.080714, "trades": 3}
backtest(pd.Series([5., 4., 3., 2.]), 1, 2) ==> {"total_return": 0.0, "max_drawdown": 0.0, "trades": 0}
type(backtest(up, 1, 3)["trades"]) ==> int
```
```python solution
import numpy as np
import pandas as pd

def backtest(prices, short, long, cost=0.0):
    fast = prices.rolling(short).mean()
    slow = prices.rolling(long).mean()
    signal = (fast > slow).astype(int)            # NaN compares as False, so 0
    position = signal.shift(1, fill_value=0)      # trade the day after the signal
    changed = position.diff().fillna(position).abs()
    daily = position * prices.pct_change().fillna(0) - changed * cost
    equity = (1 + daily).cumprod()
    peak = equity.cummax().clip(lower=1)
    return {
        "total_return": round(float(equity.iloc[-1] - 1), 6),
        "max_drawdown": round(float((1 - equity / peak).max()), 6),
        "trades": int(changed.sum()),
    }
```
> hint: Build it as columns: moving averages, signal, position (the shifted signal), daily return, equity curve.
> hint: `position.diff().abs()` marks the changes. Check what happens on the first day.
> hint: `cumprod()` on `1 + daily` gives the equity curve, and `cummax()` gives its running peak.
> talk: Name three ways a backtest like this misleads people. :: Look-ahead bias, testing many settings and showing only the best, and using only companies that still exist today (survivorship bias). Ignoring costs is a fourth.
> talk: How would you check your backtest has no look-ahead? :: Change the last few prices and confirm that earlier positions stay the same. Also run it on random prices, where the return after costs should be about zero or worse.

## cards
- Simple or log returns: which add up across assets, and which across time? :: Simple returns add across assets, using weights. Log returns add across time.
- How do you annualise daily volatility? :: Multiply by √252, about 15.9
- What is look-ahead bias? :: Using information that wasn't known at the time. Shift signals by one day.
- How do you compound simple returns over time? :: `(1 + r).prod() - 1`, or `(1 + r).cumprod()` for the whole path
- When resampling, how do you treat prices, P&L and returns? :: Last for prices, sum for P&L, compound for returns

## sheet
| Task | Code |
| --- | --- |
| Simple returns | `px.pct_change()` |
| Log returns | `np.log(px / px.shift(1))` |
| Compound | `(1 + r).cumprod() - 1` |
| Rolling mean, volatility | `x.rolling(20).mean()`, `r.rolling(20).std() * np.sqrt(252)` |
| Recent days weigh more | `r.ewm(span=20).std()` |
| Yesterday's value | `x.shift(1)` |
| Weekly close | `px.resample("W-FRI").last()` |
| Monthly P&L | `pnl.resample("ME").sum()` |
| Drawdown | `1 - eq / eq.cummax()` |
| Date range | `df.loc["2026-03-01":"2026-03-31"]`, both ends included |

- +10% then -10% is -1%. Simple returns multiply over time.
- Always `signal.shift(1) * returns`.
