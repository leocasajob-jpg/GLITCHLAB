"""Shorts timeline, subtitle cues and SRT files from the real sentence WAVs.
Usage: python build_shorts_timeline.py <vo_dir>
Writes ../shorts/timeline.json, ../shorts/srt/<id>-<slug>.srt and
public/productions/apocalypse/shorts/<id>/narration_raw.wav (24 kHz).
Cues: at most 2 lines (<= 26 chars each); boundaries inside a sentence are placed by character
share and snapped to the nearest real pause in that sentence's audio."""
import json, os, sys
import numpy as np, soundfile as sf

FPS = 30
LEAD = 6          # frames before the first word: the Short opens on the voice
GAP = 8           # frames between sentences
TAIL = 54         # frames after the last word (end card)
MAXC = 26 * 2     # characters per cue (two lines)
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.abspath(os.path.join(here, '../../../..'))
vo = sys.argv[1]
script = json.load(open(os.path.join(here, '../shorts/script.json')))
os.makedirs(os.path.join(here, '../shorts/srt'), exist_ok=True)


def chunks(text):
    """Fewest cues that fit, balanced in length, preferring breaks after punctuation."""
    from itertools import combinations
    words = text.split()
    L = lambda ws: len(' '.join(ws))
    n = 1
    while True:
        best = None
        for cut in combinations(range(1, len(words)), n - 1):
            idx = (0,) + cut + (len(words),)
            parts = [words[idx[k]:idx[k + 1]] for k in range(n)]
            if any(L(p) > MAXC for p in parts):
                continue
            avg = L(words) / n
            cost = sum((L(p) - avg) ** 2 for p in parts) - sum(400 for p in parts[:-1] if p[-1][-1] in ',.:;?')
            cost += sum(900 for p in parts if len(p) < 3)
            if best is None or cost < best[0]:
                best = (cost, parts)
        if best:
            return [' '.join(p) for p in best[1]]
        n += 1


def wrap2(t, w=26):
    """Balanced two-line wrap (subtitle display and SRT)."""
    if len(t) <= w:
        return t
    ws = t.split()
    best = min(range(1, len(ws)), key=lambda k: abs(len(' '.join(ws[:k])) - len(' '.join(ws[k:]))))
    return ' '.join(ws[:best]) + '\n' + ' '.join(ws[best:])


def pauses(a, sr):
    """Midpoints (s) of pauses >= 70 ms inside a sentence."""
    win = int(0.01 * sr)
    e = np.sqrt(np.convolve(a ** 2, np.ones(win) / win, 'same'))
    quiet = e < max(1e-4, 0.06 * np.percentile(e, 95))
    res, i = [], 0
    n = len(quiet)
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if (j - i) / sr >= 0.07 and i > 0 and j < n:
                res.append((i + j) / 2 / sr)
            i = j
        else:
            i += 1
    return res


def srt_tc(f):
    ms = round(f / FPS * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


TL = {'fps': FPS, 'shorts': []}
for s in script:
    t = LEAD
    sents, cues, audio = [], [], []
    sr = 24000
    for i, text in enumerate(s['sentences']):
        a, sr = sf.read(f"{vo}/{s['id']}_{i:02d}.wav")
        d = round(len(a) / sr * FPS)
        sents.append({'at': t, 'dur': d, 'text': text})
        # cue boundaries
        parts = chunks(text)
        tot = sum(len(p) for p in parts)
        ps = pauses(a, sr)
        acc, bounds = 0, [0.0]
        for p in parts[:-1]:
            acc += len(p)
            x = acc / tot * len(a) / sr
            near = [q for q in ps if abs(q - x) < 0.4]
            bounds.append(min(near, key=lambda q: abs(q - x)) if near else x)
        bounds.append(len(a) / sr)
        for k, p in enumerate(parts):
            st = t + round(bounds[k] * FPS)
            en = t + round(bounds[k + 1] * FPS) if k < len(parts) - 1 else t + d + GAP - 1
            cues.append({'start': st, 'end': en, 'text': wrap2(p), 's': i})
        audio.append((t, a))
        t += d + GAP
    total = t - GAP + TAIL
    TL['shorts'].append({'id': s['id'], 'slug': s['slug'], 'title': s['title'], 'total': total, 'sentences': sents, 'cues': cues})
    # narration track
    buf = np.zeros(int(total / FPS * sr) + sr)
    for st, a in audio:
        i0 = int(st / FPS * sr); buf[i0:i0 + len(a)] += a
    od = os.path.join(root, 'public/productions/apocalypse/shorts', s['id'])
    os.makedirs(od, exist_ok=True)
    sf.write(f'{od}/narration_raw.wav', buf[: int(total / FPS * sr)], sr)
    # SRT
    with open(os.path.join(here, f"../shorts/srt/{s['id']}-{s['slug']}.srt"), 'w') as fh:
        for n, c in enumerate(cues, 1):
            fh.write(f"{n}\n{srt_tc(c['start'])} --> {srt_tc(c['end'])}\n{c['text']}\n\n")
    print(s['id'], f"{total / FPS:.1f}s", len(cues), 'cues', 'max cue chars', max(len(l) for c in cues for l in c['text'].split(chr(10))), 'chars/line')
json.dump(TL, open(os.path.join(here, '../shorts/timeline.json'), 'w'), indent=1)
