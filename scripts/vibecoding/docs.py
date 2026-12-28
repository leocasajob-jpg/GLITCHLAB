"""Deliverable texts from the real timeline: English SRT, YouTube package, per-scene materials register, transcript.
  python3 -I scripts/vibecoding/docs.py   -> exports/vibecoding/"""
import json, os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(R, 'src/productions/vibecoding'); X = os.path.join(R, 'exports/vibecoding')
tl = json.load(open(os.path.join(P, 'timeline.json'))); beats = json.load(open(os.path.join(P, 'beats.json')))['beats']
words = json.load(open(os.path.join(R, 'scripts/vibecoding/caption-words.json')))
vo = {b['id']: b['vo'] for b in beats}
def tc(t, s=','): ms = max(0, round(t * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d}{s}{ms % 1000:03d}"
def mm(t): return f"{int(t) // 60:02d}:{int(t) % 60:02d}"
# --- SRT: at most two lines of 42, 6.5 s, broken at sentences, commas and silences
cues, cur = [], []
def flush():
    global cur
    if cur: cues.append(cur); cur = []
for w in words:
    if cur:
        txt = ' '.join(x[0] for x in cur + [w]); gap = w[1] - cur[-1][2]; end = cur[-1][0][-1]
        if len(txt) > 80 or w[2] - cur[0][1] > 6.5 or gap > 0.7 or (end in '.?!' and len(' '.join(x[0] for x in cur)) > 24) or (end in ',' and len(txt) > 62): flush()
    cur.append(w)
flush()
i = 0  # join orphans of one or two words when they fit
while i < len(cues) - 1:
    if len(cues[i]) <= 2 and cues[i][-1][0][-1] not in '.?!' and cues[i + 1][0][1] - cues[i][-1][2] < 0.5 and len(' '.join(x[0] for x in cues[i] + cues[i + 1])) <= 84: cues[i:i + 2] = [cues[i] + cues[i + 1]]
    else: i += 1
def wrap(t):
    if len(t) <= 42: return t
    ws = t.split(); best = min(range(1, len(ws)), key=lambda k: abs(len(' '.join(ws[:k])) - len(' '.join(ws[k:]))) + (0 if len(' '.join(ws[:k])) <= 44 and len(' '.join(ws[k:])) <= 44 else 100))
    return ' '.join(ws[:best]) + '\n' + ' '.join(ws[best:])
srt = []
for k, c in enumerate(cues):
    a, z = c[0][1], c[-1][2] + 0.25
    nxt = cues[k + 1][0][1] if k + 1 < len(cues) else z + 9
    z = min(max(z, a + 1.0), nxt - 0.04)
    srt.append(f"{k + 1}\n{tc(a)} --> {tc(z)}\n{wrap(' '.join(x[0] for x in c))}\n")
open(os.path.join(X, 'vibecoding-en.srt'), 'w').write('\n'.join(srt))
assert ' '.join(w[0] for w in words).split() == ' '.join(b['vo'] for b in beats).split(), 'captions differ from the script'
# --- transcript
open(os.path.join(X, 'TRANSCRIPT.txt'), 'w').write('\n\n'.join(f"[{c['title']}]\n" + ' '.join(b['vo'] for b in beats if b['id'][0] == 'abcdefgh'[i]) for i, c in enumerate(tl['chapters'])) + '\n')
# --- YouTube
SRC = """Optima Arch, "I still can't code, but after 8 months, the Steam demo is finally live" (r/aigamedev): https://www.reddit.com/r/aigamedev/comments/1usuhxn/i_still_cant_code_but_after_8_months_the_steam/
Slotbound on Steam: https://store.steampowered.com/app/4459590/Slotbound/
Slotbound, Hotfix 1.0.4 (1): https://store.steampowered.com/news/app/4459590/view/683019904491716727
Simon Willison on vibe coding (quotes Andrej Karpathy, February 2025): https://simonwillison.net/2025/Mar/19/vibe-coding/
Casmo, Spaceshooter 3 dev log: https://itch.io/devlog/1572443/spaceshooter-3-a-dev-log-v10.amp
Casmo, Spaceshooter 3: https://casmo.itch.io/spaceshooter-3
LaddasOriginal, A Última Chama: https://laddasoriginal.itch.io/a-ultima-chama
Benj Edwards, BX3D: https://bxfoundry.com/bx3d/
Benj Edwards, prototype video: https://www.youtube.com/watch?v=HczLiEqeNEo
GLITCHLAB, 1,100 hours in The Binding of Isaac: https://www.youtube.com/watch?v=IF12dwigryY"""
chap = '\n'.join(f"{mm(c['t'])} {c['title']}" for c in tl['chapters'])
desc = f"""You buy an extra attack. The extra hit is there. So why are you hitting about as often as before?

I went looking for the people making games with Claude, ChatGPT and Codex: a slot machine that builds an army, a homing bullet that has to pick a side, a first platformer, an island running on an original Nintendo. And my own roguelike, which I finished, and which left me with a question I still can't shake.

Would you open the door? Tell me in the comments.

CHAPTERS
{chap}

SOURCES
{SRC}

CREDITS
Slotbound © Optima Arch. Official Steam trailer and screenshots, short muted excerpts for commentary.
The roguelike in "I built one, too" is my own game, made with Claude, recorded in a test session.
Spaceshooter 3 by Casmo. A Última Chama by LaddasOriginal. BX3D by Benj Edwards.
Scenes marked "diagram" or "illustration" are original artwork, not game footage.
Narration: synthetic voice. No music in this episode."""
open(os.path.join(X, 'YOUTUBE_DESCRIPTION.md'), 'w').write(desc + '\n')
open(os.path.join(X, 'YOUTUBE_PACKAGE.md'), 'w').write(f"""# YouTube package (not published)

**Title:** If AI Writes the Code, Who Makes the Game Fun?

**Length:** {mm(tl['total'])} · **Subtitles:** `vibecoding-en.srt` (English)

**Tags:** vibe coding, Claude, Claude Code, ChatGPT, Codex, game design, indie games, Slotbound, Spaceshooter 3, BX3D, NES, roguelike, The Binding of Isaac, game development, AI coding

**End screen:** the last {tl['total'] - tl['end'] / 60:.0f} s ({mm(tl['end'] / 60)} onwards) leave the box at top right free for a video element.

**Altered or synthetic content:** the narration is a synthetic voice; no synthetic gameplay is used.

## Description
{desc}
""")
# --- materials register
KIND = {'foot': 'FOOTAGE', 'still': 'OFFICIAL STILL', 'end': 'FOOTAGE (end screen)', 'door': 'FOOTAGE + TEXT', 'question': 'FOOTAGE + TEXT', 'karpathy': 'TEXT', 'patch': 'TEXT (official patch notes, verbatim)', 'marks': 'EDITORIAL TEXT', 'tools': 'TEXT', 'months': 'TEXT', 'loop': 'ILLUSTRATION + FOOTAGE'}
clips = {c['id']: c for c in json.load(open(os.path.join(R, 'scripts/vibecoding/clips.json')))['clips']}
def where(c):
    if c.startswith('sb-'): return 'Slotbound official Steam trailer'
    return "Cripta di Cera, the creator's own build"
SRCS = {'a': 'F03 patch notes (behaviour)', 'b': 'F01, F02, F05', 'c': 'F03', 'd': 'F06, F07', 'e': 'F08', 'f': 'F09, F10', 'g': "creator's own game", 'h': "host's own experience; design concept"}
rows, sums = [], {}
for s in tl['shots']:
    d = (s['f1'] - s['f0']) / 60; k = KIND.get(s['what'], 'ORIGINAL DIAGRAM'); q = s['beat'][0]
    ids = [u['id'] for u in s['uses']] + ([s['props']['foot']['x']] if s['what'] == 'loop' else [])
    if s['what'] == 'still': det = 'Slotbound official Steam screenshot ' + s['props']['src'].split('-')[-1][:-4]
    elif ids: det = '; '.join(f"{where(i)}: {clips[i]['what'] if i in clips else i}" for i in ids)
    else: det = s['what']
    rows.append(f"| {mm(s['f0'] / 60)}–{mm(s['f1'] / 60)} | {s['beat']} | {k} | {det} | {SRCS[q]} |")
    a = sums.setdefault(q, [0, 0]); a[0] += d; a[1] += d if ids or s['what'] == 'still' else 0
ch = '\n'.join(f"| {c['title']} | {mm(c['t'])} | {sums['abcdefgh'[i]][1]:.0f} s of {sums['abcdefgh'[i]][0]:.0f} s |" for i, c in enumerate(tl['chapters']))
def span(q): z = [s for s in tl['shots'] if s['beat'][0] == q]; return f"{mm(z[0]['f0'] / 60)}–{mm(z[-1]['f1'] / 60)}"
open(os.path.join(X, 'MATERIALS.md'), 'w').write(f"""# Materials register, scene by scene

"F01".."F11" are the numbered sources of the brief. F01, F05, F06, F07, F08 and F09/F10 could not be opened from this environment
(network policy). They carry the note **"External editorial verification supplied by GLITCHLAB"** (document of 28 December 2026).
F02 and F03/F04 (Steam) were read directly on 2026-12-28.

| chapter | starts | authentic pictures on screen |
|---|---|---|
{ch}

## Chapters that are fully illustrated (replace here when footage is available)
| time | subject | what would replace the diagrams | why it is missing |
|---|---|---|---|
| {span('d')} | Spaceshooter 3 (Casmo) | capture of the browser build, homing shots and the v0.4.0 upgrade screen | itch.io is blocked here and the repository was not added to the session |
| {span('e')} | A Última Chama (LaddasOriginal) | capture of the browser demo: first gap, a fall, the checkpoint | itch.io is blocked here |
| {span('f')} | BX3D / Oblo at River Fork (Benj Edwards) | author's clips `river-fork_720p.mp4` (0:38), `river-fork-xyz_720p.mp4`, with permission | bxfoundry.com is blocked here; the material is a reference, not a reuse licence |

## Rights notes
- **Slotbound**: official promotional trailer and screenshots from the Steam page, muted, short and credited on screen, for commentary. The page states no explicit reuse licence: a short permission request to Optima Arch before publishing is advisable.
- **Cripta di Cera**: the channel owner's own game. Recorded from the current build with an empty test save (the real save was never opened). The session was driven by a script; some rooms, items and boss health were prepared so the shot would show what the line describes. Every frame is the real game running at 60 fps. The interface is in Italian.
- No other game is shown as the creator's. The Binding of Isaac appears only as editorial text. No NES picture is shown: the island is an original geometric drawing.
- No music. Hits, ticks and whooshes are original synthesis (`scripts/vibecoding/sfx.py`). Only the official intro carries its own sound.
- Narration: Chatterbox (MIT) with the channel's synthetic reference voice.

## Scenes
| time | line | type | picture | source |
|---|---|---|---|---|
""" + '\n'.join(rows) + '\n')
short = [k + 1 for k, c in enumerate(cues) if max(len(l) for l in wrap(' '.join(x[0] for x in c)).split('\n')) > 46]
print(f"{len(cues)} subtitles, over-long {short}; {len(rows)} scenes; footage+stills {sum(v[1] for v in sums.values()):.0f} s")
