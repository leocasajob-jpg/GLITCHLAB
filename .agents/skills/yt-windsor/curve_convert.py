#!/usr/bin/env python3
"""Turn a Windsor.ai retention result into the curve.txt that yt-retention/retention.py reads.

  python3 curve_convert.py rows.json --length 9:18 [--video ID] -o curve.txt

rows.json is the get_data result: a list of rows, or an object holding them under "data" or "result".
It reads elapsed_video_time_ratio and audience_watch_ratio. Rows for several videos are refused
unless --video picks one.
Sends nothing anywhere.
"""
import argparse
import json
import sys


def secs(s):
    v = 0.0
    for p in str(s).split(':'):
        v = v * 60 + float(p)
    return v


def main():
    ap = argparse.ArgumentParser(description='Windsor.ai retention rows to curve.txt.')
    ap.add_argument('src')
    ap.add_argument('--length', required=True, help='video length, 9:18 or 558')
    ap.add_argument('--time', default='elapsed_video_time_ratio')
    ap.add_argument('--watch', default='audience_watch_ratio')
    ap.add_argument('--video-field', default='video')
    ap.add_argument('--video')
    ap.add_argument('-o', '--out', required=True)
    a = ap.parse_args()
    with open(a.src, encoding='utf-8') as f:
        rows = json.load(f)
    if isinstance(rows, dict):
        rows = rows.get('data', rows.get('result'))
    if not isinstance(rows, list) or not rows:
        sys.exit('no rows in the file')
    if a.video:
        rows = [r for r in rows if r.get(a.video_field) == a.video]
    points = {}
    for r in rows:
        if r.get(a.time) is None or r.get(a.watch) is None:
            continue
        t, w = float(r[a.time]), float(r[a.watch])
        if not 0 <= t <= 1:
            sys.exit(f'{a.time} is {t}: expected 0 to 1')
        if t in points:
            sys.exit(f'position {t} appears twice: pick one video and leave date out of the fields')
        points[t] = w
    if len(points) < 3:
        sys.exit(f'only {len(points)} usable points: check the field ids and the video')
    length = secs(a.length)
    with open(a.out, 'w', encoding='utf-8') as f:
        for t in sorted(points):
            f.write(f'{t * length:.1f} {points[t] * 100:.2f}%\n')
    print(f'{a.out}: {len(points)} points')


if __name__ == '__main__':
    main()
