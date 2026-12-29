---
summary: Always get the smallest item next: top k, merging feeds, running medians and order books.
---
## slide: The next smallest, quickly
A **heap** keeps the smallest item at the front. Adding and removing are O(log n), and looking at the smallest is O(1).

Python's `heapq` works on an ordinary list. The list **isn't** fully sorted, only `h[0]` is guaranteed.

```python
import heapq
h = [7, 2, 9, 4]
heapq.heapify(h)              # O(n)
heapq.heappush(h, 1)
print(h[0], h)
print(heapq.heappop(h), heapq.heappop(h))
```

## slide: Largest first, and extra data
`heapq` is smallest first. For largest first, store the **negative** of each number.

To carry data, store tuples. They compare by the first item, then the second. If ties could reach something that can't be compared, such as a dictionary, put a **counter** in between.

```python
import heapq
from itertools import count
tick, alerts = count(), []
for size, info in [(50, {"id": 1}), (90, {"id": 2}), (50, {"id": 3})]:
    heapq.heappush(alerts, (-size, next(tick), info))
while alerts:
    size, _, info = heapq.heappop(alerts)
    print(-size, info)
```

## slide: Top k without sorting everything
To keep the **k largest** of a long stream, use a heap of size k with the **smallest** at the front. Each new item only has to beat that one.

That's O(n log k), and it stores only k items. Sorting is O(n log n) and needs them all.

```python
import heapq
def top_k(stream, k):
    h = []
    for x in stream:
        if len(h) < k:
            heapq.heappush(h, x)
        elif x > h[0]:
            heapq.heapreplace(h, x)   # pop the smallest, push x
    return sorted(h, reverse=True)
print(top_k([5, 1, 9, 3, 7, 8], 3))
print(heapq.nlargest(3, [5, 1, 9, 3, 7, 8]))
```

## slide: Merge many sorted feeds
Each exchange sends trades in time order, and you want one combined stream. Keep the **next item of each feed** in a heap. Take the smallest, then add the next one from the same feed.

With n items across k feeds, it's O(n log k).

```python
import heapq
def merge(feeds):
    h, out = [], []
    for i, feed in enumerate(feeds):
        if feed:
            heapq.heappush(h, (feed[0], i, 0))
    while h:
        value, i, pos = heapq.heappop(h)
        out.append(value)
        if pos + 1 < len(feeds[i]):
            heapq.heappush(h, (feeds[i][pos + 1], i, pos + 1))
    return out
print(merge([[1, 5, 9], [2, 3], [4]]))
```

## slide: Cheapest route
When steps have different costs, use **Dijkstra's algorithm**. It's breadth-first search with a heap, so it always continues from the **cheapest** place reached so far.

The first time you take a node off the heap, its cost is final. That only holds if no cost is negative.

```python
import heapq
graph = {"USD": {"EUR": 5, "GBP": 1}, "GBP": {"EUR": 2, "JPY": 9}, "EUR": {"JPY": 3}, "JPY": {}}
def cheapest(graph, start, goal):
    heap, done = [(0, start)], set()
    while heap:
        cost, node = heapq.heappop(heap)
        if node == goal:
            return cost
        if node in done:
            continue
        done.add(node)
        for other, fee in graph[node].items():
            if other not in done:
                heapq.heappush(heap, (cost + fee, other))
    return None
print(cheapest(graph, "USD", "JPY"))
```

## quiz: After `heapq.heapify(h)`, what is guaranteed?
- [ ] `h` is sorted
- [x] `h[0]` is the smallest item
- [ ] `h[-1]` is the largest item
> Only the front is guaranteed. The rest is partly ordered.

## quiz: You need the 10 largest of a billion numbers. What should the heap hold?
- [ ] All of them, largest first
- [x] 10 items, with the smallest of them at the front
- [ ] 10 items, with the largest at the front
> The front is the one to beat. A new number only matters if it's bigger than the smallest you've kept.

