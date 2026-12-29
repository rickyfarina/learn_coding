---
summary: The harder half of dynamic programming: grids, two sequences, yes or no questions, and reading the answer back out.
---
## slide: Paths through a grid
In a grid where you only move right or down, each cell can be reached from **above** or from the **left**. So its best cost is its own cost plus the cheaper of those two.

Fill the table row by row, and the two cells you need are always ready. The first row and column have only one way in.

```python
grid = [[1, 3, 1],
        [1, 5, 1],
        [4, 2, 1]]
best = [[0] * 3 for _ in range(3)]
for r in range(3):
    for c in range(3):
        ways = []
        if r: ways.append(best[r - 1][c])
        if c: ways.append(best[r][c - 1])
        best[r][c] = grid[r][c] + min(ways, default=0)
for row in best:
    print(row)
```

## slide: Two sequences
To compare two lists, let `t[i][j]` be the answer for the **first i** of one and the **first j** of the other. Look at the last item of each.

For the **longest common subsequence** (the most items that appear in both, in the same order): if the last items match, use both and add 1. If not, drop one of them and take the better result.

```python
def common(a, b):
    t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                t[i][j] = t[i - 1][j - 1] + 1
            else:
                t[i][j] = max(t[i - 1][j], t[i][j - 1])
    return t
for row in common("ABCB", "BDCB"):
    print(row)
```

## slide: Read the answer back out
The table holds the best **number**. To get the actual choices, start at the last cell and ask at each step: which neighbour did this value come from?

Walk back until you reach the start, then reverse. You used this for the risk budget on day 34.

```python
def common_items(a, b):
    t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            t[i][j] = (t[i-1][j-1] + 1 if a[i-1] == b[j-1]
                       else max(t[i-1][j], t[i][j-1]))
    out, i, j = [], len(a), len(b)
    while i and j:
        if a[i - 1] == b[j - 1]:
            out.append(a[i - 1]); i -= 1; j -= 1
        elif t[i - 1][j] >= t[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return out[::-1]
print(common_items("ABCB", "BDCB"))
```

## slide: Yes or no
Sometimes a stored answer is just True or False. "Can some of these trades add up to exactly 9?" Keep the **set of totals** you can reach, and grow it one trade at a time.

This is much better than checking all 2ⁿ groups when the totals are small.

```python
def can_reach(amounts, target):
    reachable = {0}
    for a in amounts:
        reachable |= {r + a for r in reachable if r + a <= target}
        print(a, sorted(reachable))
    return target in reachable
print(can_reach([4, 6, 5], 9))
```

## slide: Save memory last
If each row only needs the row above, you don't have to keep the whole table. Keep two rows, or one.

Do this **after** the full version works, and only if they ask. You lose the ability to walk back and find the choices.

```python
def common_length(a, b):
    above = [0] * (len(b) + 1)
    for x in a:
        row = [0]
        for j, y in enumerate(b, 1):
            row.append(above[j - 1] + 1 if x == y else max(above[j], row[-1]))
        above = row
    return above[-1]
print(common_length("ABCB", "BDCB"))
```

## quiz: You compare a list of 1,000 items with one of 2,000. About how many cells does the table have?
- [ ] 3,000
- [x] 2,000,000
- [ ] 2 to the power of 1,000
> One for each pair of lengths. The work is O(n × m).

## quiz: In a two-sequence table, what does `t[0][j]` stand for?
- [x] The answer when the first sequence is empty
- [ ] The answer for the first item of each
- [ ] Nothing, it's padding
> That's why the table has one more row and column than the lists. These are the starting values.

## quiz: You keep only two rows to save memory. What do you give up?
- [ ] Speed
- [x] Reading back which choices were made
- [ ] The right number
> The walk back needs the whole table.

## quiz: "Fewest edits to turn one file into another." What is the state?
- [ ] The number of edits so far
- [x] The first i lines of one file and the first j of the other
- [ ] The current line
> Two sequences, so two positions.

## problem grid-cost | Cheapest way through
`fees` is a grid of costs, one row per venue and one column per time slot. You start in the **first column, in any row**. Each move goes one column to the right, and either stays in the same row or shifts by one row up or down. Write `cheapest(fees)` that returns the lowest total cost to reach the last column, counting the first and last cells.
```python starter
def cheapest(fees):
    pass
```
```python tests
cheapest([[1, 9, 1], [9, 1, 9], [9, 9, 9]]) ==> 3
cheapest([[5]]) ==> 5
cheapest([[3, 1, 2]]) ==> 6
cheapest([[4], [2], [7]]) ==> 2
cheapest([[1, 50, 50], [50, 50, 50], [50, 50, 1], [2, 2, 50]]) ==> 5
```
```python solution
def cheapest(fees):
    rows = len(fees)
    best = [row[0] for row in fees]                 # cost to be in each row
    for c in range(1, len(fees[0])):
        best = [fees[r][c] + min(best[max(r - 1, 0):r + 2]) for r in range(rows)]
    return min(best)
```
> hint: Let `best[r]` be the lowest cost to be in row r at the current column.
> hint: A cell can be reached from rows r - 1, r and r + 1 in the column before. Slicing past the end is safe, but a negative start isn't.

