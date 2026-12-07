"""Frame-accurate timeline (../timeline.json) from the real narration clip durations, plus narration_raw.wav.
Usage: python build_timeline.py <vo_dir> <public_audio_dir>

Scene ids and pauses come from script.json (pause_after = the blueprint's proposed pause, in seconds).
Every scene's animation keys off seg.lines[i].at (frames relative to the scene start), so if the voice is
regenerated, re-running this script re-times the whole cut.
"""
import json, os, sys
import numpy as np, soundfile as sf

FPS = 30
SR = 24000
here = os.path.dirname(os.path.abspath(__file__))
vo, out = sys.argv[1], sys.argv[2]
dur = json.load(open(f'{vo}/durations.json'))
script = json.load(open(f'{here}/script.json'))

LEAD = 8      # frames before the first line of a scene
GAP = 9       # frames between sentences inside a scene
TAIL = 6      # frames after the last line, before pause_after
# extra frames of picture before the first line (chapter entries, the cold open)
PRE = {'H01': 36, 'U01': 40, 'W01': 40, 'E01': 40}
# extra silence BEFORE a given line (dramatic beats)
EXTRA = {'H01_03': 8, 'H02_03': 10, 'U03_03': 10, 'U04_01': 6, 'U06_03': 8, 'W02_04': 12,
         'W05_01': 6, 'E01_04': 10, 'E05_01': 8, 'E05_02': 8, 'F01_03': 6, 'F02_02': 10, 'F02_03': 14}
END = 150     # outro after the last line: 2 s of air + minimal GLITCHLAB exit

segs, f = [], 0
for s in script:
    seg = {'id': s['id'], 'from': f, 'lines': []}
    t = LEAD + PRE.get(s['id'], 0)
    for i, text in enumerate(s['lines']):
        key = f"{s['id']}_{i:02d}"
        t += EXTRA.get(key, 0)
        d = int(np.ceil(dur[key] * FPS))
        seg['lines'].append({'key': key, 'text': text, 'at': t, 'dur': d})
        t += d + (GAP if i < len(s['lines']) - 1 else 0)
    t += TAIL + int(round(s['pause_after'] * FPS))
    if s['id'] == 'F02':
        t += END
    seg['dur'] = t
    f += t
    segs.append(seg)

total = f
json.dump({'fps': FPS, 'total': total, 'segs': segs}, open(os.path.join(here, '..', 'timeline.json'), 'w'), indent=1)

nar = np.zeros(int(total / FPS * SR) + SR)
for seg in segs:
    for ln in seg['lines']:
        a, sr = sf.read(f"{vo}/{ln['key']}.wav")
        assert sr == SR
        i = int((seg['from'] + ln['at']) / FPS * SR)
        nar[i:i + len(a)] += a
os.makedirs(out, exist_ok=True)
sf.write(f'{out}/narration_raw.wav', nar.astype(np.float32), SR)
print('total frames', total, 'seconds', round(total / FPS, 1))
