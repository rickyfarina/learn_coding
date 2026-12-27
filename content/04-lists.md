---
summary: Ordered collections, sorting by a key, and why two names can share one list.
video: W8KRzm-HUcc | Python Tutorial for Beginners 4: Lists, Tuples, and Sets
---
## slide: Build and change a list
Lists keep order and can change. The daily tools:

- `append(x)` adds one item to the end. `extend(xs)` adds many.
- `pop()` removes and returns the last item.
- `insert(0, x)` and `pop(0)` work at the front, but they are **slow**, because every other item has to move.

These methods change the list and return `None`.

```python
trades = [100, -50]
trades.append(75)
trades.extend([20, 30])
last = trades.pop()
print(trades, last)
print(trades.append(1))   # None, not the list
```

## slide: Two names, one list
`b = a` does **not** copy a list. Both names point at the same one, so a change through either name shows in both.

Copy with `a.copy()` or `a[:]`. These copies are shallow: a list inside the list is still shared. For nested data use `copy.deepcopy`.

```python
a = [1, 2, 3]
b = a
c = a.copy()
b.append(4)
print(a, c)
print(a is b, a is c)

grid = [[0] * 2] * 2      # the classic trap
grid[0][0] = 9
print(grid)
```

## slide: Sort by anything
`sorted(xs)` returns a new list. `xs.sort()` sorts in place and returns `None`.

`key` says **what to sort by**, one item at a time. A `lambda` is a small function written in place. To sort by two things, return a tuple, and put a minus on a number to reverse just that part.

```python
book = [("AAPL", 500), ("TSLA", 900), ("MSFT", 500)]
print(sorted(book, key=lambda row: row[1], reverse=True))
# biggest first, then name A to Z
print(sorted(book, key=lambda row: (-row[1], row[0])))
```

## slide: Tuples and unpacking
A tuple is a list that can't change. Use one for a fixed record, such as `(ticker, quantity, price)`. Because it can't change, it can be a dictionary key, and a list can't.

Unpacking gives each part a name. `*rest` collects whatever remains.

```python
trade = ("AAPL", 100, 187.5)
ticker, qty, price = trade
print(ticker, qty * price)
first, *rest = [10, 20, 30]
print(first, rest)
a, b = 1, 2
a, b = b, a               # swap
print(a, b)
```

## slide: Slices and totals
Slicing works as it does on strings, and always gives a new list. `sum`, `min`, `max` and `len` cover most summaries.

Never add to or remove from a list while looping over it. Items get skipped. Build a new list instead.

```python
pnl = [120, -40, 300, -10, 80]
print(pnl[-3:], sum(pnl[-3:]) / 3)
print(max(pnl), min(pnl), len(pnl))
bad = [1, 1, 2]
for x in bad:
    if x == 1:
        bad.remove(x)
print(bad)                # a 1 survived
```

## quiz: What does this print?
```python
a = [1, 2]
b = a
b.append(3)
print(a)
```
- [ ] `[1, 2]`
- [x] `[1, 2, 3]`
- [ ] An error
> `b = a` gives the same list a second name.

## quiz: What does this print?
```python
xs = [3, 1, 2]
ys = xs.sort()
print(ys)
```
- [ ] `[1, 2, 3]`
- [ ] `[3, 1, 2]`
- [x] `None`
> `.sort()` changes the list in place and returns `None`. Use `sorted(xs)` when you want a new list.

## quiz: Which sorts `rows` of `(name, pnl)` from largest to smallest P&L?
- [x] `sorted(rows, key=lambda r: r[1], reverse=True)`
- [ ] `sorted(rows, key=r[1])`
- [ ] `rows.sort(r[1], reverse=True)`
> `key` needs a function that takes one row and returns the value to sort by.

## quiz: Why can a tuple be a dictionary key when a list can't?
- [ ] Tuples are shorter
- [x] Tuples can't change, so their hash stays valid
- [ ] Lists can hold mixed types
> Dictionaries find keys by hash. If a key could change, it could no longer be found.

## problem top-n | Biggest positions
Write `biggest(book, n)`. `book` is a list of `(ticker, value)`, where shorts are negative. Return the tickers of the `n` largest positions **by absolute size**, largest first. Break ties alphabetically.
```python starter
def biggest(book, n):
    pass
```
```python tests
biggest([("AAPL", 500), ("TSLA", -900), ("MSFT", 700)], 2) ==> ["TSLA", "MSFT"]
biggest([("B", 5), ("A", -5), ("C", 1)], 2) ==> ["A", "B"]
biggest([("A", 1)], 5) ==> ["A"]
biggest([], 3) ==> []
```
```python solution
def biggest(book, n):
    ranked = sorted(book, key=lambda row: (-abs(row[1]), row[0]))
    out = []
    for ticker, value in ranked[:n]:
        out.append(ticker)
    return out
```
> hint: The sort key can use `abs()`.
> hint: A tuple key handles the tie: `(-abs(value), ticker)`.

