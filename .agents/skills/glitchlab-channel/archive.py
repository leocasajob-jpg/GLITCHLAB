#!/usr/bin/env python3
"""Keep GLITCHLAB's channel statistics beyond Windsor.ai's 30 days, as CSV files.

  archive.py add TABLE rows.json --dir DATA [--snapshot DATE] [--from DATE --to DATE]
  archive.py status --dir DATA --today DATE
  archive.py compare --dir DATA --from DATE --to DATE [--vs-from DATE --vs-to DATE]

TABLE: daily-channel, daily-video, videos, retention. rows.json is a Windsor.ai get_data result.
Rows with the same key are replaced by the newer ones; nothing else is ever removed.
Sends nothing anywhere.
"""
import argparse
import csv
import json
import os
import sys
from datetime import date, timedelta

# table: (key columns, all columns, {column: Windsor.ai field} where they differ)
TABLES = {
    'daily-channel': (['date'], ['date', 'views', 'engaged_views', 'minutes', 'subs_gained', 'subs_lost'],
                      {'minutes': 'estimated_minutes_watched', 'subs_gained': 'subscribers_gained_channel',
                       'subs_lost': 'subscribers_lost_channel'}),
    'daily-video': (['date', 'video'],
                    ['date', 'video', 'type', 'views', 'engaged_views', 'minutes', 'avg_seconds', 'avg_percent',
                     'subs_gained', 'subs_lost', 'likes', 'comments', 'shares'],
                    {'type': 'creator_content_type', 'minutes': 'estimated_minutes_watched',
                     'avg_seconds': 'average_view_duration', 'avg_percent': 'average_view_percentage',
                     'subs_gained': 'subscribers_gained', 'subs_lost': 'subscribers_lost'}),
    'videos': (['snapshot', 'video'],
               ['snapshot', 'video', 'title', 'length', 'published', 'views_total', 'likes_total', 'comments_total'],
               {'title': 'video_title', 'length': 'video_length', 'published': 'published_at',
                'views_total': 'video_view_count', 'likes_total': 'video_like_count',
                'comments_total': 'video_comment_count'}),
    'retention': (['from', 'to', 'video', 'position'], ['from', 'to', 'video', 'position', 'watching', 'relative'],
                  {'position': 'elapsed_video_time_ratio', 'watching': 'audience_watch_ratio',
                   'relative': 'relative_retention_performance'}),
}
SUMS = ['views', 'engaged_views', 'minutes', 'subs_gained', 'subs_lost']


def load(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f))


def add(a):
    key, cols, names = TABLES[a.table]
    given = {'snapshot': a.snapshot, 'from': a.start, 'to': a.end}
    for c in key:
        if c in given and not given[c]:
            sys.exit(f'{a.table} needs --{c}')
    with open(a.rows, encoding='utf-8') as f:
        data = json.load(f)
    if isinstance(data, dict):
        data = data.get('data', data.get('result'))
    if not isinstance(data, list) or not data:
        sys.exit('no rows: nothing changed')
    new = {}
    for r in data:
        row = {}
        for c in cols:
            if c in given:
                row[c] = given[c]
                continue
            field = names.get(c, c)
            if field not in r:
                sys.exit(f'field {field} is missing: nothing changed')
            row[c] = '' if r[field] is None else str(r[field])
        k = tuple(row[c] for c in key)
        if k in new:
            sys.exit(f'two rows for {k}: nothing changed')
        new[k] = row
    path = os.path.join(a.dir, a.table + '.csv')
    rows = {tuple(r[c] for c in key): r for r in load(path)}
    before = len(rows)
    replaced = sum(k in rows for k in new)
    rows.update(new)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, cols, lineterminator='\n')
        w.writeheader()
        w.writerows(rows[k] for k in sorted(rows))
    os.replace(tmp, path)
    print(f'{a.table}: {before} rows before, {replaced} replaced, {len(rows) - before} added, {len(rows)} now')


def days(rows):
    return sorted({date.fromisoformat(r['date']) for r in rows})


def gaps(found, start, end):
    n = (end - start).days + 1
    return [d for d in (start + timedelta(i) for i in range(n)) if d not in set(found)]


def status(a):
    d = days(load(os.path.join(a.dir, 'daily-channel.csv')))
    if not d:
        sys.exit('no daily data yet')
    today = date.fromisoformat(a.today)
    print(f'daily data: {d[0]} to {d[-1]}, {len(d)} days')
    miss = gaps(d, d[0], d[-1])
    print('missing days: ' + (', '.join(map(str, miss)) or 'none'))
    # Windsor.ai's free window is the 30 days before today
    last = d[-1] + timedelta(31)
    if today > last:
        print(f'DATA LOST: the days between {d[-1]} and {today - timedelta(30)} are out of the 30-day window')
    else:
        print(f'update by {last} or days start to be lost ({(last - today).days} days left)')


def total(rows, start, end):
    s, e = date.fromisoformat(start), date.fromisoformat(end)
    sel = [r for r in rows if s <= date.fromisoformat(r['date']) <= e]
    miss = gaps(days(sel), s, e)
    if miss:
        print(f'! {start} to {end}: {len(miss)} days without data, the total is partial')
    return {c: sum(float(r[c] or 0) for r in sel) for c in SUMS}


def compare(a):
    rows = load(os.path.join(a.dir, 'daily-channel.csv'))
    if bool(a.vs_from) != bool(a.vs_to):
        sys.exit('--vs-from and --vs-to go together')
    now = total(rows, a.start, a.end)
    old = total(rows, a.vs_from, a.vs_to) if a.vs_from else None
    for c in SUMS:
        line = f'{c:14}{now[c]:>10.0f}'
        if old:
            pct = f'{(now[c] / old[c] - 1) * 100:+.0f}%' if old[c] else 'n/a'
            line += f'{old[c]:>10.0f}{pct:>8}'
        print(line)


def main():
    p = argparse.ArgumentParser(description='GLITCHLAB channel archive.')
    s = p.add_subparsers(dest='cmd', required=True)
    x = s.add_parser('add')
    x.add_argument('table', choices=TABLES)
    x.add_argument('rows')
    x.add_argument('--snapshot')
    x.add_argument('--from', dest='start')
    x.add_argument('--to', dest='end')
    x.set_defaults(run=add)
    y = s.add_parser('status')
    y.add_argument('--today', required=True)
    y.set_defaults(run=status)
    z = s.add_parser('compare')
    z.add_argument('--from', dest='start', required=True)
    z.add_argument('--to', dest='end', required=True)
    z.add_argument('--vs-from')
    z.add_argument('--vs-to')
    z.set_defaults(run=compare)
    for q in (x, y, z):
        q.add_argument('--dir', required=True)
    a = p.parse_args()
    a.run(a)


if __name__ == '__main__':
    main()
