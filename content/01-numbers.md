---
summary: Integers, floats, division and rounding, and the float trap that breaks P&L code.
---
## slide: Names point at values
A variable is a **name attached to a value**. `=` attaches the name. It is not a statement that two things are equal.

Reassigning a name moves it to a new value. Anything calculated earlier keeps its old result, because Python worked it out once and moved on.

```python
shares = 100
price = 25.50
value = shares * price
price = 30        # value does not update
print(value)
print(shares * price)
```

## slide: Two kinds of number
`int` is a whole number of any size. `float` is a decimal with about 15 to 17 significant digits.

- `/` always gives a **float**, even for `10 / 5`.
- `//` rounds **down** to a whole number.
- `%` gives the remainder.
- `**` is a power. (`^` is something else entirely.)

`//` rounds toward negative infinity, so `-7 // 2` is `-4`, not `-3`. That one gets asked.

```python
print(10 / 5, type(10 / 5))
print(17 // 5, 17 % 5)
print(-7 // 2, -7 % 2)
print(1.05 ** 10)
```

## slide: Floats are approximate
Floats are stored in binary, and 0.1 has no exact binary form. Tiny errors appear, so **never compare floats with `==`**.

Use `math.isclose`, or check that the gap is smaller than a tolerance that makes sense, such as half a cent.

When cents must be exact, count in whole cents, or use `Decimal`.

```python
import math
total = 0.1 + 0.2
print(total)
print(total == 0.3)
print(math.isclose(total, 0.3))
print(abs(total - 0.3) < 0.005)
```

## slide: Rounding for storage or for display
`round(x, 2)` returns a new number. Formatting with `f"{x:.2f}"` returns **text** for a person to read. Keep full precision while calculating and round only at the end.

`round` sends exact halves to the nearest **even** number. This is called banker's rounding.

```python
pnl = 1234567.891
print(round(pnl, 2))
print(f"{pnl:,.2f}")
print(f"{0.04567:.2%}")
print(round(0.5), round(1.5), round(2.5))
```

## slide: Shortcuts and conversions
`x += 5` means `x = x + 5`. `int()` cuts off the decimal part and `float()` reads a number out of text.

`divmod(a, b)` gives the quotient and remainder together, which suits splitting an order into round lots.

```python
cash = 1000
cash -= 250
print(cash)
print(int(3.99), float("101.25"))
lots, odd = divmod(1250, 100)
print(lots, odd)
```

## quiz: What does this print?
```python
print(-9 // 4)
```
- [ ] `-2`
- [x] `-3`
- [ ] `-2.25`
- [ ] `2`
> `//` rounds down, toward negative infinity. -2.25 rounds down to -3.

## quiz: What is the type of `8 / 2`?
- [ ] `int`
- [x] `float`
- [ ] It depends on the values
> `/` always gives a float, so the result is `4.0`.

## quiz: Two systems report P&L as floats. How should you test whether they agree?
- [ ] `a == b`
- [ ] `int(a) == int(b)`
- [x] `abs(a - b) < 0.005`
- [ ] `str(a) == str(b)`
> Float results can differ in the last digits. Compare them with a tolerance that means something, here half a cent.

## quiz: What does this print?
```python
a = 5
b = a
a = a + 1
print(b)
```
- [x] `5`
- [ ] `6`
- [ ] An error
> `a = a + 1` attaches `a` to a new value. `b` still points at 5.

## problem trade-pnl | Trade P&L
Write `pnl(quantity, entry, exit)` that returns the profit on a trade. A **negative quantity is a short position**, which gains when the price falls.

`pnl(100, 50, 52)` is `200`.
```python starter
def pnl(quantity, entry, exit):
    pass
```
```python tests
pnl(100, 50, 52) ==> 200
pnl(100, 50, 47.5) ==> -250.0
pnl(-100, 50, 47.5) ==> 250.0
pnl(0, 50, 60) ==> 0
```
```python solution
def pnl(quantity, entry, exit):
    # The sign of quantity handles shorts with no extra code.
    return quantity * (exit - entry)
```
> hint: Work out the price change first: exit minus entry.
> hint: A negative quantity times a negative change is positive. You don't need an `if`.

