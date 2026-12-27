---
summary: Decisions and repetition, and the running-value pattern behind half of all interview questions.
video: 6iF8Xb7Z3wQ | Python Tutorial for Beginners 7: Loops and Iterations - For/While Loops
---
## slide: Choose a branch
Python checks `if`, then each `elif`, and takes the **first** one that is true. The order matters: put the strictest test first.

Comparisons can chain, as in `0 < x < 10`.

```python
def alert(loss_pct):
    if loss_pct >= 10:
        return "stop trading"
    elif loss_pct >= 5:
        return "warn"
    else:
        return "ok"

print(alert(12), alert(5), alert(1))
```

## slide: What counts as false
In an `if`, these count as **false**: `0`, `0.0`, `""`, `[]`, `{}`, `None` and `False`. Everything else is true.

Be careful with numbers. A price of `0` and a missing price are different things, so test for missing with `is None`.

`and` and `or` stop as soon as the answer is known, so `x != 0 and 1 / x > 2` is safe.

```python
price = 0
if not price:
    print("looks missing, but it is zero")
if price is None:
    print("really missing")
x = 0
print(x != 0 and 1 / x > 2)
```

## slide: Loop over the things, not the positions
A `for` loop hands you each item directly. When you need the position too, use `enumerate`. To walk two lists together, use `zip`.

Writing `for i in range(len(prices))` is rarely needed, and interviewers notice it.

```python
prices = [101, 99, 104]
for p in prices:
    print(p, end=" ")
print()
for i, p in enumerate(prices, start=1):
    print(f"day {i}: {p}")
for name, p in zip(["AAPL", "MSFT"], prices):
    print(name, p)
```

## slide: Range, break, continue, while
`range(5)` gives 0 to 4. `range(2, 10, 3)` gives 2, 5, 8.

`break` leaves the loop, and `continue` jumps to the next item. Use `while` when you don't know how many rounds you need.

```python
balance, years = 1000, 0
while balance < 2000:
    balance *= 1.07
    years += 1
print(years, "years to double at 7%")

for day, pnl in enumerate([50, -20, -900, 30]):
    if pnl < -500:
        print("limit breached on day", day)
        break
```

## slide: Carry a running value
Start a variable before the loop and update it on each step. Totals, counts, highest-so-far and streaks all have this shape.

Start a maximum at the **first item**, not at 0. Zero is wrong when every value is negative.

```python
pnls = [-5, -2, -9]
best = pnls[0]
total = 0
for p in pnls:
    total += p
    if p > best:
        best = p
print(total, best)
```

## quiz: What does this print?
```python
for i in range(1, 8, 3):
    print(i, end=" ")
```
- [ ] `1 4 7 8`
- [x] `1 4 7`
- [ ] `1 3 6`
- [ ] `3 6`
> It starts at 1, steps by 3, and stops before 8.

## quiz: `price` may be missing (`None`) or may truly be 0. Which test finds only missing prices?
- [ ] `if not price`
- [x] `if price is None`
- [ ] `if price == False`
> `not price` is also true for 0.

## quiz: What does this print?
```python
total = 0
for n in [4, 7, 10, 3]:
    if n == 10:
        continue
    if n < 4:
        break
    total += n
print(total)
```
- [ ] `14`
- [ ] `21`
- [x] `11`
- [ ] `24`
> 4 and 7 are added. 10 is skipped by `continue`, and 3 ends the loop before being added.

## quiz: What is wrong with starting at `best = 0` when finding the largest daily P&L?
- [ ] Nothing
- [x] It gives 0 if every day lost money
- [ ] It makes the loop slower
> 0 would never be replaced. Start from the first value.

