---
summary: One-line loops, any and all, and generators that handle data too big for memory.
video: 3dt4OGnU5sM | Python Tutorial: Comprehensions - How they work and why you should be using them
---
## slide: Build a list in one line
A comprehension replaces "start empty, loop, append". Read it as: **this, for each item, if a condition holds**.

```python
prices = [101.2, 99.5, 104.8, 98.1]
above = []
for p in prices:
    if p > 100:
        above.append(round(p))
print(above)
print([round(p) for p in prices if p > 100])
```

## slide: Filter or choose
An `if` at the **end** filters items out. An `if ... else` at the **front** keeps every item and chooses between two values.

If it takes two readings to understand, write a normal loop.

```python
pnl = [50, -20, 0, -5]
print([p for p in pnl if p < 0])
print(["loss" if p < 0 else "ok" for p in pnl])
```

## slide: Dictionaries and sets too
Curly brackets with a colon build a dictionary, and without one, a set. Flipping keys and values, or filtering a dictionary, takes one line.

`zip` with `dict` turns two lists into a lookup table.

```python
names, px = ["AAPL", "MSFT", "F"], [187.5, 410.0, 12.1]
prices = dict(zip(names, px))
print(prices)
print({k: v for k, v in prices.items() if v > 100})
print({n[0] for n in names})
```

## slide: Ask questions about a whole list
`any` is true if **at least one** item is true. `all` is true if **every** item is. Both stop at the first answer.

`all([])` is `True`, because there is nothing to break the rule. That surprises people.

To count matches, sum the conditions. `True` counts as 1.

```python
pnl = [50, -20, 30]
print(any(p < 0 for p in pnl))
print(all(p > -100 for p in pnl))
print(sum(p > 0 for p in pnl))
print(all([]), any([]))
```

## slide: Generators work one item at a time
Round brackets make a **generator**. It produces items when asked and never holds them all, so it can handle a file larger than memory.

A generator runs **once**. After that it is empty.

Inside a function, `yield` hands back one value and pauses there until the next is wanted.

```python
squares = (n * n for n in range(4))
print(sum(squares), sum(squares))

def running_total(xs):
    total = 0
    for x in xs:
        total += x
        yield total
print(list(running_total([5, -2, 10])))
```

## quiz: What does this print?
```python
print([x * 2 for x in range(5) if x % 2])
```
- [x] `[2, 6]`
- [ ] `[0, 4, 8]`
- [ ] `[1, 3]`
- [ ] `[2, 4]`
> `x % 2` is 1, so true, for odd numbers. 1 and 3 are kept, then doubled.

## quiz: Which one replaces negatives with 0 and keeps every item?
- [ ] `[x for x in xs if x > 0 else 0]`
- [x] `[x if x > 0 else 0 for x in xs]`
- [ ] `[0 for x in xs if x < 0]`
> Choosing between two values goes at the front. An `if` at the end can only filter, and takes no `else`.

## quiz: What does this print?
```python
g = (x for x in [1, 2, 3])
list(g)
print(list(g))
```
- [ ] `[1, 2, 3]`
- [x] `[]`
- [ ] An error
> The first `list(g)` used the generator up.

## quiz: What does `all([])` give?
- [x] `True`
- [ ] `False`
- [ ] An error
> No item breaks the rule. Check for an empty list separately when that matters.

## problem clean-prices | Usable prices
Write `usable(prices)`. `prices` maps tickers to a number or `None`. In one comprehension, return a new dictionary with uppercase tickers, keeping only prices that are present and above zero.
```python starter
def usable(prices):
    pass
```
```python tests
usable({"aapl": 187.5, "msft": None, "bad": -1, "f": 12}) ==> {"AAPL": 187.5, "F": 12}
usable({}) ==> {}
usable({"x": 0}) ==> {}
```
```python solution
def usable(prices):
    return {t.upper(): p for t, p in prices.items() if p is not None and p > 0}
```
> hint: Check `p is not None` first. `None > 0` raises an error, and `and` stops before reaching it.

