---
summary: Real interviews don't name the pattern. Learn to spot it from the wording and the limits, then practise without labels.
---
## slide: Read the limits first
The size of the input tells you which Big O you can afford. A computer does very roughly 10 to 50 million simple Python steps per second.

If n is 100,000, a double loop is out, and the answer is O(n) or O(n log n). If n is 20 or less, they expect you to try **every** combination.

```python
import math
for n in (10, 20, 1_000, 100_000, 10_000_000):
    print(f"n={n:<11,} n log n={n * math.log2(n):<15,.0f} n^2={n * n:<20,}",
          "2^n fits" if n <= 22 else "")
```

## slide: Words that give it away
- **Next to each other**, longest or shortest run: sliding window
- **Sorted**, or pairs: two pointers or binary search
- **k largest**, next cheapest: heap
- **Seen before**, count, group: dictionary
- **Fewest steps**, connected: graph search
- **All possible** ...: backtracking
- **How many ways**, best total with choices: dynamic programming
- **Smallest limit that works**: binary search on the answer

```python
# "Total between day i and day j", asked many times: running totals
pnl = [5, -2, 7, 1, -4]
running = [0]
for x in pnl:
    running.append(running[-1] + x)
print(running)
print("days 1 to 3:", running[4] - running[1])
```

## slide: Start simple, then improve
Say the obvious solution and its cost first. It proves that you understand the problem, and it's something to fall back on.

Then ask: **what work is repeated?** Repeated searching suggests a dictionary. Repeated adding suggests running totals or a window. Repeated subproblems suggest `@cache`.

```python
def slow(xs, target):              # O(n^2): searches again and again
    return any(a + b == target for i, a in enumerate(xs) for b in xs[i + 1:])
def fast(xs, target):              # O(n): remembers what it has seen
    seen = set()
    for x in xs:
        if target - x in seen:
            return True
        seen.add(x)
    return False
print(slow([4, 9, 2], 11), fast([4, 9, 2], 11))
```

## slide: Compare against the slow version
When you aren't sure, let the simple solution **check the fast one** on many small random inputs. It finds edge cases you wouldn't think of.

This takes two minutes in a take-home test, and it's impressive in an interview.

```python
import random
def slow(xs):
    return max(sum(xs[i:j]) for i in range(len(xs)) for j in range(i + 1, len(xs) + 1))
def fast(xs):
    best = here = 0                # bug: what if every number is negative?
    for x in xs:
        here = max(here + x, 0)
        best = max(best, here)
    return best
random.seed(1)
for _ in range(1000):
    xs = [random.randint(-5, 5) for _ in range(random.randint(1, 4))]
    if slow(xs) != fast(xs):
        print("differs on", xs, slow(xs), fast(xs))
        break
```

## slide: When you're stuck
1. Work a small example **by hand** and watch what you do.
2. Would sorting help? Would a dictionary?
3. Solve an easier version: one item, no duplicates, only positive numbers.
4. Say what you're thinking. A hint only helps if the interviewer knows where you are.

The problems today **don't name the pattern**, and it isn't in the hints until the last one. Give yourself 25 minutes each.

```python
steps = ["Repeat the question", "Ask about edges", "Example by hand", "Simple solution + Big O",
         "Improve", "Write it", "Test it out loud"]
for n, s in enumerate(steps, 1):
    print(n, s)
```

## quiz: n can be up to 200,000. Which solution is too slow?
- [ ] O(n)
- [ ] O(n log n)
- [x] O(n²)
> 200,000 squared is 40 billion steps.

## quiz: "Return all ways to split 15 trades into two groups of equal value." What does the limit suggest?
- [x] Try every split
- [ ] Sort, then two pointers
- [ ] A heap
> 2 to the power of 15 is about 33,000, which is quick. "All ways" also points to backtracking.

## quiz: "What is the shortest stretch of days that contains all five desks?" Which pattern?
- [ ] Dynamic programming
- [x] Sliding window with counts
- [ ] Binary search
> Neighbouring items, and the shortest stretch that follows a rule.

## quiz: You have a slow solution that surely works and a fast one you doubt. What is the best check?
- [ ] Test the fast one on one large input
- [x] Compare both on many small random inputs
- [ ] Read the fast one again
> Small inputs hit the edge cases, and a failing one is easy to follow by hand.

