---
summary: Last in, first out and first in, first out: two simple tools behind parsing, undo and "next greater" questions.
---
## slide: Last in, first out
A stack is a pile: you add to the top and take from the top. A Python **list** is already a stack, with `append` and `pop`, and both are O(1).

Use one whenever the **most recent unfinished thing** must be dealt with first: brackets, undo, nested calls.

```python
undo = []
for action in ["buy 100", "sell 50", "buy 20"]:
    undo.append(action)
print(undo.pop())
print(undo[-1])            # look at the top
print(len(undo), bool(undo))
```

## slide: Matching brackets
Push every opening bracket. When a closing one arrives, it must match the **top** of the stack.

There are three ways to fail: the wrong partner, a closer with nothing open, and openers left over at the end. People forget the last two.

```python
def valid(s):
    partner = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in partner:
            if not stack or stack.pop() != partner[ch]:
                return False
        else:
            stack.append(ch)
    return not stack
print(valid("([]{})"), valid("(]"), valid("(("), valid(")"))
```

## slide: Work through a formula
Stacks evaluate expressions. In **postfix** form the operator comes after its numbers: `3 4 +` means 3 + 4. No brackets are needed.

Push numbers. On an operator, pop two, combine them, push the result. The **first** one popped is the right-hand side, which matters for minus and divide.

```python
def evaluate(tokens):
    stack = []
    for t in tokens.split():
        if t in "+-*/":
            right, left = stack.pop(), stack.pop()
            stack.append({"+": left + right, "-": left - right,
                          "*": left * right, "/": left / right if right else 0}[t])
        else:
            stack.append(float(t))
    return stack.pop()
print(evaluate("10 4 -"))
print(evaluate("2 3 4 * +"))
```

## slide: The next bigger value
"How many days until a higher price?" Checking ahead from each day is O(n²).

Keep a stack of days **still waiting** for an answer. Today's price answers every waiting day that is lower, so pop them all. What stays is always in falling order, which is why it's called a **monotonic stack**. Each day is pushed once and popped at most once: O(n).

```python
def days_until_higher(prices):
    answer = [0] * len(prices)
    waiting = []                       # positions, prices falling
    for today, price in enumerate(prices):
        while waiting and prices[waiting[-1]] < price:
            day = waiting.pop()
            answer[day] = today - day
        waiting.append(today)
    return answer
print(days_until_higher([50, 48, 45, 49, 52]))
```

## slide: First in, first out
A queue serves in order of arrival. Use `collections.deque`: `append` at the back, `popleft` at the front, both O(1). A list's `pop(0)` is O(n).

Queues handle jobs in turn, and they drive **breadth-first search** on days 31 and 32.

```python
from collections import deque
orders = deque(["o1", "o2"])
orders.append("o3")
print(orders.popleft())
orders.appendleft("urgent")
print(list(orders))
```

## quiz: What does this print?
```python
s = []
s.append(1)
s.append(2)
s.pop()
s.append(3)
print(s)
```
- [x] `[1, 3]`
- [ ] `[2, 3]`
- [ ] `[1, 2, 3]`
> `pop` removed the 2, which was on top.

## quiz: A bracket checker never finds a wrong partner. What else must be true at the end?
- [ ] The stack holds one item
- [x] The stack is empty
- [ ] The text has an even length
> Anything left over is a bracket that never closed, as in `((`.

## quiz: "For each day, find the next day with a higher price." Which tool gives O(n)?
- [ ] A heap
- [x] A monotonic stack
- [ ] Sorting
> Waiting days sit on the stack until a higher price resolves them.

## quiz: Why use a `deque` for a queue and not a list?
- [ ] Lists can't remove from the front
- [x] `list.pop(0)` is O(n), and `popleft()` is O(1)
- [ ] A deque sorts its items
> Removing the front of a list moves every other item.

## problem min-stack | Stack that knows its minimum
Write a class `MinStack` with `push(x)`, `pop()` (which returns the item), `top()` and `min()`. **All four** must be O(1), so you can't search for the minimum.
```python starter
class MinStack:
    pass
```
```python tests
s = MinStack()
_ = [s.push(x) for x in [5, 3, 7, 3]]
s.min() ==> 3
s.pop() ==> 3
s.min() ==> 3
s.top() ==> 7
_ = [s.pop(), s.pop()]
s.min() ==> 5
"min(self" in CODE and "sorted" not in CODE ==> True
```
```python solution
class MinStack:
    def __init__(self):
        self._items = []           # (value, smallest so far)

    def push(self, x):
        low = min(x, self._items[-1][1]) if self._items else x
        self._items.append((x, low))

    def pop(self):
        return self._items.pop()[0]

    def top(self):
        return self._items[-1][0]

    def min(self):
        return self._items[-1][1]
```
> hint: When something is popped, the minimum must go back to what it was before. What could you store next to each item?
> hint: Push pairs: the value, and the smallest value at that moment.

