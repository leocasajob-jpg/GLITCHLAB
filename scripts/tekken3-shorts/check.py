"""Pre-render checks for the Tekken 3 Shorts (run after every build.py):
- no shot runs past the end of its clip or shows black frames (gameplay and 3D cache clips);
- Gon never on screen: G25 is banned, G24 (Paul vs Gon) only as the select screens (< 9.5 s) or with the
  left-side crop that keeps Paul and the ball and leaves Gon out (crop x+w <= 0.56, from 17 s to 35 s).
Usage: python3 scripts/tekken3-shorts/check.py  -> prints "black check: OK" """
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE = os.path.join(ROOT, 'out/black-cache.json')
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
TL = json.load(open(os.path.join(ROOT, 'src/productions/tekken3-shorts/timeline.json')))
PR = json.load(open(os.path.join(ROOT, 'src/productions/tekken3-ps1/prerender.json')))
FPS = TL['fps']


def black(path):
    key = os.path.relpath(path, ROOT) + '@' + str(os.path.getmtime(path))
    if key not in cache:
        r = subprocess.run(['ffmpeg', '-nostdin', '-i', path, '-vf', 'blackdetect=d=0.08:pix_th=0.06', '-an', '-f', 'null', '-'], capture_output=True, text=True)
        h, m, s = re.search(r'Duration: (\d+):(\d+):([\d.]+)', r.stderr).groups()
        ln = int(h) * 3600 + int(m) * 60 + float(s)
        cache[key] = [[float(a), float(b)] for a, b in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', r.stderr)] + [[ln - 0.02, 1e9]]
    return cache[key]


bad = []
def use(sid, where, path, a, dur):
    b = a + dur / FPS
    for x, y in black(path):
        if x < b and y > a:
            bad.append(f'{sid} {where}: {os.path.basename(path)} {a:.2f}-{b:.2f}s hits black/end at {x:.2f}-{min(y, 9999):.2f}')


for sid, sh in TL['shorts'].items():
    for be in sh['beats']:
        for i, s in enumerate(be['shots']):
            w = f"{be['id']}#{i}"
            foot = lambda c: os.path.join(ROOT, f'public/tekken3/footage/{c}.mp4')
            if s['k'] == 'g':
                use(sid, w, foot(s['id']), s['src'], s['dur'])
                if s['id'] == 'G25':
                    bad.append(f'{sid} {w}: G25 (Gon) is not allowed')
                if s['id'] == 'G24':
                    end = s['src'] + s['dur'] / FPS
                    ok_select = end <= 9.5
                    ok_crop = s.get('crop') and s['crop'][0] + s['crop'][2] <= 0.561 and s['src'] >= 17 and end <= 35
                    if not (ok_select or ok_crop):
                        bad.append(f'{sid} {w}: G24 {s["src"]:.1f}-{end:.1f}s may show Gon')
            elif s['k'] == 'stack':
                use(sid, w + 'A', foot(s['a']), s.get('fromA', 0), s['dur'])
                use(sid, w + 'B', foot(s['b']), s.get('fromB', 0), s['dur'])
            elif s['k'] == 'hook':
                n = len(s['cuts'])
                for c in s['cuts']:
                    use(sid, w, foot(c['id']), c['from'], s['dur'] / n + 1)
            elif s['k'] == 's3d' or (s['k'] == 'quote' and s.get('under')):
                f = s['file'] if s['k'] == 's3d' else s['under']['file']
                src = s['src'] if s['k'] == 's3d' else s['under']['from']
                use(sid, w, os.path.join(ROOT, 'public/tekken3/prerender', PR[f]['file']), src, s['dur'])
json.dump(cache, open(CACHE, 'w'))
# clips.qc.json for the generic tools (check_shots.py / preflight.py), from the same black scan
qc = {'clips': {}}
for cid in sorted({c['id'] for c in json.load(open(os.path.join(ROOT, 'scripts/tekken3-shorts/clips.json')))['clips']}):
    p = os.path.join(ROOT, f'public/tekken3/footage/{cid}.mp4')
    if os.path.exists(p):
        sp = black(p)
        qc['clips'][cid] = {'probe': {'dur': sp[-1][0] + 0.02}, 'scan': {'black': sp[:-1]}, 'issues': []}
json.dump(cache, open(CACHE, 'w'))
json.dump(qc, open(os.path.join(ROOT, 'scripts/tekken3-shorts/clips.qc.json'), 'w'), indent=0)
print('\n'.join(bad) if bad else 'black check: OK')
sys.exit(1 if bad else 0)
