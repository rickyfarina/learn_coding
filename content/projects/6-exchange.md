---
title: Exchange simulator
summary: A matching engine with simulated traders, a live market view, and speed measurements.
weeks: 25 and 26
hours: 10 to 12
---
## brief
Extend the order book from day 33 into a small exchange: several stocks, different order types, and simulated traders that send orders all day. Then find out how fast it is and make it faster. **Lead with this project in software engineering interviews.**

It brings together heaps, dictionaries, classes and tests, and it leaves the design to you.

Use whole numbers for prices, in **cents**. Floats can make two equal prices differ, and then orders that should match don't.

## data
There's nothing to download. Your simulated traders create all the orders, using Python's `random` module with a fixed seed. That way, each run gives the same orders until you change the seed.

## stage: Design it on paper
Before you write code, answer these in the README:

- What messages can a trader send, and what comes back?
- Which classes do you need, and what does each one know?
- What must **always** be true, whatever happens?

A good start for the last one: the best bid is always below the best ask, no order has a quantity below 0, and shares bought equal shares sold.

**Done when** you have half a page and a simple drawing.

## stage: The engine
Rebuild the day 33 book without looking at your old code. Then add:

- **Market orders**, which take the best price available. What's left over is cancelled.
- **Immediate or cancel** orders, with a price limit, where anything unfilled is cancelled
- Changing an order. Reducing its size keeps its place in the queue. Any other change goes to the back.

**Done when** this sequence gives these trades (prices in cents):

| Step | Order | Trades |
| --- | --- | --- |
| 1 | Sell 100 at 1010 (id 1) | none |
| 2 | Sell 100 at 1005 (id 2) | none |
| 3 | Sell 100 at 1005 (id 3) | none |
| 4 | Reduce id 2 to 40 | none |
| 5 | Buy 120 at 1005 | 40 with id 2, 80 with id 3 |
| 6 | Market buy 200 | 20 with id 3 at 1005, 100 with id 1 at 1010, 80 cancelled |

## stage: Attack it with random orders
Write a test that sends 100,000 random orders, changes and cancels, and checks your "always true" list after **each one**. Use a fixed seed, so that you can repeat a failure.

Also write a very simple second engine that searches a plain list. Slow is fine. Both must give the same trades.

**Done when** the two agree on 1,000 random runs of 50 messages each.

## stage: Add traders
Create at least three kinds, each a class with the same method, such as `on_tick(market)`, which returns orders:

- a **random trader**
- a **market maker**, who always offers to buy slightly below the price and sell slightly above, and earns the gap
- a **trend follower**, who buys after rises

Track each one's position and P&L. All P&L together must add up to zero, or to minus the fees if you charge any.

**Done when** a day with 1,000 steps runs, the P&L adds up, and you can explain who made money and why.

## stage: Measure, then make it faster
Count messages per second. Use Python's profiler to see where the time goes, **before** changing anything:
```bash
python -m cProfile -s cumtime main.py
```
Improve the slowest part and measure again. Try a dictionary of queues, one for each price, as a replacement for the heap of orders.

**Done when** the README shows before and after in a table, with what you changed and why it helped.

## stage: Show it
Print a live view of the book in the terminal, or draw the day's prices in a chart. Then record a short screen video or GIF for the README.

**Done when** someone who opens the repo understands what it does within a minute.

## stretch
- Save every message to a log, and rebuild the exact same book from it.
- Let traders connect over a network, using Python's `socket` module.
- Rewrite the engine in C++ or Rust, and compare the speed.

## talk
- Which data structures does the book use, and why? :: A heap per side to find the best price in O(log n), and a dictionary from id to order for cancelling in O(1). Cancelled orders stay in the heap and are skipped when they reach the front.
- How did you test it? :: Hand-made cases for each rule, then random messages with the "always true" checks after each one, and a comparison with a slow, simple engine.
- What was the bottleneck? :: Answer from your own measurements: what the profiler showed, what you changed, and the numbers before and after.
- How would you handle 1,000 times the volume? :: One thread per stock, since books don't depend on each other. A faster language for the engine. And a log of all messages, so that a second copy can take over after a crash.
