---
summary: Timed problems that don't appear in the lessons.
---
## problem rle | Compress a run
Write `compress(text)` that shortens runs of the same character to the character and its count. Leave out a count of 1.

`"aaabccd"` becomes `"a3bc2d"`.
> track: core
> minutes: 15
```python starter
def compress(text):
    pass
```
```python tests
compress("aaabccd") ==> "a3bc2d"
compress("") ==> ""
compress("abc") ==> "abc"
compress("zzzzzzzzzzzz") ==> "z12"
compress("aabaa") ==> "a2ba2"
```
```python solution
def compress(text):
    out = []
    i = 0
    while i < len(text):
        j = i
        while j < len(text) and text[j] == text[i]:
            j += 1
        out.append(text[i] + (str(j - i) if j - i > 1 else ""))
        i = j
    return "".join(out)
```
> talk: What is the Big O, given the loop inside a loop? :: O(n). `j` only moves forward, so each character is visited about once in total.

## problem brackets | Balanced formula
Write `balanced(formula)` that returns `True` if every `(`, `[` and `{` is closed by the right partner in the right order. Ignore all other characters.
> track: core
> minutes: 15
```python starter
def balanced(formula):
    pass
```
```python tests
balanced("(a + [b * c]) / {d}") ==> True
balanced("(a + b]") ==> False
balanced("") ==> True
balanced("((") ==> False
balanced(")(") ==> False
balanced("([)]") ==> False
```
```python solution
def balanced(formula):
    partner = {")": "(", "]": "[", "}": "{"}
    open_ones = []
    for ch in formula:
        if ch in partner.values():
            open_ones.append(ch)
        elif ch in partner:
            if not open_ones or open_ones.pop() != partner[ch]:
                return False
    return not open_ones
```
> talk: Why does a list used as a stack fit this problem? :: The bracket opened last must be closed first. That last-in, first-out order is exactly what append and pop give.

## problem merge-windows | Merge trading halts
`halts` is a list of `(start, end)` times in minutes, in any order. Write `merge_halts(halts)` that joins the ones that overlap or touch, and returns them sorted.

`[(5, 8), (1, 3), (7, 10)]` becomes `[(1, 3), (5, 10)]`.
> track: core
> minutes: 20
```python starter
def merge_halts(halts):
    pass
```
```python tests
merge_halts([(5, 8), (1, 3), (7, 10)]) ==> [(1, 3), (5, 10)]
merge_halts([(1, 4), (4, 5)]) ==> [(1, 5)]
merge_halts([]) ==> []
merge_halts([(1, 10), (2, 3)]) ==> [(1, 10)]
merge_halts([(8, 9), (1, 2)]) ==> [(1, 2), (8, 9)]
```
```python solution
def merge_halts(halts):
    merged = []
    for start, end in sorted(halts):
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], end))
        else:
            merged.append((start, end))
    return merged
```
> talk: Why sort first, and what does it cost? :: After sorting by start, a halt can only overlap the last merged one, so one pass is enough. Sorting makes it O(n log n) overall.

## problem top-words | Most frequent codes
Write `top_codes(log, k)`. `log` is text with codes separated by any whitespace, in mixed case. Return the `k` most frequent codes in uppercase. Most frequent first, ties in alphabetical order.
> track: core
> minutes: 15
```python starter
def top_codes(log, k):
    pass
```
```python tests
top_codes("e1 E2 e1 e3 E2 e1", 2) ==> ["E1", "E2"]
top_codes("b a", 2) ==> ["A", "B"]
top_codes("", 3) ==> []
top_codes("x\ny  x", 5) ==> ["X", "Y"]
```
```python solution
from collections import Counter

def top_codes(log, k):
    counts = Counter(log.upper().split())
    return sorted(counts, key=lambda c: (-counts[c], c))[:k]
```
> talk: Why not just use `most_common(k)`? :: It breaks ties by first appearance, not alphabetically.

