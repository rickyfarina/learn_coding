---
summary: Walk a list from two places at once and turn a double loop into a single pass.
video: ubSqGpj3o_s | Two Pointer Technique
---
## slide: Two positions, one pass
Many problems ask about **pairs**. The obvious way checks every pair, which is O(n²).

If the data is **sorted**, put one finger at each end. Each comparison tells you which finger to move, and the one you move past never needs checking again. That makes it O(n).

```python
def pair_sum(xs, target):          # xs is sorted
    left, right = 0, len(xs) - 1
    while left < right:
        total = xs[left] + xs[right]
        if total == target:
            return xs[left], xs[right]
        if total < target:
            left += 1              # need more
        else:
            right -= 1             # need less
print(pair_sum([1, 3, 4, 7, 11], 10))
```

## slide: Why it never misses a pair
Suppose the total is too small. The left number is already paired with the **largest** number still available, so no other partner can save it. Drop it for good.

The same argument works for the right side. Interviewers want to hear this reasoning, not just see the code.

The trace below shows each step.

```python
xs, target = [1, 3, 4, 7, 11], 10
left, right = 0, len(xs) - 1
while left < right:
    total = xs[left] + xs[right]
    print(xs[left], "+", xs[right], "=", total)
    if total == target:
        break
    if total < target:
        left += 1
    else:
        right -= 1
```

## slide: A reader and a writer
Two pointers can also move in the **same direction**. One reads every item. The other marks where the next kept item goes.

This changes a list **in place**, with O(1) extra memory. When a question says "in place", think of this shape.

```python
def drop_zeros(xs):
    write = 0
    for read in range(len(xs)):
        if xs[read] != 0:
            xs[write] = xs[read]
            write += 1
    del xs[write:]

data = [0, 5, 0, 7, 2]
drop_zeros(data)
print(data)
```

## slide: Fix one, move two
For triples, sort first. Then fix one number, and run the two-finger walk on the rest. That is O(n²) in place of O(n³).

Skipping repeated values keeps the same answer from appearing twice. Forgetting that is the usual mistake.

```python
def count_triples(xs, target):
    xs, found = sorted(xs), set()
    for i in range(len(xs) - 2):
        left, right = i + 1, len(xs) - 1
        while left < right:
            total = xs[i] + xs[left] + xs[right]
            if total == target:
                found.add((xs[i], xs[left], xs[right]))
            if total <= target:
                left += 1
            else:
                right -= 1
    return found
print(count_triples([4, 1, 2, 3, 1], 7))
```

## slide: Spot the pattern
Think of two pointers when you see:

- a **sorted** list and a question about pairs
- "in place" or "no extra memory"
- comparing from both ends, as in palindromes
- **merging** two sorted lists, as on day 4

If the list isn't sorted and you need original positions, a dictionary is usually better, because sorting loses the positions.

```python
def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left, right = left + 1, right - 1
    return True
print(is_palindrome("level"), is_palindrome("risk"))
```

## quiz: The list is sorted, and the current pair adds up to too much. Which pointer moves?
- [ ] Left, to the right
- [x] Right, to the left
- [ ] Both
> A smaller total needs a smaller number, and only the right pointer can move to one.

## quiz: Why must the list be sorted for the pair-sum walk?
- [ ] So that `while` ends
- [x] So that each comparison rules out one number for good
- [ ] So that there are no duplicates
> Without order, a total that is too small tells you nothing about which number to drop.

## quiz: Sorting and then walking with two pointers costs what in total?
- [ ] O(n)
- [x] O(n log n)
- [ ] O(n²)
> The walk is O(n), but the sort in front of it is O(n log n), and the bigger one wins.

## quiz: The list is unsorted and you must return the original positions of a pair. What fits best?
- [ ] Sort, then two pointers
- [x] One pass with a dictionary
- [ ] Two nested loops
> Sorting loses the positions. The dictionary keeps them, in O(n).

## problem dedupe | Remove repeats in place
Write `dedupe(xs)` that removes repeated values from a **sorted** list, changing the list itself, and returns the new length. Don't build a second list or a set.
```python starter
def dedupe(xs):
    pass
```
```python tests
a = [1, 1, 2, 3, 3, 3]
dedupe(a) ==> 3
a ==> [1, 2, 3]
b = []
dedupe(b) ==> 0
c = [5, 5]
dedupe(c) ==> 1
c ==> [5]
"set(" in CODE ==> False
```
```python solution
def dedupe(xs):
    write = 0
    for read in range(len(xs)):
        if read == 0 or xs[read] != xs[read - 1]:
            xs[write] = xs[read]
            write += 1
    del xs[write:]
    return write
```
> hint: Use the reader and writer shape. When is a value new?
> hint: In a sorted list, a value is new when it differs from the one just before it. `write` never passes `read`, so `xs[read - 1]` still equals the last value kept.

