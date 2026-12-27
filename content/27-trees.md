---
summary: Data that branches: depth-first, breadth-first, and carrying information up and down.
---
## setup
```python
class Tree:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right

def build(values):
    """Build a tree from its levels, top to bottom. None means no node."""
    if not values:
        return None
    nodes = [Tree(v) if v is not None else None for v in values]
    children = iter(nodes[1:])
    for node in nodes:
        if node:
            node.left = next(children, None)
            node.right = next(children, None)
    return nodes[0]
```
## slide: Boxes under boxes
A tree starts at one **root**. Each node can have children, and a node with none is a **leaf**. In a **binary** tree, each node has at most two: `left` and `right`.

Fund structures, folders and company charts are trees. Today's slides share `Tree` and `build`, which reads values level by level.

```python
#        8
#      /   \
#     3     10
#    / \      \
#   1   6      14
root = build([8, 3, 10, 1, 6, None, 14])
print(root.left.value, root.right.value)
print(root.left.right.value, root.right.left)
```

## slide: Most answers are three lines
Ask: **if I had the answer for the left side and the right side, how would I combine them?** Then handle the empty tree.

That is recursion from day 25, and it solves most tree questions. Each node is visited once, so it's O(n).

```python
def size(node):
    if node is None:
        return 0
    return 1 + size(node.left) + size(node.right)

def depth(node):
    if node is None:
        return 0
    return 1 + max(depth(node.left), depth(node.right))
root = build([8, 3, 10, 1, 6, None, 14])
print(size(root), depth(root))
```

## slide: Search trees
In a **binary search tree** (BST), everything on the left is smaller than the node, and everything on the right is larger.

So a search goes one way at each node. That takes O(height), which is O(log n) if the tree is balanced and O(n) if it's one long chain.

Visiting left, node, right gives the values **in sorted order**.

```python
def contains(node, target):
    while node:
        if node.value == target:
            return True
        node = node.left if target < node.value else node.right
    return False

def in_order(node):
    if node is None:
        return []
    return in_order(node.left) + [node.value] + in_order(node.right)
root = build([8, 3, 10, 1, 6, None, 14])
print(contains(root, 6), contains(root, 7), in_order(root))
```

## slide: Level by level
**Breadth-first** search visits the tree in levels, using a queue. The trick is to take `len(queue)` **before** the inner loop, since that is exactly one level.

Use it for anything about levels, or for the **shortest** way down.

```python
from collections import deque
def levels(root):
    out, queue = [], deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.value)
            for child in (node.left, node.right):
                if child:
                    queue.append(child)
        out.append(level)
    return out
print(levels(build([8, 3, 10, 1, 6, None, 14])))
```

## slide: Pass information down
Sometimes a node needs to know about the nodes **above** it. Pass that in as an extra argument.

Checking a BST is the well-known trap. Comparing each node only with its own children misses errors deeper down. Pass the allowed range instead.

```python
def is_bst(node, low=float("-inf"), high=float("inf")):
    if node is None:
        return True
    if not low < node.value < high:
        return False
    return (is_bst(node.left, low, node.value)
            and is_bst(node.right, node.value, high))
print(is_bst(build([8, 3, 10, 1, 6])))
print(is_bst(build([8, 3, 10, 1, 9])))   # 9 is left of 8
```

## quiz: What is the usual base case for a recursive tree function?
- [ ] The node is a leaf
- [x] The node is `None`
- [ ] The node is the root
> Handling `None` covers leaves too, since both of their children are `None`.

## quiz: How long does a search in a BST take in the worst case?
- [ ] O(1)
- [ ] O(log n)
- [x] O(n)
> If the values were added in sorted order, the tree is one long chain. O(log n) needs a balanced tree.

## quiz: Which visiting order gives a BST's values sorted?
- [ ] Node, left, right
- [x] Left, node, right
- [ ] Left, right, node
> Everything smaller comes first, then the node, then everything larger.

## quiz: You need the leaf closest to the root. Which search can stop as soon as it finds one?
- [ ] Depth-first
- [x] Breadth-first
- [ ] Either
> Breadth-first goes level by level, so the first leaf it meets is the closest.

## problem path-sum | A path that adds up
Write `has_path(root, target)` that returns `True` if some path **from the root down to a leaf** adds up to `target`. An empty tree has no paths.
```python starter
def has_path(root, target):
    pass
```
```python tests
t = build([5, 4, 8, 11, None, 13, 4])
has_path(t, 20) ==> True
has_path(t, 26) ==> True
has_path(t, 9) ==> False
has_path(None, 0) ==> False
has_path(build([1]), 1) ==> True
has_path(build([1, 2]), 1) ==> False
```
```python solution
def has_path(root, target):
    if root is None:
        return False
    left = target - root.value
    if root.left is None and root.right is None:
        return left == 0
    return has_path(root.left, left) or has_path(root.right, left)
```
> hint: Subtract the node's value, then ask the children about what's left.
> hint: Only a **leaf** can say yes. A node with one child isn't a leaf.

