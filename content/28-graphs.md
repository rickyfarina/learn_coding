---
summary: Networks of anything: finding what's connected, the shortest route, and a safe order.
video: TBeLHfTbrFo | Coding Interview Patterns: DFS, BFS, Flood Fill
---
## slide: Things and connections
A graph is a set of **nodes** joined by **edges**: banks that lend to each other, tasks that depend on tasks, cells in a grid.

Store it as a dictionary from each node to its **neighbours**. If the connection works both ways, add it on both sides.

Unlike a tree, a graph can go in circles. So always remember what you've **seen**.

```python
from collections import defaultdict
edges = [("A", "B"), ("A", "C"), ("B", "D"), ("X", "Y")]
graph = defaultdict(set)
for a, b in edges:
    graph[a].add(b)
    graph[b].add(a)
print({k: sorted(v) for k, v in graph.items()})
```

## slide: Everything you can reach
Start somewhere, and keep a stack of nodes to visit. Mark a node as seen **when you add it**, so it can't be added twice.

This is O(nodes + edges). With a stack it's depth-first. Swap in a queue and it's breadth-first.

```python
graph = {"A": ["B", "C"], "B": ["A", "D"], "C": ["A"], "D": ["B"], "X": ["Y"], "Y": ["X"]}
def reachable(graph, start):
    seen, todo = {start}, [start]
    while todo:
        node = todo.pop()
        for other in graph.get(node, []):
            if other not in seen:
                seen.add(other)
                todo.append(other)
    return seen
print(sorted(reachable(graph, "A")), sorted(reachable(graph, "X")))
```

## slide: Shortest route
When every step costs the same, **breadth-first** search finds the shortest route. It reaches everything one step away, then two, and so on.

Depth-first finds **a** route, not the shortest. If steps have different costs, you need Dijkstra's algorithm, which is tomorrow.

```python
from collections import deque
graph = {"A": ["B", "C"], "B": ["D"], "C": ["E"], "D": ["E"], "E": []}
def steps(graph, start, goal):
    queue, distance = deque([start]), {start: 0}
    while queue:
        node = queue.popleft()
        if node == goal:
            return distance[node]
        for other in graph[node]:
            if other not in distance:
                distance[other] = distance[node] + 1
                queue.append(other)
    return None
print(steps(graph, "A", "E"), steps(graph, "E", "A"))
```

## slide: A grid is a graph
In a grid, each cell's neighbours are the cells above, below, left and right. You don't need to build a dictionary.

"Count the islands" asks how many separate groups there are. For each cell not yet seen, count one and mark everything it touches.

```python
grid = ["110", "010", "001"]
def islands(grid):
    seen, count = set(), 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == "0" or (r, c) in seen:
                continue
            count += 1
            seen.add((r, c)); todo = [(r, c)]
            while todo:
                y, x = todo.pop()
                for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                    if (0 <= ny < len(grid) and 0 <= nx < len(grid[0])
                            and grid[ny][nx] == "1" and (ny, nx) not in seen):
                        seen.add((ny, nx)); todo.append((ny, nx))
    return count
print(islands(grid))
```

## slide: What must come first
Prices must load before risk runs, and risk before the report. A **topological sort** finds an order that respects every dependency.

Count how many things each task waits for. Do the ones waiting for nothing, and reduce the counts of whatever depends on them. If some tasks never reach zero, there's a **cycle** and no order exists.

```python
from collections import deque
needs = {"report": ["risk"], "risk": ["prices", "trades"], "prices": [], "trades": []}
waiting = {task: len(n) for task, n in needs.items()}
unlocks = {task: [] for task in needs}
for task, n in needs.items():
    for first in n:
        unlocks[first].append(task)
ready, order = deque(t for t in needs if waiting[t] == 0), []
while ready:
    task = ready.popleft()
    order.append(task)
    for later in unlocks[task]:
        waiting[later] -= 1
        if waiting[later] == 0:
            ready.append(later)
print(order, "cycle!" if len(order) < len(needs) else "ok")
```

