---
summary: Five SQL shapes that cover most interview questions: conditional sums, moving windows, streaks, shares and NULL traps.
---
## setup
```python
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE trades(id INTEGER, desk TEXT, side TEXT, qty INTEGER, trade_date TEXT);
INSERT INTO trades VALUES
 (1,'Rates','B',100,'2026-03-02'),(2,'Rates','S',30,'2026-03-02'),(3,'Rates','S',90,'2026-03-03'),
 (4,'Equity','B',500,'2026-03-02'),(5,'Equity','B',20,'2026-03-04'),(6,'FX','S',75,'2026-03-03'),(7,'FX',NULL,10,'2026-03-04');
CREATE TABLE risk(desk TEXT, risk_date TEXT, var REAL, var_limit REAL);
INSERT INTO risk VALUES
 ('Rates','2026-03-02',90,100),('Rates','2026-03-03',120,100),('Rates','2026-03-04',130,100),
 ('Rates','2026-03-05',95,100),('Rates','2026-03-06',101,100),
 ('Equity','2026-03-02',70,60),('Equity','2026-03-03',50,60),('Equity','2026-03-04',61,60),
 ('Equity','2026-03-05',66,60),('Equity','2026-03-06',80,60),
 ('FX','2026-03-02',5,50),('FX','2026-03-03',6,50),('FX','2026-03-04',50,50),('FX','2026-03-05',9,50),('FX','2026-03-06',8,50);
""")
def run(sql):
    return db.execute(sql).fetchall()
def table(sql):
    cur = db.execute(sql)
    print(" | ".join(c[0] for c in cur.description))
    for row in cur:
        print(" | ".join("NULL" if v is None else str(v) for v in row))
```
## slide: Several totals in one pass
Put `CASE` **inside** `SUM` to total only some rows. One query then gives buys, sells and net side by side. This also turns rows into columns.

```python
table("""
SELECT desk,
       SUM(CASE WHEN side = 'B' THEN qty ELSE 0 END) AS bought,
       SUM(CASE WHEN side = 'S' THEN qty ELSE 0 END) AS sold,
       COUNT(*) AS trades
FROM trades
GROUP BY desk
ORDER BY desk
""")
```

## slide: Moving windows
A **frame** limits a window function to nearby rows. `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` means this row and the two before it.

The first rows have fewer to work with, and the average is still calculated. Count the rows in the same frame if you only want full windows.

```python
table("""
SELECT risk_date, var,
       ROUND(AVG(var) OVER w, 1) AS avg3,
       COUNT(*) OVER w AS n
FROM risk
WHERE desk = 'Rates'
WINDOW w AS (PARTITION BY desk ORDER BY risk_date
             ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)
""")
```

## slide: Streaks in SQL
"Longest run of days over the limit" is a known hard question called **gaps and islands**. The trick is two row numbers.

Number **all** the rows, and number **only the breaches**. Inside one unbroken run, both go up together, so their difference stays the same. That difference names the run.

```python
table("""
WITH numbered AS (
  SELECT desk, risk_date, var > var_limit AS breach,
         ROW_NUMBER() OVER (PARTITION BY desk ORDER BY risk_date) AS n
  FROM risk
)
SELECT desk, risk_date, n,
       ROW_NUMBER() OVER (PARTITION BY desk ORDER BY risk_date) AS k,
       n - ROW_NUMBER() OVER (PARTITION BY desk ORDER BY risk_date) AS run
FROM numbered
WHERE breach
""")
```

## slide: Share of the total
`SUM(x) OVER ()` with empty brackets is the total of **all** rows, on every row. Divide by it to get a share.

You can wrap a window around a group total: `SUM(SUM(qty)) OVER ()`. Watch whole-number division. In SQLite and many other databases `1 / 2` is 0, so multiply by `1.0` first.

```python
table("""
SELECT desk, SUM(qty) AS qty,
       ROUND(100.0 * SUM(qty) / SUM(SUM(qty)) OVER (), 1) AS pct
FROM trades
GROUP BY desk
ORDER BY pct DESC
""")
```

