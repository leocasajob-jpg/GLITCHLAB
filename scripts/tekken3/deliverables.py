"""Build the text/audio deliverables for "Tekken 3 on PS1 Shouldn't Have Worked".

Reads src/productions/tekken3-ps1/timeline.json (frame-exact edit) and writes:
  exports/tekken3-ps1/SCRIPT.md        full narration script with timecodes and chapters
  exports/tekken3-ps1/tekken3-ps1.srt  English captions (sidecar, not burned in)
  exports/tekken3-ps1/CHAPTERS.txt     YouTube chapter list
  exports/tekken3-ps1/SHORTS.md        5 Shorts cut points (timecodes only)
  out/tekken3-ps1/narration.wav        VO-only stem, placed on the final timeline (48 kHz)

Run: /opt/tts/venv/bin/python -I scripts/tekken3/deliverables.py
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
PROD = ROOT / 'src/productions/tekken3-ps1'
EXP = ROOT / 'exports/tekken3-ps1'
OUT = ROOT / 'out/tekken3-ps1'
EXP.mkdir(parents=True, exist_ok=True)
OUT.mkdir(parents=True, exist_ok=True)

tl = json.loads((PROD / 'timeline.json').read_text())
FPS = tl['fps']
beats = tl['beats']
titles = {c['ch']: c['title'] for c in tl['chapters']}
ch_from = {c['ch']: c['from'] for c in tl['chapters']}


def tc(frames: float, srt=False) -> str:
    s = frames / FPS
    h, rem = divmod(s, 3600)
    m, sec = divmod(rem, 60)
    if srt:
        ms = int(round((sec - int(sec)) * 1000))
        sec_i = int(sec)
        if ms == 1000:
            ms, sec_i = 0, sec_i + 1
        return f'{int(h):02d}:{int(m):02d}:{sec_i:02d},{ms:03d}'
    return f'{int(m)}:{int(sec):02d}'


# ---------- SCRIPT.md ----------
words = 0
lines = ['# Tekken 3 on PS1 Shouldn\'t Have Worked: narration script', '',
         f'Final cut length {tc(tl["total"])} ({tl["total"] / FPS:.1f} s, {tl["total"]} frames @ {FPS} fps). '
         'Timecodes are where each line starts in the master. Shot notes in brackets.', '']
cur = None
for b in beats:
    if b['ch'] != cur:
        cur = b['ch']
        lines += ['', f'## Chapter {cur}: {titles[cur] or "Cold open"}  ({tc(ch_from[cur])})', '']
    if not b['vo']:
        shots = ', '.join(s.get('id') or s['k'] for s in b['shots'])
        lines.append(f'- `{tc(b["from"])}` *[breath: {shots}]*')
        continue
    words += len(b['vo'].split())
    shots = ', '.join((s.get('id') or s.get('scene') or s['k']) for s in b['shots'])
    lines.append(f'- `{tc(b["from"] + b["voAt"])}` {b["vo"]}  *[{shots}]*')
lines += ['', f'Narration word count: {words}.']
(EXP / 'SCRIPT.md').write_text('\n'.join(lines) + '\n')

# ---------- SRT ----------
def chunks(text: str, limit=84):
    """Sentence-first cues; long sentences split into balanced parts, preferring a comma."""
    out = []
    for sent in re.split(r'(?<=[.!?])\s+', text.strip()):
        parts = int(np.ceil(len(sent) / limit))
        while parts > 1:
            target = len(sent) / parts
            spaces = [m.start() for m in re.finditer(' ', sent)]
            cut = min(spaces, key=lambda i: abs(i - target) - (12 if sent[i - 1] in ',;:' else 0))
            out.append(sent[:cut])
            sent = sent[cut + 1:]
            parts -= 1
        out.append(sent)
    return out


def wrap2(s: str, w=42):
    if len(s) <= w:
        return s
    mid = len(s) // 2
    left, right = s.rfind(' ', 0, mid + 6), s.find(' ', mid - 6)
    cut = left if (mid - left) <= (right - mid if right > 0 else 99) else right
    return s[:cut] + '\n' + s[cut + 1:]


srt, n = [], 0
for b in beats:
    if not b['vo']:
        continue
    start = b['from'] + b['voAt']
    dur = b['voDur']
    cs = chunks(b['vo'])
    total_chars = sum(len(c) for c in cs)
    t0 = start
    for c in cs:
        d = dur * len(c) / total_chars
        n += 1
        srt.append(f'{n}\n{tc(t0, True)} --> {tc(t0 + d - 2, True)}\n{wrap2(c)}\n')
        t0 += d
(EXP / 'tekken3-ps1.srt').write_text('\n'.join(srt))

# ---------- chapters ----------
ch_lines = [f'{tc(ch_from[c])} {titles[c] or "Cold open: the impossible port"}' for c in sorted(ch_from)]
(EXP / 'CHAPTERS.txt').write_text('\n'.join(ch_lines) + '\n')

# ---------- narration stem ----------
SR = 48000
total = int(np.ceil(tl['total'] / FPS * SR))
mix = np.zeros(total, dtype=np.float64)
for b in beats:
    if not b['vo']:
        continue
    data, sr = sf.read(ROOT / f'public/tekken3/vo/{b["id"]}.wav', dtype='float64', always_2d=True)
    assert sr == SR, (b['id'], sr)
    mono = data.mean(axis=1)
    at = int(round((b['from'] + b['voAt']) / FPS * SR))
    end = min(total, at + len(mono))
    mix[at:end] += mono[: end - at]
sf.write(OUT / 'narration.wav', mix.astype(np.float32), SR, subtype='PCM_24')

# ---------- shorts ----------
def find(bid):
    return next(b for b in beats if b['id'] == bid)


SHORTS = [
    ('Compressed to 8-15%', 'b21', 'b23', 'Harada quote card + compression reconstruction; reframe on the meter.'),
    ('The background trick', 'b17', 'b19a', 'Arena flatten/orbit reveal + PS1 backdrop (needs G10/G11).'),
    ('What Namco refused to cut', 'b25', 'b33b', 'Eddy, Hwoarang, Jin, King, sidestep: almost all gameplay (G14-G20).'),
    ('"Tekken Ball was my fault"', 'b41', 'b43', 'Harada anecdote + Tekken Ball (needs G24).'),
    ('More than the arcade', 'b35', 'b40a', 'Tekken Force, Gon, Dr. B, endings, Practice Mode (G08, G23-G28).'),
]
sh = ['# Shorts plan (not cut yet)', '',
      'Five vertical Shorts can be lifted from the master without new narration. Each range starts and ends on a beat boundary,',
      'so VO and music cut cleanly. Re-frame to 9:16 (gameplay centred, captions from the SRT range).', '',
      '| # | Working title | In | Out | Length | Notes |', '|---|---|---|---|---|---|']
for i, (title, a, z, note) in enumerate(SHORTS, 1):
    try:
        A, Z = find(a), find(z)
    except StopIteration:
        print('missing beat', a, z, file=sys.stderr)
        continue
    st, en = A['from'], Z['from'] + Z['dur']
    sh.append(f'| {i} | {title} | {tc(st)} | {tc(en)} | {(en - st) / FPS:.0f} s | {note} |')
(EXP / 'SHORTS.md').write_text('\n'.join(sh) + '\n')
print('words', words, 'cues', n, 'stem s', total / SR)