## problem range-loss | Worst week for each desk
`pnl` is a list of daily results, and `queries` is a list of `(start, end)` positions, both included. Write `totals(pnl, queries)` that returns the total for each query. There can be 100,000 days and 100,000 queries.
```python starter
def totals(pnl, queries):
    pass
```
```python tests
totals([5, -2, 7, 1], [(0, 3), (1, 1), (1, 2)]) ==> [11, -2, 5]
totals([4], [(0, 0)]) ==> [4]
totals([1, 2], []) ==> []
import time
t = time.perf_counter()
r = totals([1] * 100_000, [(0, 99_999)] * 100_000)
time.perf_counter() - t < 1 ==> True
r[0] ==> 100_000
```
```python solution
def totals(pnl, queries):
    running = [0]
    for x in pnl:
        running.append(running[-1] + x)
    return [running[end + 1] - running[start] for start, end in queries]
```
> hint: Adding up each range again is too slow. What could you calculate once that helps every query?
> hint: Keep running totals. A range is the difference between two of them.

## problem peak-exposure | Peak exposure
`loans` is a list of `(start, end, amount)`. A loan counts from day `start` up to, but **not including**, day `end`. Write `peak(loans)` that returns `(day, total)` for the highest total outstanding, using the first such day. With no loans, return `None`. Amounts are above 0, days can be huge, and there can be 100,000 loans.
```python starter
def peak(loans):
    pass
```
```python tests
peak([(1, 5, 100), (3, 8, 50), (5, 9, 70)]) ==> (3, 150)
peak([(1, 5, 100), (5, 9, 100)]) ==> (1, 100)
peak([]) ==> None
peak([(10**12, 10**12 + 1, 5)]) ==> (10**12, 5)
peak([(4, 6, 1), (2, 5, 2), (1, 3, 2)]) ==> (2, 4)
import time
big = [(i, i + 50_000, 1) for i in range(100_000)]
t = time.perf_counter()
peak(big) ==> (49_999, 50_000)
time.perf_counter() - t < 2 ==> True
```
```python solution
def peak(loans):
    changes = []
    for start, end, amount in loans:
        changes.append((start, amount))
        changes.append((end, -amount))
    best, total = None, 0
    # On the same day, repayments (negative) sort before new loans.
    for day, change in sorted(changes):
        total += change
        if total > (best[1] if best else 0):
            best = (day, total)
    return best
```
> hint: The total only changes on the days when a loan starts or ends.
> hint: Turn each loan into two changes, sort them all by day, and walk through once.
> hint: On the same day, repayments must come before new loans. How do tuples sort?

## problem similar-names | Group similar tickers
Two codes are linked if they have the same length and differ in **exactly one** letter. Links pass along: if A links to B and B links to C, all three are one group. Write `biggest_group(codes)` that returns the size of the largest group. There are up to 500 different codes.
```python starter
def biggest_group(codes):
    pass
```
```python tests
biggest_group(["AAPL", "AAPM", "ABPM", "MSFT", "F"]) ==> 3
biggest_group(["F", "T"]) ==> 2
biggest_group([]) ==> 0
biggest_group(["AB", "CD", "ABC"]) ==> 1
biggest_group(["AA", "AB", "BB", "ZZ", "ZY"]) ==> 3
```
```python solution
def biggest_group(codes):
    def linked(a, b):
        return len(a) == len(b) and sum(x != y for x, y in zip(a, b)) == 1

    left, best = set(codes), 0
    while left:
        todo, size = [left.pop()], 0
        while todo:
            code = todo.pop()
            size += 1
            near = [c for c in left if linked(code, c)]
            left.difference_update(near)
            todo.extend(near)
        best = max(best, size)
    return best
```
> hint: What do the codes and links look like if you draw them?
> hint: With 500 codes, comparing every pair is fine: 250,000 comparisons.
> hint: It's a graph. Count the nodes in each connected group.

## project settle-up | Fewest payments
At the end of the day, several firms owe each other money. `debts` is a list of `(payer, receiver, amount)`: the payer owes the receiver that amount. Amounts are whole numbers above 0.

They want to settle everything with **as few payments as possible**. Any firm may pay any other, as long as each one ends up with what it is due.

Write `fewest_payments(debts)` that returns that number. Up to 10 firms are involved.

