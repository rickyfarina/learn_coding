---
summary: Halve the problem each step, avoid off-by-one bugs, and search for answers as well as items.
video: _a6_BIFEwxM | BINARY SEARCH from scratch!
---
## slide: Halve it every time
In a sorted list, look at the middle. If it's too small, the whole left half is out. If it's too big, the right half is.

Each step halves what's left, so a million items take about **20** steps. A billion take 30.

```python
def find(xs, target):
    low, high = 0, len(xs) - 1
    while low <= high:
        mid = (low + high) // 2
        if xs[mid] == target:
            return mid
        if xs[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
print(find([2, 5, 8, 12, 16], 12), find([2, 5, 8], 6))
```

## slide: Where the bugs live
Binary search is short and easy to get wrong. Check three things:

- The loop must run while **one item** remains: `low <= high` when `high` is a real position.
- `mid` must be **left out** of the next range, with `mid + 1` or `mid - 1`. Otherwise it can loop forever.
- Test lists of 0, 1 and 2 items, and targets at both ends.

```python
def find(xs, target):
    low, high = 0, len(xs) - 1
    while low <= high:
        mid = (low + high) // 2
        if xs[mid] == target: return mid
        if xs[mid] < target: low = mid + 1
        else: high = mid - 1
    return -1
for xs in ([], [5], [5, 9]):
    print(xs, [find(xs, t) for t in (4, 5, 9, 10)])
```

## slide: Find the edge
More often you want the **first** position where something becomes true: the first price of at least 100, the first bad day.

Picture a row of False, False, True, True. This template finds the first True. Use `high = mid` (not `mid - 1`), because `mid` might be the answer.

```python
def first_true(n, check):
    low, high = 0, n              # n means "none"
    while low < high:
        mid = (low + high) // 2
        if check(mid):
            high = mid            # mid might be the answer
        else:
            low = mid + 1
    return low
prices = [90, 95, 100, 100, 120]
print(first_true(len(prices), lambda i: prices[i] >= 100))
print(first_true(len(prices), lambda i: prices[i] >= 500))
```

## slide: Search for an answer, not an item
The list doesn't have to exist. If you can **check** a guess, and every guess past some point works, you can binary search the guesses.

"What is the smallest daily limit that finishes these orders in 3 days?" If 50 works, 51 works too. That False-to-True edge is all you need.

```python
def days_needed(orders, limit):
    days, room = 1, limit
    for q in orders:
        if q > room:
            days, room = days + 1, limit
        room -= q
    return days
orders = [10, 20, 30, 40]
for limit in (40, 50, 60):
    print(limit, days_needed(orders, limit))
```

## slide: Use the library when you can
`bisect_left(xs, v)` gives the first position with a value **at least** v. `bisect_right` gives the first position with a value **above** v. The difference counts how many equal v.

Know how to write it by hand, and mention that `bisect` exists.

```python
from bisect import bisect_left, bisect_right, insort
xs = [10, 20, 20, 20, 30]
print(bisect_left(xs, 20), bisect_right(xs, 20))
print("how many 20s:", bisect_right(xs, 20) - bisect_left(xs, 20))
insort(xs, 25)
print(xs)
```

## quiz: About how many steps does binary search need for 1,000,000 items?
- [ ] 1,000
- [x] 20
- [ ] 100
> 2 to the power of 20 is just over a million.

## quiz: You want the first position where `check` is True, and `check(mid)` is True. What next?
- [ ] Return `mid`
- [x] `high = mid`
- [ ] `high = mid - 1`
> `mid` might be the first, so keep it in range, and keep looking to the left.

## quiz: What must hold before you binary search over possible answers?
- [ ] The answers are in a list
- [x] Once a guess works, every larger guess works too (or every smaller one)
- [ ] There is exactly one valid answer
> You need a single edge between "doesn't work" and "works".

## quiz: What does this print?
```python
from bisect import bisect_left
print(bisect_left([1, 3, 5], 4))
```
- [ ] `1`
- [x] `2`
- [ ] `3`
> 4 would go before the 5, at position 2.

## problem first-last | First and last position
Write `find_range(xs, target)` that returns `(first, last)`, the positions of `target` in a sorted list, or `(-1, -1)` if it's missing. It must be O(log n), and don't import `bisect`.
```python starter
def find_range(xs, target):
    pass
```
```python tests
find_range([1, 2, 2, 2, 5], 2) ==> (1, 3)
find_range([1, 2, 5], 5) ==> (2, 2)
find_range([1, 2, 5], 4) ==> (-1, -1)
find_range([], 1) ==> (-1, -1)
find_range([7, 7], 7) ==> (0, 1)
"bisect" in CODE ==> False
import time
big = [1] * 3_000_000
t = time.perf_counter()
find_range(big, 1) ==> (0, 2_999_999)
time.perf_counter() - t < 0.2 ==> True
```
```python solution
def find_range(xs, target):
    def first_at_least(value):
        low, high = 0, len(xs)
        while low < high:
            mid = (low + high) // 2
            if xs[mid] >= value:
                high = mid
            else:
                low = mid + 1
        return low

    start = first_at_least(target)
    if start == len(xs) or xs[start] != target:
        return -1, -1
    return start, first_at_least(target + 1) - 1
```
> hint: Use the "first True" template twice.
> hint: For whole numbers, the last position of the target is just before the first position of anything at least `target + 1`.

