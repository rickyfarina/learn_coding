---
summary: Covariance, portfolio volatility, beta, and which position the risk really comes from.
---
## setup
```python
import numpy as np
import pandas as pd
_rng = np.random.default_rng(7)
_m = _rng.normal(0.0004, 0.010, 500)
rets = pd.DataFrame({
    "TECH": 1.3 * _m + _rng.normal(0, 0.008, 500),
    "BANK": 1.0 * _m + _rng.normal(0, 0.007, 500),
    "GOLD": -0.1 * _m + _rng.normal(0, 0.009, 500),
}, index=pd.bdate_range("2024-01-01", periods=500))
market = pd.Series(_m, index=rets.index, name="MKT")
```
## slide: Volatility is the size of a normal day
Volatility is the standard deviation of returns. With 1% daily volatility, about two days in three fall within ±1% if returns follow a bell curve. Real returns have **fatter tails**, so large moves are more common than that.

Slides today share 500 days of made-up returns for three assets, called `rets`.

```python
print(rets.std().round(4))
print((rets.std() * np.sqrt(252)).round(3))
inside = (rets["TECH"].abs() < rets["TECH"].std()).mean()
print("within one std:", round(inside, 2))
```

## slide: Correlation is what makes a portfolio
**Covariance** measures how two assets move together. **Correlation** is the same thing scaled to run from -1 to 1, so it can be compared.

Correlation says nothing about the size of the moves or about cause. It also tends to **rise in a crisis**, just when you need the diversification.

```python
print(rets.corr().round(2))
print(rets.cov().round(6))
c = rets.cov().loc["TECH", "BANK"] / (rets["TECH"].std() * rets["BANK"].std())
print(round(c, 2))
```

## slide: Portfolio volatility
You **can't average** the volatilities, because the assets partly offset each other. The formula is

`volatility = sqrt(w @ cov @ w)`

where `w` is the weights. It gives exactly the same number as working out the portfolio's daily returns and taking their standard deviation.

```python
w = np.array([0.4, 0.4, 0.2])
cov = rets.cov().to_numpy()
print("formula: ", np.sqrt(w @ cov @ w))
print("returns: ", (rets @ w).std())
print("average: ", (w * rets.std()).sum())
```

## slide: Beta and hedging
Beta is how much an asset tends to move when the market moves 1%:

`beta = cov(asset, market) / var(market)`

It is also the slope of the best-fit line. To hedge market risk, sell `beta × value` of the index. What's left is risk specific to the asset.

```python
beta = rets["TECH"].cov(market) / market.var()
print("beta", round(beta, 2))
hedged = rets["TECH"] - beta * market
print("vol before", round(rets["TECH"].std(), 4), "after", round(hedged.std(), 4))
print("correlation left", round(hedged.corr(market), 6))
```

## slide: Where the risk comes from
A small position can carry most of the risk. The contribution of each asset is

`w * (cov @ w) / volatility`

The contributions **add up to the total volatility**, so you can say "40% of the money, but 57% of the risk". A negative contribution means the asset lowers the total.

```python
w = np.array([0.4, 0.4, 0.2])
cov = rets.cov().to_numpy()
vol = np.sqrt(w @ cov @ w)
part = w * (cov @ w) / vol
for name, weight, share in zip(rets.columns, w, part / vol):
    print(f"{name}: {weight:.0%} of money, {share:.1%} of risk")
print(np.isclose(part.sum(), vol))
```

## quiz: Two assets each have 20% volatility and a correlation of 0.3. What is the volatility of a 50/50 mix?
- [ ] Exactly 20%
- [x] Below 20%
- [ ] Above 20%
> Unless the correlation is 1, part of the movement cancels out. Here it is about 16%.

## quiz: A stock's beta is 1.5 and you hold $1m of it. How do you hedge the market risk?
- [ ] Sell $1m of the index
- [x] Sell $1.5m of the index
- [ ] Sell $0.67m of the index
> The stock moves 1.5 times as much as the market, so the hedge is beta times the value.

