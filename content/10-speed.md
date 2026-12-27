---
summary: Judge how code scales, and pick the container that makes a slow answer fast.
video: SmutQEAp1w8 | Big-O Runtime Complexity List and Set Operations
---
## slide: What Big O tells you
Big O describes how the work **grows** as the input grows. Constants are dropped, because doubling the input matters more than the exact step count.

| Name | 1,000 items | 1,000,000 items |
| --- | --- | --- |
| O(1) | 1 | 1 |
| O(log n) | 10 | 20 |
| O(n) | 1,000 | 1,000,000 |
| O(n log n) | 10,000 | 20,000,000 |
| O(n²) | 1,000,000 | 1,000,000,000,000 |

Python does roughly ten million simple steps a second. At a million items, O(n²) would take more than a day.

```python
import math
for n in (1_000, 1_000_000):
    print(n, round(math.log2(n)), round(n * math.log2(n)), n * n)
```

## slide: Read it off the code
- One loop over the data: **O(n)**
- A loop inside a loop: **O(n²)**
- Halving what's left each time: **O(log n)**
- Sorting: **O(n log n)**
- Steps one after another **add**, and the biggest wins. Steps inside each other **multiply**.

Watch for hidden loops. `x in some_list`, `list.count`, slicing and `sum` each walk the data.

```python
def slow(xs):                       # O(n^2)
    return [x for x in xs if xs.count(x) > 1]

def fast(xs):                       # O(n)
    counts = {}
    for x in xs:
        counts[x] = counts.get(x, 0) + 1
    return [x for x in xs if counts[x] > 1]

print(slow([1, 2, 1, 3]), fast([1, 2, 1, 3]))
```

## slide: Know your containers
| Operation | list | dict or set | deque |
| --- | --- | --- | --- |
| Add at the end | O(1) | O(1) | O(1) |
| Add or remove at the front | O(n) | | O(1) |
| Is x in it? | O(n) | O(1) | O(n) |
| Get by position | O(1) | | O(n) in the middle |

Changing one container is often the whole answer. See for yourself:

```python
import time
ids = list(range(20_000))
as_set = set(ids)
for name, box in (("list", ids), ("set", as_set)):
    t = time.perf_counter()
    hits = sum(i in box for i in range(0, 40_000, 100))
    print(name, hits, f"{(time.perf_counter() - t) * 1000:.2f} ms")
```

## slide: Tools from the standard library
- `Counter`: counting, and `most_common(k)`
- `defaultdict(list)`: grouping
- `deque`: a queue, or a window with `maxlen`
- `heapq`: the k largest without sorting everything, in O(n log k)
- `bisect`: a position in a **sorted** list, in O(log n)

```python
import heapq
from bisect import bisect_right
from collections import deque
print(heapq.nlargest(2, [5, 1, 9, 7]))
last3 = deque(maxlen=3)
for x in range(6):
    last3.append(x)
print(last3)
times, px = [900, 930, 1000], [10, 11, 12]
print(px[bisect_right(times, 945) - 1])   # latest price at 9:45
```

## slide: How to handle an interview problem
1. **Repeat it back** and ask about edge cases: empty, one item, duplicates, negatives.
2. Work a small example by hand.
3. Say the **simple solution** and its Big O first.
4. Find the repeated work, and remove it with a dictionary, a set, sorting or two pointers.
5. Write it, talking as you go.
6. Walk through your example, line by line, before saying you're done.

A correct slow answer beats an unfinished clever one.

```python
# Step 3: compare every pair, O(n^2)
def has_pair_slow(xs, target):
    return any(xs[i] + xs[j] == target for i in range(len(xs)) for j in range(i))
# Step 4: the repeated work is searching for a partner, so remember them, O(n)
def has_pair(xs, target):
    seen = set()
    for x in xs:
        if target - x in seen:
            return True
        seen.add(x)
    return False
print(has_pair_slow([3, 8, 4], 12), has_pair([3, 8, 4], 12))
```

## quiz: What is the Big O?
```python
for a in xs:
    if a in ys:      # ys is a list
        print(a)
```
Both lists have n items.
- [ ] O(n)
- [x] O(n²)
- [ ] O(n log n)
> `in` on a list is a hidden loop, so this is a loop inside a loop. Turning `ys` into a set makes it O(n).

## quiz: A function sorts a list and then loops over it once. What is the Big O?
- [ ] O(n)
- [x] O(n log n)
- [ ] O(n² log n)
> The steps come one after another, so they add, and the biggest wins.

## quiz: You need the 10 largest trades out of 10 million. What fits best?
- [ ] Sort them all, then slice
- [x] `heapq.nlargest(10, trades)`
- [ ] Call `max` ten times and remove each
> A heap of 10 needs one pass, O(n log k), and holds only 10 items. Sorting also works, but does more and needs everything in memory.

## quiz: Which container suits a queue where you add at one end and remove at the other?
- [ ] list
- [ ] set
- [x] `deque`
> `list.pop(0)` moves every other item. `deque.popleft()` is O(1).

