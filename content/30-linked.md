---
summary: Chains of nodes, moving pointers without losing the list, and the fast and slow trick.
video: f6-2H-_2DWI | Reverse Linked List - LeetCode 206 - Python (Iterative and Recursive)
---
## setup
```python
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

def build(values):
    """Turn a list into a chain of nodes."""
    head = None
    for v in reversed(values):
        head = Node(v, head)
    return head

def to_list(head):
    """Turn a chain back into a list. Stops if it goes round in circles."""
    out, seen = [], set()
    while head and id(head) not in seen:
        seen.add(id(head))
        out.append(head.value)
        head = head.next
    return out
```
## slide: A chain of nodes
In a linked list, each node holds a value and a pointer to the **next** node. The last one points to `None`.

Adding at the front is O(1), because nothing has to move. Reaching item n is O(n), because you have to walk there.

You'll rarely use one in Python, but interviews use them to test careful pointer handling. Today's slides share `Node`, `build` and `to_list`.

```python
head = build([10, 20, 30])
node = head
while node:
    print(node.value, end=" -> ")
    node = node.next
print("None")
head = Node(5, head)          # add at the front
print(to_list(head))
```

## slide: Don't lose the rest
Changing `node.next` cuts the chain. If nothing else points to the rest, it's gone. **Save the next node before you change the pointer.**

Reversing is the classic: three names, `previous`, `node` and `after`. Draw it on paper once and it will stick.

```python
def reverse(head):
    previous, node = None, head
    while node:
        after = node.next      # save the rest
        node.next = previous   # turn the arrow round
        previous, node = node, after
    return previous
print(to_list(reverse(build([1, 2, 3, 4]))))
```

## slide: A dummy node removes special cases
Deleting or inserting at the **head** usually needs extra code, because there's no node before it.

Put a throwaway node in front. Now every real node has one before it, and the same code handles them all. Return `dummy.next`.

```python
def remove_all(head, value):
    dummy = Node(None, head)
    node = dummy
    while node.next:
        if node.next.value == value:
            node.next = node.next.next   # skip over it
        else:
            node = node.next
    return dummy.next
print(to_list(remove_all(build([7, 7, 1, 7, 2]), 7)))
```

## slide: Fast and slow
Move one pointer two steps at a time and another one step. When the fast one reaches the end, the slow one is in the **middle**.

If the chain loops back on itself, the fast one eventually **catches** the slow one. That finds a cycle with O(1) memory.

```python
def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    return slow.value

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            return True
    return False
loop = build([1, 2, 3]); loop.next.next.next = loop
print(middle(build([1, 2, 3, 4, 5])), has_cycle(loop), has_cycle(build([1, 2])))
```

## slide: Merge two chains
The two-pointer merge from day 4 works here without copying anything. A dummy node starts the result, and `tail` marks its end.

When one chain runs out, attach **the rest of the other** in one step.

```python
def merge(a, b):
    dummy = tail = Node(None)
    while a and b:
        if a.value <= b.value:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next
print(to_list(merge(build([1, 4, 9]), build([2, 3]))))
```

## quiz: What does reaching the 500th node of a linked list cost?
- [ ] O(1)
- [ ] O(log n)
- [x] O(n)
> There are no positions to jump to. You walk from the head.

## quiz: You write `node.next = previous` first, and only then try to move to the old next node. What goes wrong?
- [x] The rest of the chain is lost
- [ ] Nothing
- [ ] Python raises a TypeError
> The only pointer to the rest was overwritten. Save it first.

## quiz: What is a dummy node for?
- [ ] Marking the end of the list
- [x] Giving the head a node before it, so it isn't a special case
- [ ] Storing the length
> The code that changes "the node after this one" then works everywhere.

## quiz: In `while fast and fast.next`, why check both?
- [x] `fast.next.next` fails if either is `None`
- [ ] To visit every node
- [ ] To detect cycles
> The fast pointer jumps two nodes, so both have to exist.

## problem reverse-list | Reverse a linked list
Write `reverse(head)` that reverses a chain **by changing the pointers**, and returns the new head. Don't create nodes or lists. Write it from memory, because it comes up all the time.
```python starter
def reverse(head):
    pass
```
```python tests
to_list(reverse(build([1, 2, 3]))) ==> [3, 2, 1]
to_list(reverse(build([1]))) ==> [1]
reverse(None) ==> None
h = build([5, 6])
last = h.next
reverse(h) is last ==> True
```
```python solution
def reverse(head):
    previous, node = None, head
    while node:
        after = node.next
        node.next = previous
        previous, node = node, after
    return previous
```
> hint: Keep three names: the node before, this node, and the one after.
> hint: At the end `node` is `None`, so the new head is `previous`.

