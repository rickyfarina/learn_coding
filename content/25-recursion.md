---
summary: Functions that call themselves, and how to explore every possible choice.
---
## slide: Solve a smaller version
A recursive function calls itself on a **smaller** input. It needs two parts:

- a **base case**, which is answered directly
- a **recursive step**, which moves closer to the base case

To write one, assume the function already works for smaller inputs. Then ask what's left to do.

```python
def total(xs):
    if not xs:                    # base case
        return 0
    return xs[0] + total(xs[1:])  # trust it for the rest
print(total([5, 2, 9]))
```

## slide: What actually happens
Each call waits for the one it made, so calls pile up on the **call stack** and then finish in reverse.

Python stops at about 1,000 waiting calls. A plain loop is better for simple repetition. Recursion pays off when the data is **nested or branches**.

```python
def power(base, n, depth=0):
    print("  " * depth + f"power({base}, {n})")
    if n == 0:
        return 1
    half = power(base, n // 2, depth + 1)
    return half * half * (base if n % 2 else 1)
print(power(2, 10))
```

## slide: Nested data
A folder holds files and folders. A fund holds stocks and other funds. You don't know how deep it goes, so loops alone are awkward, and recursion is natural.

Handle **one level**, and let the call handle whatever is inside.

```python
fund = {"AAPL": 100, "Tech fund": {"MSFT": 50, "Chips": {"NVDA": 30}}}
def flatten(node):
    out = {}
    for name, value in node.items():
        if isinstance(value, dict):
            out.update(flatten(value))
        else:
            out[name] = value
    return out
print(flatten(fund))
```

## slide: Try every choice
**Backtracking** builds an answer one choice at a time: **choose, explore, undo**.

Adding `path[:]` matters. `path` keeps changing, so you must save a **copy**. Forgetting it gives a list full of empty lists.

```python
def subsets(items):
    out, path = [], []
    def explore(start):
        out.append(path[:])           # a copy
        for i in range(start, len(items)):
            path.append(items[i])     # choose
            explore(i + 1)            # explore
            path.pop()                # undo
    explore(0)
    return out
print(subsets(["A", "B", "C"]))
```

## slide: Don't solve the same thing twice
This Fibonacci calls itself twice each time and repeats the same work, which is O(2ⁿ). Remembering answers makes it O(n). That is **memoisation**, and `@cache` does it for you.

It leads straight to dynamic programming on day 30.

```python
from functools import cache
calls = 0
def slow(n):
    global calls
    calls += 1
    return n if n < 2 else slow(n - 1) + slow(n - 2)

@cache
def fast(n):
    return n if n < 2 else fast(n - 1) + fast(n - 2)
print(slow(20), "took", calls, "calls")
print(fast(90))
```

## quiz: What happens if a recursive function has no base case?
- [ ] It returns `None`
- [x] It fails with a `RecursionError`
- [ ] It runs forever
> Python stops at about 1,000 waiting calls.

## quiz: What does this print?
```python
def f(n):
    if n == 0:
        return 0
    return n + f(n - 1)
print(f(4))
```
- [x] `10`
- [ ] `4`
- [ ] `24`
> 4 + 3 + 2 + 1 + 0.

## quiz: Why is it `out.append(path[:])` and not `out.append(path)`?
- [ ] It is faster
- [x] `path` keeps changing, so every saved entry would be the same list
- [ ] `append` needs a slice
> Without the copy, every entry ends up showing the final, empty path.

## quiz: How many subsets does a list of 10 different items have?
- [ ] 100
- [x] 1,024
- [ ] 3,628,800
> Each item is in or out, so there are 2¹⁰. The third number is 10!, the count of orderings.

## problem deep-total | Total a nested portfolio
`book` is a dictionary from a name to a number, or to another dictionary of the same kind, to any depth. Write `deep_total(book)` that returns the sum of all the numbers.
```python starter
def deep_total(book):
    pass
```
```python tests
deep_total({"AAPL": 100, "Fund": {"MSFT": 50, "Sub": {"F": -20}}}) ==> 130
deep_total({}) ==> 0
deep_total({"a": {"b": {"c": {}}}}) ==> 0
deep_total({"x": 1.5, "y": {"z": 2}}) ==> 3.5
```
```python solution
def deep_total(book):
    return sum(
        deep_total(v) if isinstance(v, dict) else v
        for v in book.values()
    )
```
> hint: For each value: if it's a dictionary, ask the function itself for its total. Otherwise use the number.
> hint: The base case is the empty dictionary. A sum over nothing is already 0.