## problem transpose | Flip a table
Write `transpose(rows)` that turns rows into columns. `[[1, 2, 3], [4, 5, 6]]` becomes `[[1, 4], [2, 5], [3, 6]]`. An empty table gives an empty list.
```python starter
def transpose(rows):
    pass
```
```python tests
transpose([[1, 2, 3], [4, 5, 6]]) ==> [[1, 4], [2, 5], [3, 6]]
transpose([[1], [2]]) ==> [[1, 2]]
transpose([]) ==> []
```
```python solution
def transpose(rows):
    return [list(column) for column in zip(*rows)]
```
> hint: `zip` can walk many lists together. `zip(*rows)` passes each row as a separate argument.
> hint: `zip` gives tuples. Convert each one to a list.

## project screen | Limit monitor
Write `limit_report(positions, prices, limits)`.

- `positions` is a list of dictionaries: `{"desk": ..., "ticker": ..., "qty": ...}`
- `prices` maps ticker to price
- `limits` maps desk to its largest allowed **gross exposure**, which is the sum of `abs(qty * price)`

Return a list of `(desk, gross, used)` for each desk in `limits`, where `used` is gross divided by limit, rounded to 2 decimals. Sort by `used`, highest first. A desk with no positions shows 0. Ignore positions with no price.
```python starter
def limit_report(positions, prices, limits):
    pass
```
```python tests
pos = [{"desk": "tech", "ticker": "AAPL", "qty": 100}, {"desk": "tech", "ticker": "MSFT", "qty": -50}, {"desk": "autos", "ticker": "F", "qty": 1000}, {"desk": "autos", "ticker": "ZZZ", "qty": 5}]
px = {"AAPL": 200, "MSFT": 400, "F": 12}
limit_report(pos, px, {"tech": 50000, "autos": 10000}) ==> [("autos", 12000, 1.2), ("tech", 40000, 0.8)]
limit_report(pos, px, {"tech": 80000, "rates": 5000}) ==> [("tech", 40000, 0.5), ("rates", 0, 0.0)]
limit_report([], px, {}) ==> []
```
```python solution
def limit_report(positions, prices, limits):
    report = []
    for desk, limit in limits.items():
        gross = sum(
            abs(p["qty"] * prices[p["ticker"]])
            for p in positions
            if p["desk"] == desk and p["ticker"] in prices
        )
        report.append((desk, gross, round(gross / limit, 2)))
    return sorted(report, key=lambda row: row[2], reverse=True)
```
> hint: For one desk, gross exposure is a `sum(...)` over a generator with two conditions.
> hint: Loop over `limits.items()`, build the tuples, then sort by the third item.
> talk: Your solution goes through every position once per desk. When does that matter, and what is the fix? :: With D desks and P positions it is O(D × P). With many desks, total the exposure in one pass into a dictionary keyed by desk, then build the report. That is O(D + P).
> talk: Is silently ignoring positions with no price a good idea? :: Not in production, because the report would understate risk. I'd return the skipped tickers too, or raise an alert.

## cards
- Where does the condition go when filtering, and where when choosing? :: Filter: `[x for x in xs if c]`. Choose: `[a if c else b for x in xs]`.
- How do you count the items that match a condition? :: `sum(x > 0 for x in xs)`, since True counts as 1
- What is `all([])`? :: `True`
- What happens the second time you loop over a generator? :: Nothing. It is already used up.
- How do you turn rows into columns? :: `zip(*rows)`

## sheet
```python
[f(x) for x in xs if cond]        # list, filtered
[a if cond else b for x in xs]    # list, choosing
{k: v for k, v in d.items()}      # dictionary
{f(x) for x in xs}                # set
(f(x) for x in xs)                # generator, runs once
```

- `any(...)`, `all(...)`, `sum(cond for x in xs)` answer questions about a whole list.
- `dict(zip(keys, values))` builds a lookup. `zip(*rows)` flips a table.
- `yield` hands back one value and pauses. Use generators when the data doesn't fit in memory.
- If a comprehension needs a second reading, write a loop.