## problem common-boss | Lowest shared parent
Write `shared(root, a, b)` that returns the **value** of the lowest node that has both `a` and `b` below it. A node counts as being below itself. Values are unique and both exist. The tree is **not** a search tree.
```python starter
def shared(root, a, b):
    pass
```
```python tests
t = build([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])
shared(t, 5, 1) ==> 3
shared(t, 5, 4) ==> 5
shared(t, 6, 4) ==> 5
shared(t, 7, 8) ==> 3
shared(t, 7, 4) ==> 2
```
```python solution
def shared(root, a, b):
    def find(node):
        if node is None or node.value in (a, b):
            return node
        left, right = find(node.left), find(node.right)
        if left and right:
            return node          # one on each side: this is the split
        return left or right
    return find(root).value
```
> hint: Write a helper that returns the node if it finds `a` or `b`, and `None` if neither is below.
> hint: If the left and right sides both find something, this node is the answer. Otherwise pass up whichever side found one.

## project fund-tree | Limits in a fund structure
A firm is a tree of any width. Each unit is a dictionary:

`{"name": "Rates", "risk": 40, "limit": 100, "units": [...]}`

`risk` is what the unit takes itself. Its **total** risk also includes everything below it. `limit` applies to the total, and `None` means no limit.

Write `check_limits(root)` that returns a list of breaches as `(path, total, limit)`:

- A breach is a total **above** the limit.
- `path` joins the names from the top with `" / "`, such as `"Firm / Macro / Rates"`.
- Order by how far over the limit they are, largest first. Break ties by path.

Visit each unit **once**.
```python starter
def check_limits(root):
    pass
```
```python tests
firm = {"name": "Firm", "risk": 0, "limit": 200, "units": [{"name": "Macro", "risk": 10, "limit": 90, "units": [{"name": "Rates", "risk": 60, "limit": 50, "units": []}, {"name": "FX", "risk": 40, "limit": 40, "units": []}]}, {"name": "Equity", "risk": 70, "limit": None, "units": []}]}
check_limits(firm) ==> [("Firm / Macro", 110, 90), ("Firm / Macro / Rates", 60, 50)]
check_limits({"name": "A", "risk": 5, "limit": 5, "units": []}) ==> []
check_limits({"name": "A", "risk": 6, "limit": 5, "units": []}) ==> [("A", 6, 5)]
tie = {"name": "T", "risk": 0, "limit": None, "units": [{"name": "Z", "risk": 3, "limit": 1, "units": []}, {"name": "B", "risk": 4, "limit": 2, "units": []}]}
check_limits(tie) ==> [("T / B", 4, 2), ("T / Z", 3, 1)]
deep = {"name": "x", "risk": 1, "limit": None, "units": []}
for _ in range(300): deep = {"name": "x", "risk": 1, "limit": None, "units": [deep]}
check_limits(deep) ==> []
```
```python solution
def check_limits(root):
    breaches = []

    def visit(unit, above):
        path = above + [unit["name"]]
        total = unit["risk"] + sum(visit(u, path) for u in unit["units"])
        if unit["limit"] is not None and total > unit["limit"]:
            breaches.append((" / ".join(path), total, unit["limit"]))
        return total

    visit(root, [])
    return sorted(breaches, key=lambda b: (b[2] - b[1], b[0]))
```
> hint: Two things move here: the path goes **down** as an argument, and the total comes **up** as the return value.
> hint: Each call returns its total, and adds to a shared list if it's over the limit.
> talk: Why not write a `total(unit)` function and call it on every unit? :: It would add up the lower levels again for every unit above them. That is O(n²) for a deep chain. Returning the total on the way up visits each unit once.
> talk: What if the structure were thousands of levels deep? :: Python would hit its limit of about 1,000 nested calls. I'd use my own stack and a loop.

## cards
- What question solves most tree problems? :: If I had the answers for the left and right sides, how would I combine them?
- What makes a tree a binary search tree? :: Everything on the left is smaller than the node and everything on the right is larger, at every level
- How do you process a tree one level at a time? :: A queue, with an inner loop that runs `len(queue)` times, measured before it starts
- How do you check that a tree is a valid BST? :: Pass an allowed range down. Comparing with direct children only isn't enough.

## sheet
```python
def solve(node):                    # depth-first
    if node is None:
        return EMPTY_ANSWER
    return combine(node.value, solve(node.left), solve(node.right))
```

```python
queue = deque([root])               # breadth-first, by level
while queue:
    for _ in range(len(queue)):
        node = queue.popleft()
        queue.extend(c for c in (node.left, node.right) if c)
```

| Need | Use |
| --- | --- |
| Size, depth, totals | Depth-first, answers come up |
| Path so far, allowed range | Depth-first, pass it down |
| Levels, nearest leaf | Breadth-first |
| Sorted values of a BST | Left, node, right |

- Visiting is O(n). Search in a BST is O(height).
- Test an empty tree, one node, and a one-sided chain.