## problem next-higher | Next higher price
Write `next_higher(prices)` that returns, for each price, the **next price that is higher**, or `None`. It must be O(n).
```python starter
def next_higher(prices):
    pass
```
```python tests
next_higher([4, 2, 5, 1]) ==> [5, 5, None, None]
next_higher([3, 3, 4]) ==> [4, 4, None]
next_higher([]) ==> []
next_higher([9, 8, 7]) ==> [None, None, None]
import time
big = list(range(100_000, 0, -1))
t = time.perf_counter()
_ = next_higher(big)
time.perf_counter() - t < 1 ==> True
```
```python solution
def next_higher(prices):
    answer = [None] * len(prices)
    waiting = []
    for i, price in enumerate(prices):
        while waiting and prices[waiting[-1]] < price:
            answer[waiting.pop()] = price
        waiting.append(i)
    return answer
```
> hint: Store positions on the stack, not prices, so you know where to write each answer.

## project calculator | Formula calculator
Write `calculate(text)` that works out a formula with whole or decimal numbers, `+`, `-`, `*`, `/`, brackets and spaces. Multiplication and division come first, and equal operators run left to right. Don't use `eval` or `exec`.

`calculate("2 + 3 * (4 - 1)")` is `11`.

Raise `ValueError` if the brackets don't match. You don't need to handle negative signs such as `-5`, and all other input is valid.
```python starter
def calculate(text):
    pass
```
```python tests
calculate("2 + 3 * (4 - 1)") ==> 11
calculate("10 - 4 - 3") ==> 3
calculate("8 / 4 / 2") ==> 1
calculate("(1 + 2) * (3 + 4)") ==> 21
calculate("1.5*4") ==> 6
calculate("((7))") ==> 7
raises(ValueError, calculate, "(1 + 2") ==> True
raises(ValueError, calculate, "1 + 2)") ==> True
"eval(" in CODE or "exec(" in CODE ==> False
```
```python solution
RANK = {"+": 1, "-": 1, "*": 2, "/": 2}
DO = {
    "+": lambda a, b: a + b,
    "-": lambda a, b: a - b,
    "*": lambda a, b: a * b,
    "/": lambda a, b: a / b,
}

def tokens(text):
    number = ""
    for ch in text:
        if ch.isdigit() or ch == ".":
            number += ch
            continue
        if number:
            yield float(number)
            number = ""
        if ch in "+-*/()":
            yield ch
    if number:
        yield float(number)

def calculate(text):
    numbers, waiting = [], []

    def apply():
        op, right, left = waiting.pop(), numbers.pop(), numbers.pop()
        numbers.append(DO[op](left, right))

    for t in tokens(text):
        if isinstance(t, float):
            numbers.append(t)
        elif t == "(":
            waiting.append(t)
        elif t == ")":
            while waiting and waiting[-1] != "(":
                apply()
            if not waiting:
                raise ValueError("a bracket closes but never opens")
            waiting.pop()
        else:
            # Anything waiting that ranks as high must run first.
            while waiting and waiting[-1] != "(" and RANK[waiting[-1]] >= RANK[t]:
                apply()
            waiting.append(t)
    while waiting:
        if waiting[-1] == "(":
            raise ValueError("a bracket never closes")
        apply()
    return numbers.pop()
```
> hint: First split the text into tokens: numbers, operators and brackets.
> hint: Use two stacks, one for numbers and one for waiting operators.
> hint: Before pushing an operator, run every waiting one that ranks the same or higher, stopping at `(`. A `)` runs everything back to its `(`.
> talk: Why does `>=` matter when comparing ranks, and not `>`? :: Equal operators must run left to right. With `>`, `10 - 4 - 3` would become 10 - (4 - 3), which is 9.
> talk: Why not just use `eval`? :: It would run any Python someone types, including code that deletes files. Never use it on outside input.

## cards
- Which Python type do you use for a stack, and which for a queue? :: A list for a stack (`append`, `pop`). `collections.deque` for a queue (`append`, `popleft`).
- Name the three ways a bracket check can fail. :: Wrong partner, a closer with nothing open, and openers left over
- What does a monotonic stack answer in O(n)? :: The next (or previous) greater or smaller value for every item
- How do you get the minimum of a stack in O(1)? :: Store the smallest value so far next to each item

## sheet
| | Add | Remove | Look |
| --- | --- | --- | --- |
| Stack (list) | `s.append(x)` | `s.pop()` | `s[-1]` |
| Queue (deque) | `q.append(x)` | `q.popleft()` | `q[0]` |

```python
waiting = []                          # next greater value
for i, x in enumerate(xs):
    while waiting and xs[waiting[-1]] < x:
        answer[waiting.pop()] = x
    waiting.append(i)
```

- Clues for a stack: nested things, undo, "most recent", "next greater".
- Check for an empty stack before `pop()` or `[-1]`.
- When two values are popped for an operator, the first is the right-hand side.
- Store positions, not values, if you need to know where.