## problem bps | Basis points
A basis point (bp) is one hundredth of a percent, so 1% is 100 bps. Write `change_bps(old, new)` that returns the move from `old` to `new` in basis points, rounded to 1 decimal place.
```python starter
def change_bps(old, new):
    pass
```
```python tests
change_bps(100, 101) ==> 100.0
change_bps(100, 99.5) ==> -50.0
change_bps(80, 80) ==> 0.0
change_bps(41.37, 41.52) ==> 36.3
```
```python solution
def change_bps(old, new):
    return round((new - old) / old * 10_000, 1)
```
> hint: The return is `(new - old) / old`. How many basis points are in 1.0, which is 100%?

## project order-split | Split an order into lots
Your desk buys in round lots of 100 shares. Write `plan_order(cash, price, fee_per_lot)` that returns a tuple `(lots, cost, left)`:

- `lots`: the most whole lots you can afford, where each lot costs 100 shares plus the fee
- `cost`: the total spent, rounded to cents
- `left`: the cash remaining, rounded to cents

`plan_order(10000, 33.10, 1.50)` is `(3, 9934.5, 65.5)`.
```python starter
def plan_order(cash, price, fee_per_lot):
    pass
```
```python tests
plan_order(10000, 33.10, 1.50) ==> (3, 9934.5, 65.5)
plan_order(1000, 10, 0) ==> (1, 1000, 0)
plan_order(999, 10, 0) ==> (0, 0, 999)
plan_order(50000, 12.34, 0.99) ==> (40, 49399.6, 600.4)
type(plan_order(10000, 33.10, 1.50)[0]) ==> int
```
```python solution
def plan_order(cash, price, fee_per_lot):
    lot_cost = 100 * price + fee_per_lot
    lots = int(cash // lot_cost)      # // on floats gives a float
    cost = lots * lot_cost
    return lots, round(cost, 2), round(cash - cost, 2)
```
> hint: Find the full cost of one lot first, fee included.
> hint: `//` between floats gives a float such as `3.0`. Convert it with `int()`.
> talk: Why not test `cost == cash` to see if all the cash was used? :: Both are floats, so rounding error could make equal amounts compare as different. Check that the difference is under half a cent, or work in whole cents.
> talk: What input would break this function? :: A price of zero with no fee makes the lot cost zero, so the division raises ZeroDivisionError. In production I'd reject prices that aren't positive.

## cards
- What does `-7 // 2` give? :: `-4`. Floor division rounds toward negative infinity.
- Why is `0.1 + 0.2 == 0.3` False? :: Floats are binary approximations. Compare with `math.isclose` or a tolerance.
- How do you format 1234567.891 as `1,234,567.89`? :: `f"{x:,.2f}"`
- What does `round(2.5)` give? :: `2`. Exact halves go to the nearest even number.
- How many basis points are in 1%? :: 100

## sheet
| Write | Get |
| --- | --- |
| `7 / 2` | `3.5`, always a float |
| `7 // 2`, `-7 // 2` | `3`, `-4` (rounds down) |
| `7 % 2` | `1` |
| `2 ** 10` | `1024` |
| `divmod(1250, 100)` | `(12, 50)` |
| `f"{x:,.2f}"` | text with commas and 2 decimals |
| `f"{x:.2%}"` | text as a percentage |

- Never compare floats with `==`. Use `math.isclose(a, b)` or `abs(a - b) < tolerance`.
- Round at the end, not in the middle.
- Return = `(new - old) / old`. Multiply by 10,000 for basis points.
- P&L = `quantity * (exit - entry)`. A negative quantity handles shorts.