## problem first-repeat | First repeated id
Write `first_repeat(ids)` that returns the first id that has **already appeared**, reading left to right, or `None`. It must handle 100,000 ids in well under a second.
```python starter
def first_repeat(ids):
    pass
```
```python tests
first_repeat(["a", "b", "c", "b", "a"]) ==> "b"
first_repeat([1, 2, 3]) ==> None
first_repeat([]) ==> None
import time
big = list(range(100_000)) + [99_999]
t = time.perf_counter()
first_repeat(big) ==> 99_999
time.perf_counter() - t < 1.0 ==> True
```
```python solution
def first_repeat(ids):
    seen = set()
    for i in ids:
        if i in seen:
            return i
        seen.add(i)
    return None
```
> hint: Remember what you've seen. Which container answers "is it in here?" fastest?

## problem as-of | Price at a given time
Write `price_at(times, prices, when)`. `times` is sorted, and `prices[i]` was the price from `times[i]` on. Return the latest price at or before `when`, or `None` if `when` is before the first time. It will be called millions of times, so don't loop.
```python starter
def price_at(times, prices, when):
    pass
```
```python tests
price_at([900, 930, 1000], [10, 11, 12], 945) ==> 11
price_at([900, 930, 1000], [10, 11, 12], 930) ==> 11
price_at([900, 930, 1000], [10, 11, 12], 850) ==> None
price_at([900, 930, 1000], [10, 11, 12], 1600) ==> 12
"for " in CODE or "while " in CODE ==> False
```
```python solution
from bisect import bisect_right

def price_at(times, prices, when):
    # bisect_right counts how many times are <= when.
    i = bisect_right(times, when)
    return prices[i - 1] if i else None
```
> hint: `bisect_right(times, when)` tells you how many times are at or before `when`.
> hint: Position -1 is the last item in Python, so handle a count of 0 separately.

## project best-trade | Best single trade
You have a list of prices, one per day. You may buy once and sell once, on a **later** day.

Write `best_trade(prices)` that returns `(profit, buy_day, sell_day)`, with days counted from 0. If no trade makes money, return `(0, None, None)`. If several trades tie, return the one that sells earliest.

Say the O(n²) version out loud first. Then write the O(n) one: 200,000 prices must take under a second.
```python starter
def best_trade(prices):
    pass
```
```python tests
best_trade([7, 1, 5, 3, 6, 4]) ==> (5, 1, 4)
best_trade([9, 7, 4, 1]) ==> (0, None, None)
best_trade([]) ==> (0, None, None)
best_trade([3, 8, 1, 6]) ==> (5, 0, 1)
best_trade([10, 12, 2, 5]) ==> (3, 2, 3)
import time
big = [100 + (i * 7919) % 1000 for i in range(200_000)]
t = time.perf_counter()
best_trade(big)[0] ==> 999
time.perf_counter() - t < 1.0 ==> True
```
```python solution
def best_trade(prices):
    best = (0, None, None)
    low_day = 0
    for day, price in enumerate(prices):
        if price < prices[low_day]:
            low_day = day
        profit = price - prices[low_day]
        if profit > best[0]:          # strictly more, so the earliest sale wins ties
            best = (profit, low_day, day)
    return best
```
> hint: On each day, the best sale is against the lowest price **so far**.
> hint: Carry two things through one loop: the day of the lowest price, and the best trade found.
> talk: Explain why one pass is enough. :: Any best trade sells on some day. For that day the best buy is the lowest earlier price, which I already carry. So checking each day once covers every possible best trade.
> talk: How would it change if you could trade as often as you like? :: Add up every rise from one day to the next. Any longer climb is the sum of its daily rises, so that total is the most you can earn.

## cards
- What is the Big O of `x in xs` for a list, and for a set? :: O(n) for a list, O(1) on average for a set
- What is the Big O of sorting? :: O(n log n)
- Two loops one after the other, or one inside the other? :: One after the other adds: O(n). Inside multiplies: O(n²).
- Which tool finds the k largest without a full sort? :: `heapq.nlargest(k, xs)`, O(n log k)
- What does `bisect_right(xs, v)` give? :: How many items in the sorted list are at or below `v`, in O(log n)
- What do you say before writing the clever solution? :: The simple solution and its Big O

## sheet
| Pattern in the code | Big O |
| --- | --- |
| Dictionary or set lookup | O(1) |
| Halve what's left | O(log n) |
| One loop | O(n) |
| Sort | O(n log n) |
| Loop in a loop | O(n²) |

**Hidden loops:** `in` on a list, `count`, `index`, `insert(0, x)`, `pop(0)`, slicing, `sum`, `max`.

| Need | Use |
| --- | --- |
| Count | `Counter` |
| Group | `defaultdict(list)` |
| Queue or fixed window | `deque(maxlen=n)` |
| Top k | `heapq.nlargest(k, xs)` |
| Position in a sorted list | `bisect_right(xs, v)` |

**In the interview:** repeat the question, ask about edge cases, do an example, say the simple answer and its Big O, remove the repeated work, write it, then trace it.
