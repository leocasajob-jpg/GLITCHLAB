#!/usr/bin/env python3
"""Turn vidIQ results into the files the yt- scripts read. Sends nothing anywhere.

  python3 vidiq_convert.py curve retention.json -o curve.txt
      retention.json: the vidiq_channel_analytics audience_retention result (rows + retention.durationSeconds)
  python3 vidiq_convert.py transcript transcript.txt -o transcript-clean.txt
      Rewrites vidIQ's "[0:20] words" lines as "0:20 words".
"""
import argparse
import json
import re


def main():
    ap = argparse.ArgumentParser(description='vidIQ results to yt- skill files.')
    ap.add_argument('kind', choices=['curve', 'transcript'])
    ap.add_argument('src')
    ap.add_argument('-o', '--out', required=True)
    a = ap.parse_args()
    with open(a.src, encoding='utf-8') as f:
        raw = f.read()
    if a.kind == 'curve':
        data = json.loads(raw)
        length = data['retention']['durationSeconds']
        cols = [c['name'] for c in data['columnHeaders']]
        t, w = cols.index('elapsedVideoTimeRatio'), cols.index('audienceWatchRatio')
        lines = [f'{r[t] * length:.1f} {r[w] * 100:.2f}%' for r in data['rows']]
    else:
        lines = [re.sub(r'^\[([\d:]+)\]\s*', r'\1 ', l) for l in raw.splitlines()]
    with open(a.out, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')
    print(f'{a.out}: {len(lines)} lines')


if __name__ == '__main__':
    main()