## quiz: What do risk contributions add up to?
- [ ] 1, always
- [x] The portfolio's volatility
- [ ] The sum of the individual volatilities
> Divide each by the total to get shares that add to 100%.

## quiz: Two assets have a correlation of 0. What does that tell you?
- [ ] They have nothing to do with each other
- [x] They have no straight-line relationship in this sample
- [ ] Holding both removes all risk
> Correlation only sees straight lines. The assets could still crash together.

## problem port-vol | Portfolio volatility
Write `portfolio_vol(weights, vols, corr)` that returns the portfolio's volatility, rounded to 6 decimals. `weights` and `vols` are lists, and `corr` is a list of lists holding the correlation matrix.
```python starter
import numpy as np

def portfolio_vol(weights, vols, corr):
    pass
```
```python tests
portfolio_vol([0.5, 0.5], [0.2, 0.2], [[1, 0.3], [0.3, 1]]) ==> 0.161245
portfolio_vol([0.5, 0.5], [0.2, 0.2], [[1, 1], [1, 1]]) ==> 0.2
portfolio_vol([0.5, 0.5], [0.2, 0.2], [[1, -1], [-1, 1]]) ==> 0.0
portfolio_vol([1, -1], [0.3, 0.2], [[1, 0.5], [0.5, 1]]) ==> 0.264575
```
```python solution
import numpy as np

def portfolio_vol(weights, vols, corr):
    # Dollar-weighted vols let us use the correlation matrix directly.
    x = np.array(weights) * np.array(vols)
    return round(float(np.sqrt(max(x @ np.array(corr) @ x, 0))), 6)
```
> hint: Covariance of i and j is `vol_i * vol_j * corr_ij`. `np.outer(vols, vols) * corr` builds the whole matrix.
> hint: Then it is `sqrt(w @ cov @ w)`.

## problem beta-hedge | Beta and the hedge
Write `hedge_ratio(asset, market, value)`. The first two are lists of returns, and `value` is the dollars held in the asset. Return a tuple `(beta, hedge)`: beta rounded to 4 decimals, and the dollars of index to trade, rounded to the nearest dollar. Negative means sell.

Calculate the hedge with the unrounded beta.
```python starter
import numpy as np

def hedge_ratio(asset, market, value):
    pass
```
```python tests
hedge_ratio([0.02, -0.01, 0.03, 0.0], [0.01, -0.01, 0.02, 0.0], 1000) ==> (1.4, -1400)
hedge_ratio([0.01, -0.01], [0.01, -0.01], 500) ==> (1.0, -500)
hedge_ratio([-0.02, 0.02, 0.0], [0.01, -0.01, 0.0], 100) ==> (-2.0, 200)
```
```python solution
import numpy as np

def hedge_ratio(asset, market, value):
    cov = np.cov(asset, market)          # 2 x 2, sample version
    beta = cov[0, 1] / cov[1, 1]
    return round(float(beta), 4), round(float(-beta * value))
```
> hint: `np.cov(a, b)` returns a 2 by 2 matrix: variances on the diagonal, the covariance off it.
> hint: Use the same `ddof` for both parts. Mixing `np.cov` with `np.var` is a classic bug, because their defaults differ.

## project risk-report | Portfolio risk report
Write `risk_report(rets, values)`. `rets` is a table of daily returns, and `values` maps each asset to the dollars held, where shorts are negative. Return a table with one row per asset and these columns:

- `asset` and `value`
- `vol`: annualised volatility of the asset, rounded to 4 decimals
- `risk`: the asset's contribution to the portfolio's **daily volatility in dollars**, rounded to 2 decimals
- `share`: that contribution divided by the total, rounded to 4 decimals

