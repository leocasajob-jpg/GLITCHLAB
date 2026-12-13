"""QC of the edit plan (mirrors BioShockDoc.tsx): footage share, reused footage windows, excerpt bounds.
  python3 -I scripts/bioshock/plan_check.py"""
import json, os, re, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'src/productions/bioshock')
t = json.load(open(os.path.join(P, 'timeline.json')))
# parse edit.ts via node-free regex: evaluate as JSON-ish by a tiny transpile
src = open(os.path.join(P, 'edit.ts')).read()
js = src[src.index('export const CARD_SHOT'):]
js = re.sub(r'export const (\w+)[^=]*=', r'out.\1 =', js)
code = "const P='bioshock/press/';const REMAKE='r';const TEASER='t';const out={};" + js + ";console.log(JSON.stringify(out))"
E = json.loads(subprocess.run(['node', '-e', code], capture_output=True, text=True, check=True).stdout)
clips = {c['id']: c for c in json.load(open(os.path.join(ROOT, 'scripts/bioshock/clips.json')))['clips']}
FPS = 60; fr = lambda s: round(s * FPS)
beats = t['beats']; first = {next(b['id'] for b in beats if b['sec'] == s['id']) for s in t['sections']} | {'c01'}
starts = [b['start'] - (0 if b['id'] in first else E['EDIT'][b['id']].get('lead', 0.25)) for b in beats]
shots = []
for i, b in enumerate(beats):
    nx = beats[i + 1] if i + 1 < len(beats) else None
    a, z = fr(starts[i]), fr(starts[i + 1] if nx and nx['sec'] == b['sec'] else b['vis_end'])
    ss = E['EDIT'][b['id']]['shots']; W = sum(s.get('w', 1) for s in ss); acc = a
    for j, s in enumerate(ss):
        d = z - acc if j == len(ss) - 1 else round((z - a) * s.get('w', 1) / W); shots.append((b['id'], s, acc, d)); acc += d
for s in t['sections']:
    shots.append(('card-' + s['id'], E['CARD_SHOT'][s['id']], fr(s['start']), fr(s['card_end']) - fr(s['start'])))
hit = fr(t['open_pre']) // 4
for k, s in enumerate(E['OPEN_HITS']): shots.append((f'hit{k}', s, k * hit, hit))
body = fr(t['outro']['start']) - fr(t['intro']['dur'])
game = sum(d for _, s, _, d in shots if 'c' in s); still = sum(d for _, s, _, d in shots if 'still' in s)
full = {'timeline', 'board', 'compare'}
ovf = sum(min(fr(o['d']), 10**9) for b in beats for o in E['EDIT'][b['id']].get('ov', []) if o['k'] in full)
cards = sum(fr(s['card_end']) - fr(s['start']) for s in t['sections'])
print(f"film body {body/FPS:.1f}s  gameplay {game/body:.0%}  official stills {still/body:.0%}  "
      f"full-screen graphics over footage {ovf/body:.0%}  chapter cards {cards/body:.0%}")
# reuse: same clip, overlapping source windows
W = [(n, s['c'], s.get('at', 0), s.get('at', 0) + d / FPS * s.get('rate', 1)) for n, s, _, d in shots if 'c' in s]
bad = 0
for i in range(len(W)):
    for j in range(i + 1, len(W)):
        a, b = W[i], W[j]
        ov = min(a[3], b[3]) - max(a[2], b[2])
        if a[1] == b[1] and ov > 0.5:
            print(f"  reuse {ov:4.1f}s  {a[1]}  {a[0]} [{a[2]:.0f}-{a[3]:.0f}]  vs  {b[0]} [{b[2]:.0f}-{b[3]:.0f}]"); bad += 1
for n, c, a, z in W:
    if z + 0.2 > clips[c]['dur']: print(f"  OUT OF EXCERPT {n} {c} {z:.1f} > {clips[c]['dur']}")
print(f"{len(W)} gameplay shots, {bad} overlapping reuses")
import sys
if '--dump' in sys.argv:
    json.dump([[n, c, round(a, 2), round(z, 2)] for n, c, a, z in W], open(os.path.join(ROOT, 'out/shots.json'), 'w'))
    # write each beat's footage use into timeline.json (read by scripts/production/check_shots.py and credits.py);
    # chapter-card shots go with the section's first beat, cold-open hits with c01
    host = {'card-' + s['id']: next(b['id'] for b in beats if b['sec'] == s['id']) for s in t['sections']}
    host.update({f'hit{k}': 'c01' for k in range(len(E['OPEN_HITS']))})
    per = {b['id']: [] for b in beats}
    for n, s, f0, d in shots:
        if 'c' in s:
            per[host.get(n, n)].append({'k': 'g', 'from': f0, 'uses': [{'id': s['c'], 'from': s.get('at', 0), 'dur': round(d / FPS * s.get('rate', 1), 3)}]})
    for b in t['beats']:
        b['shots'] = per[b['id']]
    json.dump(t, open(os.path.join(P, 'timeline.json'), 'w'), indent=1)
