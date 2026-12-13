"""Build src/productions/bioshock/timeline.json from beats.json + vo-timing.json (seconds, exact VO lengths).
The voice is never stretched: the edit is timed around it. Run after every narration change.
  python3 -I scripts/bioshock/timeline.py"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'src/productions/bioshock')
beats = json.load(open(os.path.join(P, 'beats.json')))['beats']
vo = json.load(open(os.path.join(P, 'vo-timing.json')))
# Lines not yet voiced get a provisional length from the measured speaking rate (flagged; never used for the master).
_done = [b for b in beats if b['id'] in vo]
_rate = sum(len(b['vo'].split()) for b in _done) / max(1e-6, sum(vo[b['id']] for b in _done)) if _done else 2.5
MISSING = [b['id'] for b in beats if b['id'] not in vo]
for b in beats:
    vo.setdefault(b['id'], round(len(b['vo'].split()) / _rate, 3))
FPS = 60
OPEN_PRE = 2.4          # cold-open hit montage before the first word
GAP = 0.38              # breath between lines
CARD = 2.4              # chapter card + game sound before a section's first line
INTRO = 3.5             # GLITCHLAB intro (existing channel ident)
OUTRO = 18.0            # GLITCHLAB end screen
EXTRA = {'c03': 0.25, 'p02': 0.3, 'p05': 2.4, 'p07': 1.7, 'f01': 0.2, 'f06': 0.4, 'f09': 1.3, 'f11': 0.6, 'd05': 0.3,
         'd07': 0.5, 'd08': 1.0, 's03': 0.4, 's04': 0.5, 's05': 0.8, 'n01': 0.6, 'n05': 0.3, 'n06': 0.6, 'n07': 0.4,
         'e01': 0.3, 'e04': 1.0}
TITLES = {'paradise': ('I', 'A Paradise Beneath the Ocean'), 'fall': ('II', 'The Fall of Rapture'),
          'design': ('III', 'Why BioShock Changed Gaming'), 'franchise': ('IV', 'The Franchise That Never Disappeared'),
          'news': ('V', 'BioShock Is Finally Back'), 'end': ('VI', 'Can It Strike Twice?')}
q = lambda s: round(round(s * FPS) / FPS, 4)
t, out_beats, sections, prev_sec, intro = OPEN_PRE, [], [], 'open', None
for b in beats:
    if b['sec'] != prev_sec:
        if prev_sec == 'open':
            intro = {'start': q(t + 0.3), 'dur': INTRO}; t += 0.3 + INTRO
        num, title = TITLES[b['sec']]
        sections.append({'id': b['sec'], 'num': num, 'title': title, 'start': q(t)}); t += CARD
        prev_sec = b['sec']
    d = vo[b['id']]
    out_beats.append({'id': b['id'], 'sec': b['sec'], 'start': q(t), 'dur': round(d, 3), 'end': q(t + d)})
    t += d + GAP + EXTRA.get(b['id'], 0)
for i, s in enumerate(sections):
    s['end'] = sections[i + 1]['start'] if i + 1 < len(sections) else q(t)
outro = {'start': q(t + 0.4), 'dur': OUTRO}
total = q(outro['start'] + OUTRO)
# visual span of each beat: from its start to the next beat start (or section/outro boundary)
bounds = sorted([b['start'] for b in out_beats[1:]] + [s['start'] for s in sections] + [intro['start'], outro['start']])
for b in out_beats:
    b['vis_end'] = min(x for x in bounds if x > b['start'])
for s in sections:
    s['card_end'] = q(s['start'] + CARD)
json.dump({'provisional': MISSING, 'fps': FPS, 'total': total, 'total_frames': round(total * FPS), 'open_pre': OPEN_PRE, 'intro': intro, 'outro': outro, 'sections': sections,
           'beats': out_beats}, open(os.path.join(P, 'timeline.json'), 'w'), indent=1)
print(f'total {total:.1f} s = {int(total // 60)}:{total % 60:04.1f}  VO {sum(vo.values()):.1f} s  beats {len(out_beats)}  provisional {len(MISSING)}')
