"""Effects for the three Shorts, on spoken words (same synthesised sounds as sfx.py, no music).
  /opt/tts2/venv/bin/python -I scripts/vibecoding/shorts_sfx.py -> public/vibecoding/shorts/sfx-v<n>.wav"""
import json, os, re
import numpy as np, soundfile as sf
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
G = json.load(open(os.path.join(R, 'src/productions/vibecoding/shorts/shorts.gen.json')))
src = open(os.path.join(R, 'scripts/vibecoding/sfx.py')).read().split("for name, t in TL['sfx']")[0]
NS = {'__file__': os.path.join(R, 'scripts/vibecoding/sfx.py')}; exec(compile(src, 'sfx.py', 'exec'), NS)
thud, blip, whoosh, flt, nz, SR = (NS[k] for k in ('thud', 'blip', 'whoosh', 'flt', 'nz', 'SR'))
n = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())


def cue(s, line, word, nth=0):
    l = next(x for x in G[s]['lines'] if x['id'] == line)
    return [c['startMs'] / 1000 for c in G[s]['captions'] if l['start'] - .06 <= c['startMs'] / 1000 < l['start'] + l['dur'] + .06 and n(c['text']) == word][nth]


st = lambda s, line: next(x['start'] for x in G[s]['lines'] if x['id'] == line)
end = lambda s: G[s]['lines'][-1]['start'] + G[s]['lines'][-1]['dur'] + 0.23
FALL = lambda: whoosh(0.35)
C = {
    'v1': [(0, thud(), .4), (cue('v1', 'v1a', 'swings'), thud(), .55), (cue('v1', 'v1a', 'swings') + 22 / 60, thud(105), .55),
           (st('v1', 'v1b') - .1, whoosh(), .3), (cue('v1', 'v1c', 'double'), thud(105), .4), (cue('v1', 'v1c', 'missing'), FALL(), .55),
           (cue('v1', 'v1c', 'four'), blip(780), .5), (cue('v1', 'v1c', 'still'), blip(420, .12), .6),
           (st('v1', 'v1d') - .13, whoosh(), .35), (cue('v1', 'v1d', 'fixed'), thud(), .45), (st('v1', 'v1e') - .13, whoosh(), .3)]
          + [(max(st('v1', 'v1c') + 20 / 60, cue('v1', 'v1c', 'four') - 70 / 60) + i * 16 / 60, blip(900, .05), .35) for i in range(4)],
    'v2': [(0, thud(), .45), (cue('v2', 'v2a', 'and') - .1, whoosh(), .4), (st('v2', 'v2b') - .13, whoosh(), .3), (cue('v2', 'v2b', 'fight') - .17, whoosh(.3), .3),
           (cue('v2', 'v2b', 'sword') - .33, thud(105), .4), (st('v2', 'v2c') - .13, thud(), .45), (cue('v2', 'v2c', 'characters') - .07, blip(520), .45),
           (cue('v2', 'v2c', 'daily') - .1, blip(660), .45), (cue('v2', 'v2c', 'endless') - .1, thud(), .45), (cue('v2', 'v2d', 'why') - .13, whoosh(), .35)],
    'v3': [(0, blip(1500, .05), .4), (0, whoosh(.25), .35), (cue('v3', 'v3a', 'halfway'), blip(420, .2), .6), (cue('v3', 'v3a', 'second') - .17, whoosh(.6), .4),
           (cue('v3', 'v3a', 'closer'), blip(660), .45), (cue('v3', 'v3b', 'closest'), blip(520), .45), (cue('v3', 'v3b', 'sticks'), blip(780), .45),
           (st('v3', 'v3c'), whoosh(), .3), (cue('v3', 'v3d', 'locks'), blip(980, .1), .55), (cue('v3', 'v3d', 'stays'), whoosh(.5), .4),
           (cue('v3', 'v3d', 'stays') + 34 / 60, thud(), .6), (cue('v3', 'v3e', 'which'), blip(520), .45)],
}
for s, ev in C.items():
    N = int(G[s]['total'] * SR); x = np.zeros(N)
    for t, y, g in ev + [(end(s), thud(), .4)]:
        i = max(0, int(t * SR)); y = y[:N - i]; x[i:i + len(y)] += y * g * .75
    tone = flt(nz(G[s]['total'] + 1), 'bandpass', [90, 900])[:N]; x += tone * 10 ** (-60 / 20) / np.std(tone)
    sf.write(os.path.join(R, f'public/vibecoding/shorts/sfx-{s}.wav'), np.tanh(np.stack([x, x], 1)), SR, subtype='PCM_16'); print(s, len(ev) + 1, 'cues', round(float(abs(x).max()), 2))