## quiz: What goes wrong if you explore a graph without a "seen" set?
- [ ] You miss some nodes
- [x] It can go round a cycle forever
- [ ] Python raises a KeyError
> Trees have no cycles. Graphs can, so this is the first thing to add.

## quiz: Every step costs the same. What finds the shortest route?
- [ ] Depth-first search
- [x] Breadth-first search
- [ ] Topological sort
> It explores in order of distance, so the first time it reaches the goal is the shortest.

## quiz: What is the Big O of a full graph search?
- [ ] O(nodes)
- [x] O(nodes + edges)
- [ ] O(nodes × edges)
> Each node is handled once, and each edge is looked at once or twice.

## quiz: A topological sort finishes with only 7 of 10 tasks in the order. What does that mean?
- [ ] The last 3 have no dependencies
- [x] There is a cycle among the remaining tasks
- [ ] The sort needs a second pass
> Those tasks wait for each other, or for something that does.

## problem groups | Linked counterparties
Companies with the same owner count as one risk. `links` is a list of pairs of linked names, and links work both ways and pass along. Write `groups(names, links)` that returns the groups as a list of sorted lists, with the **largest group first**, and ties in alphabetical order. A name with no links is a group of its own.
```python starter
def groups(names, links):
    pass
```
```python tests
groups(["A", "B", "C", "D"], [("A", "B"), ("B", "C")]) ==> [["A", "B", "C"], ["D"]]
groups(["Z", "Y"], []) ==> [["Y"], ["Z"]]
groups([], []) ==> []
groups(["A", "B", "C", "D"], [("D", "A"), ("C", "B")]) ==> [["A", "D"], ["B", "C"]]
groups(["A", "B", "C"], [("A", "B"), ("B", "C"), ("C", "A")]) ==> [["A", "B", "C"]]
```
```python solution
def groups(names, links):
    graph = {name: set() for name in names}
    for a, b in links:
        graph[a].add(b)
        graph[b].add(a)
    seen, out = set(), []
    for name in names:
        if name in seen:
            continue
        seen.add(name)
        group, todo = [], [name]
        while todo:
            node = todo.pop()
            group.append(node)
            for other in graph[node]:
                if other not in seen:
                    seen.add(other)
                    todo.append(other)
        out.append(sorted(group))
    return sorted(out, key=lambda g: (-len(g), g))
```
> hint: Build the graph with links on both sides. Then start a search from each name you haven't seen.

## problem grid-route | Shortest way through a grid
`grid` is a list of strings where `.` is open and `#` is a wall. Write `route(grid)` that returns the fewest steps from the top left to the bottom right, moving up, down, left or right. Return `None` if there's no way. Either corner may be a wall.
```python starter
def route(grid):
    pass
```
```python tests
route(["..", ".."]) ==> 2
route([".#", "#."]) ==> None
route(["."]) ==> 0
route(["#"]) ==> None
route(["...", "##.", "...", ".##", "..."]) ==> 10
route(["..", ".#"]) ==> None
```
```python solution
from collections import deque

def route(grid):
    rows, cols = len(grid), len(grid[0])
    if grid[0][0] == "#" or grid[-1][-1] == "#":
        return None
    queue, distance = deque([(0, 0)]), {(0, 0): 0}
    while queue:
        r, c = queue.popleft()
        if (r, c) == (rows - 1, cols - 1):
            return distance[r, c]
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if (0 <= nr < rows and 0 <= nc < cols
                    and grid[nr][nc] == "." and (nr, nc) not in distance):
                distance[nr, nc] = distance[r, c] + 1
                queue.append((nr, nc))
    return None
```
> hint: Use breadth-first search with `(row, column)` as the node.
> hint: Check in this order: inside the grid, open, not seen. Checking the grid first with a negative row would silently read from the other end.

## project contagion | Default contagion
When a bank fails, the banks that lent to it lose money, and some of them may fail too.

