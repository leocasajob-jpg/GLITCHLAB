"""Shorts timing, captions and music beds, from the finished narration (no re-recording, no long-film render).
  /opt/tts2/venv/bin/python -I scripts/bioshock/shorts/build.py
Writes src/productions/bioshock/shorts/shorts-timeline.json (line times + word captions, on-screen spelling)
and public/bioshock/shorts/bed-s{1,2,3}.wav: slices of the film's original score with the film's voice ducks
flattened (the Short ducks under its own voice in Remotion)."""
import json, os, re
import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
HERE = os.path.join(ROOT, 'scripts/bioshock/shorts')
VO = os.path.join(ROOT, 'public/bioshock/shorts/vo')
beats = {b['id']: b['vo'] for b in json.load(open(os.path.join(HERE, 'beats.json')))['beats']}
timing = json.load(open(os.path.join(HERE, 'vo-timing.json')))
SHORTS = {'s1': ('r', 39.2), 's2': ('w', 231.1), 's3': ('k', 418.6)}
START, GAP = 0.08, 0.26

m = WhisperModel('base.en', device='cpu', compute_type='int8', cpu_threads=4)
out = {}
for sid, (pre, bed_from) in SHORTS.items():
    ids = sorted(i for i in beats if i.startswith(pre))
    t, lines, caps = START, [], []
    for i in ids:
        dur = timing[i]
        lines.append({'id': i, 'at': round(t, 3), 'dur': dur})
        segs, _ = m.transcribe(os.path.join(VO, f'{i}.wav'), word_timestamps=True)
        heard = [(w.start, w.end) for s in segs for w in s.words]
        words = beats[i].split()
        if len(heard) == len(words):
            times = heard
        else:  # spread the script words over the spoken span by length
            a, b = (heard[0][0], heard[-1][1]) if heard else (0.0, dur)
            wts = [len(w) + 2 for w in words]
            tot, acc, times = sum(wts), 0, []
            for k in wts:
                times.append((a + (b - a) * acc / tot, a + (b - a) * (acc + k) / tot)); acc += k
            print(f'{i}: {len(heard)} heard vs {len(words)} words, spread')
        for w, (a, b) in zip(words, times):
            caps.append({'text': (' ' if caps else '') + w, 'startMs': round((t + a) * 1000), 'endMs': round((t + b) * 1000), 'timestampMs': round((t + (a + b) / 2) * 1000), 'confidence': 1})
        t += dur + GAP
    out[sid] = {'lines': lines, 'captions': caps}
    total = t - GAP + 1.2
    # music bed
    x, sr = sf.read(os.path.join(ROOT, 'public/bioshock/audio/score.wav'), always_2d=True)
    seg = x[int(bed_from * sr): int((bed_from + total) * sr)].astype(np.float64)
    win = int(0.5 * sr)
    rms = np.array([np.sqrt(np.mean(seg[k:k + win] ** 2) + 1e-9) for k in range(0, len(seg), win)])
    target = np.median(rms[rms > np.percentile(rms, 30)])
    g = np.clip(target / rms, 10 ** (-8 / 20), 10 ** (12 / 20))
    g = np.convolve(g, np.ones(3) / 3, mode='same')
    gain = np.interp(np.arange(len(seg)), np.arange(len(g)) * win + win / 2, g)
    seg = seg * gain[:, None]
    seg *= 10 ** (-24 / 20) / np.sqrt(np.mean(seg ** 2))  # bed around -24 dBFS RMS before the mix
    fade = int(0.25 * sr); seg[:fade] *= np.linspace(0, 1, fade)[:, None]
    seg = np.clip(seg, -0.98, 0.98)
    sf.write(os.path.join(ROOT, f'public/bioshock/shorts/bed-{sid}.wav'), seg.astype(np.float32), sr, subtype='PCM_16')
    print(sid, f'{total:.1f}s', len(caps), 'words')
json.dump(out, open(os.path.join(ROOT, 'src/productions/bioshock/shorts/shorts-timeline.json'), 'w'), indent=1)
