"""Generate the text deliverables that must stay in sync with the edit:
exports/bioshock/SCRIPT.md (final narration with film timecodes) and exports/bioshock/CLIPS.md
(every footage shot and still: film time, source file, source timecode, credit).
  python3 -I scripts/bioshock/plan_check.py --dump && python3 -I scripts/bioshock/docs.py"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'src/productions/bioshock')
OUT = os.path.join(ROOT, 'exports/bioshock')
os.makedirs(OUT, exist_ok=True)
t = json.load(open(os.path.join(P, 'timeline.json')))
beats = {b['id']: b for b in json.load(open(os.path.join(P, 'beats.json')))['beats']}
src = json.load(open(os.path.join(ROOT, 'scripts/bioshock/clips.json')))['sources']
tc = lambda s: f'{int(s // 60)}:{s % 60:05.2f}'
tcs = lambda s: f'{int(s // 3600)}:{int(s % 3600 // 60):02d}:{int(s % 60):02d}'

# ---- SCRIPT.md
words = sum(len(b['vo'].split()) for b in beats.values())
L = ['# BioShock Is Back: The Dark History of Rapture: final narration script', '',
     f'Narrator: GLITCHLAB channel voice. {words} words, {len(beats)} lines. Film length {tc(t["total"])} '
     f'(including the {t["intro"]["dur"]:.1f} s channel ident and the {t["outro"]["dur"]:.0f} s end screen).',
     'Timecodes are where each line starts in the final film. On-screen spellings; spoken forms are in scripts/bioshock/say.json.', '']
if t.get('provisional'):
    L += [f'**PROVISIONAL timings for {len(t["provisional"])} lines (not yet voiced).**', '']
titles = {s['id']: s for s in t['sections']}
cur = None
for b in t['beats']:
    if b['sec'] != cur:
        cur = b['sec']
        if cur == 'open':
            L += ['## Cold open', '']
        else:
            s = titles[cur]
            L += [f'## {s["num"]}. {s["title"]}  ({tc(s["start"])})', '']
    L += [f'**{tc(b["start"])}** {beats[b["id"]]["vo"]}', '']
open(os.path.join(OUT, 'SCRIPT.md'), 'w').write('\n'.join(L))

# ---- CLIPS.md
W = json.load(open(os.path.join(ROOT, 'out/shots.json')))
starts = {}
L = ['# Footage and image log', '',
     'Every gameplay shot in the film, in order. "Source time" is the position in the original World of Longplays video '
     '(archive.org file named in SOURCES.md / FACTS_AND_RIGHTS.md). Gameplay credit is burned in on every gameplay frame.', '',
     '| shot | film time | dur | game | longplay file | source time |', '|---|---|---|---|---|---|']
rows, longest, per_game = [], 0, {}
for n, c, a, z in W:
    s = src[c]
    rows.append((n, c, a, z, s))
# film time of each shot is not in shots.json; approximate from beat order (start of the shot's beat)
bt = {b['id']: b['start'] for b in t['beats']}
for sct in t['sections']:
    bt['card-' + sct['id']] = sct['start']
for n, c, a, z, s in rows:
    key = n.split('-')[0] if not n.startswith('card-') else n
    ft = bt.get(key, 0.0)
    d = z - a
    longest = max(longest, d)
    per_game[s['game']] = per_game.get(s['game'], 0) + d
    L.append(f'| {n} | ~{tc(ft)} | {d:.1f}s | {s["game"]} | {os.path.basename(s["download"])} | {tcs(s["excerpt"][0] + a)} |')
L += ['', f'Longest uninterrupted gameplay shot: {longest:.1f} s (World of Longplays asks for an edit at least every 60 s).', '',
      'Gameplay seconds by game: ' + ', '.join(f'{g} {v:.0f} s' for g, v in sorted(per_game.items(), key=lambda x: -x[1])), '',
      '## Official stills (2K press kit, newsroom-uk.2k.com, © 2K / Take-Two Interactive)', '']
stills = sorted({f for f in os.listdir(os.path.join(ROOT, 'public/bioshock/press'))})
for f in stills:
    kind = 'BioShock (2028) remake: official screenshot / key art' if f.startswith('remake') else 'BioShock Memento Mori: official teaser still (cinematic, not gameplay)'
    L.append(f'- `{f}`: {kind}')
open(os.path.join(OUT, 'CLIPS.md'), 'w').write('\n'.join(L) + '\n')
print(f'SCRIPT.md ({words} words), CLIPS.md ({len(rows)} shots, longest {longest:.1f}s)')

# ---- chapters into the YouTube description
yt = os.path.join(OUT, 'YOUTUBE_DESCRIPTION.md')
txt = open(yt).read()
ch = ['0:00 BioShock is back'] + [f'{int(s["start"] // 60)}:{int(s["start"] % 60):02d} {s["title"]}' for s in t['sections']]
import re
txt = re.sub(r'CHAPTERS\n(\{CHAPTERS\}|(\d+:\d\d .*\n?)+)', 'CHAPTERS\n' + '\n'.join(ch) + '\n', txt)
open(yt, 'w').write(txt)