## problem split-code | Split a code
A feed lost its spaces, so `AAPLMSFTF` needs splitting. Write `can_split(text, codes)` that returns `True` if the text can be cut into pieces that are all in `codes`. Codes can be used more than once. An empty text counts as `True`.
```python starter
def can_split(text, codes):
    pass
```
```python tests
can_split("AAPLMSFTF", ["F", "AAPL", "MSFT"]) ==> True
can_split("AAPLX", ["AAPL"]) ==> False
can_split("ABCD", ["AB", "ABC", "CD"]) ==> True
can_split("", ["A"]) ==> True
import time
t = time.perf_counter()
can_split("A" * 300 + "B", ["A", "AA", "AAA", "AAAA"]) ==> False
time.perf_counter() - t < 1 ==> True
```
```python solution
def can_split(text, codes):
    good = [True] + [False] * len(text)        # good[i]: the first i letters split
    for i in range(1, len(text) + 1):
        good[i] = any(good[i - len(code)] and text.startswith(code, i - len(code))
                      for code in codes if len(code) <= i)
    return good[-1]
```
> hint: Let `good[i]` say whether the first i letters can be split.
> hint: The first i letters work if some code ends there, and everything before that code also works.

## project diff | Compare two versions of a file
Build the tool behind "what changed?" in Git and in audit logs.

Write `diff(old, new)` for two lists of lines. Return a list of `(mark, line)` that turns the old version into the new one:

- `" "`: the line is in both
- `"-"`: the line was removed
- `"+"`: the line was added

Keep **as many lines as possible** unchanged. If several answers are equally short, any of them is fine.
```python starter
def diff(old, new):
    pass
```
```python tests
diff(["a", "b", "c"], ["a", "c"]) ==> [(" ", "a"), ("-", "b"), (" ", "c")]
diff([], ["x"]) ==> [("+", "x")]
diff(["x"], []) ==> [("-", "x")]
diff([], []) ==> []
o, n = list("ABCBDAB"), list("BDCABA")
d = diff(o, n)
[line for mark, line in d if mark != "+"] == o ==> True
[line for mark, line in d if mark != "-"] == n ==> True
sum(mark == " " for mark, line in d) ==> 4
r = diff(["AAPL,100", "MSFT,50", "F,20"], ["AAPL,100", "MSFT,60", "F,20", "GM,5"])
sorted(r) ==> [(" ", "AAPL,100"), (" ", "F,20"), ("+", "GM,5"), ("+", "MSFT,60"), ("-", "MSFT,50")]
```
```python solution
def diff(old, new):
    t = [[0] * (len(new) + 1) for _ in range(len(old) + 1)]
    for i in range(1, len(old) + 1):
        for j in range(1, len(new) + 1):
            if old[i - 1] == new[j - 1]:
                t[i][j] = t[i - 1][j - 1] + 1
            else:
                t[i][j] = max(t[i - 1][j], t[i][j - 1])

    out, i, j = [], len(old), len(new)
    while i or j:
        if i and j and old[i - 1] == new[j - 1]:
            out.append((" ", old[i - 1]))
            i, j = i - 1, j - 1
        elif j and (not i or t[i][j - 1] >= t[i - 1][j]):
            out.append(("+", new[j - 1]))
            j -= 1
        else:
            out.append(("-", old[i - 1]))
            i -= 1
    return out[::-1]
```
> hint: The unchanged lines are the longest common subsequence.
> hint: Fill the table, then walk back from the last cell. A match is `" "`, a step in `new` is `"+"`, and a step in `old` is `"-"`.
> hint: The walk isn't over when one list runs out. The rest of the other still has to be added or removed.
> talk: Two files of 100,000 lines each. What happens? :: The table would have 10 billion cells, which is far too many. First I'd cut off the equal lines at the start and end, since most of a file usually doesn't change. Real tools also use a method whose cost depends on the number of differences.
> talk: Would you use this to reconcile two position files? :: No. There the order doesn't matter and each row has a key, so I'd match on the key. That's O(n), and it can say "the quantity changed" and not just "removed and added".

## cards
- What is the state when you compare two sequences? :: The first i items of one and the first j of the other
- How do you get the choices out of a DP table? :: Start at the last cell, ask which neighbour each value came from, walk back, then reverse
- What is the step for the longest common subsequence? :: Match: diagonal + 1. No match: the larger of above and left.
- When can you keep only one row of a DP table? :: When each row needs only the row above, and you don't need to read back the choices

## sheet
| Shape | State | Step |
| --- | --- | --- |
| Grid | Cell (r, c) | Own cost + best of the cells that lead here |
| Two sequences | First i, first j | Last items match, or drop one |
| Split a text | First i letters | Some piece ends at i and the rest works |
| Can we reach a total? | Set of totals | Add each amount to every total |

```python
t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        ...                       # a[i - 1] and b[j - 1] are the last items
```

- Use `[[0] * m for _ in range(n)]`. `[[0] * m] * n` repeats the **same** row.
- Check the first row and column by hand.
- Get the full table right first. Save memory only if asked.
