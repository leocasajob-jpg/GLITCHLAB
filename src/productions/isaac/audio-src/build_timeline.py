"""Build the frame-accurate timeline (timeline.json) from narration clip durations
and assemble narration.wav. Usage: python build_timeline.py <vo_dir> <public_audio_dir>"""
import json, os, sys
import numpy as np, soundfile as sf

FPS = 30
here = os.path.dirname(os.path.abspath(__file__))
vo, out = sys.argv[1], sys.argv[2]
dur = json.load(open(f'{vo}/durations.json'))
script = json.load(open(f'{here}/script.json'))

LEAD, GAP, TAIL, CH_TAIL = 12, 11, 16, 40
TITLE, CARD, END = 210, 120, 330
# extra silence (frames) BEFORE a given line, for dramatic beats
EXTRA = {'c0a_01': 8, 'c0b_02': 6, 'c1a_02': 22, 'c1b_01': 6, 'c1c_04': 14, 'c1e_01': 10, 'c1f_03': 14,
         'c2a_02': 14, 'c2d_02': 14, 'c2d_03': 26, 'c2f_03': 14, 'c2g_01': 10, 'c2g_02': 22, 'c2g_03': 10,
         'c2h_02': 12, 'c3b_03': 20, 'c3c_02': 10, 'c4a_02': 20, 'c4c_01': 10, 'c4c_02': 10, 'c5b_03': 10,
         'c5d_02': 8, 'c5d_03': 12, 'c5e_01': 10, 'c6a_02': 12, 'c6d_01': 16, 'c6d_03': 14, 'c6d_04': 18,
         'c6e_03': 16, 'c7a_01': 8, 'c7b_01': 14, 'c7e_00': 20}
# segments that end a chapter get a longer atmospheric tail
last_in_ch = {}
for s in script:
    if s['lines']:
        last_in_ch[s['ch']] = s['id']

segs, f = [], 0
SR = 24000
for s in script:
    seg = {'id': s['id'], 'ch': s['ch'], 'from': f, 'lines': []}
    if s.get('title'):
        seg['dur'] = TITLE
    elif s.get('card'):
        seg['dur'] = CARD
    elif s.get('end'):
        seg['dur'] = END
    else:
        t = LEAD
        for i, text in enumerate(s['lines']):
            key = f"{s['id']}_{i:02d}"
            t += EXTRA.get(key, 0)
            d = int(np.ceil(dur[key] * FPS))
            seg['lines'].append({'key': key, 'text': text, 'at': t, 'dur': d})
            t += d + (GAP if i < len(s['lines']) - 1 else 0)
        t += CH_TAIL if last_in_ch.get(s['ch']) == s['id'] else TAIL
        seg['dur'] = t
    f += seg['dur']
    segs.append(seg)

total = f
tl = {'fps': FPS, 'total': total, 'segs': segs}
json.dump(tl, open(os.path.join(here, '..', 'timeline.json'), 'w'), indent=1)

# narration bed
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
for seg in segs:
    print(seg['id'], seg['from'], seg['dur'])
