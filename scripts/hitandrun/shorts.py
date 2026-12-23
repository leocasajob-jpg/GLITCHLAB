"""Timeline + word captions for the three Hit & Run Shorts (1080x1920, 60 fps).
  /opt/tts2/venv/bin/python -I scripts/hitandrun/shorts.py
Reads src/productions/hitandrun/shorts/beats.json and vo-timing.json (narrate.py output) and writes
src/productions/hitandrun/shorts/shorts.gen.json: per Short, each line's start/length and word captions.
Word times come from faster-whisper on each line's wav; the caption text keeps the script's on-screen spelling
(2026, not 'twenty twenty-six'): script words are aligned to the recognised words, and spoken expansions share
the span of the words they replaced."""
import difflib
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = os.path.join(ROOT, 'src/productions/hitandrun/shorts')
VO = os.path.join(ROOT, 'public/hitandrun/shorts/vo')
LEAD, GAP, TAIL = 0.35, 0.28, 2.6  # silence before the first line, between lines, end card after the last

SHORTS = {'s1': ['s1a', 's1b', 's1c', 's1d', 's1e'], 's2': ['s2a', 's2b', 's2c', 's2d'], 's3': ['s3a', 's3b', 's3c', 's3d']}


def norm(w):
    return re.sub(r'[^a-z0-9]', '', w.lower())


def align(script, heard):
    """script: words as written; heard: (word, start, end). Returns (word, start, end) for every script word."""
    a = [norm(w) for w in script]
    b = [norm(w) for w, _, _ in heard]
    out = [None] * len(script)
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1):
                out[i1 + k] = (script[i1 + k], heard[j1 + k][1], heard[j1 + k][2])
        elif op == 'replace':
            s, e = heard[j1][1], heard[j2 - 1][2]
            ws = [len(w) + 2 for w in script[i1:i2]]
            tot, acc = sum(ws), 0
            for k, wt in enumerate(ws):
                out[i1 + k] = (script[i1 + k], s + (e - s) * acc / tot, s + (e - s) * (acc + wt) / tot)
                acc += wt
    # script words the recogniser missed: place them between their neighbours
    for i, x in enumerate(out):
        if x is None:
            prev = next((out[j][2] for j in range(i - 1, -1, -1) if out[j]), 0.0)
            nxt = next((out[j][1] for j in range(i + 1, len(out)) if out[j]), prev + 0.3)
            out[i] = (script[i], prev, max(prev + 0.05, nxt))
    return out


def main():
    from faster_whisper import WhisperModel
    m = WhisperModel('small.en', device='cpu', compute_type='int8')
    beats = {b['id']: b for b in json.load(open(os.path.join(SH, 'beats.json')))['beats']}
    timing = json.load(open(os.path.join(SH, 'vo-timing.json')))
    res = {}
    for sid, ids in SHORTS.items():
        t, lines, caps = LEAD, [], []
        for bid in ids:
            dur = timing[bid]
            segs, _ = m.transcribe(os.path.join(VO, bid + '.wav'), word_timestamps=True, vad_filter=False, language='en')
            heard = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
            for w, s, e in align(beats[bid]['vo'].split(), heard):
                caps.append({'text': (' ' if caps else '') + w, 'startMs': round((t + s) * 1000), 'endMs': round((t + e) * 1000),
                             'timestampMs': round((t + (s + e) / 2) * 1000), 'confidence': None})
            lines.append({'id': bid, 'start': round(t, 3), 'dur': dur})
            t += dur + GAP
        total = t - GAP + TAIL
        res[sid] = {'lines': lines, 'captions': caps, 'total': round(total, 3)}
        print(sid, 'lines', len(lines), 'words', len(caps), 'total s', round(total, 1))
    json.dump(res, open(os.path.join(SH, 'shorts.gen.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