## slide: NULL traps they like to test
- `NOT IN` with a list that contains NULL returns **nothing at all**, because "not equal to unknown" is unknown. Use `NOT EXISTS`.
- `COUNT(col)` skips NULL, and `COUNT(*)` doesn't.
- `AVG` also skips NULL. It doesn't treat it as 0.
- `SUM` of no rows is NULL, not 0. Wrap it in `COALESCE(..., 0)`.

```python
print(run("SELECT 'found' WHERE 5 NOT IN (1, 2)"))
print(run("SELECT 'found' WHERE 5 NOT IN (1, NULL)"))
print(run("SELECT COUNT(*), COUNT(side) FROM trades"))
print(run("SELECT SUM(qty), COALESCE(SUM(qty), 0) FROM trades WHERE desk = 'Macro'"))
```

## quiz: You need one row per desk with a column for buys and one for sells. What fits best?
- [ ] Two queries with a `UNION`
- [x] `SUM(CASE WHEN ...)` with one `GROUP BY`
- [ ] A window function
> `UNION` would put them in separate rows. A window function wouldn't reduce the rows.

## quiz: `ROWS BETWEEN 4 PRECEDING AND CURRENT ROW` covers how many rows at most?
- [ ] 4
- [x] 5
- [ ] 6
> Four before it, plus the row itself.

## quiz: `WHERE id NOT IN (SELECT trade_id FROM breaks)` returns no rows. What is the likely cause?
- [ ] `breaks` is empty
- [x] A `trade_id` in `breaks` is NULL
- [ ] `id` isn't unique
> One NULL makes every comparison unknown. If `breaks` were empty, you'd get every row.

## quiz: In the streak trick, what does "all rows number minus breach rows number" give?
- [ ] The length of the run
- [x] A value that stays the same within one run
- [ ] The first day of the run
> Group by it, and `COUNT(*)` is the length.

## problem net-by-desk | Net position by date
Using `trades`, write a query that returns `desk`, the net quantity on `2026-03-02` and the net quantity on `2026-03-03`. Buys add and sells subtract. A desk with no trades on a date gets 0. Show **every** desk, in order of name. Ignore trades whose side is missing.
```python starter
QUERY = """
SELECT
"""
```
```python tests
run(QUERY) ==> [("Equity", 500, 0), ("FX", 0, -75), ("Rates", 70, -90)]
```
```python solution
QUERY = """
WITH signed AS (
  SELECT desk, trade_date,
         CASE side WHEN 'B' THEN qty WHEN 'S' THEN -qty ELSE 0 END AS q
  FROM trades
)
SELECT desk,
       SUM(CASE WHEN trade_date = '2026-03-02' THEN q ELSE 0 END) AS mar2,
       SUM(CASE WHEN trade_date = '2026-03-03' THEN q ELSE 0 END) AS mar3
FROM signed
GROUP BY desk
ORDER BY desk
"""
```
> hint: First turn the quantity into a signed one in a CTE. Then do one conditional sum for each date.

## problem moving-average | Three-day average
Using `risk`, write a query that returns `desk`, `risk_date` and the average `var` over that day and the two before it, rounded to 1 decimal. Show only rows with **three full days**. Order by desk, then date.
```python starter
QUERY = """
SELECT
"""
```
```python tests
run(QUERY) ==> [("Equity", "2026-03-04", 60.3), ("Equity", "2026-03-05", 59.0), ("Equity", "2026-03-06", 69.0), ("FX", "2026-03-04", 20.3), ("FX", "2026-03-05", 21.7), ("FX", "2026-03-06", 22.3), ("Rates", "2026-03-04", 113.3), ("Rates", "2026-03-05", 115.0), ("Rates", "2026-03-06", 108.7)]
```
```python solution
QUERY = """
WITH moving AS (
  SELECT desk, risk_date,
         AVG(var) OVER w AS avg3,
         COUNT(*) OVER w AS n
  FROM risk
  WINDOW w AS (PARTITION BY desk ORDER BY risk_date
               ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)
)
SELECT desk, risk_date, ROUND(avg3, 1)
FROM moving
WHERE n = 3
ORDER BY desk, risk_date
"""
```
> hint: Count the rows in the same window. You can't filter on it in the same query, so use a CTE.