## problem nth-from-end | Remove the nth from the end
Write `remove_from_end(head, n)` that removes the nth node counting from the end (1 is the last) and returns the head. `n` is always valid. Do it in **one pass**.
```python starter
def remove_from_end(head, n):
    pass
```
```python tests
to_list(remove_from_end(build([1, 2, 3, 4, 5]), 2)) ==> [1, 2, 3, 5]
to_list(remove_from_end(build([1, 2]), 2)) ==> [2]
to_list(remove_from_end(build([1]), 1)) ==> []
to_list(remove_from_end(build([1, 2, 3]), 1)) ==> [1, 2]
```
```python solution
def remove_from_end(head, n):
    dummy = Node(None, head)
    ahead = behind = dummy
    for _ in range(n):
        ahead = ahead.next
    while ahead.next:
        ahead, behind = ahead.next, behind.next
    behind.next = behind.next.next
    return dummy.next
```
> hint: Send one pointer n steps ahead, then move both together. When the first reaches the end, where is the second?
> hint: A dummy node takes care of removing the head.

## project lru | Price cache
Fetching a price is slow, so systems keep recent ones in a cache. When it's full, it drops the one that was **used longest ago**. This is an LRU cache, short for least recently used, and one of the most asked design questions.

Write a class `LRUCache(size)`:

- `get(key)`: returns the value, or `None` if it isn't there. Getting something counts as using it.
- `put(key, value)`: adds or replaces a value, which also counts as using it. If the cache is over its size, drop the least recently used.

Both must be **O(1)**. Build it from a dictionary and a **doubly linked list**, where each node also points back to the one before. Don't use `OrderedDict` or `lru_cache`.
```python starter
class LRUCache:
    pass
```
```python tests
c = LRUCache(2)
c.put("AAPL", 187)
c.put("MSFT", 410)
c.get("AAPL") ==> 187
c.put("F", 12)
c.get("MSFT") ==> None
[c.get("AAPL"), c.get("F")] ==> [187, 12]
c.put("AAPL", 190)
c.put("GM", 40)
[c.get("F"), c.get("AAPL"), c.get("GM")] ==> [None, 190, 40]
one = LRUCache(1)
one.put("a", 1)
one.put("b", 2)
[one.get("a"), one.get("b")] ==> [None, 2]
"OrderedDict" in CODE or "lru_cache" in CODE ==> False
import time
big = LRUCache(50_000)
t = time.perf_counter()
_ = [big.put(i, i) for i in range(100_000)]
_ = [big.get(i) for i in range(50_000, 100_000)]
time.perf_counter() - t < 2 ==> True
```
```python solution
class Entry:
    def __init__(self, key=None, value=None):
        self.key, self.value = key, value
        self.before = self.after = None

class LRUCache:
    def __init__(self, size):
        self.size = size
        self.entries = {}
        # Dummy nodes at both ends, so no entry is ever a special case.
        self.oldest, self.newest = Entry(), Entry()
        self.oldest.after = self.newest
        self.newest.before = self.oldest

    def _unlink(self, entry):
        entry.before.after = entry.after
        entry.after.before = entry.before

    def _add_newest(self, entry):
        last = self.newest.before
        last.after = entry
        entry.before, entry.after = last, self.newest
        self.newest.before = entry

    def get(self, key):
        entry = self.entries.get(key)
        if entry is None:
            return None
        self._unlink(entry)
        self._add_newest(entry)
        return entry.value

    def put(self, key, value):
        if key in self.entries:
            self._unlink(self.entries[key])
        entry = self.entries[key] = Entry(key, value)
        self._add_newest(entry)
        if len(self.entries) > self.size:
            drop = self.oldest.after
            self._unlink(drop)
            del self.entries[drop.key]
```
> hint: The dictionary finds a node in O(1). The linked list keeps the order of use, with the oldest at one end.
> hint: Write two small helpers: one takes a node out of the list, the other adds a node at the "newest" end. `get` and `put` are then a few lines each.
> hint: Dummy nodes at both ends mean you never have to check for `None`.
> talk: Why does it need both structures? :: The dictionary finds entries instantly but knows nothing about recent use. The linked list keeps the order and can move a node in O(1), but can't find one quickly. Together, both operations are O(1).
> talk: What would you do in real Python code? :: Use `functools.lru_cache` for function results, or `OrderedDict` with `move_to_end`. For prices I'd also expire old entries by time, because a recently used price can still be stale.

## cards
- What must you do before changing `node.next`? :: Save the old next node, or the rest of the chain is lost
- How do you find the middle of a linked list in one pass? :: A slow pointer and a fast one that moves two steps. When fast ends, slow is in the middle.
- How do you detect a cycle with O(1) memory? :: Fast and slow pointers. If they ever meet, there's a cycle.
- Which two structures make an O(1) LRU cache? :: A dictionary to find nodes, and a doubly linked list to keep the order of use
- Why use a dummy node? :: So that the head isn't a special case. Return `dummy.next`.

## sheet
```python
previous, node = None, head         # reverse
while node:
    after = node.next
    node.next = previous
    previous, node = node, after
return previous
```

| Need | Trick |
| --- | --- |
| Middle, or a cycle | Fast and slow pointers |
| nth from the end | Two pointers, n apart |
| Changes near the head | Dummy node |
| Merge two sorted chains | Dummy and tail |

| | Linked list | Python list |
| --- | --- | --- |
| Add at the front | O(1) | O(n) |
| Get item i | O(n) | O(1) |
| Remove a node you already hold | O(1) if doubly linked | O(n) |

- Test with 0, 1 and 2 nodes.
- Compare nodes with `is`, not `==`.
- LRU cache = dictionary + doubly linked list.
