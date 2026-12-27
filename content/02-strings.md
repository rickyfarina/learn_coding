---
summary: Slicing, splitting and cleaning text, which is how most real data arrives.
video: k9TUPpGqYTo | Python Tutorial for Beginners 2: Strings - Working with Textual Data
---
## slide: Positions and slices
Characters are numbered from **0**. Negative positions count from the end.

`s[a:b]` starts at `a` and stops **before** `b`, so its length is `b - a`. Leave out a side to run to the edge. `s[::-1]` reverses.

```python
code = "ESZ26"        # S&P future, December 2026
print(code[0], code[-1])
print(code[:2])       # product
print(code[2])        # month code
print(code[-2:])      # year
print(code[::-1])
```

## slide: Strings never change
Strings are **immutable**: every method returns a new string and leaves the original alone. Forgetting to keep the result is the most common string bug.

```python
ticker = "  aapl "
ticker.strip()
print(repr(ticker))      # still has the spaces
ticker = ticker.strip().upper()
print(repr(ticker))
```

## slide: Split and join
`split` cuts text into a list. `join` glues a list together, and is called on the **separator**.

With no argument, `split()` cuts on any run of whitespace and ignores the ends. `split(" ")` cuts at every single space and can leave empty strings.

```python
line = "AAPL,100,187.5"
parts = line.split(",")
print(parts)
print(" | ".join(parts))
print("a  b ".split())
print("a  b ".split(" "))
```

## slide: Look inside
`in` tests for a piece of text. `startswith` and `endswith` check the edges. `replace` swaps text. `isdigit` and `isalpha` test what the characters are.

`find` returns `-1` when there is no match. `index` raises an error instead.

```python
note = "FAILED: trade 1182 rejected"
print("rejected" in note)
print(note.startswith("FAILED"))
print(note.replace("FAILED", "ERROR"))
print(note.find("xyz"))
print("1182".isdigit())
```

## slide: Line up a report
Inside an f-string, a colon starts the format. `<10` pads to 10 wide on the left, `>10` on the right, and it combines with number formats.

`=` after a name prints the name and value, which is handy for debugging.

```python
rows = [("AAPL", 18750.0), ("TSLA", -920.5)]
for name, pnl in rows:
    print(f"{name:<8}{pnl:>12,.2f}")
qty = 5
print(f"{qty=}")
```

## quiz: What does this print?
```python
s = "RISK"
print(s[1:3])
```
- [ ] `RIS`
- [x] `IS`
- [ ] `ISK`
- [ ] `RI`
> It starts at position 1 (`I`) and stops before position 3 (`K`).

## quiz: What does this print?
```python
name = "msft"
name.upper()
print(name)
```
- [x] `msft`
- [ ] `MSFT`
- [ ] `None`
> `upper()` returned a new string that nobody kept. `name` is unchanged.

## quiz: Which one joins `["a", "b"]` into `a-b`?
- [ ] `["a", "b"].join("-")`
- [x] `"-".join(["a", "b"])`
- [ ] `join("-", ["a", "b"])`
> `join` belongs to the separator string.

## quiz: What does `" 1 2 ".split()` give?
- [x] `['1', '2']`
- [ ] `['', '1', '2', '']`
- [ ] `[1, 2]`
- [ ] `[' 1', '2 ']`
> Without an argument, `split` ignores whitespace at the ends. The pieces are still strings, not numbers.

## problem clean-ticker | Clean a ticker
Data feeds write the same ticker in different ways. Write `clean_ticker(raw)` that removes surrounding spaces, uppercases it, turns `/` into `.`, and drops an exchange suffix after a colon.

`" brk/b "` becomes `"BRK.B"`, and `"aapl:US"` becomes `"AAPL"`.
```python starter
def clean_ticker(raw):
    pass
```
```python tests
clean_ticker(" brk/b ") ==> "BRK.B"
clean_ticker("aapl:US") ==> "AAPL"
clean_ticker("MSFT") ==> "MSFT"
clean_ticker(" tsla :us") ==> "TSLA"
```
```python solution
def clean_ticker(raw):
    symbol = raw.split(":")[0]
    return symbol.strip().upper().replace("/", ".")
```
> hint: `"aapl:US".split(":")` gives a list. Which piece do you want? It also works when there is no colon.
> hint: Strip after you split, because a space can sit just before the colon.

