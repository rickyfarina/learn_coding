---
summary: Keep a moving stretch of data and update it, so nothing is counted twice.
video: gzFsN7Z51jA | Sliding Window Explained: Every Variant Interviewers Ask
---
## slide: Update, don't recalculate
A window is a stretch of neighbouring items. When it moves by one, only two things change: one item **enters** and one **leaves**.

So adjust the running total and don't add everything again. That turns O(n × window) into O(n).

```python
def window_sums(xs, size):
    total = sum(xs[:size])
    out = [total]
    for i in range(size, len(xs)):
        total += xs[i] - xs[i - size]
        out.append(total)
    return out
print(window_sums([4, 2, 7, 1, 5], 3))
```

## slide: Windows that grow and shrink
Often the size isn't fixed, and the question asks for the **longest** or **shortest** stretch that follows a rule.

Move the right edge forward one item at a time. While the rule is broken, move the left edge until it holds again.

```python
def longest_under(xs, limit):      # numbers are zero or more
    left = total = best = 0
    for right, x in enumerate(xs):
        total += x
        while total > limit:
            total -= xs[left]
            left += 1
        best = max(best, right - left + 1)
    return best
print(longest_under([3, 1, 2, 1, 5, 1], 7))
```

## slide: Still one pass
There is a `while` inside a `for`, so it looks like O(n²). It isn't.

`left` only ever moves forward, so across the **whole run** it moves at most n times. Each item enters once and leaves once, which makes it O(n). Expect to be asked this.

```python
xs, limit = [3, 1, 2, 1, 5, 1], 7
left = total = moves = 0
for right, x in enumerate(xs):
    total += x
    while total > limit:
        total -= xs[left]
        left += 1
        moves += 1
    print(xs[left:right + 1], total)
print("left moved", moves, "times for", len(xs), "items")
```

## slide: Remember what's inside
For rules about **which** items are present, keep a dictionary of counts, or of the last place each item was seen.

The classic is the longest stretch with no repeats. When a repeat arrives, jump the left edge to just past its last position. Never let it jump **backwards**.

```python
def longest_unique(s):
    last, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        if ch in last:
            left = max(left, last[ch] + 1)
        last[ch] = right
        best = max(best, right - left + 1)
    return best
print(longest_unique("abcabcbb"), longest_unique("abba"))
```

## slide: When it doesn't work
Growing and shrinking relies on this: adding an item only pushes the total **one way**. With negative numbers that fails, because a bad window could become good again by growing.

For sums with negatives, use **running totals** and a dictionary: the sum from i to j is `total[j] - total[i]`.

```python
def count_sum(xs, target):         # negatives are fine
    seen, total, found = {0: 1}, 0, 0
    for x in xs:
        total += x
        found += seen.get(total - target, 0)
        seen[total] = seen.get(total, 0) + 1
    return found
print(count_sum([1, -1, 2, 3, -2], 2))
```

## quiz: A window of size 5 moves one step along a list. How many items change?
- [ ] 1
- [x] 2
- [ ] 5
> One enters and one leaves. The other four stay.

## quiz: Why is the growing and shrinking window O(n) when it has a loop inside a loop?
- [ ] The inner loop always runs once
- [x] The left edge moves forward at most n times in total
- [ ] Python optimises it
> Count the moves over the whole run, not per step.

## quiz: You need the longest stretch with a sum of at most k, and the list contains negative numbers. What happens with the simple window?
- [ ] It works
- [x] It can miss the right answer
- [ ] It never ends
> Shrinking assumes that adding items only raises the sum. A later negative number could have rescued a window that was dropped.

## quiz: Which clue points to a sliding window?
- [ ] "Any two items in the list"
- [x] "The longest run of consecutive days"
- [ ] "The k largest values"
> Windows are about neighbouring items. Pairs suggest two pointers or a dictionary, and the k largest suggests a heap.

## problem unique-run | Longest run without a repeat
Write `longest_unique(items)` that returns the longest stretch of neighbouring items with no repeats, **as a list**. If there's a tie, return the first one.
```python starter
def longest_unique(items):
    pass
```
```python tests
longest_unique(["A", "B", "A", "C", "D"]) ==> ["B", "A", "C", "D"]
longest_unique([1, 1, 1]) ==> [1]
longest_unique([]) ==> []
longest_unique(list("abba")) ==> ["a", "b"]
longest_unique([1, 2, 3]) ==> [1, 2, 3]
```
```python solution
def longest_unique(items):
    last = {}
    left = start = best = 0
    for right, item in enumerate(items):
        if item in last:
            left = max(left, last[item] + 1)
        last[item] = right
        if right - left + 1 > best:
            best = right - left + 1
            start = left
    return items[start:start + best]
```
> hint: Use the pattern from the slide, and also remember where the best window started.
> hint: `max(left, last[item] + 1)` stops the left edge from moving back. Test it on "abba".

