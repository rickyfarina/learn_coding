---
summary: Answer probability questions by running them thousands of times, know how far off you are, and price an option.
---
## setup
```python
import numpy as np
```
## slide: Let the computer roll the dice
If you can **describe** a random game, you can estimate the answer: play it many times and take the average.

The average of many plays approaches the **expected value**. A share of plays where something happened approaches its **probability**.

```python
rng = np.random.default_rng(1)
rolls = rng.integers(1, 7, size=(100_000, 2))     # each row is one play
total = rolls.sum(axis=1)
print("average", total.mean(), "exact", 7)
print("P(total >= 10)", (total >= 10).mean(), "exact", 6 / 36)
```

## slide: How far off am I?
A simulation gives an **estimate**. Its standard error is the standard deviation of the results divided by √n. The true answer is within about 2 standard errors 95% of the time.

Because of the square root, being **10 times** more precise takes **100 times** more plays. Always report the error along with the estimate.

```python
rng = np.random.default_rng(1)
for n in (100, 10_000, 1_000_000):
    x = rng.integers(1, 7, n)
    error = x.std(ddof=1) / np.sqrt(n)
    print(f"{n:>9,}  {x.mean():.4f} +/- {2 * error:.4f}")
```

## slide: Decisions, worked backwards
A favourite interview question: you roll a die and may take the number in dollars, or roll once more and must take that. What is the game worth?

Work backwards. The last roll is worth 3.5. So keep a 4, 5 or 6 and reroll the rest: (4 + 5 + 6 + 3 × 3.5) / 6 = 4.25. Then check it by simulation.

```python
rng = np.random.default_rng(1)
first, second = rng.integers(1, 7, (2, 200_000))
print(np.where(first >= 4, first, second).mean())

value = 3.5                          # worth of the last roll
for extra in range(1, 4):
    value = sum(max(face, value) for face in range(1, 7)) / 6
    print(extra, "extra rolls:", round(value, 4))
```

## slide: Price paths
The standard model for a price makes each day's **log return** a random normal number. Add them up and take `exp` for the price.

The `-0.5 * vol**2` part looks odd. Without it, the average price would drift up, because `exp` stretches gains more than it shrinks losses.

```python
rng = np.random.default_rng(1)
spot, vol, days, paths = 100, 0.20, 250, 10_000
dt = 1 / 250
z = rng.standard_normal((paths, days))
steps = -0.5 * vol**2 * dt + vol * np.sqrt(dt) * z
prices = spot * np.exp(steps.cumsum(axis=1))
print("average end price", prices[:, -1].mean().round(2))
print("fell 20% at some point", (prices.min(axis=1) < 80).mean())
print("ended down 20%", (prices[:, -1] < 80).mean())
```

## slide: Price an option
A **call option** pays `max(price - strike, 0)` at the end. Its value is the average payoff, **discounted** back to today.

For pricing, the drift is the interest rate, not your own forecast. Compare with the Black-Scholes formula, which gives 10.45 here.

```python
rng = np.random.default_rng(1)
spot, strike, rate, vol, years = 100, 100, 0.05, 0.20, 1
z = rng.standard_normal(500_000)
end = spot * np.exp((rate - 0.5 * vol**2) * years + vol * np.sqrt(years) * z)
payoff = np.maximum(end - strike, 0) * np.exp(-rate * years)
error = payoff.std(ddof=1) / np.sqrt(len(payoff))
print(f"{payoff.mean():.3f} +/- {2 * error:.3f}")
```

## quiz: A simulation with 10,000 plays has an error of 0.02. How many plays bring it to 0.01?
- [ ] 20,000
- [x] 40,000
- [ ] 1,000,000
> Half the error takes four times the plays, because of the square root.

## quiz: You may roll a die twice and stop after the first roll if you like. When do you stop?
- [ ] On 3 or more
- [x] On 4 or more
- [ ] Only on 6
> A second roll is worth 3.5 on average, so keep anything above that.

## quiz: You toss a fair coin until the first head. How many tosses do you expect?
- [x] 2
- [ ] 1.5
- [ ] 3
> The expected number of tries is 1 / probability, and 1 / 0.5 is 2.

## quiz: Why give `default_rng` a fixed number?
- [ ] It makes the numbers more random
- [x] The same run gives the same results again
- [ ] It makes the code faster
> You can then repeat a result and find a bug. For a final answer, also check that a different seed barely changes it.

## problem estimate | An estimate with its error
Write `estimate(samples)` that returns a tuple `(mean, low, high)`: the average, and the 95% range of 1.96 standard errors either side. Use the sample standard deviation (`ddof=1`).
```python starter
def estimate(samples):
    pass
```
```python tests
estimate([1, 2, 3, 4, 5]) ==> (3, 1.6140707088743669, 4.385929291125633)
estimate(np.array([2.0, 2.0])) ==> (2, 2, 2)
lo_hi = estimate(np.random.default_rng(3).standard_normal(1_000_000))
abs(lo_hi[0]) < 0.005 ==> True
round(lo_hi[2] - lo_hi[1], 4) ==> 0.0039
```
```python solution
def estimate(samples):
    x = np.asarray(samples, dtype=float)
    mean = x.mean()
    margin = 1.96 * x.std(ddof=1) / np.sqrt(len(x))
    return mean, mean - margin, mean + margin
```
> hint: Convert to an array first, so that a list works too.

