"""Rebuild daily BTC indicators from Binance public ZIPs. Pass an optional cache directory."""
import csv
import io
import math
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

missing = {'2023-09-09', '2023-09-23', '2023-09-25', '2024-06-01', '2024-06-11', '2024-06-12'}


def archive(day, market, kind, symbol):
    url = f'https://data.binance.vision/data/futures/{market}/daily/{kind}/{symbol}/{symbol}-{kind}-{day}.zip'
    if len(sys.argv) > 1:
        data = (Path(sys.argv[1]) / market / f'{day}.zip').read_bytes()
    else:
        with urlopen(url, timeout=30) as response:
            data = response.read(2_000_000)
    with ZipFile(io.BytesIO(data)) as z:
        name, = z.namelist()
        assert z.getinfo(name).file_size < 10_000_000
        with z.open(name) as f:
            rows = csv.reader(io.TextIOWrapper(f))
            next(rows)
            return set(map(tuple, rows))


def metrics(day):
    slots = {}
    for r in archive(day, 'um', 'metrics', 'BTCUSDT'):
        t = datetime.fromisoformat(r[0])
        assert t.date().isoformat() == day and r[1] == 'BTCUSDT'
        if not r[2] or not r[7]:
            continue
        oi, ratio = float(r[2]), float(r[7])
        if not (0 < oi < math.inf and 0 <= ratio < math.inf):
            continue
        assert t.minute % 5 == 0 and not t.second
        slot = t.hour * 12 + t.minute // 5
        assert slots.setdefault(slot, (oi, ratio)) == (oi, ratio)
    if len(slots) < 260:
        return len(slots), '', ''
    falls = [1 - oi / slots[i-1][0] for i, (oi, ratio) in slots.items() if i-1 in slots and ratio < 1]
    return len(slots), slots[max(slots)][0], round(max([0, *falls]), 9)


def sell_snapshots(day):
    if not '2023-06-25' <= day <= '2024-10-14' or day in missing:
        return ''
    rows = archive(day, 'cm', 'liquidationSnapshot', 'BTCUSD_PERP')
    for r in rows:
        assert datetime.fromtimestamp(int(r[0]) / 1000, timezone.utc).date().isoformat() == day
        assert r[1] in {'SELL', 'BUY'}
    return sum(r[1] == 'SELL' and float(r[9]) > 0 for r in rows)


writer = csv.writer(sys.stdout, lineterminator='\n')
writer.writerow(['date', 'slots', 'oiBTC', 'contraction', 'coinMarginedSellSnapshots'])
current = date(2020, 9, 1)
while current <= date(2026, 11, 25):
    key = current.isoformat()
    writer.writerow([key, *metrics(key), sell_snapshots(key)])
    current += timedelta(days=1)
