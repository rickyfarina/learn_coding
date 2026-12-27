---
summary: Combine tables, name your steps, and rank within groups. This is where SQL interviews are decided.
video: Nz4vDHE-eJo | SQL Window Functions EXPLAINED: The Only Tutorial You'll Ever Need!
---
## setup
```python
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE positions(account TEXT, ticker TEXT, qty INTEGER);
INSERT INTO positions VALUES ('A1','AAPL',100),('A1','MSFT',50),('A2','AAPL',30),('A2','TSLA',-80),('A3','XYZ',10);
CREATE TABLE prices(ticker TEXT, price_date TEXT, price REAL);
INSERT INTO prices VALUES
 ('AAPL','2026-03-02',180),('AAPL','2026-03-03',185),('AAPL','2026-03-04',187.5),
 ('MSFT','2026-03-02',400),('MSFT','2026-03-03',410),
 ('TSLA','2026-03-03',260),('TSLA','2026-03-04',250);
CREATE TABLE pnl(desk TEXT, pnl_date TEXT, amount REAL);
INSERT INTO pnl VALUES
 ('Rates','2026-03-02',120),('Rates','2026-03-03',-200),('Rates','2026-03-04',90),
 ('Equity','2026-03-02',75),('Equity','2026-03-03',25),('Equity','2026-03-04',-10);
""")
def run(sql):
    return db.execute(sql).fetchall()
def table(sql):
    cur = db.execute(sql)
    print(" | ".join(c[0] for c in cur.description))
    for row in cur:
        print(" | ".join("NULL" if v is None else str(v) for v in row))
```
## slide: Join two tables
`JOIN ... ON` matches rows by a condition. Give tables short names and write `p.ticker`, so it's clear where each column comes from.

`JOIN` drops rows with no match. `LEFT JOIN` keeps every row of the first table, with NULL where there's no match.

```python
table("""
SELECT p.account, p.ticker, p.qty, x.price
FROM positions p
LEFT JOIN prices x
  ON x.ticker = p.ticker AND x.price_date = '2026-03-04'
""")
```

## slide: The left join trap
A condition on the **right** table belongs in `ON`. In `WHERE` it removes the rows with NULL, which quietly turns your left join into an inner join.

To find rows with **no match**, left join and keep `WHERE x.ticker IS NULL`.

```python
table("""
SELECT p.account, p.ticker FROM positions p
LEFT JOIN prices x ON x.ticker = p.ticker
WHERE x.price_date = '2026-03-04'
""")
print()
table("""
SELECT p.ticker AS never_priced FROM positions p
LEFT JOIN prices x ON x.ticker = p.ticker
WHERE x.ticker IS NULL
""")
```

## slide: Name your steps
`WITH name AS (...)` gives a query a name you can use like a table. It is called a CTE, short for common table expression.

Long problems become short steps, read top to bottom. Interviewers prefer this to queries nested inside queries.

```python
table("""
WITH latest AS (
  SELECT ticker, MAX(price_date) AS d
  FROM prices
  GROUP BY ticker
)
SELECT x.ticker, x.price_date, x.price
FROM prices x
JOIN latest l ON l.ticker = x.ticker AND l.d = x.price_date
""")
```

## slide: Window functions keep every row
`GROUP BY` squeezes a group into one row. A window function calculates over the group and **leaves the rows alone**, like `transform` in pandas.

`OVER (PARTITION BY ... ORDER BY ...)` says which group, and in what order. With `ORDER BY`, `SUM` becomes a running total.

```python
table("""
SELECT desk, pnl_date, amount,
       SUM(amount) OVER (PARTITION BY desk ORDER BY pnl_date) AS running,
       LAG(amount) OVER (PARTITION BY desk ORDER BY pnl_date) AS previous
FROM pnl
""")
```

## slide: The latest row in each group
`ROW_NUMBER()` numbers the rows inside each group. Number them newest first, then keep number 1. **Learn this one by heart.** It answers "latest price", "top trade per desk" and "remove duplicates".