Sort by `risk`, largest first, and number the index from 0. The order of `values` may differ from the columns of `rets`, and `rets` may hold assets you don't own.
```python starter
import numpy as np
import pandas as pd

def risk_report(rets, values):
    pass
```
```python tests
book = {"GOLD": 200_000, "TECH": 400_000, "BANK": 400_000}
r = risk_report(rets, book)
list(r.columns) ==> ["asset", "value", "vol", "risk", "share"]
r["asset"].tolist()[0] ==> "TECH"
round(float(r["share"].sum()), 3) ==> 1.0
w = pd.Series(book)
abs(r["risk"].sum() - (rets[w.index] @ w).std()) < 0.05 ==> True
abs(r["vol"].iloc[0] - rets["TECH"].std() * 252 ** 0.5) < 0.0001 ==> True
r.index.tolist() ==> [0, 1, 2]
pair = risk_report(rets, {"TECH": 100_000, "BANK": -100_000})
sorted(pair["asset"]) ==> ["BANK", "TECH"]
two = pd.DataFrame({"A": [0.01, -0.01, 0.01, -0.01], "B": [0.02, 0.02, -0.02, -0.02]})
risk_report(two, {"A": 300, "B": 200})["share"].tolist() ==> [0.64, 0.36]
```
```python solution
import numpy as np
import pandas as pd

def risk_report(rets, values):
    held = pd.Series(values, dtype=float)
    r = rets[held.index]                 # same assets, same order
    cov = r.cov()
    total = np.sqrt(held @ cov @ held)
    risk = held * (cov @ held) / total
    out = pd.DataFrame({
        "asset": held.index,
        "value": held.to_numpy(),
        "vol": (r.std() * np.sqrt(252)).round(4).to_numpy(),
        "risk": risk.round(2).to_numpy(),
        "share": (risk / total).round(4).to_numpy(),
    })
    return out.sort_values("risk", ascending=False).reset_index(drop=True)
```
> hint: Turn `values` into a Series and select `rets[held.index]`, so both are in the same order. A mismatch here gives wrong numbers and no error.
> hint: With dollars in place of weights, `sqrt(v @ cov @ v)` is in dollars.
> hint: The contribution is `v * (cov @ v) / total`.
> talk: Explain to a portfolio manager why a 40% position can be 60% of the risk. :: It moves more than the others, and it moves with them. Contribution depends on volatility and on correlation with the rest of the book, not only on size.
> talk: What is the main weakness of this report? :: It relies on past covariances, which change, especially in a crisis. I'd show it over a short and a long window, and next to a stress test.

## cards
- What is the formula for portfolio volatility? :: `sqrt(w @ cov @ w)`
- What is the formula for beta? :: `cov(asset, market) / var(market)`
- What is the formula for risk contribution, and what do contributions add up to? :: `w * (cov @ w) / vol`. They add up to the portfolio's volatility.
- How do correlation and covariance relate? :: Correlation is covariance divided by both standard deviations, so it runs from -1 to 1.
- What often happens to correlations in a crisis? :: They rise toward 1, so diversification helps least when you need it most.

## sheet
| Quantity | Formula | Code |
| --- | --- | --- |
| Annual volatility | σ × √252 | `r.std() * np.sqrt(252)` |
| Correlation | cov / (σa σb) | `rets.corr()` |
| Portfolio volatility | √(w′Σw) | `np.sqrt(w @ cov @ w)` |
| Beta | cov(a, m) / var(m) | `a.cov(m) / m.var()` |
| Hedge | -beta × value | |
| Risk contribution | w × (Σw) / σ | `w * (cov @ w) / vol` |

**Two assets:** σ² = w₁²σ₁² + w₂²σ₂² + 2w₁w₂ρσ₁σ₂

- Portfolio volatility is below the weighted average unless every correlation is 1.
- Line up assets by name before multiplying.
- NumPy's `var` divides by n, while `np.cov` and pandas divide by n - 1.
- Correlation sees only straight-line links, and it changes in a crisis.
