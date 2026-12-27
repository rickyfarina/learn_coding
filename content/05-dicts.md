---
summary: Instant lookup by name. The most useful tool in both interviews and data work.
video: daefaLgNkw0 | Python Tutorial for Beginners 5: Dictionaries - Working with Key-Value Pairs
---
## slide: Look things up by name
A dictionary maps **keys to values**. Finding a key takes about the same time whether it holds ten items or ten million.

`d[key]` raises `KeyError` if the key is missing. `d.get(key, default)` returns the default instead.

```python
prices = {"AAPL": 187.5, "MSFT": 410.0}
prices["TSLA"] = 250.0
print(prices["AAPL"])
print(prices.get("GOOG"))
print(prices.get("GOOG", 0))
print("MSFT" in prices)
```

## slide: Loop over a dictionary
Looping gives **keys**. Use `.items()` for keys and values together. Dictionaries remember the order you added things.

To find the key with the largest value, pass `key=d.get` to `max`.

```python
pnl = {"rates": -40, "equity": 120, "credit": 75}
for desk, value in pnl.items():
    print(desk, value)
print(sum(pnl.values()))
print(max(pnl, key=pnl.get))
print(sorted(pnl, key=pnl.get, reverse=True))
```

## slide: Count and total by group
This pattern does the work of a pivot table: for each item, look up the total so far, add to it, store it back.

`defaultdict` creates a starting value for new keys. `Counter` does counting in one line.

```python
from collections import Counter, defaultdict
trades = [("AAPL", 100), ("MSFT", 50), ("AAPL", -30)]

net = {}
for ticker, qty in trades:
    net[ticker] = net.get(ticker, 0) + qty
print(net)

groups = defaultdict(list)
for ticker, qty in trades:
    groups[ticker].append(qty)
print(dict(groups))
print(Counter("mississippi").most_common(2))
```

## slide: Sets answer "have I seen this?"
A set holds **unique** values and tests membership instantly. Use it to remove duplicates and to compare two groups.

- `a - b`: in a but not in b
- `a & b`: in both
- `a | b`: in either

Write an empty set as `set()`, because `{}` is an empty dictionary. Sets have no order.

```python
ours = {"T1", "T2", "T3"}
broker = {"T2", "T3", "T4"}
print(ours - broker)
print(broker - ours)
print(sorted(ours & broker))
print(len(set([1, 1, 2])))
```

## slide: Trade memory for speed
"Do any two numbers add to a target?" The slow way compares every pair. The fast way remembers what it has seen, and asks whether the **missing partner** is there.

One loop and one dictionary replace two nested loops. Try this idea first when an interview question involves pairs, duplicates or matches.

```python
def two_sum(nums, target):
    seen = {}                     # value -> position
    for i, n in enumerate(nums):
        if target - n in seen:
            return seen[target - n], i
        seen[n] = i

print(two_sum([2, 7, 11, 15], 26))
```

## quiz: What does this print?
```python
d = {"a": 1}
print(d.get("b", 0) + d["a"])
```
- [x] `1`
- [ ] A KeyError
- [ ] `None`
- [ ] `0`
> `get` returns the default 0 for the missing key, and 0 + 1 is 1.

## quiz: What do you get when you write `for x in d` and `d` is a dictionary?
- [x] The keys
- [ ] The values
- [ ] Pairs of key and value
> Use `d.items()` for pairs and `d.values()` for values.

## quiz: `ours` and `broker` are sets of trade ids. Which gives the trades the broker is missing?
- [x] `ours - broker`
- [ ] `broker - ours`
- [ ] `ours & broker`
> Read `a - b` as "in a, but not in b".

## quiz: You must check a million ids against a list of 100,000. What helps most?
- [ ] Sorting the million ids
- [x] Turning the list into a set first
- [ ] Using `list.index`
> `in` on a list looks at items one by one. On a set it is a single step on average.

## problem net-positions | Net positions
Write `net_positions(trades)`. Each trade is `(ticker, quantity)`. Return a dictionary of the net quantity per ticker, leaving out any that net to zero.
```python starter
def net_positions(trades):
    pass
```
```python tests
net_positions([("AAPL", 100), ("MSFT", 50), ("AAPL", -30)]) ==> {"AAPL": 70, "MSFT": 50}
net_positions([("X", 10), ("X", -10)]) ==> {}
net_positions([]) ==> {}
net_positions([("A", -5), ("B", 1), ("A", -5)]) ==> {"A": -10, "B": 1}
```
```python solution
def net_positions(trades):
    net = {}
    for ticker, qty in trades:
        net[ticker] = net.get(ticker, 0) + qty
    out = {}
    for ticker, qty in net.items():
        if qty != 0:
            out[ticker] = qty
    return out
```
> hint: `net[ticker] = net.get(ticker, 0) + qty` handles new and existing tickers.
> hint: Remove zeros at the end, in a new dictionary. Deleting while looping raises an error.

