---
title: Market database
summary: Load three years of prices into a database, catch bad data, and answer questions in SQL.
weeks: 12 and 13
hours: 8 to 10
files: prices.csv, prices_update.csv
---
## brief
Risk numbers are only as good as the prices behind them. Build a small database of daily prices with a loader that **catches errors before they get in**. Then answer questions with SQL. The next two projects can read from it.

The errors in the files are planted, so the right answers are known.

Use SQLite, which comes with Python as `sqlite3`. The whole database is one file.

## data
**`prices.csv`**: three years of daily prices for five invented stocks, 3,903 rows. Six rows are bad on purpose.

| Column | Meaning | Example |
| --- | --- | --- |
| date | Trading day | 2023-01-02 |
| ticker | Stock | ALFA |
| close | Last price of the day | 50.35 |
| volume | Shares traded that day | 57300 |

**`prices_update.csv`**: the week after that, with the same columns. You need it in the last stage.

## stage: Design the tables
Create a `prices` table with the date, ticker, close and volume. Make `(ticker, date)` the **primary key**, so the database itself refuses a second price for the same day. Add a `rejects` table for rows you refuse, with a reason.

Put the `CREATE TABLE` statements in a file named `schema.sql`.

**Done when** inserting the same row twice raises an error from the database.

## stage: Load and check
Refuse a row, with its reason, if:

- it's an exact repeat of another row **in the same file**
- the close is missing, or not above 0
- the close is more than **50%** above or below that ticker's last good close

Compare with the last **good** close, not simply the previous row. Otherwise the price after a bad one looks wrong too.

Pass values with `?` placeholders. Never build SQL by gluing text together: it breaks on quotes, and it lets outside data run commands.

**Done when** the file's 3,903 rows become **3,897** prices and **6** rejects: 3 repeats, 2 missing or zero, and 1 jump (ALFA on 2024-07-15).

## stage: Make it safe to run twice
Running the loader again must not fail or change anything. Load everything in one **transaction**, so that if it crashes halfway, nothing is saved.

**Done when** a second run on the same file adds 0 rows, and a test proves it.

## stage: Answer questions in SQL
Put each query in its own `.sql` file. Use SQL for all of the work, not pandas.

1. How many prices does each ticker have? **BRVO and ECHO have 780, the others 779.**
2. What is each ticker's latest close? **ALFA 33.44, BRVO 193.94, CHRL 10.63, DLTA 106.00, ECHO 70.60.**
3. What was each ticker's worst day? **For BRVO, -12.29% on 2025-09-22.**
4. What was the last close of each year? **For ALFA: 51.17, 45.72 and 33.44.**
5. Which ticker has the highest average daily value traded (close × volume)? **BRVO, about 10.59 million.**

**Done when** all five match.

## stage: Add the next week
New prices arrive all the time, and files often overlap. Load `prices_update.csv` with the **same** loader. It repeats the last day you already have, then adds five new days.

A row that is already in the database with the same close isn't an error, so skip it quietly. Only a repeat within one file is a reject. If the close were different, someone corrected a price, and that should go to `rejects` for a person to look at.

**Done when** the file gives **24** new prices, **5** skipped rows and **1** reject (CHRL on 2025-12-30), and the table holds **3,921** prices.

## stretch
- Add real prices. The free `yfinance` package downloads them without an account or a key: `python -m pip install yfinance`. It's unofficial and stops working now and then, so save what you get as a CSV and load that. Did your 50% rule refuse anything that was real?
- Add a check for missing business days and for prices that don't move for five days.
- Measure a slow query, add an index, and measure again.
- Move it to PostgreSQL, which many firms use.

## talk
- What is your primary key, and why? :: Ticker and date together. It lets the database refuse duplicates, so no bug in my code can create them.
- How do you handle a suspicious price? :: It goes to a rejects table with a reason, and never into the main table. Someone can then review it. A 50% move can be real, so the rule flags prices for a person and doesn't claim they're wrong.
- What does it mean that the loader can run twice? :: The second run changes nothing. Scheduled jobs fail and get restarted, so that has to be safe.
- Why use placeholders? :: Glued text breaks on quotes and allows SQL injection, where data gets run as a command. With placeholders, the database treats it purely as a value.