## problem max-window | Best run of days
Write `best_run(pnls, n)` that returns the largest total P&L over any `n` days in a row. Return `None` if there are fewer than `n` days. It must be fast for long lists: 200,000 days with `n` of 1,000 in under a second.
> track: core
> minutes: 20
```python starter
def best_run(pnls, n):
    pass
```
```python tests
best_run([1, -2, 3, 4, -1], 2) ==> 7
best_run([-5, -1, -3], 2) ==> -4
best_run([1], 2) ==> None
best_run([2, 2, 2], 3) ==> 6
import time
big = [(i * 37) % 101 - 50 for i in range(200_000)]
t = time.perf_counter()
_ = best_run(big, 1000)
time.perf_counter() - t < 1.0 ==> True
```
```python solution
def best_run(pnls, n):
    if len(pnls) < n:
        return None
    total = best = sum(pnls[:n])
    for i in range(n, len(pnls)):
        total += pnls[i] - pnls[i - n]
        best = max(best, total)
    return best
```
> talk: What makes this O(n) and not O(n × window)? :: Moving the window by one day adds one value and removes one. The total is updated, not recalculated.

## problem match-orders | Match an order book
`bids` and `asks` are lists of `(price, qty)` in any order. Trades happen while the highest bid is at or above the lowest ask. Each trade takes as much as both sides allow, **at the ask price**.

Write `match(bids, asks)` that returns the trades as a list of `(price, qty)`, in order. Don't change the inputs.
> track: core
> minutes: 30
```python starter
def match(bids, asks):
    pass
```
```python tests
match([(10, 100)], [(9, 60)]) ==> [(9, 60)]
match([(10, 50), (11, 50)], [(9, 60), (10, 100)]) ==> [(9, 50), (9, 10), (10, 40)]
match([(5, 10)], [(6, 10)]) ==> []
match([], [(1, 1)]) ==> []
book = [(3, 5)]
match(book, [(2, 5)]) ==> [(2, 5)]
book ==> [(3, 5)]
```
```python solution
def match(bids, asks):
    bids = sorted(([p, q] for p, q in bids), reverse=True)
    asks = sorted([p, q] for p, q in asks)
    trades = []
    b = a = 0
    while b < len(bids) and a < len(asks) and bids[b][0] >= asks[a][0]:
        qty = min(bids[b][1], asks[a][1])
        trades.append((asks[a][0], qty))
        bids[b][1] -= qty
        asks[a][1] -= qty
        if bids[b][1] == 0:
            b += 1
        if asks[a][1] == 0:
            a += 1
    return trades
```
> talk: What would you use if orders kept arriving? :: Two heaps, one for each side. The best price is always on top, and adding an order costs O(log n), so nothing has to be sorted again.

## problem worst-days | Worst day per desk
`df` has the columns `date`, `desk` and `pnl`. Write `worst_days(df)` that returns a dictionary from desk to a tuple `(date, pnl)` for its worst day. If days tie, take the earliest date.
> track: risk
> minutes: 15
```python setup
import pandas as pd
df = pd.DataFrame({
    "date": ["2026-03-03", "2026-03-02", "2026-03-02", "2026-03-03", "2026-03-04"],
    "desk": ["rates", "rates", "credit", "credit", "rates"],
    "pnl": [-50, 20, -5, -5, -50],
})
```
```python starter
def worst_days(df):
    pass
```
```python tests
worst_days(df) ==> {"rates": ("2026-03-03", -50), "credit": ("2026-03-02", -5)}
worst_days(df[df["desk"] == "credit"]) ==> {"credit": ("2026-03-02", -5)}
list(df["date"][:2]) ==> ["2026-03-03", "2026-03-02"]
```
```python solution
def worst_days(df):
    first = df.sort_values(["pnl", "date"]).drop_duplicates("desk")
    return {r.desk: (r.date, r.pnl) for r in first.itertuples()}
```
> talk: How else could you do it? :: `df.loc[df.groupby("desk")["pnl"].idxmin()]` also works after sorting by date. Sorting and dropping duplicates makes the tie rule easy to see.

