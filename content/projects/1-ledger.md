---
title: Trade ledger
summary: Read a file of trades, track positions and average cost, and report profit and loss.
weeks: 4 and 5
hours: 8 to 10
files: trades.csv, closing_prices.csv
---
## brief
A desk sends you its trades as a CSV file. Build a program that reads it, rejects bad rows, works out the position and average cost for each ticker, and prints a profit and loss report.

It's your first program with several files, tests and a README. Use only Python's standard library, **not pandas**. The point is the structure and the position logic.

The rules:

- A position has a quantity and an **average cost**. Buying more of a long position updates the average. Selling part of it doesn't.
- Closing shares **realises** P&L: closed quantity × (price - average cost), with the sign flipped for a short position.
- A trade can take a position through zero, such as selling 150 when you hold 100. It closes 100, then opens a short of 50 at the trade's price.
- **Unrealised** P&L is quantity × (closing price - average cost).
- Fees are reported on their own line.

## data
**`trades.csv`**: 120 trades, one per row, in the order they happened. Four rows are broken on purpose.

| Column | Meaning | Example |
| --- | --- | --- |
| id | Trade number | 1 |
| date | Trade date | 2026-03-02 |
| ticker | What was traded | ALFA |
| side | `B` for buy, `S` for sell | S |
| qty | Number of shares | 160 |
| price | Price per share | 49.48 |
| fee | Fee paid | 1.50 |

**`closing_prices.csv`**: the last price of each of the five tickers, for unrealised P&L.

## stage: Load the trades
Create the repo and the folders. Write `loader.py` with a function that returns the good trades and a list of problems, each with its line number and a reason. A bad row must never stop the program.

A row is bad if the quantity or price isn't a number above 0, the side isn't `B` or `S`, or the ticker is blank.

**Done when** you get **116** good trades, and problems on lines **19, 45, 72 and 100**. The header is line 1.

## stage: Track positions
Write `positions.py` with a `Position` class that has one method for applying a trade. It must not read files or print.

Write the tests **first**, with numbers you work out on paper: open, add, reduce, close exactly, go through zero, and the same for a short.

**Done when** your tests pass, and the file gives these final positions:

| Ticker | Quantity | Average cost |
| --- | --- | --- |
| ALFA | -560 | 49.0130 |
| BRVO | 360 | 116.8827 |
| CHRL | 30 | 20.3734 |
| DLTA | 630 | 205.1413 |
| ECHO | -80 | 82.2200 |

## stage: Report profit and loss
Write `report.py`, which takes positions and closing prices and returns the finished text. `main.py` connects the parts. Pass the file names on the command line, using `argparse` from the standard library.

**Done when** the totals are:

- Realised: **1,018.44**
- Unrealised: **1,877.86**
- Fees: **174.00**

## stage: Prove it with a second method
Total P&L before fees must equal all cash received from sales, minus all cash paid for purchases, plus the closing value of what's left. Average cost plays no part in that. Add a test that checks it.

This is a **control**: two independent routes to the same number.

**Done when** both routes give **2,896.30**.

## stage: Write the README
Say what it does, how to run it, how to run the tests, and the rules you used for average cost. Show a sample of the report.

**Done when** someone could run it from the README alone. Try it yourself: clone the repo into a new folder and follow your own steps.

## stretch
- Support first in, first out (FIFO) costs as an option, and explain why the realised P&L differs while the total doesn't.
- Accept trades that arrive out of order.
- Write a script that makes a new random trade file of any size, and check that your two P&L routes still agree.
- Save positions at the end of the day, and start the next day from them.

## talk
- Why did you split it into these files? :: Each has one job. The position logic knows nothing about files, so I can test it with plain numbers and could switch to a database without touching it.
- How do you know the P&L is right? :: I checked small cases by hand, and the total against cash flows plus the value of what's left, which doesn't use average cost at all.
- What happens with a bad row? :: It's skipped and reported with its line number and the reason. Dropping it silently would make every later number wrong without anyone knowing.
- What was the hardest case? :: A trade that goes through zero. It's really two trades: one closes the old position and realises P&L, and the rest opens a new one at the trade's price.