## problem anagrams | Group anagrams
Write `group_anagrams(words)` that puts words made of the same letters together. Return a list of lists. Groups appear in the order their first word appeared, and words keep their order.
```python starter
def group_anagrams(words):
    pass
```
```python tests
group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]) ==> [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]
group_anagrams([]) ==> []
group_anagrams(["a"]) ==> [["a"]]
group_anagrams(["ab", "abb"]) ==> [["ab"], ["abb"]]
```
```python solution
def group_anagrams(words):
    groups = {}
    for word in words:
        key = "".join(sorted(word))      # same letters, same key
        groups.setdefault(key, []).append(word)
    return list(groups.values())
```
> hint: You need a key that is identical for all anagrams. What happens if you sort the letters?
> hint: `sorted("eat")` is a list. Turn it into a string or tuple so it can be a key.

## project trade-breaks | Find the trade breaks
Every day, operations compares the firm's trades with the broker's. Any difference is called a **break**.

Write `find_breaks(ours, broker)`. Each argument maps a trade id to `(ticker, quantity, price)`. Return a dictionary with three keys:

- `"missing_at_broker"`: sorted ids that only we have
- `"missing_here"`: sorted ids that only the broker has
- `"mismatched"`: a dictionary from id to a list of the fields that differ, in the order `"ticker"`, `"quantity"`, `"price"`

Prices within 0.005 of each other count as equal.
```python starter
def find_breaks(ours, broker):
    pass
```
```python tests
a = {"T1": ("AAPL", 100, 187.5), "T2": ("MSFT", 50, 410.0), "T3": ("TSLA", 10, 250.0)}
b = {"T2": ("MSFT", 55, 410.001), "T3": ("TSLA", 10, 250.0), "T4": ("GOOG", 5, 170.0)}
find_breaks(a, b) ==> {"missing_at_broker": ["T1"], "missing_here": ["T4"], "mismatched": {"T2": ["quantity"]}}
find_breaks(a, a) ==> {"missing_at_broker": [], "missing_here": [], "mismatched": {}}
find_breaks({"X": ("A", 1, 10.0)}, {"X": ("B", 1, 10.5)})["mismatched"] ==> {"X": ["ticker", "price"]}
find_breaks({"T9": ("A", 1, 1), "T1": ("A", 1, 1)}, {})["missing_at_broker"] ==> ["T1", "T9"]
```
```python solution
def find_breaks(ours, broker):
    our_ids, broker_ids = set(ours), set(broker)
    mismatched = {}
    for tid in sorted(our_ids & broker_ids):
        t1, q1, p1 = ours[tid]
        t2, q2, p2 = broker[tid]
        fields = []
        if t1 != t2:
            fields.append("ticker")
        if q1 != q2:
            fields.append("quantity")
        if abs(p1 - p2) > 0.005:
            fields.append("price")
        if fields:
            mismatched[tid] = fields
    return {
        "missing_at_broker": sorted(our_ids - broker_ids),
        "missing_here": sorted(broker_ids - our_ids),
        "mismatched": mismatched,
    }
```
> hint: `set(ours)` gives the ids. Two set subtractions give both missing lists.
> hint: Loop over the ids in both sets, unpack each pair of trades, and collect the names of the fields that differ.
> talk: How does the running time grow with the number of trades? :: Building the sets and comparing shared ids is O(n). Sorting the output makes it O(n log n). Comparing every trade with every other would be O(n²).
> talk: Why use a tolerance on price but not on quantity? :: Prices are floats and may be rounded differently by each system. Quantities are whole numbers, so any difference is real.

## cards
- How do you read a key that may be missing? :: `d.get(key, default)`
- Write the line that adds `qty` to a running total per ticker. :: `net[t] = net.get(t, 0) + qty`
- What does `a - b` mean for sets? :: Items in `a` that are not in `b`
- How do you find the key with the largest value? :: `max(d, key=d.get)`
- What is the idea that makes Two Sum fast? :: Remember values seen so far in a dictionary, and look up `target - n`. O(n) instead of O(n²).
- What does `{}` create? :: An empty dictionary. An empty set is `set()`.

## sheet
| Task | Code |
| --- | --- |
| Read safely | `d.get(k, 0)` |
| Loop over pairs | `for k, v in d.items():` |
| Total by group | `d[k] = d.get(k, 0) + x` |
| List by group | `d.setdefault(k, []).append(x)` |
| Count | `Counter(xs).most_common(3)` |
| Key of the largest value | `max(d, key=d.get)` |
| Remove duplicates | `set(xs)` |
| Only in a, in both, in either | `a - b`, `a & b`, `a \| b` |

- Lookup in a dictionary or set is O(1) on average. In a list it is O(n).
- Keys must be things that can't change: text, numbers, tuples.
- Don't add or delete keys while looping over the same dictionary.
- Question about pairs, duplicates or matches? Try a dictionary first.
