"""Fail if any gameplay shot of the edit runs past the end of its clip or shows the clip's black frames.

  python3 -I scripts/production/check_shots.py <slug>      prints `black check: OK` or each problem, exit 1 on problems

Reads src/productions/<slug>/timeline.json ({fps, beats: [{id, shots: [...]}]}) and the black spans that
extract.py stored in scripts/<slug>/clips.qc.json (no video is decoded here: instant, run it after every
timeline change). A shot declares the footage it shows in one of these ways:
  "uses": [{"id": "G01", "from": 3.2, "dur": 2.0}]          generic (seconds of source)
  {"id", "srcFrom", "dur" (frames), "rate"?}                 single clip (Tekken-style k: g / s3d / outro)
  {"a", "b", "srcFrom", "fromB"?, "dur"}                      side-by-side
  {"cuts": [{"id", "from"}], "dur"}                           montage, equal cuts
A shot with "allowBlack": true is skipped (deliberate black).
"""
import sys

sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))  # works under python3 -I
from common import die, load, paths


def uses(s, fps):
    if s.get('uses'):
        return [(u['id'], u['from'], u['dur']) for u in s['uses']]
    d = s.get('dur', 0) / fps
    if s.get('cuts'):
        return [(c['id'], c['from'], d / len(s['cuts'])) for c in s['cuts']]
    if s.get('a') and s.get('b'):
        return [(s['a'], s.get('srcFrom', 0), d), (s['b'], s.get('fromB', s.get('srcFrom', 0)), d)]
    if s.get('id'):
        return [(s['id'], s.get('srcFrom', 0), (1.0 if s.get('k') == 'outro' else d) * s.get('rate', 1))]
    return []


def main(a):
    if not a:
        die(__doc__)
    P = paths(a[0])
    tl, qc = load(P['timeline']), load(P['qc'])['clips']
    fps = tl.get('fps', 60)
    bad = 0
    for b in tl['beats']:
        for s in b['shots']:
            if s.get('allowBlack'):
                continue
            for cid, start, dur in uses(s, fps):
                q = qc.get(cid)
                if not q:
                    bad += 1
                    print(f"MISSING {b['id']}: clip {cid} not extracted")
                    continue
                end = q['probe']['dur'] - 0.02
                spans = q['scan']['black'] + [[end, 1e9]]
                for x, y in spans:
                    if x < start + dur and y > start:
                        bad += 1
                        what = 'runs past clip end' if y == 1e9 else f'black {x:.2f}-{y:.2f}s'
                        at = (s.get('from', 0) + max(x - start, 0) * fps) / fps
                        print(f"BLACK {b['id']} {s.get('k', '')} {cid}: uses {start:.2f}-{start + dur:.2f}s, {what} (timeline {at:.1f}s)")
    print('black check:', 'OK' if not bad else f'{bad} problem(s)')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main(sys.argv[1:])