With ties, `ROW_NUMBER` gives 1, 2, 3, `RANK` gives 1, 1, 3, and `DENSE_RANK` gives 1, 1, 2.

You can't filter a window function in `WHERE`, because it's calculated later. Put it in a CTE first.

```python
table("""
WITH ranked AS (
  SELECT ticker, price_date, price,
         ROW_NUMBER() OVER (PARTITION BY ticker ORDER BY price_date DESC) AS n
  FROM prices
)
SELECT ticker, price_date, price FROM ranked WHERE n = 1
""")
```

## quiz: You `LEFT JOIN prices x`, then add `WHERE x.price > 0`. What happens to positions with no price?
- [ ] They stay, with NULL
- [x] They disappear
- [ ] The query fails
> `NULL > 0` is unknown, so `WHERE` drops the row. Move the condition into `ON`.

## quiz: What do `RANK()` and `DENSE_RANK()` give for the values 9, 9, 5, highest first?
- [x] 1, 1, 3 and 1, 1, 2
- [ ] 1, 1, 2 and 1, 1, 3
- [ ] 1, 2, 3 and 1, 1, 2
> `RANK` leaves a gap after a tie. `DENSE_RANK` doesn't.

## quiz: Why does `WHERE ROW_NUMBER() OVER (...) = 1` fail?
- [ ] `ROW_NUMBER` starts at 0
- [x] Window functions run after `WHERE`
- [ ] It needs a `GROUP BY`
> Calculate it in a CTE, then filter in the outer query.

## quiz: What does `LAG(price) OVER (PARTITION BY ticker ORDER BY d)` give?
- [x] The price from the previous row of the same ticker
- [ ] The price from the next row
- [ ] The difference from the previous row
> It is NULL on each ticker's first row. `LEAD` looks forward.

## problem unpriced | Account values
Write a query that returns each `account` and its total market value, using prices from `2026-03-04`, **plus** the number of positions that have no price on that date. A missing price adds 0 to the value. Order by account.
```python starter
QUERY = """
SELECT
"""
```
```python tests
run(QUERY) ==> [("A1", 18750.0, 1), ("A2", -14375.0, 0), ("A3", 0, 1)]
```
```python solution
QUERY = """
SELECT p.account,
       SUM(p.qty * COALESCE(x.price, 0)) AS value,
       SUM(CASE WHEN x.price IS NULL THEN 1 ELSE 0 END) AS unpriced
FROM positions p
LEFT JOIN prices x
  ON x.ticker = p.ticker AND x.price_date = '2026-03-04'
GROUP BY p.account
ORDER BY p.account
"""
```
> hint: Left join, with the date condition in `ON`.
> hint: Count the missing ones with `SUM(CASE WHEN x.price IS NULL THEN 1 ELSE 0 END)`.

## problem daily-change | Day-on-day return
Write a query that returns `ticker`, `price_date` and the return from the ticker's previous price, rounded to 4 decimals. Leave out each ticker's first day. Order by ticker, then date.
```python starter
QUERY = """
SELECT
"""
```
```python tests
run(QUERY) ==> [("AAPL", "2026-03-03", 0.0278), ("AAPL", "2026-03-04", 0.0135), ("MSFT", "2026-03-03", 0.025), ("TSLA", "2026-03-04", -0.0385)]
```
```python solution
QUERY = """
WITH steps AS (
  SELECT ticker, price_date, price,
         LAG(price) OVER (PARTITION BY ticker ORDER BY price_date) AS prev
  FROM prices
)
SELECT ticker, price_date, ROUND(price / prev - 1, 4)
FROM steps
WHERE prev IS NOT NULL
ORDER BY ticker, price_date
"""
```
> hint: Get the previous price with `LAG` in a CTE, then calculate and filter outside it.

## project latest-book | Value the book at the latest price
Prices don't arrive every day for every ticker, so use each ticker's **most recent** price.

Write one query that returns, for each position: `account`, `ticker`, `qty`, the latest `price`, that price's date, the market value, and the position's **share of its account's gross value**, rounded to 4 decimals. Gross value is the sum of absolute market values.