## problem weighted-price | Volume-weighted price
`trades` has the columns `ticker`, `qty` and `price`. Write `vwap(trades)` that returns a dictionary from ticker to its volume-weighted average price, rounded to 4 decimals: the sum of qty × price, divided by the sum of qty.
> track: risk
> minutes: 15
```python setup
import pandas as pd
trades = pd.DataFrame({
    "ticker": ["AAPL", "MSFT", "AAPL", "AAPL", "MSFT"],
    "qty": [100, 50, 300, 100, 50],
    "price": [10.0, 40.0, 12.0, 11.0, 42.0],
})
```
```python starter
def vwap(trades):
    pass
```
```python tests
vwap(trades) ==> {"AAPL": 11.4, "MSFT": 41.0}
vwap(trades.head(1)) ==> {"AAPL": 10.0}
list(trades.columns) ==> ["ticker", "qty", "price"]
```
```python solution
def vwap(trades):
    t = trades.assign(notional=trades["qty"] * trades["price"])
    sums = t.groupby("ticker")[["notional", "qty"]].sum()
    return (sums["notional"] / sums["qty"]).round(4).to_dict()
```
> talk: Why not average the prices with `mean()`? :: That would give a 1-share trade the same weight as a 10,000-share trade.

## problem stale-prices | Stale prices
A price that doesn't move for days usually means a broken feed. `px` has dates as its index and one column per ticker. Write `stale(px, n)` that returns a sorted list of tickers whose last `n` prices are all the same. A missing price among those `n` also counts as stale.
> track: risk
> minutes: 15
```python setup
import pandas as pd
px = pd.DataFrame({
    "AAPL": [10, 11, 12, 13],
    "MSFT": [40, 41, 41, 41],
    "TSLA": [7, 7, 7, 8],
    "GOOG": [5, 6, 7, None],
}, index=pd.date_range("2026-03-02", periods=4))
```
```python starter
def stale(px, n):
    pass
```
```python tests
stale(px, 3) ==> ["GOOG", "MSFT"]
stale(px, 4) ==> ["GOOG"]
stale(px[["AAPL"]], 2) ==> []
```
```python solution
def stale(px, n):
    last = px.tail(n)
    flat = (last.nunique() <= 1) | last.isna().any()
    return sorted(flat[flat].index)
```
> talk: What false alarms would this give? :: Illiquid assets, such as some bonds, really can go days without a new price. The threshold should depend on the type of asset.

## problem sql-gaps | Clients over their limit
The tables are `clients(id, name, max_exposure)` and `positions(client_id, ticker, exposure)`. Write a query that returns `name` and total exposure for each client whose **total absolute exposure** is above their limit, largest total first.

`run(sql)` runs a query and returns a list of tuples.
> track: risk
> minutes: 20
```python setup
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE clients(id INTEGER, name TEXT, max_exposure REAL);
INSERT INTO clients VALUES (1,'Alder',500),(2,'Birch',1000),(3,'Cedar',100),(4,'Dogwood',50);
CREATE TABLE positions(client_id INTEGER, ticker TEXT, exposure REAL);
INSERT INTO positions VALUES (1,'AAPL',400),(1,'F',-300),(2,'MSFT',900),(3,'F',-150),(3,'GM',20);
""")
def run(sql):
    return db.execute(sql).fetchall()
```
```python starter
QUERY = """
SELECT
"""
```
```python tests
run(QUERY) ==> [("Alder", 700.0), ("Cedar", 170.0)]
_ = db.execute("INSERT INTO positions VALUES (4,'GE',-60)")
run(QUERY)[-1] ==> ("Dogwood", 60.0)
_ = db.execute("DELETE FROM positions WHERE client_id = 4")
```
```python solution
QUERY = """
SELECT c.name, SUM(ABS(p.exposure)) AS total
FROM clients c
JOIN positions p ON p.client_id = c.id
GROUP BY c.id, c.name, c.max_exposure
HAVING SUM(ABS(p.exposure)) > c.max_exposure
ORDER BY total DESC
"""
```
> talk: Why `HAVING` and not `WHERE`? :: `WHERE` filters rows before grouping, when the total doesn't exist yet. `HAVING` filters the groups.