## problem palindrome | Palindrome
A classic warm-up. Write `is_palindrome(text)` that returns `True` if the text reads the same both ways, ignoring case and anything that isn't a letter or digit.

`"A man, a plan, a canal: Panama"` is one.
```python starter
def is_palindrome(text):
    pass
```
```python tests
is_palindrome("A man, a plan, a canal: Panama") ==> True
is_palindrome("race a car") ==> False
is_palindrome("") ==> True
is_palindrome("No lemon, no melon") ==> True
is_palindrome("10") ==> False
```
```python solution
def is_palindrome(text):
    kept = ""
    for ch in text.lower():
        if ch.isalnum():
            kept += ch
    return kept == kept[::-1]
```
> hint: Build a cleaned string first. `ch.isalnum()` is True for letters and digits.
> hint: Then compare it with its reverse, `kept[::-1]`.

## project option-symbol | Read an option symbol
US options have a coded name. `AAPL  261218C00250000` means:

| Characters | Meaning | Here |
| --- | --- | --- |
| first 6 | ticker, padded with spaces | `AAPL` |
| next 6 | expiry as YYMMDD | `261218` |
| next 1 | `C` for call, `P` for put | `C` |
| last 8 | strike price times 1000 | `00250000` |

Write `describe_option(symbol)` that returns text like `"AAPL 2026-12-18 250.00 call"`.
```python starter
def describe_option(symbol):
    pass
```
```python tests
describe_option("AAPL  261218C00250000") ==> "AAPL 2026-12-18 250.00 call"
describe_option("SPY   270115P00512500") ==> "SPY 2027-01-15 512.50 put"
describe_option("GOOGL 260619C00087500") ==> "GOOGL 2026-06-19 87.50 call"
describe_option("F     270917P00009000") ==> "F 2027-09-17 9.00 put"
```
```python solution
def describe_option(symbol):
    ticker = symbol[:6].strip()
    date = symbol[6:12]
    kind = "call" if symbol[12] == "C" else "put"
    strike = int(symbol[13:]) / 1000
    expiry = f"20{date[:2]}-{date[2:4]}-{date[4:]}"
    return f"{ticker} {expiry} {strike:.2f} {kind}"
```
> hint: Every field has a fixed width, so slicing does it all: `symbol[:6]`, `symbol[6:12]`, `symbol[12]`, `symbol[13:]`.
> hint: `int("00250000")` ignores the leading zeros. Divide by 1000 and format with `:.2f`.
> talk: Why slice by position and not split on spaces? :: The format is fixed width. `GOOGL` has one padding space and a six-letter ticker has none, so splitting would fail on some symbols.
> talk: What would you check before trusting the input? :: That it is 21 characters long, that character 13 is C or P, and that the date and strike are digits. Then raise a clear error for anything else.

## cards
- What does `s[2:5]` include? :: Positions 2, 3 and 4. The stop is left out.
- Why does `s.strip()` on its own line do nothing useful? :: Strings are immutable. It returns a new string, so assign it: `s = s.strip()`.
- How do you glue a list of strings together with commas? :: `",".join(parts)`
- How do `split()` and `split(" ")` differ? :: `split()` cuts on any run of whitespace and drops the ends. `split(" ")` cuts at every space and can give empty strings.
- How do you reverse a string? :: `s[::-1]`

## sheet
| Task | Code |
| --- | --- |
| First two, last two | `s[:2]`, `s[-2:]` |
| Reverse | `s[::-1]` |
| Trim and uppercase | `s.strip().upper()` |
| Cut and glue | `s.split(",")`, `",".join(parts)` |
| Contains | `"abc" in s` |
| Edges | `s.startswith("x")`, `s.endswith("x")` |
| Position | `s.find("x")` gives -1 if missing |
| Pad left, pad right | `f"{s:<10}"`, `f"{x:>12,.2f}"` |

- Strings are immutable. Keep the result of every method.
- Slices never raise an error for going past the end. Single positions do.