## quiz: What does this print?
```python
import heapq
h = []
for x in [3, 1, 2]:
    heapq.heappush(h, -x)
print(-heapq.heappop(h))
```
- [x] `3`
- [ ] `1`
- [ ] `-3`
> The most negative number comes out first, and that belongs to the largest value.

## quiz: When does Dijkstra's algorithm give wrong answers?
- [ ] When the graph has cycles
- [x] When some costs are negative
- [ ] When there are several routes
> It treats a node's cost as final the first time it comes off the heap. A later negative step could have made it cheaper.

## problem k-closest | Closest to the money
Write `closest(strikes, price, k)` that returns the `k` strikes nearest to `price`, nearest first. If two are equally close, the **lower** strike comes first. If there are fewer than `k`, return them all.
```python starter
def closest(strikes, price, k):
    pass
```
```python tests
closest([90, 95, 100, 105, 110], 101, 2) ==> [100, 105]
closest([90, 110], 100, 1) ==> [90]
closest([100], 50, 3) ==> [100]
closest([], 50, 3) ==> []
closest([120, 80, 101, 99], 100, 3) ==> [99, 101, 80]
```
```python solution
import heapq

def closest(strikes, price, k):
    return heapq.nsmallest(k, strikes, key=lambda s: (abs(s - price), s))
```
> hint: `heapq.nsmallest(k, items, key=...)` does the work. What key gives both the distance and the tie rule?

## problem running-median | Running median
Write a class `RunningMedian` with `add(x)` and `median()`. With an even count, the median is the average of the middle two. With no numbers, return `None`. `add` must be O(log n) and `median` O(1), so sorting each time won't pass.
```python starter
class RunningMedian:
    pass
```
```python tests
m = RunningMedian()
m.median() ==> None
m.add(5)
m.median() ==> 5
m.add(1)
m.median() ==> 3
m.add(10)
m.median() ==> 5
for x in [10, 10, 10]: m.add(x)
m.median() ==> 10
import time
t = time.perf_counter()
r = RunningMedian()
for i in range(50_000): r.add((i * 7919) % 50_000); r.median()
r.median() ==> 24999.5
time.perf_counter() - t < 2 ==> True
```
```python solution
import heapq

class RunningMedian:
    def __init__(self):
        self.low = []      # smaller half, negated so the largest is in front
        self.high = []     # larger half, smallest in front

    def add(self, x):
        # Pass x through the low half, so the right item crosses over.
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def median(self):
        if not self.low:
            return None
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (self.high[0] - self.low[0]) / 2
```
> hint: Split the numbers into a smaller half and a larger half. The median depends only on the largest of one and the smallest of the other.
> hint: Use two heaps, one of them with negated numbers. After each add, move one item across if the sizes differ by too much.

## project order-book | A matching engine
An exchange matches buyers and sellers by **price, then time**. Write a class `OrderBook`:

- `submit(order_id, side, price, quantity)`: `side` is `"buy"` or `"sell"`. Match it against the other side at once, then keep whatever is left in the book. Return the trades as a list of `(resting_id, price, quantity)`.
- `cancel(order_id)`: removes a resting order. Returns `True`, or `False` if it isn't in the book.
- `best()`: returns `(best_bid, best_ask)`, the highest buying and lowest selling prices, with `None` for an empty side.

The rules:

- A buy matches sells priced **at or below** its limit, cheapest first. A sell matches buys **at or above** its limit, highest first.
- At the same price, the order that arrived first goes first.
- Trades happen at the **resting** order's price.