## problem vol-breach | Days outside the band
Write `outliers(returns, k)`. `returns` is a list of daily returns. Return the positions of the days whose return is more than `k` **sample** standard deviations from the mean, as a list of ints.
> track: risk
> minutes: 15
```python starter
import numpy as np

def outliers(returns, k):
    pass
```
```python tests
outliers([0.01, -0.01, 0.0, 0.01, -0.01, 0.12], 2) ==> [5]
outliers([1, 2, 3], 5) ==> []
outliers([0, 0, 0, 0, 10, 0, 0, 0, 0], 2) ==> [4]
type(outliers([0, 0, 0, 0, 10, 0, 0, 0, 0], 2)[0]) ==> int
```
```python solution
import numpy as np

def outliers(returns, k):
    r = np.array(returns, dtype=float)
    far = np.abs(r - r.mean()) > k * r.std(ddof=1)
    return [int(i) for i in np.flatnonzero(far)]
```
> talk: What is the weakness of this test? :: The outlier inflates the standard deviation it is measured against, so big moves can hide each other. Using earlier days only, or the median, holds up better.

## problem hedge | Hedge with futures
Write `hedge(positions, betas, index_price, multiplier)`. `positions` maps ticker to market value (shorts are negative), and `betas` maps ticker to beta. Return the number of index futures to trade, as an int, that brings the beta-weighted exposure closest to zero. Negative means sell. One contract is worth `index_price * multiplier`.
> track: risk
> minutes: 15
```python starter
def hedge(positions, betas, index_price, multiplier):
    pass
```
```python tests
hedge({"AAPL": 1_000_000, "KO": 500_000}, {"AAPL": 1.2, "KO": 0.6}, 5000, 50) ==> -6
hedge({"AAPL": -1_000_000}, {"AAPL": 1.0}, 5000, 50) ==> 4
hedge({}, {}, 5000, 50) ==> 0
hedge({"X": 100_000}, {"X": 1.0}, 5000, 50) ==> 0
type(hedge({"X": 400_000}, {"X": 1.0}, 5000, 50)) ==> int
```
```python solution
def hedge(positions, betas, index_price, multiplier):
    exposure = sum(value * betas[t] for t, value in positions.items())
    return -round(exposure / (index_price * multiplier))
```
> talk: What risk is left after this hedge? :: Risk specific to each company, error in the betas, which change over time, and the part of a contract you can't trade.

## problem expand-text | Expand a pattern
In a compact order format, `3[ab]` means `ababab`, and brackets can be nested: `2[a3[b]]` is `abbbabbb`. Write `expand(text)`. The input is always valid, and digits are only ever repeat counts.
> track: algo
> minutes: 20
```python starter
def expand(text):
    pass
```
```python tests
expand("3[ab]") ==> "ababab"
expand("2[a3[b]]") ==> "abbbabbb"
expand("x2[y]z") ==> "xyyz"
expand("10[a]") ==> "aaaaaaaaaa"
expand("") ==> ""
expand("0[abc]d") ==> "d"
```
```python solution
def expand(text):
    stack, current, times = [], "", 0
    for ch in text:
        if ch.isdigit():
            times = times * 10 + int(ch)
        elif ch == "[":
            stack.append((current, times))
            current, times = "", 0
        elif ch == "]":
            before, n = stack.pop()
            current = before + current * n
        else:
            current += ch
    return current
```
> talk: What told you to use a stack? :: The brackets are nested, and the most recent one to open is the first to close.

