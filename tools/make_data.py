"""Makes the sample files for the bigger projects: python3 tools/make_data.py
All tickers, accounts and prices are invented."""
import csv
from datetime import date, timedelta
from pathlib import Path
import numpy as np

OUT = Path(__file__).parent.parent / "content/projects/data"
rng = np.random.default_rng(42)

def write(name, header, rows):
    with open(OUT / name, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(header)
        w.writerows(rows)

TICKERS = {"ALFA": (50, .22), "BRVO": (120, .30), "CHRL": (20, .45), "DLTA": (200, .18), "ECHO": (80, .26)}

# 1. Trade ledger
last = {t: p for t, (p, _) in TICKERS.items()}
rows = []
for i in range(1, 121):
    t = list(TICKERS)[rng.integers(5)]
    last[t] = round(last[t] * float(np.exp(rng.normal(0, .01))), 2)
    side = "B" if rng.random() < .55 else "S"
    rows.append([i, f"2026-03-{2 + (i - 1) // 24:02d}", t, side, int(rng.integers(1, 21)) * 10, f"{last[t]:.2f}", "1.50"])
rows[17][4] = "ten"
rows[43][5] = "-12.00"
rows[70][3] = "X"
rows[98][2] = ""
write("trades.csv", ["id", "date", "ticker", "side", "qty", "price", "fee"], rows)
write("closing_prices.csv", ["ticker", "price"], [[t, f"{p:.2f}"] for t, p in last.items()])

# 2. Reconciliation
ours, broker = [], []
for a in range(1, 9):
    for t in TICKERS:
        q = int(rng.integers(-30, 60)) * 10
        if q:
            ours.append([f"A{a:02d}", t, q, f"{last[t]:.2f}"])
for a, t, q, p in ours:
    shown = f"({-q:,})" if q < 0 else f"{q:,}"
    broker.append([f" {a.lower()} ", t.lower() if rng.random() < .3 else t, shown, p])
broker[3][2] = "10"                                   # quantity breaks
broker[14][2] = "(1,250)"
broker[21][3] = f"{float(broker[21][3]) * 1.04:.2f}"  # price break
broker[8][3] = f"{float(broker[8][3]) * 1.001:.2f}"   # inside the tolerance
q = ours[10][2]                                       # one position in two lots
broker[10][2] = str(q - 50) if q >= 50 else f"({50 - q})"
broker.append([broker[10][0], broker[10][1], "50", broker[10][3]])
del broker[27], broker[5]                             # missing at the broker
broker += [["A09", "ALFA", "400", f"{last['ALFA']:.2f}"], ["A02", "ZULU", "15", "9.99"]]
rng.shuffle(broker)
write("our_positions.csv", ["account", "ticker", "qty", "price"], ours)
write("broker_positions.csv", ["Acct", "Symbol", "Quantity", "Mkt Price"], broker)

# 3 to 5. Three years of daily prices, with a few planted errors
days, d = [], date(2023, 1, 2)
while len(days) < 780:
    if d.weekday() < 5:
        days.append(d.isoformat())
    d += timedelta(days=1)
market = rng.standard_t(5, len(days)) / np.sqrt(5 / 3)
rows = []
for t, (start, vol) in TICKERS.items():
    own = rng.standard_t(5, len(days)) / np.sqrt(5 / 3)
    moves = vol / np.sqrt(252) * (.6 * market + .8 * own) + .00025
    path = start * np.exp(np.cumsum(moves))
    rows += [[day, t, f"{p:.2f}", int(rng.integers(50, 900)) * 100] for day, p in zip(days, path)]
rows[400][2] = f"{float(rows[400][2]) * 100:.2f}"     # price in cents
rows[1900][2] = "0.00"
rows[2500][2] = ""
rows += [rows[100], rows[1200], rows[3000]]           # exact repeats
rows.sort(key=lambda r: r[0])
write("prices.csv", ["date", "ticker", "close", "volume"], rows)
write("holdings.csv", ["ticker", "qty"], [["ALFA", 4000], ["BRVO", 1500], ["CHRL", -6000], ["DLTA", 900], ["ECHO", 2500]])

# 3, last stage. The next five days, plus an overlap with the last day already sent
levels = {t: float(next(r[2] for r in reversed(rows) if r[1] == t)) for t in TICKERS}
update = [r for r in rows if r[0] == days[-1]]
d = date.fromisoformat(days[-1])
while len({r[0] for r in update}) < 6:
    d += timedelta(days=1)
    if d.weekday() < 5:
        for t, (_, vol) in TICKERS.items():
            levels[t] *= float(np.exp(rng.normal(0, vol / np.sqrt(252))))
            update.append([d.isoformat(), t, f"{levels[t]:.2f}", int(rng.integers(50, 900)) * 100])
update[13][2] = f"{float(update[13][2]) / 10:.2f}"    # decimal point in the wrong place
write("prices_update.csv", ["date", "ticker", "close", "volume"], update)

# 4 and 5. What prices.csv looks like after project 3, so those projects can be done alone
clean, good = [], {}
for r in rows:
    price = float(r[2] or 0)
    if price <= 0 or r in clean[-10:]:
        continue
    if r[1] in good and abs(price / good[r[1]] - 1) > .5:
        continue
    good[r[1]] = price
    clean.append(r)
write("prices_clean.csv", ["date", "ticker", "close", "volume"], clean)
