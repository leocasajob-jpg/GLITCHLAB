"""beats.json + words.json (real voice) + edit.py -> src/productions/vibecoding/timeline.json (global frames, 60 fps).
Lines without a take yet get an estimated length and are listed as provisional.  python3 -I scripts/vibecoding/timeline.py"""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(R, 'scripts/vibecoding'))
from edit import SHOTS
P = os.path.join(R, 'src/productions/vibecoding')
beats = json.load(open(os.path.join(P, 'beats.json')))['beats']
W = json.load(open(os.path.join(P, 'words.json'))) if os.path.exists(os.path.join(P, 'words.json')) else {}
FPS, LEAD, GAP, CH_GAP, INTRO, END = 60, 0.45, 0.38, 0.95, 3.0, 14.0
# silences asked for by the direction (seconds after the line), plus small breaths
PAUSE = {'a2': 0.5, 'a6': 0.55, 'b4': 4.5, 'c2': 3.1, 'c4': 3.1, 'd2': 0.5, 'd5': 5.0, 'e3': 3.1, 'f1': 5.1, 'g4': 6.1, 'h6': 3.1, 'h9': 0.7, 'h10': 3.4}
n = lambda w: re.sub(r'[^a-z0-9]', '', w.lower().replace('\u2019', ''))
prov, pieces = [], []
for b in beats:
    if b['id'] in W:
        w, dur = W[b['id']]['w'], W[b['id']]['dur']
    else:
        prov.append(b['id']); s = b['vo'].split(); t = 0.1; w = []
        for x in s:
            d = 0.11 + 0.052 * len(x); w.append([x, t, t + d]); t += d + (0.42 if x[-1] in '.?!' else 0.12 if x[-1] == ',' else 0)
        dur = t + 0.1
    if b['id'] == 'b4':  # the reel resolves in silence after 'battlefield.'
        k = next(i for i, x in enumerate(w) if n(x[0]) == 'battlefield') + 1
        c1, c2 = min(w[k - 1][2] + 0.18, w[k][1] - 0.02), max(w[k][1] - 0.12, w[k - 1][2] + 0.1)
        pieces += [dict(id='b4', wav='b4', sec=b['sec'], a=0.0, z=c1, w=w[:k]), dict(id='b4b', wav='b4', sec=b['sec'], a=c2, z=dur, w=w[k:])]
    else:
        pieces.append(dict(id=b['id'], wav=b['id'], sec=b['sec'], a=0.0, z=dur, w=w))
t, sec, chapters = LEAD, None, []
for i, p in enumerate(pieces):
    if p['sec'] != sec:
        if i: t += CH_GAP - GAP if p['id'] != 'b1' else 0
        chapters.append((p['sec'], i)); sec = p['sec']
    p['t0'] = t; p['t1'] = t + p['z'] - p['a']
    t = p['t1'] + max(GAP, PAUSE.get(p['id'], 0))
    if p['id'] == 'a6':
        intro = round(t * FPS); t = intro / FPS + INTRO + 0.35
B = {p['id']: p for p in pieces}


def find(p, phrase):
    ws = [n(x[0]) for x in p['w']]; q = [n(x) for x in phrase.split()]
    for i in range(len(ws) - len(q) + 1):
        if all(ws[i + j].startswith(q[j]) if j == len(q) - 1 else ws[i + j] == q[j] for j in range(len(q))):
            return i, i + len(q) - 1
    raise SystemExit(f"phrase not in {p['id']}: {phrase}")


def at(spec, beat, t0=None, cues=None):
    """-> global seconds"""
    off = 0
    if isinstance(spec, (list, tuple)): spec, off = spec
    if spec is None: return B[beat]['t0'] + off
    if isinstance(spec, (int, float)): return (t0 if t0 is not None else B[beat]['t0']) + spec + off
    if cues and spec in cues: return cues[spec] + off
    if '|' in spec: beat, spec = spec.split('|')
    p = B[beat]
    if spec in ('$end', '$cut'): return p['t1'] + off
    end = spec.startswith('>'); i, j = find(p, spec.lstrip('>'))
    return p['t0'] - p['a'] + (p['w'][j][2] if end else p['w'][i][1]) + off


