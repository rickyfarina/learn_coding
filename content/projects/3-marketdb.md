---
title: Market database
summary: Load three years of prices into a database, catch bad data, and answer questions in SQL.
weeks: 12 and 13
hours: 8 to 10
files: prices.csv
---
## brief
Risk numbers are only as good as the prices behind them. Build a small database of daily prices with a loader that **catches errors before they get in**. Then answer questions with SQL. The next two projects read from it.

Start with the file provided, since its errors are planted and the answers are known. After that, add real prices.

Use SQLite, which comes with Python as `sqlite3`. The whole database is one file.

## stage: Design the tables
Create a `prices` table with the date, ticker, close and volume. Make `(ticker, date)` the **primary key**, so the database itself refuses a second price for the same day. Add a `rejects` table for rows you refuse, with a reason.

Put the `CREATE TABLE` statements in a file named `schema.sql`.

**Done when** inserting the same row twice raises an error from the database.

## stage: Load and check
Refuse a row, with its reason, if:

- it's an exact repeat of another row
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

## stage: Add real prices
Load a few real tickers into the same tables. The free `yfinance` package is the easiest source. It's unofficial and stops working now and then, so keep the download in its own file, and save what you get as a CSV.

Prices adjusted for splits and dividends are what you want for returns. Write in the README which kind you stored.

**Done when** one command updates the database with new days only. Look at the rejects table: did your 50% rule refuse anything that was real?

## stretch
- Add a check for missing business days and for prices that don't move for five days.
- Measure a slow query, add an index, and measure again.
- Move it to PostgreSQL, which many firms use.

## talk
- What is your primary key, and why? :: Ticker and date together. It lets the database refuse duplicates, so no bug in my code can create them.
- How do you handle a suspicious price? :: It goes to a rejects table with a reason, and never into the main table. Someone can then review it. A 50% move can be real, so the rule flags prices for a person and doesn't claim they're wrong.
- What does it mean that the loader can run twice? :: The second run changes nothing. Scheduled jobs fail and get restarted, so that has to be safe.
- Why use placeholders? :: Glued text breaks on quotes and allows SQL injection, where data gets run as a command. With placeholders, the database treats it purely as a value.
