"""Build src/productions/hitandrun/timeline.json from beats.json + vo-timing.json (exact VO lengths, never stretched).
Layout (60 fps): HOOK (h01, <= 10 s) -> official GLITCHLAB intro (3 s, <LongForm>) -> BODY.
All body times are seconds from the first frame after the intro. Run after every narration change.
  python3 -I scripts/hitandrun/timeline.py"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'src/productions/hitandrun')
S = os.path.join(ROOT, 'scripts/hitandrun')
beats = json.load(open(os.path.join(P, 'beats.json')))['beats']
vo = {}
for f in ('vo-timing.json',):
    p = os.path.join(P, f)
    if os.path.exists(p): vo.update(json.load(open(p)))
for f in ('vo-timing-a.json', 'vo-timing-b.json', 'vo-timing-c.json', 'vo-timing-d.json'):
    p = os.path.join(S, f)
    if os.path.exists(p): vo.update(json.load(open(p)))
json.dump(dict(sorted(vo.items(), key=lambda kv: [b['id'] for b in beats].index(kv[0]))), open(os.path.join(P, 'vo-timing.json'), 'w'), indent=1)
_done = [b for b in beats if b['id'] in vo]
_rate = sum(len(b['vo'].split()) for b in _done) / max(1e-6, sum(vo[b['id']] for b in _done)) if _done else 2.5
MISSING = [b['id'] for b in beats if b['id'] not in vo]
for b in beats:
    vo.setdefault(b['id'], round(len(b['vo'].split()) / _rate, 3))
FPS = 60
HOOK_PRE, HOOK_POST = 0.30, 0.22   # hook: hit before the first word, beat after the last
BODY_PRE = 0.15                     # body: narration resumes right after the intro (hard cut)
GAP = 0.36                          # breath between lines
CARD = 2.0                          # chapter card + game sound before a section's first line
OUTRO = 18.0                        # GLITCHLAB end screen (k03 call to action plays over its start)
EXTRA = {'c02': 0.3, 'd02': 0.5, 'e03': 0.6, 'f02': 0.3, 'f04': 1.0, 'g03': 0.6, 'm01': 0.4, 'm02': 1.4, 'm04': 0.6,
         'i02': 0.5, 'i03': 0.6, 'j01': 0.4, 'j02': 1.6, 'j04': 1.2, 'k01': 0.5, 'k02': 1.6}
TITLES = {'origin': ('01', 'Before the Hit', 'Road Rage, 2001'), 'design': ('02', 'GTA for Kids', 'The design'),
          'springfield': ('03', 'A Town You Could Walk Into', 'Why it worked'), 'sequel': ('04', 'The Sequel', 'What was planned'),
          'offer': ('05', 'The Offer', 'Zero dollars'), 'survival': ('06', 'It Refused to Die', 'Mods and speedruns'),
          'return': ('07', 'Springfield Is Back', 'The Game Awards 2026'), 'end': ('08', 'A Second Chance?', 'What comes next')}
q = lambda s: round(round(s * FPS) / FPS, 4)
h = beats[0]; assert h['sec'] == 'hook'
hook = {'id': h['id'], 'start': HOOK_PRE, 'dur': vo[h['id']], 'end': q(HOOK_PRE + vo[h['id']])}
hook_len = q(HOOK_PRE + vo[h['id']] + HOOK_POST)
assert hook_len <= 10.0, f'hook {hook_len:.2f} s > 10 s: shorten h01'
t, out_beats, sections, prev = BODY_PRE, [], [], 'open'
for b in beats[1:]:
    if b['sec'] != prev and b['sec'] != 'open':
        num, title, sub = TITLES[b['sec']]
        sections.append({'id': b['sec'], 'num': num, 'title': title, 'sub': sub, 'start': q(t)}); t += CARD
    prev = b['sec']
    d = vo[b['id']]
    if b['id'] == 'k03':
        outro_start = q(t)
    out_beats.append({'id': b['id'], 'sec': b['sec'], 'start': q(t), 'dur': round(d, 3), 'end': q(t + d)})
    t += d + GAP + EXTRA.get(b['id'], 0)
outro = {'start': outro_start, 'dur': OUTRO}
body = q(max(outro_start + OUTRO, t))
for i, s in enumerate(sections):
    s['end'] = sections[i + 1]['start'] if i + 1 < len(sections) else outro_start
    s['card_end'] = q(s['start'] + CARD)
bounds = sorted([b['start'] for b in out_beats[1:]] + [s['start'] for s in sections] + [outro_start])
for b in out_beats:
    nxt = [x for x in bounds if x > b['start'] + 1e-6]
    b['vis_end'] = min(nxt) if nxt else body
total = q(hook_len + 3.0 + body)
json.dump({'provisional': MISSING, 'fps': FPS, 'hook_len': hook_len, 'hook_frames': round(hook_len * FPS), 'hook': hook,
           'body_len': body, 'body_frames': round(body * FPS), 'total': total, 'outro': outro, 'sections': sections, 'beats': out_beats},
          open(os.path.join(P, 'timeline.json'), 'w'), indent=1)
print(f'total {total:.1f} s = {int(total // 60)}:{total % 60:04.1f}  hook {hook_len:.2f}s  VO {sum(vo.values()):.1f} s  provisional {len(MISSING)}')
