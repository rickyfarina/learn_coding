---
title: Strategy backtester
summary: Test a trading rule on past prices without fooling yourself.
weeks: 20 and 21
hours: 8 to 10
files: prices_clean.csv
---
## brief
Build a program that runs a trading rule over past prices and reports what it would have made. Writing one is easy. Writing one that **doesn't lie** is what interviewers ask about.

These are the usual ways to fool yourself: using information from the future, forgetting costs, and trying so many versions that one looks good by luck. Your backtester has to deal with all three.

The rule to start with: hold a stock while its 20-day average price is above its 100-day average, and otherwise hold cash.

## data
**`prices_clean.csv`**: three years of daily prices for five invented stocks, as `date`, `ticker`, `close` and `volume`, with the bad rows already removed. If you built the market database, read from that. Either way you get the same numbers.

These prices are random, so **no rule can reliably beat them**. That's useful: if your backtest finds a great strategy here, it has a mistake in it.

## stage: Build the engine
Separate two parts: a **strategy** is a function that takes prices and returns the wanted position for each day (0 or 1), and the **engine** turns positions and prices into results. Then you can try a new rule without touching the engine.

Use prices up to 2025-12-26, with gaps carried forward. The signal is known at the close, so you hold it from the **next** day: `position.shift(1)`. Until there are 100 days of data, stay in cash.

**Done when** ECHO returns **1.25%** in total before costs, and buying and holding it returns **-12.30%**.

## stage: Add costs
Charge **0.10%** (10 basis points) of the portfolio each time you buy or sell. Take it from that day's return.

**Done when** the results match:

| Ticker | Trades | Before costs | After costs |
| --- | --- | --- | --- |
| ALFA | 6 | -7.89% | -8.44% |
| BRVO | 10 | 8.31% | 7.24% |
| CHRL | 10 | -30.38% | -31.08% |
| DLTA | 8 | -25.69% | -26.28% |
| ECHO | 8 | 1.25% | 0.45% |

A buy and a sell count as two trades.

## stage: Catch yourself looking ahead
Remove the `shift(1)` and run it again. BRVO goes from 8.31% to **12.37%**, just from one day of future knowledge.

Then write a test that would catch this: change the **last** price in the data, and check that no earlier position or return changes.

**Done when** the test passes on your engine, and fails on a strategy that peeks, such as one using `prices.shift(-1)`.

## stage: Report more than the return
Add volatility per year, the Sharpe ratio, the largest drawdown, the share of days invested, and a comparison with buy and hold. Draw the running value of both in one chart.

**Done when** you can say in two sentences whether the rule was worth its risk.

## stage: Test it honestly
Split the data by date. Use the **first two years** to choose the best pair of averages from about 20 combinations. Then run only the winner, **once**, on the third year.

**Done when** the README shows both results side by side. The second is usually worse. Explaining why is worth more in an interview than a high number.

## stretch
- Make 1,000 random price series with the code from day 24, run your rule on each, and see how good the best one looks.
- Run it on real prices. Project 3 explains how to get them for free.
- Add a second strategy, such as buying after large falls.
- Size positions by volatility, so that each contributes about the same risk.

## talk
- How do you avoid look-ahead bias? :: Signals from today's close are only traded from the next day. I also have a test that changes the last price and checks that nothing earlier moves.
- Your backtest shows a Sharpe ratio of 3. Do you believe it? :: Not at first. I'd look for future information, missing costs, prices I couldn't have traded at, and stocks missing because they went bust. I'd also ask how many versions I tried before this one.
- What is overfitting here? :: With enough combinations, one fits the noise in that period. That's why I choose on one period and judge on another that I use only once.
- The strategy lost money. Why show it? :: Because the method is right and the answer is honest. Knowing that a rule doesn't work before trading it is what a backtest is for.