Nobody tells you the pattern. Plan first: what information about a firm really matters? What does the limit of 10 suggest?
```python starter
def fewest_payments(debts):
    pass
```
```python tests
fewest_payments([("A", "B", 10), ("B", "C", 10)]) ==> 1
fewest_payments([("A", "B", 10), ("C", "A", 5)]) ==> 2
fewest_payments([]) ==> 0
fewest_payments([("A", "B", 5), ("B", "A", 5)]) ==> 0
fewest_payments([("A", "B", 7), ("C", "D", 3), ("E", "F", 4)]) ==> 3
fewest_payments([("A", "X", 5), ("B", "X", 3), ("C", "Y", 4), ("D", "Y", 4), ("D", "X", 2)]) ==> 4
fewest_payments([("A", "P", 3), ("B", "P", 2), ("B", "Q", 5), ("C", "Q", 1), ("C", "R", 7), ("D", "R", 4)]) ==> 5
import time
t = time.perf_counter()
fewest_payments([("a", "f", 11), ("b", "g", 23), ("c", "h", 37), ("d", "i", 53), ("e", "j", 71)]) ==> 5
fewest_payments([("a", "f", 11), ("b", "f", 23), ("c", "g", 37), ("d", "h", 53), ("e", "i", 71), ("a", "j", 101)]) ==> 6
time.perf_counter() - t < 3 ==> True
```
```python solution
from collections import defaultdict

def fewest_payments(debts):
    net = defaultdict(int)
    for payer, receiver, amount in debts:
        net[payer] -= amount
        net[receiver] += amount
    balances = [b for b in net.values() if b]

    # n firms that settle among themselves need n - 1 payments.
    # So split them into as many groups that add up to zero as possible.
    n = len(balances)
    total = [0] * (1 << n)               # bit i of the index: firm i is in
    groups = [0] * (1 << n)
    for chosen in range(1, 1 << n):
        for i in range(n):
            if chosen >> i & 1:
                rest = chosen ^ (1 << i)
                total[chosen] = total[rest] + balances[i]
                groups[chosen] = max(groups[chosen], groups[rest])
        groups[chosen] += total[chosen] == 0
    return n - groups[-1] if n else 0
```
> hint: Who owes whom doesn't matter. Only each firm's **net** balance does, and firms at zero drop out.
> hint: With at most 10 balances, you can try everything: settle the first open balance against each later one with the opposite sign, and recurse.
> hint: A faster way to see it: a group of n firms that adds up to zero can settle in n - 1 payments. So you want as many such groups as possible.
> talk: Why not always match the largest debtor with the largest creditor? :: It gives a valid answer and often a good one, but not always the fewest. It can miss a small group that would settle exactly on its own.
> talk: What would you do with 200 firms? :: Trying everything grows exponentially, so I'd use the largest-with-largest method and say that it isn't guaranteed to be the best. In practice a clearing house in the middle solves it: each firm makes or receives one net payment.

## cards
- n is up to 100,000. Which Big O can you afford? :: O(n) or O(n log n)
- n is 20 or less. What does that suggest? :: Trying every combination, O(2ⁿ)
- How do you answer many range totals quickly? :: Running totals once, then one subtraction per range
- How do you test a fast solution you doubt? :: Compare it with a simple slow one on many small random inputs
- How do you find the peak of overlapping intervals? :: Turn each into a plus at the start and a minus at the end, sort, and keep a running total

## sheet
| n up to | You can afford |
| --- | --- |
| 10 | O(n!) |
| 20 | O(2ⁿ) |
| 500 | O(n³), slowly |
| 5,000 | O(n²) |
| 1,000,000 | O(n log n) |
| More | O(n) or O(log n) |

| Clue | Pattern | Day |
| --- | --- | --- |
| Pairs, sorted, in place | Two pointers | 25 |
| Longest or shortest stretch | Sliding window | 26 |
| Nested, next greater | Stack | 27 |
| Smallest limit that works | Binary search | 28 |
| All combinations | Backtracking | 29 |
| Levels, parts of a whole | Tree search | 31 |
| Connected, fewest steps, order | Graph search | 32 |
| k best, next cheapest | Heap | 33 |
| Ways, best total | Dynamic programming | 34, 35 |
| Many range totals | Running totals | 36 |
| Overlaps | Sort the starts and ends | 36 |

**In the room:** repeat it, ask about edges, example by hand, simple solution with its Big O, improve, write, test out loud.
