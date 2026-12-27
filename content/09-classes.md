---
summary: Bundle data with the code that works on it. Enough for any design question.
video: ZDa-Z5JzLYM | Python OOP Tutorial 1: Classes and Instances
---
## slide: Data plus behaviour
A class is a blueprint. Each object made from it carries its own data.

`__init__` runs when an object is created. `self` is **the object itself**, and Python passes it in for you.

Use a class when several functions keep passing the same bundle of data around.

```python
class Position:
    def __init__(self, ticker, qty, cost):
        self.ticker = ticker
        self.qty = qty
        self.cost = cost

    def pnl(self, price):
        return self.qty * (price - self.cost)

p = Position("AAPL", 100, 180)
print(p.ticker, p.pnl(187.5))
```

## slide: Make objects pleasant to use
Methods with double underscores plug into Python's own syntax. You need only a few:

- `__repr__`: what printing shows
- `__eq__`: what `==` means. By default, two objects are equal only if they are the same object.
- `__len__`: what `len()` gives

```python
class Money:
    def __init__(self, amount, currency):
        self.amount, self.currency = amount, currency
    def __repr__(self):
        return f"Money({self.amount}, {self.currency!r})"
    def __eq__(self, other):
        return (self.amount, self.currency) == (other.amount, other.currency)

print(Money(5, "USD"), Money(5, "USD") == Money(5, "USD"))
```

## slide: Dataclasses write the routine code
`@dataclass` creates `__init__`, `__repr__` and `__eq__` from a list of fields. The `@` line is a **decorator**: it passes the class through a function that adds to it.

`frozen=True` blocks changes and lets the object be a dictionary key. A list field needs `field(default_factory=list)`, for the same reason as the mutable default trap.

```python
from dataclasses import dataclass, field

@dataclass(frozen=True)
class Trade:
    ticker: str
    qty: int
    price: float

    @property
    def notional(self):
        return self.qty * self.price

t = Trade("AAPL", 100, 187.5)
print(t)
print(t.notional, t == Trade("AAPL", 100, 187.5))
```

## slide: Class data and object data
A name set directly in the class body is **shared by all objects**. A name set on `self` belongs to one.

A shared list is a well-known bug: every object adds to the same one.

```python
class Desk:
    count = 0
    trades = []                # shared, and a bug
    def __init__(self, name):
        self.name = name
        self.notes = []        # one per object
        Desk.count += 1

a, b = Desk("rates"), Desk("credit")
a.trades.append("T1")
a.notes.append("n1")
print(b.trades, b.notes, Desk.count)
```

## slide: Inheritance, used sparingly
A child class gets everything from its parent and can replace parts of it. `super()` calls the parent's version.

It pays off when different things answer the **same question in different ways**. The loop below doesn't care which instrument it has. This is called polymorphism.

```python
class Instrument:
    def __init__(self, name):
        self.name = name
    def value(self):
        raise NotImplementedError

class Stock(Instrument):
    def __init__(self, name, qty, price):
        super().__init__(name)
        self.qty, self.price = qty, price
    def value(self):
        return self.qty * self.price

class Cash(Stock):
    def __init__(self, amount):
        super().__init__("cash", amount, 1)

print(sum(i.value() for i in [Stock("F", 100, 12), Cash(500)]))
```

## quiz: What is `self`?
- [ ] The class
- [x] The particular object the method was called on
- [ ] A required keyword of the language
> `p.pnl(5)` runs `Position.pnl(p, 5)`. The name `self` is only a convention, but always follow it.

## quiz: What does this print?
```python
class Box:
    items = []
a, b = Box(), Box()
a.items.append(1)
print(b.items)
```
- [x] `[1]`
- [ ] `[]`
- [ ] An error
> `items` belongs to the class, so both objects share it. Create it in `__init__` instead.

## quiz: Two objects of a plain class hold the same data. What does `a == b` give?
- [ ] `True`
- [x] `False`
- [ ] An error
> Without `__eq__`, only the very same object is equal. `@dataclass` adds an `__eq__` that compares the fields.

## quiz: What does `@property` let you do?
- [x] Read a calculated value without brackets, as in `t.notional`
- [ ] Make a field private
- [ ] Share a value between all objects
> It runs a method when you read the attribute, so the value is never out of date.

## problem account | Cash account
Write a class `Account` that starts with a balance of 0, or the balance it is given.

- `deposit(amount)` adds money. An amount that isn't above zero raises `ValueError`.
- `withdraw(amount)` takes money out. Raise `ValueError` if it isn't above zero, or if there isn't enough. A failed withdrawal changes nothing.
- `balance` can be read as an attribute.
- `history` is a list of the changes, such as `[100, -30]`.
```python starter
class Account:
    pass
```
```python tests
a = Account()
a.deposit(100)
a.withdraw(30)
a.balance ==> 70
a.history ==> [100, -30]
raises(ValueError, a.withdraw, 500) ==> True
raises(ValueError, a.deposit, 0) ==> True
raises(ValueError, a.withdraw, -5) ==> True
(a.balance, a.history) ==> (70, [100, -30])
Account(50).balance ==> 50
Account().history ==> []
```
```python solution
class Account:
    def __init__(self, balance=0):
        self.balance = balance
        self.history = []

    def _change(self, amount):
        self.balance += amount
        self.history.append(amount)

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be above zero")
        self._change(amount)

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("withdrawal must be above zero")
        if amount > self.balance:
            raise ValueError("not enough money")
        self._change(-amount)
```
> hint: Create both `self.balance` and `self.history` in `__init__`.
> hint: Do all the checks before you change anything.

