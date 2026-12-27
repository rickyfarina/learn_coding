---
summary: Clean functions, sensible defaults, and the mutable default trap that interviewers love.
video: 9Os0o3wzS_I | Python Tutorial for Beginners 8: Functions
---
## slide: Return, don't print
`return` hands a value back so other code can use it. `print` only shows text to a person. A function with no `return` gives back `None`.

In an interview, write functions that **return**. They can be tested and combined.

```python
def show_pnl(q, a, b):
    print(q * (b - a))

def pnl(q, a, b):
    return q * (b - a)

x = show_pnl(10, 5, 6)
print(x)
print(pnl(10, 5, 6) + pnl(20, 5, 4))
```

## slide: Defaults and names
A parameter with `=` is optional. When you call a function, naming the arguments makes the call readable and lets you skip some.

Parameters after a lone `*` **must** be named. That prevents calls like `f(100, True, False)` that nobody can read.

```python
def fee(notional, rate=0.001, *, minimum=1.0):
    """Commission in dollars, never below the minimum."""
    return max(notional * rate, minimum)

print(fee(50_000))
print(fee(50_000, 0.002))
print(fee(100, minimum=5))
```

## slide: The mutable default trap
Defaults are created **once**, when Python reads the `def` line. A list used as a default is then shared by every call.

Use `None` as the default and create the list inside. This is one of the most asked Python questions.

```python
def add_bad(x, log=[]):
    log.append(x)
    return log

def add_good(x, log=None):
    if log is None:
        log = []
    log.append(x)
    return log

print(add_bad(1), add_bad(2))
print(add_good(1), add_good(2))
```

## slide: What a function can see
Names assigned inside a function are **local**. Python looks for a name locally, then in any enclosing function, then in the file, then among the built-ins.

Reassigning a parameter doesn't affect the caller. **Changing** a list that was passed in does, because both names point at the same list.

```python
def change(numbers, n):
    numbers.append(99)    # changes the caller's list
    n = 0                 # only moves the local name

data, count = [1, 2], 5
change(data, count)
print(data, count)
```

## slide: Functions are values
You can store a function, pass it to another function, or return one. That is how `sorted(key=...)` works.

`*args` collects extra arguments into a tuple, and `**kwargs` collects named ones into a dictionary. In a call, the same stars unpack a list or dictionary.

```python
def apply_all(value, *steps):
    for step in steps:
        value = step(value)
    return value

print(apply_all(" -12 ", str.strip, int, abs))

def size(qty, price):
    return qty * price
print(size(*[10, 5]), size(**{"qty": 2, "price": 7}))
```

## quiz: What does this print?
```python
def f(x):
    x * 2
print(f(5))
```
- [ ] `10`
- [x] `None`
- [ ] `5`
> There is no `return`, so the function gives back `None`.

## quiz: What does this print?
```python
def add(x, box=[]):
    box.append(x)
    return len(box)
add("a")
print(add("b"))
```
- [ ] `1`
- [x] `2`
- [ ] An error
> Both calls share the one default list. It holds "a" and "b" by the second call.

## quiz: What does this print?
```python
def reset(xs):
    xs = []
data = [1, 2]
reset(data)
print(data)
```
- [x] `[1, 2]`
- [ ] `[]`
- [ ] `None`
> `xs = []` moves the local name to a new list. The caller's list is untouched. `xs.clear()` would have emptied it.

## quiz: Given `def fee(notional, *, minimum=1)`, which call fails?
- [ ] `fee(100)`
- [ ] `fee(100, minimum=5)`
- [x] `fee(100, 5)`
> Parameters after `*` must be passed by name.

## problem clamp | Clamp to a limit
Write `clamp(value, low=-1, high=1)` that returns `value` pulled back inside the range. If `low` is greater than `high`, raise a `ValueError`.
```python starter
def clamp(value, low=-1, high=1):
    pass
```
```python tests
clamp(5) ==> 1
clamp(-3) ==> -1
clamp(0.4) ==> 0.4
clamp(50, high=40) ==> 40
raises(ValueError, clamp, 1, 5, 2) ==> True
```
```python solution
def clamp(value, low=-1, high=1):
    if low > high:
        raise ValueError(f"low ({low}) is above high ({high})")
    return max(low, min(value, high))
```
> hint: `raise ValueError("message")` stops the function with an error.
> hint: `min(value, high)` handles the top. Wrap that in `max` for the bottom.