## problem closest-pair | Closest to the target
Write `closest_sum(xs, target)` that returns the sum of two different items that is closest to `target`. The list isn't sorted and has at least two items. If two sums are equally close, return the smaller. Don't change the input.
```python starter
def closest_sum(xs, target):
    pass
```
```python tests
closest_sum([8, 1, 5, 3], 10) ==> 9
closest_sum([1, 2], 100) ==> 3
closest_sum([-5, 4, 9], 0) ==> -1
closest_sum([1, 4, 6, 9], 11) ==> 10
data = [3, 1, 2]
closest_sum(data, 4) ==> 4
data ==> [3, 1, 2]
```
```python solution
def closest_sum(xs, target):
    xs = sorted(xs)
    left, right = 0, len(xs) - 1
    best = xs[left] + xs[right]
    while left < right:
        total = xs[left] + xs[right]
        # Compare distance first, then the sum itself for ties.
        if (abs(total - target), total) < (abs(best - target), best):
            best = total
        if total < target:
            left += 1
        elif total > target:
            right -= 1
        else:
            return total
    return best
```
> hint: Sort a copy with `sorted`, then walk from both ends while remembering the best sum.
> hint: Comparing the tuples `(distance, sum)` handles the tie rule.

## project net-trades | Pair off buys and sells
A clearing desk wants to cancel offsetting obligations. You get two lists, **both sorted by settlement day**: `buys` and `sells`, each holding `(day, quantity)`.

Write `pair_off(buys, sells)`. Match the earliest buy with the earliest sell, for as much as both allow, and keep going until one side runs out. Return a tuple:

- a list of matches as `(buy_day, sell_day, quantity)`
- the net quantity left over: positive if buys remain, negative if sells remain

Use two pointers, and don't change the inputs.
```python starter
def pair_off(buys, sells):
    pass
```
```python tests
pair_off([(1, 100), (3, 50)], [(2, 120)]) ==> ([(1, 2, 100), (3, 2, 20)], 30)
pair_off([(1, 10)], [(1, 10)]) ==> ([(1, 1, 10)], 0)
pair_off([], [(5, 7), (6, 3)]) ==> ([], -10)
pair_off([(1, 5), (2, 5), (3, 5)], [(1, 12)]) ==> ([(1, 1, 5), (2, 1, 5), (3, 1, 2)], 3)
b = [(1, 4)]
pair_off(b, [(1, 1), (2, 1)]) ==> ([(1, 1, 1), (1, 2, 1)], 2)
b ==> [(1, 4)]
```
```python solution
def pair_off(buys, sells):
    matches = []
    b = s = 0
    buy_left = buys[0][1] if buys else 0
    sell_left = sells[0][1] if sells else 0
    while b < len(buys) and s < len(sells):
        qty = min(buy_left, sell_left)
        matches.append((buys[b][0], sells[s][0], qty))
        buy_left -= qty
        sell_left -= qty
        if buy_left == 0:
            b += 1
            buy_left = buys[b][1] if b < len(buys) else 0
        if sell_left == 0:
            s += 1
            sell_left = sells[s][1] if s < len(sells) else 0
    matched = sum(m[2] for m in matches)
    net = sum(q for _, q in buys) - sum(q for _, q in sells)
    return matches, net
```
> hint: Keep a position in each list, plus the quantity still unmatched on the current item of each.
> hint: Each step matches `min(buy_left, sell_left)`. Whichever reaches zero moves on.
> hint: The leftover is simply total buys minus total sells.
> talk: What is the Big O, and why isn't it buys × sells? :: O(buys + sells). Every step uses up at least one item, and the pointers never move back.
> talk: How would you check the result? :: The matched quantities plus the leftover must equal the original total on each side, and no match can have a quantity of zero.

## cards
- When do you reach for two pointers from both ends? :: A sorted list and a question about pairs, or comparing from both ends, as in a palindrome
- Why can the left pointer safely move when the sum is too small? :: It is already paired with the largest number left, so no partner can make it work.
- What is the reader and writer pattern for? :: Changing a list in place with O(1) extra memory
- How do you find triples with a given sum in O(n²)? :: Sort, fix one number, and run two pointers on the rest

## sheet
```python
left, right = 0, len(xs) - 1        # xs sorted
while left < right:
    total = xs[left] + xs[right]
    if total == target: ...
    elif total < target: left += 1
    else: right -= 1
```

```python
write = 0                           # keep some items, in place
for read in range(len(xs)):
    if keep(xs[read]):
        xs[write] = xs[read]
        write += 1
del xs[write:]
```

| Clue | Use |
| --- | --- |
| Sorted, pairs | Both ends |
| In place | Reader and writer |
| Two sorted lists | One pointer in each |
| Unsorted, need positions | Dictionary |

- O(n) for the walk, O(n log n) if you have to sort first.
- Say **why** the pointer you move can never be needed again.