## problem moving-average | Moving average of a stream
Write a class `MovingAverage(size)`. Its method `add(price)` takes the next price and returns the average of the last `size` prices, or of all of them if there are fewer. Keep only what you need, because the stream never ends.
```python starter
class MovingAverage:
    pass
```
```python tests
m = MovingAverage(3)
[m.add(x) for x in [1, 10, 3, 5]] ==> [1.0, 5.5, 14/3, 6.0]
one = MovingAverage(1)
[one.add(x) for x in [4, 8]] ==> [4.0, 8.0]
```
```python solution
from collections import deque

class MovingAverage:
    def __init__(self, size):
        self.size = size
        self.window = deque()
        self.total = 0

    def add(self, price):
        self.window.append(price)
        self.total += price
        if len(self.window) > self.size:
            self.total -= self.window.popleft()
        return self.total / len(self.window)
```
> hint: Store the recent prices, and drop the oldest when there are too many.
> hint: Keep a running total, so that each call does the same small amount of work.

## project portfolio | Portfolio tracker
Write a class `Portfolio` that tracks positions using **average cost**.

- `trade(ticker, qty, price)`: buys if `qty` is positive, sells if negative. Raise `ValueError` for a sale larger than the holding.
- `positions`: a property that gives a dictionary from ticker to `(qty, average_cost)`, only for tickers still held
- `realised`: total profit from sales
- `value(prices)`: total market value of all holdings
- `unrealised(prices)`: total profit on what is still held

Buying changes the average cost. Selling doesn't. Selling earns `quantity sold * (price - average cost)`.
```python starter
class Portfolio:
    pass
```
```python tests
p = Portfolio()
p.trade("AAPL", 100, 10)
p.trade("AAPL", 100, 14)
p.positions ==> {"AAPL": (200, 12.0)}
p.trade("AAPL", -50, 15)
p.realised ==> 150.0
p.positions ==> {"AAPL": (150, 12.0)}
p.trade("F", 10, 5)
prices = {"AAPL": 11, "F": 6}
p.value(prices) ==> 1710
p.unrealised(prices) ==> -140.0
raises(ValueError, p.trade, "F", -11, 5) ==> True
p.trade("F", -10, 4)
p.positions ==> {"AAPL": (150, 12.0)}
p.realised ==> 140.0
Portfolio().positions ==> {}
```
```python solution
class Portfolio:
    def __init__(self):
        self._held = {}          # ticker -> (qty, average cost)
        self.realised = 0

    @property
    def positions(self):
        return dict(self._held)  # a copy, so callers can't change ours

    def trade(self, ticker, qty, price):
        held, cost = self._held.get(ticker, (0, 0))
        new_qty = held + qty
        if new_qty < 0:
            raise ValueError(f"can't sell {-qty} {ticker}, only {held} held")
        if qty > 0:
            cost = (held * cost + qty * price) / new_qty
        else:
            self.realised += -qty * (price - cost)
        if new_qty == 0:
            self._held.pop(ticker, None)
        else:
            self._held[ticker] = (new_qty, cost)

    def value(self, prices):
        return sum(q * prices[t] for t, (q, _) in self._held.items())

    def unrealised(self, prices):
        return sum(q * (prices[t] - c) for t, (q, c) in self._held.items())
```
> hint: Store one `(qty, average_cost)` per ticker in a dictionary.
> hint: New average cost = (old qty × old cost + bought qty × price) / new qty.
> hint: When a position reaches 0, remove the ticker.
> talk: Why does `positions` return a copy? :: So outside code can't change the portfolio by editing the dictionary. Every change has to go through `trade`, where the checks are.
> talk: What check would tell you the P&L is right? :: Realised plus unrealised must equal current value plus money received from sales minus money spent on purchases. That should hold after any series of trades.

## cards
- When does `__init__` run? :: Each time an object is created from the class
- What three methods does `@dataclass` write for you? :: `__init__`, `__repr__` and `__eq__`
- What goes wrong with a list set directly in the class body? :: All objects share it. Create it in `__init__`.
- What does `super().__init__(...)` do? :: Runs the parent class's setup
- What is polymorphism, in plain words? :: Different classes answer the same method call in their own way, so the caller doesn't need to know which one it has.

## sheet
```python
from dataclasses import dataclass, field

@dataclass(frozen=True)
class Trade:
    ticker: str
    qty: int
    price: float
    tags: list = field(default_factory=list)

    @property
    def notional(self):
        return self.qty * self.price
```

- `self` is the object the method was called on.
- Set data in `__init__`. Anything in the class body is shared.
- `__repr__` for printing, `__eq__` for `==`, `__len__` for `len()`.
- A leading underscore, as in `_held`, means "internal, please don't touch".
- Check everything first, then change state.
- Use inheritance when types answer the same question differently. Otherwise, hold one object inside another.