## problem compose | Build a pipeline
Write `pipeline(*steps)` that **returns a function**. The returned function takes one value and passes it through every step in order. With no steps, it returns the value unchanged.

`pipeline(str.strip, float)(" 4.5 ")` is `4.5`.
```python starter
def pipeline(*steps):
    pass
```
```python tests
pipeline(str.strip, float)(" 4.5 ") ==> 4.5
pipeline(abs, lambda x: x + 1)(-3) ==> 4
pipeline()("same") ==> "same"
double = pipeline(lambda x: x * 2)
[double(1), double(5)] ==> [2, 10]
```
```python solution
def pipeline(*steps):
    def run(value):
        for step in steps:
            value = step(value)
        return value
    return run
```
> hint: Define a function inside your function, and return it **without calling it**.
> hint: The inner function can still see `steps` after `pipeline` has finished. That is called a closure.

## project commission | Tiered commission
A broker charges by tiers, the way income tax works: each rate applies only to the part of the trade **inside that tier**.

Write `commission(notional, tiers=None, *, minimum=0)`. `tiers` is a list of `(upper_limit, rate)` in rising order, and the last limit is `None`, meaning no limit. The default tiers are:

| Part of the trade | Rate |
| --- | --- |
| up to 10,000 | 0.10% |
| 10,000 to 50,000 | 0.05% |
| above 50,000 | 0.02% |

Return the fee rounded to cents, never below `minimum`. Raise `ValueError` for a negative notional.

A trade of 60,000 costs 10 + 20 + 2 = `32.0`.
```python starter
def commission(notional, tiers=None, *, minimum=0):
    pass
```
```python tests
commission(60_000) ==> 32.0
commission(5_000) ==> 5.0
commission(10_000) ==> 10.0
commission(100, minimum=1.5) ==> 1.5
commission(300, [(100, 0.1), (None, 0.01)]) ==> 12.0
raises(ValueError, commission, -1) ==> True
commission(0) ==> 0
```
```python solution
DEFAULT_TIERS = ((10_000, 0.001), (50_000, 0.0005), (None, 0.0002))

def commission(notional, tiers=None, *, minimum=0):
    if notional < 0:
        raise ValueError("notional can't be negative")
    if tiers is None:
        tiers = DEFAULT_TIERS
    fee = 0
    lower = 0
    for upper, rate in tiers:
        top = notional if upper is None else min(notional, upper)
        if top > lower:
            fee += (top - lower) * rate
        if upper is None:
            break
        lower = upper
    return max(round(fee, 2), minimum)
```
> hint: Loop over the tiers and carry the lower edge of the current one.
> hint: The amount inside a tier is `min(notional, upper) - lower`, when that is positive.
> talk: Why is the default `None` and not the list itself? :: A list default is created once and shared by all calls, so a change in one call would leak into the next. A tuple would also be safe, because it can't change.
> talk: Which test cases matter most here? :: The exact edges, such as 10,000 and 50,000, a trade inside the first tier, one that crosses every tier, zero, and a negative amount.

## cards
- Why is `def f(x, items=[])` a bug? :: The default list is created once and shared by every call. Use `None` and create it inside.
- What does a function return when it has no `return`? :: `None`
- What does a lone `*` in a parameter list do? :: Everything after it must be passed by name.
- What is a closure? :: An inner function that still remembers variables from the function that created it.
- What do `*args` and `**kwargs` collect? :: Extra positional arguments as a tuple, and extra named arguments as a dictionary.

## sheet
```python
def fee(notional, rate=0.001, *, minimum=1.0):
    """Say what it returns, in one line."""
    return max(notional * rate, minimum)
```

- Return values, don't print them.
- Never use `[]` or `{}` as a default. Use `None`.
- Reassigning a parameter is local. Changing a list that was passed in reaches the caller.
- `raise ValueError("clear message")` for bad input.
- `f(*list)` and `f(**dict)` unpack into arguments.
- Name lookup order: local, enclosing, global, built-in.