## problem fizz | Limit labels
This is FizzBuzz in work clothes. Write `labels(n)` that returns a list for the numbers 1 to `n`: `"risk"` for multiples of 3, `"desk"` for multiples of 5, `"riskdesk"` for multiples of both, and the number itself otherwise.
```python starter
def labels(n):
    pass
```
```python tests
labels(5) ==> [1, 2, "risk", 4, "desk"]
labels(15)[-1] ==> "riskdesk"
labels(0) ==> []
len(labels(30)) ==> 30
```
```python solution
def labels(n):
    out = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            out.append("riskdesk")
        elif i % 3 == 0:
            out.append("risk")
        elif i % 5 == 0:
            out.append("desk")
        else:
            out.append(i)
    return out
```
> hint: Check for both first. Otherwise the test for 3 catches 15 before you get there.
> hint: `range(1, n + 1)` includes n.

## problem streak | Longest losing streak
Write `losing_streak(pnls)` that returns the largest number of losing days in a row. A day of exactly 0 is not a loss.
```python starter
def losing_streak(pnls):
    pass
```
```python tests
losing_streak([5, -1, -2, 3, -1]) ==> 2
losing_streak([-1, -1, -1]) ==> 3
losing_streak([1, 0, 2]) ==> 0
losing_streak([]) ==> 0
losing_streak([-1, 0, -1, -4]) ==> 2
```
```python solution
def losing_streak(pnls):
    current = longest = 0
    for p in pnls:
        if p < 0:
            current += 1
            longest = max(longest, current)
        else:
            current = 0
    return longest
```
> hint: Keep two values: the streak you are in now, and the longest so far.
> hint: What should happen to the current streak on a day that isn't a loss?

## project drawdown | Maximum drawdown
Drawdown is how far a portfolio has fallen from its highest point so far. The **maximum drawdown** is the worst such fall, and every risk report shows it.

Write `max_drawdown(values)` that returns it as a positive fraction, rounded to 4 decimals.

For `[100, 120, 90, 130, 117]` the peak of 120 falls to 90, which is 30 / 120 = `0.25`. The later fall from 130 to 117 is only 0.1.
```python starter
def max_drawdown(values):
    pass
```
```python tests
max_drawdown([100, 120, 90, 130, 117]) ==> 0.25
max_drawdown([100, 110, 120]) ==> 0.0
max_drawdown([100, 50, 200, 90]) ==> 0.55
max_drawdown([80]) ==> 0.0
max_drawdown([10, 9, 8, 7]) ==> 0.3
```
```python solution
def max_drawdown(values):
    peak = values[0]
    worst = 0.0
    for v in values:
        peak = max(peak, v)
        worst = max(worst, (peak - v) / peak)
    return round(worst, 4)
```
> hint: Carry two values through the loop: the highest value so far, and the worst fall so far.
> hint: At each step, update the peak first. Then the fall is `(peak - v) / peak`.
> talk: How fast is this, and could it be faster? :: It makes one pass, so it is O(n) time and O(1) extra memory. Every value has to be looked at, so O(n) is the best possible.
> talk: Why not take the overall maximum and minimum? :: The low has to come after the high. In 50, 200, 190 the minimum comes first, so max and min would report a 75% fall that never happened.

## cards
- Which values count as false in an `if`? :: `0`, `0.0`, `""`, empty containers, `None`, `False`
- How do you loop with positions as well as items? :: `for i, x in enumerate(items):`
- What does `range(2, 10, 3)` give? :: 2, 5, 8
- How do `break` and `continue` differ? :: `break` leaves the loop. `continue` skips to the next item.
- What two values do you carry to find maximum drawdown in one pass? :: The peak so far and the worst fall so far

## sheet
```python
for x in items: ...
for i, x in enumerate(items): ...
for a, b in zip(xs, ys): ...
while not done: ...
```

- `range(start, stop, step)` leaves out the stop.
- The first true branch wins, so put the strictest test first.
- Test for missing with `is None`, not `not x`.
- `and` and `or` stop early: `x != 0 and 1 / x > 2` is safe.

**The running-value pattern**

```python
best = items[0]          # not 0
for x in items:
    best = max(best, x)
```

**Maximum drawdown**: carry the peak and the worst `(peak - v) / peak`. O(n) time, O(1) memory.
