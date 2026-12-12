"""Fail if any gameplay shot runs past the end of its clip or shows black frames from its source clip (fades, FMV gaps, loading screens).
Black intervals per clip are cached in out/black-cache.json. Usage: python3 scripts/tekken3/check_black.py"""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TL = json.load(open(os.path.join(ROOT, 'src/productions/tekken3-ps1/timeline.json')))
CACHE = os.path.join(ROOT, 'out/black-cache.json')
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
def black(cid):
    f = os.path.join(ROOT, f'public/tekken3/footage/{cid}.mp4')
    key = f'{cid}:{os.path.getmtime(f)}'
    if key not in cache:
        r = subprocess.run(['ffmpeg', '-nostdin', '-i', f, '-vf', 'blackdetect=d=0.08:pix_th=0.06', '-an', '-f', 'null', '-'], capture_output=True, text=True)
        ln = float(re.findall(r'Duration: (\d+):(\d+):([\d.]+)', r.stderr)[0][2]) + 60 * float(re.findall(r'Duration: (\d+):(\d+):', r.stderr)[0][1])
        cache[key] = [[float(a), float(b)] for a, b in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', r.stderr)] + [[ln - 0.02, 1e9]]
    return cache[key]
bad = 0
for b in TL['beats']:
    for s in b['shots']:
        uses = []
        if s['k'] == 'g': uses = [(s['id'], s['srcFrom'], s['dur'] / 60 * s.get('rate', 1))]
        elif s['k'] == 'vs': uses = [(s['a'], s['srcFrom'], s['dur'] / 60), (s['b'], s.get('fromB', s['srcFrom']), s['dur'] / 60)]
        elif s['k'] == 'hook': uses = [(c['id'], c['from'], s['dur'] / 60 / len(s['cuts'])) for c in s['cuts']]
        elif s['k'] == 'outro': uses = [(s['id'], s['srcFrom'], 1.0)]
        elif s['k'] == 's3d' and s.get('id'): uses = [(s['id'], s['srcFrom'], s['dur'] / 60)]
        for cid, a, d in uses:
            for x, y in black(cid):
                if x < a + d and y > a:
                    bad += 1
                    print(f"BLACK {b['id']} {s['k']} {cid}: shot uses {a:.2f}-{a+d:.2f}s, black {x:.2f}-{y:.2f}s (timeline {(s['from'] + (max(x, a) - a) * 60) / 60:.1f}s)")
json.dump(cache, open(CACHE, 'w'))
print('black check:', 'OK' if not bad else f'{bad} problem(s)')
sys.exit(1 if bad else 0)
