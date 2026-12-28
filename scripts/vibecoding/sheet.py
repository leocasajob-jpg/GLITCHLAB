"""Contact sheets of the edit: picks telling frames per shot and tiles them.  python3 -I scripts/vibecoding/sheet.py <name> <beats prefix list> [--foot] [--gfx]"""
import json, os, subprocess, sys, math
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
tl = json.load(open(os.path.join(R, 'src/productions/vibecoding/timeline.json')))
name, pre = sys.argv[1], sys.argv[2].split(','); foot = '--foot' in sys.argv; gfx = '--gfx' in sys.argv
fr = []
for s in tl['shots']:
    if not any(s['beat'].startswith(p) for p in pre): continue
    has = bool(s['uses']) or s['what'] == 'loop'
    if (foot and not has) or (gfx and has): continue
    d = s['f1'] - s['f0']; ks = sorted(k for k in s['cues'].values() if 0 < k < d)
    pts = [d // 2] if s['what'] in ('foot', 'still') else [int((a + b) / 2) if b - a > 40 else b - 1 for a, b in zip(ks, ks[1:] + [d])] or [d // 2]
    pts = pts + [d - 2]
    if len(pts) > 6: pts = pts[::2] + [pts[-1]]
    if s['what'] in ('foot', 'still'): pts = pts[:1] if d < 300 else pts
    fr += [dict(frame=s['f0'] + p, label=f"{s['beat']} {s['what']}") for p in dict.fromkeys(pts)]
out = os.path.join(R, 'out/vibecoding', name); os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
json.dump(fr, open(out + '.json', 'w'))
print(len(fr), 'frames', out)