## problem rotated | Search a rotated list
A sorted list with no repeats was cut at some point and its halves swapped: `[4, 5, 6, 1, 2, 3]`. Write `search_rotated(xs, target)` that returns the position, or -1, in O(log n).
```python starter
def search_rotated(xs, target):
    pass
```
```python tests
search_rotated([4, 5, 6, 1, 2, 3], 2) ==> 4
search_rotated([4, 5, 6, 1, 2, 3], 5) ==> 1
search_rotated([1, 2, 3], 3) ==> 2
search_rotated([3, 1], 1) ==> 1
search_rotated([], 1) ==> -1
search_rotated([5, 1, 3], 4) ==> -1
[search_rotated([6, 7, 1, 2, 3, 4, 5], x) for x in range(1, 8)] ==> [2, 3, 4, 5, 6, 0, 1]
".index" in CODE ==> False
```
```python solution
def search_rotated(xs, target):
    low, high = 0, len(xs) - 1
    while low <= high:
        mid = (low + high) // 2
        if xs[mid] == target:
            return mid
        if xs[low] <= xs[mid]:                 # left half is in order
            if xs[low] <= target < xs[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:                                  # right half is in order
            if xs[mid] < target <= xs[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1
```
> hint: Wherever you cut, at least one of the two halves is in normal order. Compare `xs[low]` with `xs[mid]` to see which.
> hint: If the target lies inside the ordered half, go there. Otherwise go to the other half.

## project execution-limit | Smallest daily trading limit
Your desk has a list of blocks to trade, **in order**. A block can't be split across days. Each day you trade blocks until the next one would go over the daily limit.

Write `smallest_limit(blocks, days)` that returns the smallest daily limit that finishes everything within `days` days.

It must handle 50,000 blocks of up to a million shares in under three seconds, so trying every limit won't work.
```python starter
def smallest_limit(blocks, days):
    pass
```
```python tests
smallest_limit([10, 20, 30, 40], 2) ==> 60
smallest_limit([10, 20, 30, 40], 4) ==> 40
smallest_limit([10, 20, 30, 40], 1) ==> 100
smallest_limit([5], 3) ==> 5
smallest_limit([1, 1, 1, 100], 2) ==> 100
smallest_limit([7, 2, 5, 10, 8], 2) ==> 18
import time
big = [(i * 7919) % 1_000_000 + 1 for i in range(50_000)]
t = time.perf_counter()
_ = smallest_limit(big, 250)
time.perf_counter() - t < 3 ==> True
```
```python solution
def days_needed(blocks, limit):
    days, room = 1, limit
    for block in blocks:
        if block > room:
            days += 1
            room = limit
        room -= block
    return days

def smallest_limit(blocks, days):
    low, high = max(blocks), sum(blocks)
    while low < high:
        mid = (low + high) // 2
        if days_needed(blocks, mid) <= days:
            high = mid              # works, but a smaller one might too
        else:
            low = mid + 1
    return low
```
> hint: Write a helper first: how many days does a given limit take?
> hint: The limit can't be below the largest block, and never needs to be above the total. Search between those.
> hint: Use the "first True" template, with `days_needed(blocks, mid) <= days` as the check.
> talk: How do you know that binary search is allowed here? :: Raising the limit can never add days. So there's one edge: every limit below the answer fails and every limit above it works.
> talk: What is the Big O? :: O(n log S), where S is the total size. Each check walks all n blocks, and the range of limits halves every time.

## cards
- How many steps does binary search take for n items? :: About log₂ n: 20 for a million, 30 for a billion
- In the "first True" template, what do you do when `check(mid)` is True? :: `high = mid`, because `mid` may be the answer
- How do `bisect_left` and `bisect_right` differ? :: Left gives the first position with a value at or above v. Right gives the first above v.
- What does "binary search on the answer" need? :: A check for one guess, and a single edge between failing and working guesses
- Which small cases should you test in binary search? :: 0, 1 and 2 items, and targets at both ends and missing

## sheet
```python
low, high = 0, n                 # first position where check is True
while low < high:
    mid = (low + high) // 2
    if check(mid):
        high = mid
    else:
        low = mid + 1
# low is the answer. low == n means none.
```

| Need | Code |
| --- | --- |
| First value ≥ v | `bisect_left(xs, v)` |
| First value > v | `bisect_right(xs, v)` |
| How many equal v | right - left |
| Insert in order | `insort(xs, v)`, which is O(n) |

- Clues: sorted data, "in O(log n)", "smallest limit that ...", "largest size that still ...".
- For answer searches: write the check first, then set the lowest and highest possible answers.
