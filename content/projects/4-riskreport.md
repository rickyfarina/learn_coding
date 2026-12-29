---
title: Risk report
summary: Measure the risk of a portfolio three ways, stress it, and test whether your VaR can be trusted.
weeks: 16 and 17
hours: 10 to 12
files: holdings.csv, prices_clean.csv
---
## brief
Build the report a risk manager reads each morning: what we hold, how much we could lose, where the risk comes from, and what happens in a bad market. **Lead with this project in risk interviews.**

Use prices **up to 2025-12-26**. Make that date a setting, since every risk report is "as of" some day. Where a ticker has no price on a date, carry its last one forward. Use simple daily returns, and apply them to **today's** holdings. That is called historical simulation.

Losses are shown as positive numbers.

## data
**`holdings.csv`**: the portfolio, as `ticker` and `qty`. A negative quantity is a short position.

**`prices_clean.csv`**: three years of daily prices for the same five stocks, with the bad rows already removed. If you built the market database, read from that. Either way you get the same numbers.

## stage: Exposure
Value each holding at the latest close. Report net exposure (longs minus shorts), gross exposure (their sizes added up), and each position's share of gross.

**Done when**, on 2025-12-26, net is **632,790** and gross is **760,350**.

## stage: Volatility and VaR
Calculate the portfolio's P&L for each of the **779** past days, as if you had held today's positions. From those:

- Daily volatility: the sample standard deviation
- 95% and 99% VaR and expected shortfall from the history. Use NumPy's default `quantile`. Expected shortfall is the average of the days **at or beyond** the VaR.
- The same VaR from the normal distribution: 1.645 and 2.326 times the volatility, assuming an average of zero

**Done when** you match these, to within a few dollars:

| | 95% | 99% |
| --- | --- | --- |
| Historical VaR | 12,870 | 20,518 |
| Expected shortfall | 17,595 | 25,026 |
| Normal VaR | 13,140 | 18,584 |

Volatility is **7,988**. Notice which method is larger at 95%, and which at 99%. Be ready to explain why.

## stage: Where the risk comes from
Split the volatility by position, using the covariance matrix from day 22. The parts must add up to the total. A negative one means the position is a hedge.

**Done when** BRVO contributes about **5,024**, CHRL is **negative**, and everything adds up to 7,988.

## stage: Stress tests
VaR describes ordinary markets. Stress tests ask "what if?". Keep the scenarios in a file, so that others can add one without touching the code. Start with:

- Everything falls 10%: a loss of **63,279**
- CHRL jumps 30% while the rest stays flat: a loss of **19,134**
- The worst day in your history: 2025-09-22, a loss of **35,802**

**Done when** all three match, and you've added two scenarios of your own with a sentence on why they matter.

## stage: Test the model
For each day after the first 250, calculate 95% VaR from the **250 days before it**. Then count how often the actual loss was larger. Around 5% of days is right.

Do the breaches come in clusters? That means the model reacts too slowly when markets change.

**Done when** the report shows the number of breaches, the number you expected, and one honest sentence on whether you'd trust it.

## stage: One page a manager would read
Produce one HTML or PDF page: the headline numbers, one chart of daily P&L against VaR with the breaches marked, the contributions, and the stress tests. Put the most important sentence first.

**Done when** someone can tell you the biggest risk within 30 seconds of looking at it.

## stretch
- Run it on real prices and a portfolio you make up. Project 3 explains how to get prices for free.
- Give recent days more weight, and see if the clusters shrink.
- Add an option, revalue it for each past day, and see why multiplying by delta isn't enough for large moves.

## talk
- Explain your VaR to someone who isn't technical. :: On 95 days out of 100 we'd expect to lose less than about $13,000. It says nothing about how bad the other five are, which is why I show expected shortfall next to it.
- Why is the historical VaR larger than the normal one at 99%, but not at 95%? :: Real returns have fat tails: more quiet days and more extreme days than a normal distribution with the same volatility. So the normal method is slightly high in the middle range and too low far out.
- What are the weaknesses of your report? :: It assumes that the past three years cover what can happen, that positions can be sold in a day, and that holdings don't change. The stress tests cover part of the first point.
- Your model had too many breaches. What now? :: First I'd check for data errors. Then I'd see whether they cluster, which suggests volatility changed faster than a 250-day window can follow. I'd try weighting recent days more, and test again.
