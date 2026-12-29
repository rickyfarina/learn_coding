---
title: Reconciliation tool
summary: Compare your positions with the broker's messy file, and explain every difference.
weeks: 8 and 9
hours: 8 to 10
files: our_positions.csv, broker_positions.csv
---
## brief
Every morning, operations teams compare their own records with the broker's. Each difference, called a **break**, has to be explained. Build a tool that does the comparison and writes a report a colleague could act on.

Use pandas. The broker's file is messy in the usual ways: other column names, stray spaces, mixed capitals, `1,200` with a comma, negatives in brackets such as `(300)`, and positions split over several rows.

If you work or intern in operations, this is a project you can speak about from experience. Use only invented data like these files. **Never put your employer's data or code in a repo.**

## data
Both files list what each account holds. They should agree, and seven positions don't.

**`our_positions.csv`** is clean: `account`, `ticker`, `qty` and `price`, such as `A01, ALFA, 340, 51.15`. A negative quantity is a short position.

**`broker_positions.csv`** holds the same kind of information the way a broker might send it: `Acct`, `Symbol`, `Quantity` and `Mkt Price`, such as ` a06 , ALFA, (170), 51.15`.

## stage: Put both files in the same shape
Write one cleaning function per source. Both must return the columns `account`, `ticker`, `qty` and `price`, with one row per account and ticker. Keep the mapping from the broker's column names in **one** place.

**Done when** both tables have **39** rows, and a test shows that `(1,250)` becomes -1250.

## stage: Find and sort the breaks
Match the two tables and give each row one type:

- `missing at broker` or `missing in ours`
- `quantity`: the quantities differ
- `price`: the quantities agree, but the broker's price is more than **0.5%** away from ours

Make the tolerance a setting, not a number buried in the code.

**Done when** you have **34** matches and **7** breaks:

| Account | Ticker | Type |
| --- | --- | --- |
| A01 | DLTA | quantity |
| A02 | ALFA | missing at broker |
| A02 | ZULU | missing in ours |
| A04 | ALFA | quantity |
| A05 | CHRL | price |
| A06 | DLTA | missing at broker |
| A09 | ALFA | missing in ours |

## stage: Say how much it matters
A break of 10 shares and one of 10,000 aren't the same problem. Add the value at risk of being wrong: the quantity difference × the price, using our price where we have one. Sort by its size.

**Done when** the largest break is A04 ALFA: a difference of **-1,630** shares, worth **-83,374.50**.

## stage: Write the report
Write an Excel or HTML file with a summary at the top (matches, breaks by type, total value) and the detail below. A reader who has never seen your code should know what to do next.

`df.to_excel` needs one extra package:
```bash
python -m pip install openpyxl
```

**Done when** you've shown it to someone who isn't a programmer, and they could tell you the most urgent break.

## stage: Make it safe to run every day
- Stop with a clear message if a file is missing, empty, or lacks a column.
- Add up the rows: matches plus breaks must equal the number of different account and ticker pairs, **41** here.
- Test each kind of break with a tiny table of two or three rows.

**Done when** running it on a file with a missing column gives one readable sentence and not a page of error text.

## stretch
- Keep yesterday's breaks, and show which are new, still open or fixed.
- Suggest likely causes, such as a sign error when the quantities are exact opposites.
- Read the column names and tolerance from a settings file, so that a second broker needs no new code.

## talk
- Walk me through the design. :: One cleaning function per source, so both arrive in the same shape. Then one comparison that doesn't know where the data came from, and a report step. A new broker only needs a new cleaning function.
- Why an outer join? :: An inner join would drop the positions that only one side has, and those are often the worst breaks.
- How do you choose a price tolerance? :: Small enough to catch a stale or wrong price, large enough to ignore rounding and slightly different closing times. I'd look at the usual differences and set it above them, and allow more for illiquid names.
- What stops it from being silently wrong? :: It checks that every pair is counted exactly once, stops if a column is missing, and has a test for each type of break.