## problem permutations | Every order
Write `orders(items)` that returns every ordering of a list of different items, as a list of lists. Don't use `itertools`. Any order of results is fine.
```python starter
def orders(items):
    pass
```
```python tests
sorted(orders([1, 2, 3])) ==> [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
orders(["a"]) ==> [["a"]]
orders([]) ==> [[]]
len(orders([1, 2, 3, 4, 5])) ==> 120
"itertools" in CODE ==> False
```
```python solution
def orders(items):
    if not items:
        return [[]]
    out = []
    for i, first in enumerate(items):
        for rest in orders(items[:i] + items[i + 1:]):
            out.append([first] + rest)
    return out
```
> hint: Pick each item to go first. The rest can go in any order, which is the same problem with one item fewer.
> hint: The base case is an empty list, which has exactly one ordering: `[[]]`, not `[]`.

## project hedge-basket | Find the trades behind a total
A break report shows one unexplained amount. You suspect it's the sum of several trades.

Write `explain(amounts, target)` that returns **every combination** of the amounts that adds up to `target`.

- Amounts are whole numbers above 0, and may repeat. Each entry can be used once.
- Return a list of lists. Each combination is in rising order, and the list itself is sorted.
- The **same combination of values** must appear only once, even if it could be made from different entries.
- Stop exploring a branch as soon as it can't work.
```python starter
def explain(amounts, target):
    pass
```
```python tests
explain([10, 1, 2, 7, 6, 1, 5], 8) ==> [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]
explain([2, 2, 2], 4) ==> [[2, 2]]
explain([5, 10], 3) ==> []
explain([4], 4) ==> [[4]]
import time
t = time.perf_counter()
explain(list(range(50, 90)), 60) ==> [[60]]
time.perf_counter() - t < 1 ==> True
```
```python solution
def explain(amounts, target):
    amounts = sorted(amounts)
    out, path = [], []

    def explore(start, left):
        if left == 0:
            out.append(path[:])
            return
        for i in range(start, len(amounts)):
            if amounts[i] > left:
                break                 # sorted, so all later ones are too big
            if i > start and amounts[i] == amounts[i - 1]:
                continue              # same value at the same step
            path.append(amounts[i])
            explore(i + 1, left - amounts[i])
            path.pop()

    explore(0, target)
    return out
```
> hint: Sort first. Then use the subsets pattern, and carry how much is left to explain.
> hint: Because the list is sorted, you can `break` as soon as an amount is larger than what's left.
> hint: To avoid repeats, skip a value that equals the one before it **at the same level**: `i > start and amounts[i] == amounts[i - 1]`.
> talk: What is the worst case, and does cutting branches change it? :: Still O(2ⁿ) at worst, because each amount is in or out. Cutting branches helps a lot in practice, but it doesn't change the worst case.
> talk: Would you trust this on real breaks? :: With many trades, some combination often matches by chance. I'd limit it to a few trades from the same account and date, and treat matches as leads to check.

## cards
- What two parts does every recursive function need? :: A base case, and a step that moves toward it
- What are the three steps of backtracking? :: Choose, explore, undo
- Why save `path[:]` and not `path`? :: `path` keeps changing. The slice stores a copy.
- What does `@cache` do for a recursive function? :: Remembers answers, so each different input is worked out once
- How many subsets and how many orderings do n items have? :: 2ⁿ subsets and n! orderings

## sheet
```python
def solve(problem):
    if small_enough(problem):      # base case
        return answer
    return combine(solve(smaller))
```

```python
def explore(start):                # backtracking
    out.append(path[:])
    for i in range(start, len(items)):
        path.append(items[i])      # choose
        explore(i + 1)             # explore
        path.pop()                 # undo
```

- Use recursion for nested or branching data. Use a loop for plain repetition.
- Python allows about 1,000 nested calls.
- Skip repeats: sort, then `if i > start and items[i] == items[i - 1]: continue`.
- Subsets: O(2ⁿ). Orderings: O(n!). Up to about 20 and 10 items are practical.
- Same call made many times? Add `@cache`.