## project breach-runs | Longest limit breach
Using `risk`, a breach is a day when `var` is **above** `var_limit`. Write one query that returns, for every desk:

- `desk`
- the number of days in its longest unbroken run of breaches, or 0
- the first day of that run, or NULL. If two runs are equally long, use the **earlier** one.
- the largest excess (`var - var_limit`) on any day in that run, or NULL

Order by the length of the run, longest first, then by desk. Rows next to each other in date order count as days in a row.
```python starter
QUERY = """
WITH numbered AS (

)
SELECT
"""
```
```python tests
run(QUERY) ==> [("Equity", 3, "2026-03-04", 20.0), ("Rates", 2, "2026-03-03", 30.0), ("FX", 0, None, None)]
_ = db.executescript("INSERT INTO risk VALUES ('Zeta','2026-03-02',9,1),('Zeta','2026-03-03',1,1),('Zeta','2026-03-04',2,1);")
run(QUERY)[-2] ==> ("Zeta", 1, "2026-03-02", 8.0)
```
```python solution
QUERY = """
WITH numbered AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY desk ORDER BY risk_date) AS n
  FROM risk
),
breaches AS (
  SELECT desk, risk_date, var - var_limit AS excess,
         n - ROW_NUMBER() OVER (PARTITION BY desk ORDER BY risk_date) AS run
  FROM numbered
  WHERE var > var_limit
),
runs AS (
  SELECT desk, COUNT(*) AS days, MIN(risk_date) AS first_day, MAX(excess) AS worst
  FROM breaches
  GROUP BY desk, run
),
ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY desk ORDER BY days DESC, first_day) AS r
  FROM runs
)
SELECT d.desk, COALESCE(k.days, 0) AS days, k.first_day, k.worst
FROM (SELECT DISTINCT desk FROM risk) d
LEFT JOIN ranked k ON k.desk = d.desk AND k.r = 1
ORDER BY days DESC, d.desk
"""
```
> hint: Build it in CTEs: number the rows, keep breaches and name the runs, summarise each run, rank the runs.
> hint: To keep desks without a breach, start from the list of all desks and left join the best run.
> hint: The condition `r = 1` belongs in `ON`, not `WHERE`. Otherwise FX disappears.
> talk: Walk me through why the subtraction works. :: The first number counts every day, the second counts only breach days. While breaches are consecutive, both go up by one, so the difference is constant. After a day without a breach, the difference jumps, which starts a new run.
> talk: The table skips weekends and holidays. Is that a problem? :: Not here, because I number the rows that exist, and don't subtract dates. If a business day were missing by mistake, the query would join two runs, so I'd check for gaps against a calendar first.

## cards
- How do you total only some rows in SQL? :: `SUM(CASE WHEN condition THEN x ELSE 0 END)`
- How do you find unbroken runs in SQL? :: Row number over all rows minus row number over the matching rows. The difference is constant within a run.
- Why is `NOT IN` risky? :: One NULL in the list makes it return nothing. Use `NOT EXISTS`.
- Which frame gives a 5-row moving window? :: `ROWS BETWEEN 4 PRECEDING AND CURRENT ROW`
- How do you get each group's share of the grand total? :: `1.0 * SUM(x) / SUM(SUM(x)) OVER ()`

## sheet
| Question | Pattern |
| --- | --- |
| Buys and sells side by side | `SUM(CASE WHEN side = 'B' THEN qty ELSE 0 END)` |
| Moving average | `AVG(x) OVER (ORDER BY d ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` |
| Only full windows | `COUNT(*)` over the same frame, filtered in the next step |
| Longest run | Two row numbers, subtract, group by the difference |
| Share of total | `1.0 * SUM(x) / SUM(SUM(x)) OVER ()` |
| In A but not in B | `WHERE NOT EXISTS (SELECT 1 FROM b WHERE b.id = a.id)` |
| Keep groups with nothing | Start from the full list, then `LEFT JOIN` |

- `SUM` of no rows is NULL. Use `COALESCE(SUM(x), 0)`.
- Whole numbers: multiply by `1.0` before dividing.
- Reuse a window with `WINDOW w AS (...)`, then `OVER w`.
