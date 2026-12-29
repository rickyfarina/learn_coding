---
summary: Calculate VaR three ways, add expected shortfall, and check the model against reality.
video: 90DeUSZ9fEk | Historical Value at Risk (VaR) with Python
---
## setup
```python
import numpy as np
import pandas as pd
_rng = np.random.default_rng(11)
rets = pd.Series(_rng.standard_t(4, 1000) * 0.008 + 0.0003, index=pd.bdate_range("2022-01-03", periods=1000))
```
## slide: What VaR says, and what it doesn't
"One-day 95% VaR of $1m" means: **on 95% of days, we expect to lose less than $1m**. Put the other way, about one day in twenty should be worse.

It does **not** say how bad that day will be. VaR is a threshold, not a worst case. Interviewers listen for this.

It always needs three parts: an amount, a confidence level and a time period.

```python
var95 = -np.percentile(rets, 5)
print(f"95% VaR on $10m: ${10_000_000 * var95:,.0f}")
print("share of days worse:", (rets < -var95).mean())
print(f"worst day: ${10_000_000 * -rets.min():,.0f}")
```

## slide: Method 1, historical
Take past returns, sort them, and read off the 5th percentile. Nothing is assumed about the shape of returns, which is why banks like it.

Its weakness is that it only knows the past. A calm window gives a small VaR just before a storm. And when a bad day drops out of the window, VaR falls although nothing has changed.

By custom, VaR is shown as a **positive loss**, so flip the sign.

```python
def hist_var(r, level=0.95):
    return -np.percentile(r, 100 * (1 - level))

for level in (0.95, 0.99):
    print(level, round(hist_var(rets, level), 4))
print("last 100 days only:", round(hist_var(rets[-100:]), 4))
```

## slide: Method 2, parametric
Assume a bell curve. Then VaR needs only the mean and the volatility:

`VaR = z × volatility - mean`

where z is **1.645** for 95% and **2.326** for 99%. It's quick and easy to explain, but real returns have fat tails, so it tends to come out **too low at 99%**.

```python
Z = {0.95: 1.645, 0.99: 2.326}
for level, z in Z.items():
    param = z * rets.std() - rets.mean()
    hist = -np.percentile(rets, 100 * (1 - level))
    print(level, "parametric", round(param, 4), "historical", round(hist, 4))
```

## slide: Method 3, Monte Carlo
Simulate thousands of possible days, then read off the percentile. It can handle options and anything else whose value doesn't move in a straight line.

It costs computing time, and it's only as good as the assumptions you simulate from. Fix the **seed** so the result can be reproduced.

To scale one-day VaR to several days, multiply by the square root of the number of days. That assumes the days are independent.

```python
rng = np.random.default_rng(42)
sims = rng.normal(rets.mean(), rets.std(), 100_000)
var95 = -np.percentile(sims, 5)
print("1 day ", round(var95, 4))
print("10 day", round(var95 * np.sqrt(10), 4))
```

## slide: Expected shortfall and backtesting
**Expected shortfall** (ES, or CVaR) answers what VaR doesn't: when a day is worse than VaR, how bad is it **on average**? Bank rules moved to it for that reason.

**Backtesting** counts the days when the loss was larger than the VaR forecast. At 95% over 250 days, expect about 12 or 13. Many more means the model understates risk. Many fewer means it's too cautious.

Forecast each day from **earlier days only**.

```python
var95 = -np.percentile(rets, 5)
es95 = -rets[rets <= -var95].mean()
print("VaR", round(var95, 4), "ES", round(es95, 4))
forecast = -rets.rolling(250).quantile(0.05).shift(1)
breaches = (rets < -forecast)[forecast.notna()]
print(breaches.sum(), "breaches in", len(breaches), "days, expected", len(breaches) * 0.05)
```

## quiz: "One-day 99% VaR is $2m." What does it mean?
- [ ] The most we can lose in a day is $2m
- [x] On about 1 day in 100, we expect to lose more than $2m
- [ ] We will lose $2m on 1% of days
> It is a threshold. It says nothing about how far past it a bad day can go.