## problem shortest-target | Fastest to the target
Write `fastest(volumes, target)`. `volumes` are shares traded per minute, all zero or more. Return the length of the **shortest** run of minutes with at least `target` shares in total, or 0 if there is none. `target` is above 0.
```python starter
def fastest(volumes, target):
    pass
```
```python tests
fastest([2, 3, 1, 2, 4, 3], 7) ==> 2
fastest([1, 1, 1], 5) ==> 0
fastest([10], 10) ==> 1
fastest([1, 2, 3, 4], 10) ==> 4
fastest([], 1) ==> 0
```
```python solution
def fastest(volumes, target):
    left = total = 0
    best = None
    for right, volume in enumerate(volumes):
        total += volume
        while total >= target:
            size = right - left + 1
            best = size if best is None else min(best, size)
            total -= volumes[left]
            left += 1
    return best or 0
```
> hint: For the shortest window, shrink **while the rule holds**, and record the size each time before you shrink.

## project rate-monitor | Order rate monitor
Exchanges limit how many messages a firm can send. Build the check that catches a breach.

`events` is a list of `(time, trader)`, sorted by time in seconds. Write `find_breaches(events, limit, seconds)`. A trader is in breach at an event if, counting that one, they have sent **more than** `limit` messages in the last `seconds` seconds. A message sent exactly `seconds` ago no longer counts.

Return a dictionary from trader to a tuple `(first_breach_time, peak)`, where `peak` is the most messages they ever had inside one window. Include only traders with a breach.

It must handle 200,000 events in under two seconds.
```python starter
def find_breaches(events, limit, seconds):
    pass
```
```python tests
ev = [(0, "Kim"), (1, "Kim"), (1, "Lee"), (2, "Kim"), (10, "Kim"), (11, "Lee")]
find_breaches(ev, 2, 10) ==> {"Kim": (2, 3)}
find_breaches(ev, 5, 10) ==> {}
find_breaches([], 1, 1) ==> {}
find_breaches([(0, "A"), (5, "A")], 1, 5) ==> {}
find_breaches([(0, "A"), (4, "A"), (5, "A"), (6, "A")], 1, 5) ==> {"A": (4, 3)}
import time
big = [(i / 100, "T" + str(i % 7)) for i in range(200_000)]
t = time.perf_counter()
_ = find_breaches(big, 100, 60)
time.perf_counter() - t < 2 ==> True
```
```python solution
from collections import defaultdict, deque

def find_breaches(events, limit, seconds):
    recent = defaultdict(deque)      # trader -> times still in the window
    first, peak = {}, defaultdict(int)
    for time, trader in events:
        window = recent[trader]
        window.append(time)
        while window[0] <= time - seconds:
            window.popleft()
        peak[trader] = max(peak[trader], len(window))
        if len(window) > limit and trader not in first:
            first[trader] = time
    return {t: (first[t], peak[t]) for t in first}
```
> hint: Keep one window per trader. A dictionary of deques does that.
> hint: For each event: add it, drop the times that are too old from the front, then look at the length.
> talk: How much memory does this use? :: Only the messages inside each trader's current window, not the full history. That is what lets it run on a live stream.
> talk: What would break if events arrived out of order? :: The front of the deque might not be the oldest, so old messages could stay too long. I'd hold events for a short time and sort them, or keep each window sorted.

## cards
- What is the core idea of a sliding window? :: Update as one item enters and one leaves, and don't recalculate the whole stretch
- For the longest valid window, when do you shrink? :: While the rule is broken
- For the shortest valid window, when do you shrink? :: While the rule holds, recording the size each time
- Why does a sum window fail with negative numbers? :: Growing no longer pushes the sum one way. Use running totals and a dictionary.
- Why is a variable window O(n)? :: Each item enters once and leaves at most once.

## sheet
```python
# fixed size
total = sum(xs[:k])
for i in range(k, len(xs)):
    total += xs[i] - xs[i - k]

# longest that follows the rule
left = 0
for right, x in enumerate(xs):
    add(x)
    while broken():
        remove(xs[left]); left += 1
    best = max(best, right - left + 1)
```

| Clue | Use |
| --- | --- |
| k items in a row | Fixed window |
| Longest run that ... | Shrink while broken |
| Shortest run that ... | Shrink while valid |
| No repeats | Window and last-seen dictionary |
| Exact sum with negatives | Running totals and a dictionary |

- Window length is `right - left + 1`.
- Time-based windows: a `deque`, dropping old times from the front.
