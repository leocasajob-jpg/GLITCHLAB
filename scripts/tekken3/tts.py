"""Generate the Tekken 3 narration with Kokoro-82M (Apache-2.0), locally, no paid API.
Usage: /opt/tts/venv/bin/python -I scripts/tekken3/tts.py [beat ids...]
Writes public/tekken3/vo/<id>.wav (48 kHz mono) and src/productions/tekken3-ps1/vo-timing.json."""
import json, os, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BEATS = os.path.join(ROOT, 'src/productions/tekken3-ps1/beats.json')
OUT = os.path.join(ROOT, 'public/tekken3/vo'); os.makedirs(OUT, exist_ok=True)
TIMING = os.path.join(ROOT, 'src/productions/tekken3-ps1/vo-timing.json')
VOICE, SPEED, QUOTE_SPEED = 'am_michael', 1.0, 0.94
# spoken forms (on-screen text keeps the real spelling)
SAY = [(r'\bHwoarang\b', 'Hwarang'), (r'\bGLITCHLAB\b', 'Glitch Lab'), (r'\b9\.9\b', 'nine point nine'),
       (r'\b8\.3\b', 'eight point three'), (r'\b48\b', 'forty-eight'), (r'\b34\b', 'thirty-four'),
       (r'\bCD\b', 'C D'), (r'\bTekken Ball\b', 'Tekken Ball'), (r'\bCG\b', 'C G')]
def spoken(t):
    for a, b in SAY: t = re.sub(a, b, t)
    return t
def trim(x, sr, thr=0.006):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0: return x
    a = max(0, idx[0] - int(0.03 * sr)); b = min(len(x), idx[-1] + int(0.12 * sr))
    return x[a:b]
k = Kokoro('/opt/tts/kokoro-v1.0.onnx', '/opt/tts/voices-v1.0.bin')
beats = json.load(open(BEATS))['beats']
only = set(sys.argv[1:])
timing = json.load(open(TIMING)) if os.path.exists(TIMING) else {}
for b in beats:
    if not b.get('vo') or (only and b['id'] not in only): continue
    sp = QUOTE_SPEED if b.get('voice') == 'quote' else SPEED
    s, sr = k.create(spoken(b['vo']), voice=VOICE, speed=sp, lang='en-us')
    s = trim(np.asarray(s, dtype=np.float32), sr)
    s *= 0.89 / max(1e-6, np.max(np.abs(s)))
    tmp = os.path.join(OUT, b['id'] + '.24k.wav'); sf.write(tmp, s, sr, subtype='FLOAT')
    # high-quality resample to 48 kHz (SoX resampler)
    os.system(f"ffmpeg -loglevel error -y -i '{tmp}' -af aresample=48000:resampler=soxr:precision=28 -c:a pcm_s16le '{os.path.join(OUT, b['id'] + '.wav')}'")
    os.remove(tmp)
    timing[b['id']] = round(len(s) / sr, 3)
    print(b['id'], timing[b['id']], flush=True)
json.dump(timing, open(TIMING, 'w'), indent=1, sort_keys=True)
print('total VO s', round(sum(timing.values()), 1))
# same perceived level on every line (peak normalisation alone left a 6 dB spread between beats)
os.system(f"python3 -I '{os.path.join(ROOT, 'scripts/agent/loudness-match.py')}' '{OUT}' --target -20 --tp -2 > /dev/null")