Leave out positions whose ticker has never been priced. Order by account, then by share, largest first.
```python starter
QUERY = """
WITH latest AS (
  SELECT ticker, price, price_date
  FROM prices
)
SELECT
"""
```
```python tests
rows = run(QUERY)
rows[0] ==> ("A1", "MSFT", 50, 410.0, "2026-03-03", 20500.0, 0.5223)
rows[1] ==> ("A1", "AAPL", 100, 187.5, "2026-03-04", 18750.0, 0.4777)
rows[2] ==> ("A2", "TSLA", -80, 250.0, "2026-03-04", -20000.0, 0.7805)
rows[3] ==> ("A2", "AAPL", 30, 187.5, "2026-03-04", 5625.0, 0.2195)
len(rows) ==> 4
```
```python solution
QUERY = """
WITH ranked AS (
  SELECT ticker, price, price_date,
         ROW_NUMBER() OVER (PARTITION BY ticker ORDER BY price_date DESC) AS n
  FROM prices
),
valued AS (
  SELECT p.account, p.ticker, p.qty, r.price, r.price_date,
         p.qty * r.price AS value
  FROM positions p
  JOIN ranked r ON r.ticker = p.ticker AND r.n = 1
)
SELECT account, ticker, qty, price, price_date, value,
       ROUND(ABS(value) / SUM(ABS(value)) OVER (PARTITION BY account), 4) AS share
FROM valued
ORDER BY account, share DESC
"""
```
> hint: Step 1: number each ticker's prices, newest first. Step 2: join to positions, keeping number 1. Step 3: calculate the share.
> hint: `SUM(ABS(value)) OVER (PARTITION BY account)` puts the account's gross value on every row.
> talk: What is the danger of "use the latest price"? :: It can be weeks old. A real report would show its age and flag anything older than a day or two.
> talk: How would you make this fast on a billion prices? :: Limit it to recent dates first, and index the table on ticker and date so that the latest row can be found without a full scan.

## cards
- Where does a condition on the right table of a LEFT JOIN go? :: In `ON`. In `WHERE` it removes the unmatched rows.
- How do you find rows with no match in SQL? :: `LEFT JOIN b ... WHERE b.key IS NULL`
- Write the pattern for the latest row per group. :: `ROW_NUMBER() OVER (PARTITION BY g ORDER BY d DESC) AS n` in a CTE, then `WHERE n = 1`
- How does a window function differ from GROUP BY? :: It calculates over a group but keeps every row.
- What do `LAG` and `LEAD` do? :: Read a value from the previous row or the next one, in the window's order
- What is a CTE? :: A named step, `WITH name AS (SELECT ...)`, used like a table in the query that follows

## sheet
```sql
WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (
           PARTITION BY ticker ORDER BY price_date DESC) AS n
  FROM prices
)
SELECT * FROM ranked WHERE n = 1        -- latest row per ticker
```

| Task | SQL |
| --- | --- |
| Keep all of the left table | `LEFT JOIN b ON ...` |
| No match | `LEFT JOIN b ... WHERE b.k IS NULL` |
| Running total | `SUM(x) OVER (PARTITION BY g ORDER BY d)` |
| Share of group | `x * 1.0 / SUM(x) OVER (PARTITION BY g)` |
| Previous row | `LAG(x) OVER (PARTITION BY g ORDER BY d)` |
| Last 3 rows | `AVG(x) OVER (ORDER BY d ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` |
| Ranks with ties | `RANK()` gives 1, 1, 3. `DENSE_RANK()` gives 1, 1, 2 |

| pandas | SQL |
| --- | --- |
| `merge(how="left")` | `LEFT JOIN` |
| `groupby().agg()` | `GROUP BY` |
| `transform("sum")` | `SUM() OVER (PARTITION BY ...)` |
| `shift(1)` | `LAG()` |
| `groupby().head(1)` | `ROW_NUMBER() ... = 1` |
