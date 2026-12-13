"""Word timestamps of narration lines, to pin on-screen text to the spoken word.
  /opt/tts2/venv/bin/python -I scripts/bioshock/words.py c04 d07 ...  -> out/words.json"""
import json, os, sys
from faster_whisper import WhisperModel
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
m = WhisperModel('base.en', device='cpu', compute_type='int8', cpu_threads=2)
out_p = os.path.join(ROOT, 'out/words.json')
out = json.load(open(out_p)) if os.path.exists(out_p) else {}
for i in sys.argv[1:]:
    segs, _ = m.transcribe(os.path.join(ROOT, f'public/bioshock/vo/{i}.wav'), word_timestamps=True)
    out[i] = [(w.word.strip(), round(w.start, 2), round(w.end, 2)) for s in segs for w in s.words]
    print(i, ' '.join(f'{w}@{a}' for w, a, _ in out[i]))
json.dump(out, open(out_p, 'w'))