- `capital` maps each bank to how much loss it can take.
- `loans` is a list of `(lender, borrower, amount)`. The same pair can appear more than once.
- When a borrower fails, each lender loses the **full** amount.
- A bank fails when its **total** losses are **at least** its capital.

Write `contagion(capital, loans, first)`. Round 0 is the bank `first`, which fails whatever its capital. Everything that fails because of round 0 is round 1, and so on. Work out all the losses from one round before deciding who fails next.

Return a tuple: a list of rounds, each a sorted list of banks, and a dictionary of total losses for every bank that **survives with a loss**.
```python starter
def contagion(capital, loans, first):
    pass
```
```python tests
cap = {"A": 10, "B": 5, "C": 8, "D": 20}
loans = [("B", "A", 6), ("C", "A", 4), ("C", "B", 4), ("D", "C", 7)]
contagion(cap, loans, "A") ==> ([["A"], ["B"], ["C"]], {"D": 7})
contagion(cap, loans, "D") ==> ([["D"]], {})
contagion({"A": 1, "B": 1}, [("A", "B", 5), ("B", "A", 5)], "A") ==> ([["A"], ["B"]], {})
contagion({"A": 1, "B": 9, "C": 3}, [("B", "A", 4), ("B", "A", 4), ("C", "A", 3)], "A") ==> ([["A"], ["C"]], {"B": 8})
contagion({"A": 1, "B": 2, "C": 2, "D": 5}, [("C", "A", 2), ("B", "A", 2), ("D", "B", 3), ("D", "C", 2)], "A") ==> ([["A"], ["B", "C"], ["D"]], {})
```
```python solution
from collections import defaultdict

def contagion(capital, loans, first):
    lenders = defaultdict(list)          # borrower -> who lent to it
    for lender, borrower, amount in loans:
        lenders[borrower].append((lender, amount))

    losses = defaultdict(float)
    failed, rounds, current = {first}, [], [first]
    while current:
        rounds.append(sorted(current))
        hit = set()
        for borrower in current:
            for lender, amount in lenders[borrower]:
                if lender not in failed:
                    losses[lender] += amount
                    hit.add(lender)
        current = [b for b in hit if losses[b] >= capital[b]]
        failed.update(current)
    return rounds, {b: loss for b, loss in losses.items() if b not in failed}
```
> hint: Which way do losses travel? From a borrower to its lenders. Build the dictionary that way round.
> hint: It's breadth-first search by level, except a bank joins the next round only when its losses reach its capital.
> hint: Within a round, add up all the losses first, and only then decide who fails.
> talk: How does this differ from plain breadth-first search? :: In BFS, one link is enough to reach a node. Here a bank can be hit several times before it fails, so I track losses as well as who has failed.
> talk: What does the model leave out? :: Recovery, since lenders usually get part of the money back. It also leaves out collateral, netting, and falling prices when banks sell assets. Losing the full amount is the pessimistic case.

## cards
- What does graph search need that tree search doesn't? :: A "seen" set, because graphs can have cycles
- When should you mark a node as seen? :: When you add it to the stack or queue, so it can't be added twice
- What does a topological sort give you? :: An order where everything comes after what it depends on, or proof that there's a cycle
- When does breadth-first search give the shortest route? :: When every step costs the same
- How do you count separate groups in a graph? :: Start a search from each unseen node, and count how many searches you started

## sheet
```python
seen, todo = {start}, deque([start])
while todo:
    node = todo.popleft()        # pop() makes it depth-first
    for other in graph[node]:
        if other not in seen:
            seen.add(other)
            todo.append(other)
```

| Question | Use |
| --- | --- |
| What can I reach? How many groups? | Either search |
| Fewest steps | Breadth-first |
| Cheapest route, different costs | Dijkstra (day 29) |
| What order? Is there a cycle? | Topological sort |

- Neighbours in a grid: `(r+1, c), (r-1, c), (r, c+1), (r, c-1)`. Check the edges of the grid first.
- O(nodes + edges).
- Topological sort: count what each task waits for, and start with the zeros. Anything left at the end is in, or behind, a cycle.