Submitting and cancelling must not search the whole book.
```python starter
class OrderBook:
    pass
```
```python tests
b = OrderBook()
b.submit("s1", "sell", 101, 50) ==> []
b.submit("s2", "sell", 100, 30) ==> []
b.submit("s3", "sell", 100, 40) ==> []
b.best() ==> (None, 100)
b.submit("b1", "buy", 100, 50) ==> [("s2", 100, 30), ("s3", 100, 20)]
b.submit("b2", "buy", 102, 100) ==> [("s3", 100, 20), ("s1", 101, 50)]
b.best() ==> (102, None)
b.cancel("b2") ==> True
b.cancel("b2") ==> False
b.cancel("s1") ==> False
b.best() ==> (None, None)
c = OrderBook()
_ = [c.submit("x", "buy", 10, 5), c.submit("y", "buy", 11, 5), c.cancel("y")]
c.submit("z", "sell", 9, 8) ==> [("x", 10, 5)]
c.best() ==> (None, 9)
import time
t = time.perf_counter()
big = OrderBook()
for i in range(30_000): big.submit(i, "buy", i % 100, 1)
for i in range(29_999): big.cancel(i)
big.best() ==> (99, None)
time.perf_counter() - t < 2 ==> True
```
```python solution
import heapq
from itertools import count

class OrderBook:
    def __init__(self):
        self.heaps = {"buy": [], "sell": []}   # (sort price, arrival, id)
        self.open = {}                         # id -> [price, quantity left]
        self.arrival = count()

    def _front(self, side):
        """Id of the best live order. Throws away dead ones on the way."""
        heap = self.heaps[side]
        while heap and heap[0][2] not in self.open:
            heapq.heappop(heap)
        return heap[0][2] if heap else None

    def submit(self, order_id, side, price, quantity):
        other = "sell" if side == "buy" else "buy"
        trades = []
        while quantity:
            resting = self._front(other)
            if resting is None:
                break
            order = self.open[resting]
            crosses = order[0] <= price if side == "buy" else order[0] >= price
            if not crosses:
                break
            qty = min(quantity, order[1])
            trades.append((resting, order[0], qty))
            quantity -= qty
            order[1] -= qty
            if order[1] == 0:
                del self.open[resting]
        if quantity:
            self.open[order_id] = [price, quantity]
            key = -price if side == "buy" else price
            heapq.heappush(self.heaps[side], (key, next(self.arrival), order_id))
        return trades

    def cancel(self, order_id):
        return self.open.pop(order_id, None) is not None

    def best(self):
        bid, ask = self._front("buy"), self._front("sell")
        return (self.open[bid][0] if bid is not None else None,
                self.open[ask][0] if ask is not None else None)
```
> hint: Use one heap per side, with `(price, arrival number, id)`. Negate the price for buys.
> hint: Keep the live orders in a dictionary from id to price and quantity left.
> hint: A heap can't remove from the middle cheaply. So cancel only in the dictionary, and skip dead orders when they reach the front.
> talk: Why is cancelling lazily all right? :: Each dead order is thrown away once, when it reaches the front, at O(log n). The price is some memory for orders that haven't got there yet.
> talk: How would a real matching engine differ? :: Usually a queue of orders at each price level, in a language like C++, with whole-number prices to avoid rounding. It would also log every event so that the book can be rebuilt.

## cards
- What does a heap guarantee? :: The smallest item is at `h[0]`. The rest isn't fully sorted.
- How do you get largest first from `heapq`? :: Push the negative of the number, and negate it again when you take it out
- How do you keep the k largest of a stream? :: A heap of size k with the smallest at the front. Replace it when a bigger item arrives. O(n log k).
- How do you keep a running median? :: Two heaps: the smaller half with its largest in front, and the larger half with its smallest in front
- How do you delete from the middle of a heap? :: Lazily. Mark the item as dead, and skip it when it reaches the front.

## sheet
| Need | Code | Cost |
| --- | --- | --- |
| Make a heap | `heapq.heapify(h)` | O(n) |
| Add | `heapq.heappush(h, x)` | O(log n) |
| Take the smallest | `heapq.heappop(h)` | O(log n) |
| Look at it | `h[0]` | O(1) |
| Pop, then push | `heapq.heapreplace(h, x)` | O(log n) |
| k largest or smallest | `heapq.nlargest(k, xs)`, `nsmallest` | O(n log k) |

- Largest first: push `-x`.
- With data: `(priority, next(counter), data)`.
- Clues: "k largest", "k closest", "next cheapest", "merge sorted feeds", "running median".
- Dijkstra: breadth-first search with a heap of `(cost, node)`. No negative costs.