## problem stop-game | What is the game worth?
You roll a fair die with `sides` faces. After each roll you may stop and take the number in dollars, or roll again, for **at most** `rolls` rolls. On the last roll you must take what you get. Write `game_value(sides, rolls)` that returns the exact expected value if you play as well as possible. Don't simulate.
```python starter
def game_value(sides, rolls):
    pass
```
```python tests
game_value(6, 1) ==> 3.5
game_value(6, 2) ==> 4.25
game_value(6, 3) ==> 4.666666666666667
game_value(1, 5) ==> 1
game_value(20, 2) ==> 13
```
```python solution
def game_value(sides, rolls):
    value = 0                      # worth of having no rolls left
    for _ in range(rolls):
        value = sum(max(face, value) for face in range(1, sides + 1)) / sides
    return value
```
> hint: Start from the last roll and work backwards. What is each earlier roll worth if you know the value of continuing?
> hint: For each face you take the larger of that face and the value of continuing.
> talk: How would you explain the answer for two rolls? :: The second roll is worth 3.5, so I keep 4, 5 or 6 and otherwise roll again. Half the time I average 5, half the time 3.5, which gives 4.25.

## project option-pricer | Option pricer
Write `price_calls(spot, strike, rate, vol, years, barrier, steps, paths, seed)`. It simulates price paths and returns a dictionary:

- `call`: the value of a normal call option
- `error`: the standard error of that value
- `knock_out`: the value of the same call if it becomes **worthless** as soon as the price is **at or above** `barrier` at any step. The start counts as a step too.
- `hit`: the share of paths that touched the barrier

Rules: use log returns with drift `rate - 0.5 * vol**2`, split `years` into `steps` equal steps, and discount the payoffs. Use the **same paths** for both options. Avoid loops over paths.

The tests compare with known values and allow for random error.
```python starter
def price_calls(spot, strike, rate, vol, years, barrier, steps, paths, seed):
    pass
```
```python tests
r = price_calls(100, 100, 0.05, 0.2, 1, 130, 50, 100_000, 7)
abs(r["call"] - 10.4506) < 4 * r["error"] ==> True
0.03 < r["error"] < 0.06 ==> True
0 < r["knock_out"] < r["call"] ==> True
abs(r["knock_out"] - 3.94) < 0.2 ==> True
abs(r["hit"] - 0.22) < 0.02 ==> True
far = price_calls(100, 100, 0.05, 0.2, 1, 10_000, 10, 20_000, 1)
far["hit"] ==> 0
far["knock_out"] == far["call"] ==> True
gone = price_calls(100, 90, 0.05, 0.2, 1, 100, 10, 1000, 1)
[gone["knock_out"], gone["hit"]] ==> [0, 1]
price_calls(100, 100, 0.05, 0.2, 1, 130, 10, 1000, 5) == price_calls(100, 100, 0.05, 0.2, 1, 130, 10, 1000, 5) ==> True
```
```python solution
def price_calls(spot, strike, rate, vol, years, barrier, steps, paths, seed):
    rng = np.random.default_rng(seed)
    dt = years / steps
    z = rng.standard_normal((paths, steps))
    moves = (rate - 0.5 * vol**2) * dt + vol * np.sqrt(dt) * z
    prices = spot * np.exp(moves.cumsum(axis=1))

    payoff = np.maximum(prices[:, -1] - strike, 0) * np.exp(-rate * years)
    hit = (prices.max(axis=1) >= barrier) | (spot >= barrier)
    return {
        "call": float(payoff.mean()),
        "error": float(payoff.std(ddof=1) / np.sqrt(paths)),
        "knock_out": float(np.where(hit, 0, payoff).mean()),
        "hit": float(hit.mean()),
    }
```
> hint: Make one array of shape (paths, steps) with random numbers. `cumsum(axis=1)` adds up the returns along each path.
> hint: `prices.max(axis=1) >= barrier` tells you which paths touched the barrier. Don't forget the start.
> hint: `np.where(hit, 0, payoff)` sets those paths to zero.
> talk: Why is the knock-out cheaper? :: It loses exactly the paths where the price rose a lot, and those have the largest payoffs. Everything else is the same.
> talk: Checking only 50 times a year misses some touches. What does that do? :: The price can cross the barrier between two steps and come back. So the simulation sees too few hits and prices a continuously watched knock-out too high. More steps reduce it.

## cards
- How does the error of a simulation shrink? :: With the square root of n. Four times the plays halves the error.
- What is the standard error of an average? :: Standard deviation / √n
- What is the expected number of tries until a success with probability p? :: 1 / p
- How do you solve "you may stop or continue" games? :: Work backwards from the last step, and take the larger of stopping and continuing at each one
- How does simulation price an option? :: Simulate end prices with the interest rate as drift, average the payoffs, and discount to today

## sheet
```python
rng = np.random.default_rng(seed)
z = rng.standard_normal((paths, steps))
moves = (rate - 0.5 * vol**2) * dt + vol * np.sqrt(dt) * z
prices = spot * np.exp(moves.cumsum(axis=1))
```

| Question | Quick answer |
| --- | --- |
| Expected value | Sum of value × probability |
| At least one in n tries | 1 - (1 - p)ⁿ |
| Tries until the first success | 1 / p |
| P(A given B) | P(A and B) / P(B) |
| Stop or continue | Work backwards |

- Error = standard deviation / √n. The 95% range is about ±2 errors.
- Add expected values freely, even when the events depend on each other.
- Add **variances** only when they're independent (or uncorrelated).
- For a table of numbers, one row per path and one column per step.
