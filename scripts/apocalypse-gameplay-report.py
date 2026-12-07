"""Gameplay insert report for "When Players Become the Apocalypse".
python3 scripts/apocalypse-gameplay-report.py [--md out.md]
Resolves every insert in src/productions/apocalypse/gameplay.json against timeline.json (same rules as gameplay.tsx),
checks clip files, source ranges, caption windows and overlaps, and prints used intervals and visible totals.
Exits 1 on an error (missing file for an active insert, range past the clip end, a caption window used)."""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'src/productions/apocalypse')
G = json.load(open(os.path.join(P, 'gameplay.json')))
TL = json.load(open(os.path.join(P, 'timeline.json')))
FPS = TL['fps']
SEG = {s['id']: s for s in TL['segs']}


def point(seg, p, default):
    if p is None:
        return default
    lines = seg['lines']
    i = p['l']
    if i >= len(lines):
        f = seg['dur']
    elif 'w' in p:
        l = lines[i]
        f = round(l['at'] + l['dur'] * p['w'] / len(l['text'].split()))
    else:
        f = lines[i]['at']
    return f + p.get('off', 0)


def resolve(ins):
    s = SEG[ins['seg']]
    a = point(s, ins.get('a'), 0)
    b = point(s, ins.get('b'), s['dur'])
    return s['from'] + a, b - a


errors, warns, rows = [], [], []
used = {}
for ins in G['inserts']:
    clip = G['clips'][ins['clip']]
    path = os.path.join(ROOT, 'public/apocalypse_gameplay', clip['file'])
    start, dur = resolve(ins)
    src0, src1 = ins['in'], ins['in'] + dur / FPS
    exists = os.path.exists(path)
    state = 'PENDING' if ins.get('pending') else 'active'
    if not ins.get('pending'):
        if not exists:
            errors.append(f"{ins['seg']} {ins['clip']}: file missing ({clip['file']})")
        if src1 > clip['dur'] + 1e-6:
            errors.append(f"{ins['seg']} {ins['clip']}: source {src0:.1f}-{src1:.2f}s past clip end {clip['dur']}s")
        for lo, hi in clip.get('avoid', []):
            if src0 < hi and src1 > lo:
                errors.append(f"{ins['seg']} {ins['clip']}: source {src0:.1f}-{src1:.1f}s overlaps caption window {lo}-{hi}s")
        for o0, o1, where in used.get(ins['clip'], []):
            ov = min(src1, o1) - max(src0, o0)
            if ov > 0.05:
                (errors if ov > 0.5 else warns).append(f"{ins['clip']}: {src0:.1f}-{src1:.1f}s reuses {ov:.1f}s already used in {where}")
        used.setdefault(ins['clip'], []).append((src0, src1, ins['seg']))
    rows.append((ins['seg'], start, dur, ins['clip'], src0, src1, state, ins.get('why', '')))

def tc(f):
    s = f / FPS
    return f"{int(s // 60)}:{s % 60:05.2f}"

out = ['| seg | episode time | dur (s) | clip | source in-out (s) | state | narration |', '|---|---|---|---|---|---|---|']
tot = {}
for seg, start, dur, clip, s0, s1, state, why in rows:
    out.append(f"| {seg} | {tc(start)}-{tc(start + dur)} | {dur / FPS:.1f} | {clip} | {s0:.1f}-{s1:.1f} | {state} | {why} |")
    if state == 'active':
        g = clip.split('_')[0]
        tot[g] = tot.get(g, 0) + dur / FPS
total = sum(tot.values())
out.append('')
out.append('Visible gameplay (active inserts): ' + ', '.join(f"{k} {v:.1f} s" for k, v in sorted(tot.items())) + f" · total {total:.1f} s ({int(total // 60)}:{total % 60:04.1f}) of {TL['total'] / FPS:.1f} s")
pend = sum(d / FPS for _, _, d, _, _, _, st, _ in rows if st == 'PENDING')
if pend:
    out.append(f"Pending (files not delivered): {pend:.1f} s")
out.append('Clips used: ' + ', '.join(sorted(used)))
out.append('Clips delivered but unused: ' + (', '.join(sorted(k for k, c in G['clips'].items() if k not in used and os.path.exists(os.path.join(ROOT, 'public/apocalypse_gameplay', c['file'])))) or 'none'))
for w in warns:
    out.append('WARN ' + w)
for e in errors:
    out.append('ERROR ' + e)
text = '\n'.join(out)
print(text)
if '--md' in sys.argv:
    open(sys.argv[sys.argv.index('--md') + 1], 'w').write(text + '\n')
sys.exit(1 if errors else 0)
