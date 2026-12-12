"""Word-timed captions (Remotion Caption[] JSON) for ShortsCaptions, without manual timing.

  captions.py <slug> <out.json> [--from S --to S]                 from timeline.json beats (vo, voAt, voDur):
                                                                   words spread over each line by length. Instant.
  captions.py --wav <narration.wav> <out.json> [--from S --to S]  exact word times with faster-whisper
                                                                   (python in /opt/tts2/venv; model small.en)
--from/--to cut the range of a Short (seconds of the film) and rebase it to 0.
Text keeps the on-screen spelling from the timeline (not the say.json pronunciation).
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))  # works under python3 -I
from common import die, load, paths


def from_timeline(slug):
    tl = load(paths(slug)['timeline'])
    fps = tl.get('fps', 60)
    out = []
    for b in tl['beats']:
        if not b.get('vo') or b.get('voAt') is None:
            continue
        words = b['vo'].split()
        t0, dur = b['voAt'] / fps, b['voDur'] / fps
        weights = [len(w) + 2 for w in words]
        tot, acc = sum(weights), 0
        for w, k in zip(words, weights):
            s = t0 + dur * acc / tot
            acc += k
            out.append((w, s, t0 + dur * acc / tot))
    return out


def from_wav(wav):
    from faster_whisper import WhisperModel
    m = WhisperModel('small.en', device='cpu', compute_type='int8')
    segs, _ = m.transcribe(wav, word_timestamps=True, vad_filter=True)
    return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]


def main(a):
    if len(a) < 2:
        die(__doc__)
    words = from_wav(a[1]) if a[0] == '--wav' else from_timeline(a[0])
    out = Path(a[2] if a[0] == '--wav' else a[1])
    lo = float(a[a.index('--from') + 1]) if '--from' in a else 0
    hi = float(a[a.index('--to') + 1]) if '--to' in a else 1e9
    caps = [{'text': (' ' if i else '') + w, 'startMs': round((s - lo) * 1000), 'endMs': round((e - lo) * 1000), 'timestampMs': round(((s + e) / 2 - lo) * 1000), 'confidence': None}
            for i, (w, s, e) in enumerate(x for x in words if lo <= x[1] < hi)]
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(caps, ensure_ascii=False))
    print(f'[captions] {len(caps)} words -> {out}')


if __name__ == '__main__':
    main(sys.argv[1:])
