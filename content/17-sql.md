---
summary: Read data out of a database. Most risk interviews include SQL, and most jobs use it daily.
---
## setup
```python
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE trades(id INTEGER, trade_date TEXT, desk TEXT, ticker TEXT, qty INTEGER, price REAL, trader TEXT);
INSERT INTO trades VALUES
 (1,'2026-03-02','Equity','AAPL',100,187.5,'Kim'),
 (2,'2026-03-02','Equity','MSFT',50,410.0,'Lee'),
 (3,'2026-03-03','Autos','TSLA',-80,250.0,'Kim'),
 (4,'2026-03-03','Equity','AAPL',-40,190.0,'Lee'),
 (5,'2026-03-04','Autos','F',1000,12.0,NULL),
 (6,'2026-03-04','Equity','MSFT',25,405.0,'Kim'),
 (7,'2026-03-05','Autos','TSLA',30,245.0,'Ortiz');
""")
def run(sql):
    return db.execute(sql).fetchall()
def table(sql):
    cur = db.execute(sql)
    print(" | ".join(c[0] for c in cur.description))
    for row in cur:
        print(" | ".join("NULL" if v is None else str(v) for v in row))
```
## slide: Ask for what you want
SQL describes the **result**, and the database works out how to get it. `SELECT` names the columns, and `FROM` names the table.

`AS` renames a column. You can calculate new ones too.

Today's slides share a table called `trades`. `table(...)` runs a query and prints the result.

```python
table("SELECT * FROM trades LIMIT 3")
print()
table("""
SELECT ticker, qty, qty * price AS notional
FROM trades
LIMIT 3
""")
```

## slide: Filter rows
`WHERE` keeps the rows that match. Text goes in **single quotes**, and equality is a single `=`.

`IN` checks a list, `BETWEEN` includes both ends, and `LIKE` matches patterns, where `%` means anything.

`AND` is applied before `OR`, so use brackets when you mix them.

```python
table("""
SELECT id, ticker, qty, trade_date
FROM trades
WHERE desk = 'Equity'
  AND trade_date BETWEEN '2026-03-02' AND '2026-03-03'
""")
print()
table("SELECT id, ticker FROM trades WHERE ticker IN ('F', 'TSLA') AND qty > 0")
```

## slide: NULL means unknown
`NULL` isn't zero and isn't empty text. Any comparison with it gives "unknown", so the row is dropped, even with `<>`.

Test with `IS NULL`, and replace it with `COALESCE(x, fallback)`.

```python
table("SELECT id, trader FROM trades WHERE trader <> 'Kim'")   # trade 5 is gone
print()
table("SELECT id, COALESCE(trader, 'unknown') AS who FROM trades WHERE trader IS NULL")
```

## slide: Summarise by group
`GROUP BY` works like pandas groupby. Every column in `SELECT` must be in the `GROUP BY` or inside a summary function.

`COUNT(*)` counts rows, `COUNT(x)` skips NULLs, and `COUNT(DISTINCT x)` counts different values.

`CASE WHEN` is SQL's if-else. Inside a `SUM`, it totals only some rows.

```python
table("""
SELECT desk,
       COUNT(*) AS trades,
       COUNT(DISTINCT ticker) AS tickers,
       SUM(ABS(qty * price)) AS gross,
       SUM(CASE WHEN qty > 0 THEN 1 ELSE 0 END) AS buys
FROM trades
GROUP BY desk
ORDER BY gross DESC
""")
```

## slide: The order things really happen
You write `SELECT` first, but the database runs it almost last:

`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`

`WHERE` filters **rows before** grouping. `HAVING` filters **groups after**. That is why `WHERE SUM(qty) > 0` is an error.

```python
table("""
SELECT ticker, SUM(qty) AS net
FROM trades
WHERE trade_date >= '2026-03-02'
GROUP BY ticker
HAVING SUM(qty) > 50
ORDER BY net DESC
""")
```

## quiz: Which keeps only the desks with more than 3 trades?
- [ ] `WHERE COUNT(*) > 3`
- [x] `HAVING COUNT(*) > 3`
- [ ] `LIMIT 3`
> `COUNT(*)` exists only after grouping, so the filter goes in `HAVING`.

## quiz: `trader` is NULL in some rows. What does `WHERE trader <> 'Kim'` return?
- [ ] All rows that aren't Kim's, including the NULL ones
- [x] Rows with another trader's name, but not the NULL ones
- [ ] An error
> NULL compared with anything is unknown, so those rows are dropped. Add `OR trader IS NULL` to keep them.

## quiz: How do `COUNT(*)` and `COUNT(trader)` differ?
- [x] `COUNT(trader)` skips NULLs
- [ ] `COUNT(*)` is slower
- [ ] `COUNT(trader)` counts different traders
> For different values, write `COUNT(DISTINCT trader)`.

## quiz: Which runs first?
- [ ] `SELECT`
- [ ] `ORDER BY`
- [x] `WHERE`
- [ ] `HAVING`
> Rows are filtered before anything is grouped, chosen or sorted.

## problem big-buys | Large buys
Write a query for the `id` and `ticker` of all buys (`qty` above 0) with a notional (`qty * price`) of at least 10,000, ordered by notional, largest first.