## problem merge-sorted | Merge two sorted lists
Write `merge(a, b)` that combines two lists that are already sorted into one sorted list. Don't call `sort` or `sorted`. Interviewers want to see you walk both lists together.
```python starter
def merge(a, b):
    pass
```
```python tests
merge([1, 4, 9], [2, 3, 10]) ==> [1, 2, 3, 4, 9, 10]
merge([], [1, 2]) ==> [1, 2]
merge([5], []) ==> [5]
merge([1, 1], [1]) ==> [1, 1, 1]
"sort(" in CODE or "sorted(" in CODE ==> False
```
```python solution
def merge(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    # One list is used up. The rest of the other is already in order.
    return out + a[i:] + b[j:]
```
> hint: Keep a position in each list. Compare the two current items, take the smaller, and move that position on.
> hint: When one list runs out, add everything left in the other: `a[i:]` or `b[j:]`.

## project fifo | First-in, first-out P&L
When you sell shares bought at different prices, FIFO accounting sells the **oldest shares first**. It is a common interview task, because it tests careful handling of partial fills.

Write `fifo_pnl(trades)`. Each trade is `(quantity, price)`: positive buys, negative sells. Return a tuple of the total realised P&L and a list of the lots still open, oldest first, as `(quantity, price)`.

Buy 100 at 10, buy 100 at 12, then sell 150 at 15. That earns 100 × 5 + 50 × 3 = 650 and leaves 50 at 12.

You never sell more than you hold. Don't change the list you were given.
```python starter
def fifo_pnl(trades):
    pass
```
```python tests
fifo_pnl([(100, 10), (100, 12), (-150, 15)]) ==> (650, [(50, 12)])
fifo_pnl([(100, 10)]) ==> (0, [(100, 10)])
fifo_pnl([(10, 5), (-10, 4)]) ==> (-10, [])
fifo_pnl([(10, 5), (-4, 6), (10, 7), (-8, 8)]) ==> (24, [(8, 7)])
sample = [(5, 1), (-5, 2)]
fifo_pnl(sample) ==> (5, [])
sample ==> [(5, 1), (-5, 2)]
```
```python solution
def fifo_pnl(trades):
    lots = []                      # open lots, oldest first
    realised = 0
    for qty, price in trades:
        if qty > 0:
            lots.append((qty, price))
            continue
        to_sell = -qty
        while to_sell > 0:
            lot_qty, lot_price = lots[0]
            used = min(lot_qty, to_sell)
            realised += used * (price - lot_price)
            to_sell -= used
            if used == lot_qty:
                lots.pop(0)
            else:
                lots[0] = (lot_qty - used, lot_price)
    return realised, lots
```
> hint: Keep a list of open lots. A buy appends a lot.
> hint: For a sell, loop while shares remain to be sold. Use `min(lot size, shares left)` from the oldest lot each time.
> hint: If the lot is used up, remove it. Otherwise replace it with a smaller one. Tuples can't be edited, so build a new one.
> talk: Which operation is slow when there are many lots? :: `lots.pop(0)` moves every remaining item, so it is O(n). A `collections.deque` has `popleft()`, which is O(1).
> talk: How would you test this? :: A sale that ends exactly at a lot boundary, one that spans several lots, one that uses part of a lot, no sales at all, and a sale at a loss. I'd also check that realised plus unrealised P&L matches total P&L.

## cards
- What does `b = a` do when `a` is a list? :: Gives the same list a second name. Copy with `a.copy()`.
- How do `sorted(xs)` and `xs.sort()` differ? :: `sorted` returns a new list. `.sort()` changes the list and returns `None`.
- How do you sort by value descending, then name ascending? :: `key=lambda r: (-r.value, r.name)`, using a tuple key
- Why is `pop(0)` slow on a long list? :: Every remaining item moves one place, so it is O(n). Use `deque.popleft()`.
- What is wrong with `[[0] * 3] * 3`? :: All three rows are the same list. Use `[[0] * 3 for _ in range(3)]`.

## sheet
| Task | Code |
| --- | --- |
| Add to the end | `xs.append(x)`, `xs.extend(ys)` |
| Remove the last | `xs.pop()` |
| Last three | `xs[-3:]` |
| New sorted list | `sorted(xs, key=..., reverse=True)` |
| Two-level sort | `key=lambda r: (-r[1], r[0])` |
| Copy | `xs.copy()`, or `copy.deepcopy(xs)` for nested data |
| Unpack | `a, b = pair`, `first, *rest = xs` |

- `b = a` shares the list. A change through one shows in the other.
- Don't add or remove items while looping over the same list.
- Tuples can't change, so they can be dictionary keys.
- Work at the end of a list is fast. Work at the front is O(n).