## problem few-names | Longest run with few names
Write `longest_run(symbols, k)` that returns the length of the longest stretch of neighbouring trades that uses **at most** `k` different symbols.
> track: algo
> minutes: 20
```python starter
def longest_run(symbols, k):
    pass
```
```python tests
longest_run(["A", "B", "A", "C", "A", "C", "C"], 2) ==> 5
longest_run(["A", "B", "C"], 1) ==> 1
longest_run([], 2) ==> 0
longest_run(["A", "A"], 0) ==> 0
longest_run(["A", "B"], 5) ==> 2
import time
big = [i % 1000 for i in range(200_000)]
t = time.perf_counter()
longest_run(big, 999) ==> 999
time.perf_counter() - t < 2 ==> True
```
```python solution
def longest_run(symbols, k):
    counts, left, best = {}, 0, 0
    for right, s in enumerate(symbols):
        counts[s] = counts.get(s, 0) + 1
        while len(counts) > k:
            old = symbols[left]
            counts[old] -= 1
            if counts[old] == 0:
                del counts[old]
            left += 1
        best = max(best, right - left + 1)
    return best
```
> talk: Why delete a symbol when its count reaches 0? :: The number of keys is how I count different symbols. A key left at 0 would still be counted.

## problem slowest-feed | Slowest feed that keeps up
You have several files with the row counts in `files`, and `hours` hours. Each hour you load up to `speed` rows from **one** file. If the file has fewer rows left, the rest of that hour is wasted. Write `min_speed(files, hours)` that returns the smallest whole-number speed that finishes in time. `hours` is at least the number of files.
> track: algo
> minutes: 20
```python starter
def min_speed(files, hours):
    pass
```
```python tests
min_speed([3, 6, 7, 11], 8) ==> 4
min_speed([30, 11, 23, 4, 20], 5) ==> 30
min_speed([30, 11, 23, 4, 20], 6) ==> 23
min_speed([1], 10) ==> 1
min_speed([1_000_000_000], 2) ==> 500_000_000
```
```python solution
def min_speed(files, hours):
    low, high = 1, max(files)
    while low < high:
        mid = (low + high) // 2
        needed = sum((rows + mid - 1) // mid for rows in files)   # round up
        if needed <= hours:
            high = mid
        else:
            low = mid + 1
    return low
```
> talk: Why is binary search valid here? :: A faster speed never needs more hours, so there's one edge between too slow and fast enough.

## problem desks-needed | Meeting rooms
`meetings` is a list of `(start, end)`. A room is free again exactly when a meeting ends. Write `rooms(meetings)` that returns the fewest rooms that can hold them all.
> track: algo
> minutes: 20
```python starter
def rooms(meetings):
    pass
```
```python tests
rooms([(0, 30), (5, 10), (15, 20)]) ==> 2
rooms([(1, 2), (2, 3)]) ==> 1
rooms([]) ==> 0
rooms([(1, 10), (2, 9), (3, 8)]) ==> 3
rooms([(5, 8), (1, 4), (3, 6)]) ==> 2
```
```python solution
import heapq

def rooms(meetings):
    ends = []                        # when each room in use becomes free
    for start, end in sorted(meetings):
        if ends and ends[0] <= start:
            heapq.heapreplace(ends, end)
        else:
            heapq.heappush(ends, end)
    return len(ends)
```
> talk: Why does the heap hold end times? :: The only question for a new meeting is whether the room that frees up first is free yet. That's the smallest end time.