Put your SQL between the triple quotes.
```python starter
QUERY = """
SELECT
"""
```
```python tests
run(QUERY) ==> [(2, "MSFT"), (1, "AAPL"), (5, "F"), (6, "MSFT")]
```
```python solution
QUERY = """
SELECT id, ticker
FROM trades
WHERE qty > 0
  AND qty * price >= 10000
ORDER BY qty * price DESC
"""
```
> hint: You can order by a calculation that isn't in the `SELECT`.

## problem trader-counts | Trades per trader
Write a query that returns each trader and their number of trades, showing `'unassigned'` for trades with no trader. Most trades first, ties in alphabetical order.
```python starter
QUERY = """
SELECT
"""
```
```python tests
run(QUERY) ==> [("Kim", 3), ("Lee", 2), ("Ortiz", 1), ("unassigned", 1)]
```
```python solution
QUERY = """
SELECT COALESCE(trader, 'unassigned') AS who, COUNT(*) AS n
FROM trades
GROUP BY who
ORDER BY n DESC, who
"""
```
> hint: `COALESCE(trader, 'unassigned')` swaps the NULLs. Group by the result.
> hint: Order by two things, separated by a comma.

## project desk-report | Net position report
Write one query that returns a row for each desk and ticker, with these columns:

1. `desk`
2. `ticker`
3. net quantity
4. total bought, as a positive number of shares
5. total sold, as a positive number of shares
6. the average price paid on **buys only**, rounded to 2 decimals: the money spent on buys divided by the shares bought. It is NULL if there were no buys.

Include only combinations whose net quantity **isn't zero**. Order by desk, then by the absolute net quantity, largest first.
```python starter
QUERY = """
SELECT desk, ticker
FROM trades
"""
```
```python tests
rows = run(QUERY)
rows[0] ==> ("Autos", "F", 1000, 1000, 0, 12.0)
rows[1] ==> ("Autos", "TSLA", -50, 30, 80, 245.0)
rows[2] ==> ("Equity", "MSFT", 75, 75, 0, 408.33)
rows[3] ==> ("Equity", "AAPL", 60, 100, 40, 187.5)
_ = db.executescript("INSERT INTO trades VALUES (90,'2026-03-06','Zed','GE',-5,100,'Kim'),(91,'2026-03-06','Zed','GM',5,40,'Kim'),(92,'2026-03-06','Zed','GM',-5,41,'Kim')")
run(QUERY)[4:] ==> [("Zed", "GE", -5, 0, 5, None)]
_ = db.execute("DELETE FROM trades WHERE id >= 90")
```
```python solution
QUERY = """
SELECT desk,
       ticker,
       SUM(qty) AS net,
       SUM(CASE WHEN qty > 0 THEN qty ELSE 0 END) AS bought,
       SUM(CASE WHEN qty < 0 THEN -qty ELSE 0 END) AS sold,
       ROUND(SUM(CASE WHEN qty > 0 THEN qty * price END)
             / SUM(CASE WHEN qty > 0 THEN qty END), 2) AS avg_buy
FROM trades
GROUP BY desk, ticker
HAVING SUM(qty) <> 0
ORDER BY desk, ABS(SUM(qty)) DESC
"""
```
> hint: `SUM(CASE WHEN qty > 0 THEN qty ELSE 0 END)` totals only the buys.
> hint: Without an `ELSE`, `CASE` gives NULL. `SUM` of nothing but NULLs is NULL, and dividing by NULL gives NULL, which is what column 6 needs.
> talk: Why is `AVG(price)` the wrong average price? :: It gives a 1-share trade the same weight as a 1,000-share trade. The price paid has to be weighted by quantity.
> talk: How do you avoid a divide-by-zero in SQL? :: `x / NULLIF(y, 0)` returns NULL when y is zero.

## cards
- In what order does a database run the clauses? :: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT
- How do `WHERE` and `HAVING` differ? :: `WHERE` filters rows before grouping. `HAVING` filters groups after.
- How do you test for NULL? :: `IS NULL` or `IS NOT NULL`. `= NULL` never matches.
- How do you total only some rows within a group? :: `SUM(CASE WHEN condition THEN x ELSE 0 END)`
- How do you protect a division from zero in SQL? :: `x / NULLIF(y, 0)`
- How do `COUNT(*)`, `COUNT(x)` and `COUNT(DISTINCT x)` differ? :: All rows, rows where x isn't NULL, and the number of different values

## sheet
```sql
SELECT desk, SUM(qty) AS net
FROM trades
WHERE trade_date >= '2026-03-01'
GROUP BY desk
HAVING SUM(qty) <> 0
ORDER BY net DESC
LIMIT 10
```

**Runs as:** FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT

| Task | SQL |
| --- | --- |
| In a list | `ticker IN ('F', 'GM')` |
| Range, both ends | `d BETWEEN '2026-03-01' AND '2026-03-31'` |
| Pattern | `name LIKE 'A%'` |
| Missing | `x IS NULL`, `COALESCE(x, 0)` |
| If and else | `CASE WHEN a THEN b ELSE c END` |
| Safe division | `x / NULLIF(y, 0)` |

- Text goes in single quotes. Equality is one `=`.
- In many databases, integer / integer drops the decimals. Multiply by `1.0` first.
- Every plain column in `SELECT` must be in `GROUP BY`.