## quiz: Why does parametric VaR often look too low at 99%?
- [ ] It uses too few days
- [x] Real returns have fatter tails than a bell curve
- [ ] It ignores volatility
> Extreme days are more common than the normal distribution says.

## quiz: One-day VaR is $1m. What is the ten-day VaR by the usual rule?
- [ ] $10m
- [x] About $3.2m
- [ ] $1m
> Multiply by √10, about 3.16. The rule assumes independent days with the same volatility.

## quiz: A 95% VaR model had 30 breaches in 250 days. What do you conclude?
- [x] It understates risk, because about 12 or 13 were expected
- [ ] It is working, because breaches are normal
- [ ] It is too cautious
> More than twice the expected number is very unlikely to be bad luck.

## problem hist-var | Historical VaR and ES
Write `var_es(pnl, level)`. `pnl` is a list of daily P&L in dollars. Return the tuple `(var, es)` as **positive losses**, rounded to 2 decimals.

Use `np.percentile` with its default settings. ES is the average of all days with a P&L at or below `-var`.
```python starter
import numpy as np

def var_es(pnl, level):
    pass
```
```python tests
var_es(list(range(-50, 51)), 0.95) ==> (45.0, 47.5)
var_es(list(range(-50, 51)), 0.99) ==> (49.0, 49.5)
var_es([-10, 5, 5, 5, 5], 0.8) ==> (-2.0, 10.0)
```
```python solution
import numpy as np

def var_es(pnl, level):
    p = np.array(pnl, dtype=float)
    cutoff = np.percentile(p, 100 * (1 - level))
    tail = p[p <= cutoff]
    return round(float(-cutoff), 2), round(float(-tail.mean()), 2)
```
> hint: For 95% confidence you want the 5th percentile: `100 * (1 - level)`.
> hint: Find the cutoff first, then average everything at or below it. Flip the signs at the very end.

## problem parametric | Parametric portfolio VaR
Write `parametric_var(value, daily_vol, level=0.95, days=1)` that returns the VaR in dollars, rounded to the nearest dollar. Assume a mean of zero. Use z of 1.645 for 0.95 and 2.326 for 0.99, scale by the square root of time, and raise `ValueError` for any other level.
```python starter
def parametric_var(value, daily_vol, level=0.95, days=1):
    pass
```
```python tests
parametric_var(1_000_000, 0.01) ==> 16450
parametric_var(1_000_000, 0.01, 0.99) ==> 23260
parametric_var(1_000_000, 0.01, days=10) ==> 52019
raises(ValueError, parametric_var, 1, 1, 0.9) ==> True
```
```python solution
Z = {0.95: 1.645, 0.99: 2.326}

def parametric_var(value, daily_vol, level=0.95, days=1):
    if level not in Z:
        raise ValueError(f"level must be one of {list(Z)}, got {level}")
    return round(Z[level] * daily_vol * days ** 0.5 * value)
```
> hint: A small dictionary from level to z also gives you the check for free.

## project var-backtest | Backtest a VaR model
Write `backtest_var(rets, window, level=0.95)`. `rets` is a Series of daily returns. For each day after the first `window` days:

- the forecast VaR is the historical VaR of the **previous** `window` returns
- a **breach** is a day whose return is below `-VaR`

Return a dictionary:

- `"days"`: the number of days tested
- `"breaches"`: how many breaches there were
- `"expected"`: days × (1 - level), rounded to 1 decimal
- `"worst_miss"`: the largest amount by which a loss went past its forecast, rounded to 6 decimals, or 0.0 if there were no breaches
- `"longest_run"`: the most breaches in a row
- `"verdict"`: `"too low"` if breaches are above 1.5 × (days × (1 - level)), `"too high"` if below 0.5 ×, otherwise `"ok"`

