"""Re-measure every public/tekken3/vo/<beat>.wav and rewrite vo-timing.json.
Use after replacing the TTS with a human read, then run timeline.py and re-render."""
import json, os
import soundfile as sf
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TIMING = os.path.join(ROOT, 'src/productions/tekken3-ps1/vo-timing.json')
VO = os.path.join(ROOT, 'public/tekken3/vo')
timing = json.load(open(TIMING))
for k in timing:
    i = sf.info(os.path.join(VO, k + '.wav'))
    assert i.samplerate == 48000, (k, i.samplerate)
    timing[k] = round(i.frames / i.samplerate, 3)
json.dump(timing, open(TIMING, 'w'), indent=1, sort_keys=True)
print('total VO s', round(sum(timing.values()), 1))