F = lambda s: max(0, round(s * FPS))
shots = []
for k, s in enumerate(SHOTS):
    t0 = at(s['start'], s['beat'])
    if s['start'] is None: t0 -= 0.10  # the picture leads the word by a hair
    shots.append(dict(k=k, beat=s['beat'], f0=F(t0), t0=t0, s=s))
first_b = next(x for x in shots if x['beat'].startswith('b'))
shots[0]['f0'] = 0; first_b['f0'] = intro + round(INTRO * FPS); first_b['t0'] = first_b['f0'] / FPS
last = B['h10']['t1'] + 3.25
total = F(last + END)
ends = [x['f0'] for x in shots[1:]] + [F(last)]
out, sfx = [], []
for x, f1 in zip(shots, ends):
    s = x['s']
    if x is shots[shots.index(first_b) - 1]: f1 = intro
    assert f1 - x['f0'] >= 20, f"shot {x['k']} {s['beat']} {s['what']} is {f1 - x['f0']} frames"
    G = {}
    for c, v in s['cues'].items(): G[c] = at(v, s['beat'], x['t0'])
    rel = {c: round(v * FPS) - x['f0'] for c, v in G.items()}
    ov = []
    for kind, o in s['over']:
        o = dict(o)
        for key in ('at', 'out'):
            if key in o: o[key] = round(at(o[key], s['beat'], x['t0'], G) * FPS) - x['f0']
        ov.append([kind, o])
    for name, c in s['sfx']: sfx.append([name, round(at(c, s['beat'], x['t0'], G), 3)])
    d = (f1 - x['f0']) / FPS
    feet = [s['props']] if s['what'] == 'foot' else ([s['props']['foot']] if 'foot' in s['props'] else [])
    uses = [dict(id=q['x'], **{'from': q.get('from', s['props'].get('from', 0))}, dur=round(d * q.get('rate', 1), 3)) for q in feet if s['what'] != 'loop']
    out.append(dict(beat=s['beat'], f0=x['f0'], f1=f1, what=s['what'], props=s['props'], cues=rel, over=ov, uses=uses, **({'chapter': s['chapter']} if s['chapter'] else {})))
dx = out[-1]; door = dict(dx['props']['foot']); door['from'] = round(door['from'] + (dx['f1'] - dx['f0']) / FPS, 3); door['z0'] = door['z1']; 
out.append(dict(beat='h10', f0=F(last), f1=total, what='end', props=dict(foot=door), cues={}, over=[], uses=[dict(id=door['x'], **{'from': door['from']}, dur=END)]))
for p in pieces:
    p['f0'] = F(p['t0'])
titles = {'a': 'The missing hit', 'b': 'A slot machine builds an army', 'c': 'Count the hits', 'd': 'Which way should it turn?', 'e': 'The first jump', 'f': 'An island in eight pixels', 'g': 'I built one, too', 'h': 'Would you open the door?'}
chap = []
for s, i in chapters:
    q = pieces[i]['id'][0]; f = 0 if q == 'a' else next(o['f0'] for o in out if o['beat'].startswith(q))
    chap.append(dict(title=titles[q], frame=f, t=round(f / FPS, 2)))
tl = dict(provisional=prov, fps=FPS, total=round(total / FPS, 4), total_frames=total, intro=intro, end=F(last), chapters=chap,
          vo=[dict(id=p['id'], wav=p['wav'], f0=p['f0'], a=round(p['a'], 3), z=round(p['z'], 3), t0=round(p['t0'], 3), t1=round(p['t1'], 3)) for p in pieces],
          beats=[dict(id=p['id'], shots=[{'uses': o['uses']} for o in out if o['beat'] == p['id'] and o['uses']]) for p in pieces], shots=out, sfx=sorted(sfx, key=lambda z: z[1]))
json.dump(tl, open(os.path.join(P, 'timeline.json'), 'w'), ensure_ascii=False, indent=0)
cap = [[x[0], round(p['t0'] - p['a'] + x[1], 3), round(p['t0'] - p['a'] + x[2], 3)] for p in pieces for x in p['w']]
json.dump(cap, open(os.path.join(R, 'scripts/vibecoding/caption-words.json'), 'w'), ensure_ascii=False)
foot = sum(o['f1'] - o['f0'] for o in out if o['uses']) / FPS
print(f"total {int(tl['total'] // 60)}:{tl['total'] % 60:05.2f}  shots {len(out)}  footage on screen {foot:.0f} s  provisional {len(prov)}")
