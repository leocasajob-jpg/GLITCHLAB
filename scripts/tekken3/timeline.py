"""Build the frame-exact timeline (60 fps) from beats.json + vo-timing.json.
Writes src/productions/tekken3-ps1/timeline.json, used by the Remotion composition and by music.py."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'src/productions/tekken3-ps1')
FPS = 60
beats = json.load(open(os.path.join(P, 'beats.json')))['beats']
vo = json.load(open(os.path.join(P, 'vo-timing.json')))
f = lambda s: int(round(s * FPS))
out, cur, chapters, sfx = [], 0, [], []
for b in beats:
    if b['vo']:
        pre, post = f(b.get('pre', 0)), f(b.get('post', 0)); vod = f(vo[b['id']])
        dur = pre + vod + post; voAt = cur + pre
    else:
        dur, voAt, vod = f(b['dur']), None, 0
    if not chapters or chapters[-1]['ch'] != b['ch']:
        chapters.append({'ch': b['ch'], 'from': cur, 'title': b.get('chapter')})
    ws = sum(s['w'] for s in b['shots']); shots, acc = [], 0
    for i, s in enumerate(b['shots']):
        n = dur - acc if i == len(b['shots']) - 1 else int(round(dur * s['w'] / ws))
        shots.append({**s, 'from': cur + acc, 'dur': n, 'srcFrom': s.get('from', 0)}); acc += n
    out.append({'id': b['id'], 'ch': b['ch'], 'from': cur, 'dur': dur, 'voAt': voAt, 'voDur': vod,
                'vo': b['vo'], 'chapter': b.get('chapter'), 'shots': shots})
    cur += dur
# sound-design cues (restrained: one whoosh family, one impact family)
for c in chapters[1:]:
    sfx.append({'at': c['from'] - 6, 'kind': 'whoosh', 'gain': 0.5})
    sfx.append({'at': c['from'], 'kind': 'impact', 'gain': 0.55})
prev = None
for b in out:
    for s in b['shots']:
        if s['k'] == 'hook':
            n = len(s['cuts']); cd = s['dur'] // n
            for j in range(n): sfx.append({'at': s['from'] + j * cd, 'kind': 'impact', 'gain': 0.32 + 0.06 * j})
        if s['k'] == 'outro':  # CRT switch-off, then the hit on "It did."
            sfx.append({'at': s['from'] + 52, 'kind': 'crt', 'gain': 0.5})
            sfx.append({'at': s['from'] + 54 + 104, 'kind': 'impact', 'gain': 0.7})
        if s['k'] == 'title': sfx.append({'at': s['from'], 'kind': 'impact', 'gain': 0.9})
        if s['k'] == 'quote': sfx.append({'at': s['from'], 'kind': 'sub', 'gain': 0.6})
        if s['k'] == 'vs' and prev != 'vs': sfx.append({'at': s['from'] - 4, 'kind': 'swish', 'gain': 0.35})
        if s['k'] in ('s3d', 'hw') and prev not in ('s3d', 'hw') and s['from'] > 0:
            sfx.append({'at': s['from'] - 8, 'kind': 'swish', 'gain': 0.3})
        if s['k'] == 's3d' and s.get('scene') == 'living' and s.get('v') == 'reveal':
            sfx.append({'at': s['from'] + 40, 'kind': 'crt', 'gain': 0.55})
        if s['k'] in ('mem', 'sales', 'review', 'recap', 'timeline'): sfx.append({'at': s['from'] + 10, 'kind': 'blip', 'gain': 0.3})
        prev = s['k']
# dedupe cues closer than 0.5 s
sfx.sort(key=lambda x: x['at']); ded = []
for c in sfx:
    if c['at'] < 0: continue
    if ded and c['at'] - ded[-1]['at'] < 30 and c['kind'] == ded[-1]['kind']: continue
    ded.append(c)
json.dump({'fps': FPS, 'total': cur, 'chapters': chapters, 'beats': out, 'sfx': ded},
          open(os.path.join(P, 'timeline.json'), 'w'), indent=0)
print('frames', cur, 'sec', round(cur / FPS, 2), 'chapters', [(c['ch'], round(c['from'] / FPS, 1)) for c in chapters], 'sfx', len(ded))