## problem batch-time | Overnight batch
Overnight jobs can run side by side, but some must wait for others. `minutes` maps each job to how long it takes. `needs` is a list of `(job, waits_for)`. Write `finish_time(minutes, needs)` that returns when the last job finishes if everything starts as early as possible. Return `None` if the jobs wait for each other in a circle.
> track: algo
> minutes: 25
```python starter
def finish_time(minutes, needs):
    pass
```
```python tests
finish_time({"prices": 10, "trades": 25, "risk": 30, "report": 5}, [("risk", "prices"), ("risk", "trades"), ("report", "risk")]) ==> 60
finish_time({"a": 5, "b": 9}, []) ==> 9
finish_time({"a": 1, "b": 1}, [("a", "b"), ("b", "a")]) ==> None
finish_time({}, []) ==> 0
finish_time({"a": 3, "b": 4, "c": 10, "d": 1}, [("b", "a"), ("d", "b"), ("d", "c")]) ==> 11
```
```python solution
from collections import deque

def finish_time(minutes, needs):
    waiting = {job: 0 for job in minutes}
    unlocks = {job: [] for job in minutes}
    for job, first in needs:
        waiting[job] += 1
        unlocks[first].append(job)
    start = {job: 0 for job in minutes}
    ready = deque(job for job in minutes if waiting[job] == 0)
    done = latest = 0
    while ready:
        job = ready.popleft()
        done += 1
        end = start[job] + minutes[job]
        latest = max(latest, end)
        for later in unlocks[job]:
            start[later] = max(start[later], end)
            waiting[later] -= 1
            if waiting[later] == 0:
                ready.append(later)
    return latest if done == len(minutes) else None
```
> talk: How would you find which jobs to speed up? :: Work out the chain that sets the finish time, called the critical path. Speeding up any other job changes nothing.

## problem cooldown | Trade with a waiting day
You can hold at most one share. After you **sell**, you must wait one full day before buying again. Write `best_profit(prices)` that returns the most you can make. Any number of trades is allowed.
> track: algo
> minutes: 25
```python starter
def best_profit(prices):
    pass
```
```python tests
best_profit([1, 2, 3, 0, 2]) ==> 3
best_profit([5, 4, 3]) ==> 0
best_profit([]) ==> 0
best_profit([1, 4]) ==> 3
best_profit([1, 5, 2, 9]) ==> 8
best_profit([1, 5, 3, 2, 9]) ==> 11
```
```python solution
def best_profit(prices):
    # Best cash at the end of the day in each situation.
    holding, sold, free = float("-inf"), float("-inf"), 0
    for p in prices:
        holding, sold, free = (
            max(holding, free - p),     # keep, or buy
            holding + p,                # sold today
            max(free, sold),            # nothing held, may buy tomorrow
        )
    return max(sold, free, 0)
```
> talk: What are the states? :: Holding a share, sold today, and free to buy. Each day moves between them, so it takes O(n) time and O(1) memory.

## problem best-chain | Best connected chain
`root` is a binary tree of profit figures, some negative. A chain is any set of nodes joined parent to child, without branching back. It may go up through a node and down its other side. Write `best_chain(root)` that returns the largest total of any chain with at least one node. The tree has at least one node.
> track: algo
> minutes: 25
```python setup
class Tree:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right
```
```python starter
# Tree(value, left, right) is ready to use.
def best_chain(root):
    pass
```
```python tests
best_chain(Tree(1, Tree(2), Tree(3))) ==> 6
best_chain(Tree(-10, Tree(9), Tree(20, Tree(15), Tree(7)))) ==> 42
best_chain(Tree(-3)) ==> -3
best_chain(Tree(5, Tree(-2), Tree(-1))) ==> 5
best_chain(Tree(2, Tree(-1, Tree(4)))) ==> 5
```
```python solution
def best_chain(root):
    best = float("-inf")

    def down(node):
        """Best chain that starts here and only goes down."""
        nonlocal best
        if node is None:
            return 0
        left = max(down(node.left), 0)       # leave out a losing side
        right = max(down(node.right), 0)
        best = max(best, node.value + left + right)
        return node.value + max(left, right)

    down(root)
    return best
```
> talk: Why return something different from what you record? :: A chain that bends at this node can't go on to the parent. So I record the bent total, but pass up only the better single side.