Counts are ints.
```python starter
import numpy as np
import pandas as pd

def backtest_var(rets, window, level=0.95):
    pass
```
```python tests
small = pd.Series([0.01, -0.01, 0.02, -0.02, -0.05, -0.06, 0.01, 0.0])
backtest_var(small, 4, 0.75) ==> {"days": 4, "breaches": 2, "expected": 1.0, "worst_miss": 0.0375, "longest_run": 2, "verdict": "too low"}
big = backtest_var(rets, 250)
big["days"] ==> 750
big["expected"] ==> 37.5
big["breaches"] ==> int((rets < rets.rolling(250).quantile(0.05).shift(1)).sum())
calm = pd.Series([0.01, -0.01] * 20)
backtest_var(calm, 10)["breaches"] ==> 0
backtest_var(calm, 10)["verdict"] ==> "too high"
backtest_var(calm, 10)["worst_miss"] ==> 0.0
type(big["longest_run"]) ==> int
```
```python solution
import numpy as np
import pandas as pd

def backtest_var(rets, window, level=0.95):
    # shift(1) makes each forecast use earlier days only.
    var = -rets.rolling(window).quantile(1 - level).shift(1)
    tested = var.notna()
    r, var = rets[tested], var[tested]
    breach = r < -var

    longest = run = 0
    for b in breach:
        run = run + 1 if b else 0
        longest = max(longest, run)

    days, hits, expected = len(r), int(breach.sum()), len(r) * (1 - level)
    if hits > 1.5 * expected:
        verdict = "too low"
    elif hits < 0.5 * expected:
        verdict = "too high"
    else:
        verdict = "ok"
    miss = (-r - var)[breach]
    return {
        "days": days,
        "breaches": hits,
        "expected": round(expected, 1),
        "worst_miss": round(float(miss.max()), 6) if hits else 0.0,
        "longest_run": longest,
        "verdict": verdict,
    }
```
> hint: `rets.rolling(window).quantile(1 - level)` includes today. What do you need to add so it uses only earlier days?
> hint: The longest run is the losing-streak problem from day 3.
> hint: The miss on a breach day is the loss (`-return`) minus the VaR.
> talk: The number of breaches is right, but they all fall in one month. Is the model fine? :: No. Breaches should be spread out. Clusters mean the model reacts too slowly when volatility jumps. A shorter window, or more weight on recent days, helps.
> talk: Explain expected shortfall to someone who isn't technical. :: VaR says where the bad days start. Expected shortfall says how much we lose, on average, once we're in one.
> talk: Give three weaknesses of VaR. :: It says nothing about the size of losses past the threshold, it leans on the past, and it isn't always additive: the VaR of a combined book can be larger than the sum of its parts.

## cards
- Define one-day 95% VaR in one sentence. :: The loss we expect not to exceed on 95% of days, so about one day in twenty is worse.
- What does expected shortfall add to VaR? :: The average loss on the days that are worse than VaR
- What are the z values for 95% and 99%? :: 1.645 and 2.326
- How do you scale one-day VaR to ten days, and what does it assume? :: Multiply by √10. It assumes independent days with constant volatility.
- Name the three ways to calculate VaR. :: Historical simulation, parametric (variance-covariance) and Monte Carlo
- How many breaches do you expect from a 99% VaR over 250 days? :: About 2 or 3 (2.5)

## sheet
| Method | How | Strength | Weakness |
| --- | --- | --- | --- |
| Historical | Percentile of past returns | No assumed shape | Only knows its window |
| Parametric | `z * vol - mean` | Fast, easy to explain | Fat tails, options |
| Monte Carlo | Percentile of simulated returns | Handles options | Slow, depends on assumptions |

```python
var = -np.percentile(r, 5)            # 95%, as a positive loss
es = -r[r <= -var].mean()             # average of the worse days
var_10d = var * np.sqrt(10)
forecast = -r.rolling(250).quantile(0.05).shift(1)
breaches = (r < -forecast).sum()
```

- z: 1.645 at 95%, 2.326 at 99%.
- Always give the amount, the confidence level and the time period.
- VaR is a threshold, not a worst case.
- Expect 250 × 5% = 12.5 breaches a year at 95%, and 2.5 at 99%. Clusters are a warning sign.
- Pair VaR with expected shortfall and stress tests.
