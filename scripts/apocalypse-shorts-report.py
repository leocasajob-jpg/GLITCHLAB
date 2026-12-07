"""Check and report the Shorts edit lists (src/productions/apocalypse/shorts/shots.json).
Validates: clip in/out within the file, no overlap with caption windows to avoid (gameplay.json),
every shot at least 1 s long, at least two distinct clips per Short (S1 excepted: no UO gameplay delivered).
Prints gameplay share and the clip intervals used. Usage: python3 scripts/apocalypse-shorts-report.py [--md out.md]"""
import json, os, sys

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src/productions/apocalypse')
TL = {s['id']: s for s in json.load(open(f'{R}/shorts/timeline.json'))['shorts']}
SH = json.load(open(f'{R}/shorts/shots.json'))
GP = json.load(open(f'{R}/gameplay.json'))['clips']
FPS = 30
errs, lines = [], []
for sid, tl in TL.items():
    shots = SH[sid]['shots']
    st = [0 if i == 0 else tl['sentences'][s['s']]['at'] + s.get('off', 0) for i, s in enumerate(shots)]
    en = st[1:] + [tl['total']]
    gp, used = 0, []
    lines.append(f"\n## {sid} · {tl['title']} ({tl['total'] / FPS:.1f} s)\n")
    lines.append('| # | from | dur | content | interval in source |')
    lines.append('|---|---|---|---|---|')
    for i, s in enumerate(shots):
        d = en[i] - st[i]
        if d < 30: errs.append(f'{sid} shot {i}: only {d} frames')
        if d <= 0: errs.append(f'{sid} shot {i}: negative length')
        what, iv = s.get('name') or s.get('src', '').split('/')[-1], ''
        if s['v'] == 'clip':
            c = GP[s['clip']]; a = s.get('in', 0); b = a + d / FPS
            if b > c['dur'] + 1e-6: errs.append(f"{sid} shot {i}: {s['clip']} out {b:.2f} > {c['dur']}")
            for w in c.get('avoid', []):
                if a < w[1] and b > w[0]: errs.append(f"{sid} shot {i}: {s['clip']} {a:.1f}-{b:.1f} overlaps avoid {w}")
            gp += d; used.append(s['clip']); what = f"{c['file']} ({s.get('mode', 'crop')})"; iv = f'{a:.1f}–{b:.1f} s'
        lines.append(f"| {i} | {st[i] / FPS:.1f} s | {d / FPS:.1f} s | {s['v']}: {what} | {iv} |")
    share = gp / tl['total']
    lines.append(f"\nGameplay {gp / FPS:.1f} s of {tl['total'] / FPS:.1f} s = **{share:.0%}**; distinct clips: {len(set(used))} ({', '.join(sorted(set(used)))})")
    if sid != 'S1' and len(set(used)) < 2: errs.append(f'{sid}: fewer than 2 distinct clips')
    print(f"{sid}: {tl['total'] / FPS:.1f}s, gameplay {gp / FPS:.1f}s ({share:.0%}), clips {len(set(used))}")
if '--md' in sys.argv:
    open(sys.argv[sys.argv.index('--md') + 1], 'w').write('# Shorts edit report\n' + '\n'.join(lines) + '\n')
print('ERRORS:\n' + '\n'.join(errs) if errs else 'OK: no errors')
sys.exit(1 if errs else 0)
