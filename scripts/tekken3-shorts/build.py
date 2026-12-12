"""Builds src/productions/tekken3-shorts/timeline.json for the four vertical Shorts.
Inputs: script.json (VO lines + moods), edit.json (shots per line), vo-timing.json (narrate.py),
words.json (words.py). Every beat is as long as its voice line plus small pauses: the voice is never
stretched, the edit follows it. Shots inside a beat share its length by weight `w`.
Usage: python3 scripts/tekken3-shorts/build.py"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'scripts/tekken3-shorts')
PROD = os.path.join(ROOT, 'src/productions/tekken3-shorts')
FPS = 60
SCRIPT = json.load(open(os.path.join(D, 'script.json')))
EDIT = json.load(open(os.path.join(PROD, 'edit.json')))
TP = os.path.join(D, 'vo-timing.json')
TIMING = json.load(open(TP)) if os.path.exists(TP) else {}
WORDS = json.load(open(os.path.join(D, 'words.json'))) if os.path.exists(os.path.join(D, 'words.json')) else {}

# caption colours: names/terms in yellow, figures in orange
KEY = ['tekken 3', 'tekken ball', 'tekken force', 'playstation', 'ps1', 'arcade', 'arcades', 'system 12', 'namco', "namco's", 'harada', "harada's",
       'katsuhiro', 'gamespot', '3d', 'panoramic', 'panoramas', 'painting', 'illusion', 'polygons', 'geometry', 'volleyball', 'beach', 'iron',
       'air', 'combos', 'bosconovitch', 'doctor', 'practice', 'mode', 'computer-generated', 'ending', 'disc', 'fault', 'more', 'bigger', 'weekend',
       'coin', 'horizon', 'depth', 'fighters', 'trick', 'popular', 'tutorial', 'brawler', 'moves', 'timing', 'downgrade', 'cd']
NUM = re.compile(r'^\d|percent|megahertz|megabyte|9\.9|hundred|fifteen|eight|ten\b')
PRE, POST = 0.16, 0.30


def tag(word, nxt):
    k = re.sub(r"[^a-z0-9'.\-]", '', word.lower()).strip('.')
    if NUM.search(k):
        return 'n'
    if k in KEY or f'{k} {re.sub("[^a-z0-9]", "", nxt.lower())}' in KEY:
        return 'k'
    return ''


def f(sec):
    return int(round(sec * FPS))


out = {'fps': FPS, 'shorts': {}}
for sh in SCRIPT['shorts']:
    beats, words, sfx = [], [], []
    t = 0.0
    for bid in sh['beats']:
        line = next(b for b in SCRIPT['beats'] if b['id'] == bid)
        e = EDIT[bid]
        pre = e.get('pre', PRE); post = e.get('post', POST)
        vo = TIMING.get(bid) or round(len(line['vo'].split()) / 2.8, 2)  # estimate only until the line exists
        if bid not in TIMING:
            print('  (estimated)', bid)
        start, voAt = t, t + pre
        end = voAt + vo + post
        beat = dict(id=bid, mood=line['mood'], from_=f(start), dur=f(end) - f(start), voAt=f(voAt), voDur=f(vo), caption=e.get('caption', True), shots=[])
        W = sum(s.get('w', 1) for s in e['shots'])
        acc = 0.0
        for i, s in enumerate(e['shots']):
            a = f(start + (end - start) * acc / W); acc += s.get('w', 1)
            b = f(start + (end - start) * acc / W)
            shot = dict(s); shot['from'] = a; shot['dur'] = b - a
            shot['src'] = s.get('from', 0)
            if s['k'] == 'g':
                shot['srcFrom'] = shot['src']
            if s['k'] == 'stack':
                shot['srcFrom'], shot['fromB'] = s.get('fromA', 0), s.get('fromB', 0)
            beat['shots'].append(shot)
            if i or beats:
                sfx.append(dict(at=a, name='swish', gain=0.16))
            if s['k'] == 'hook':
                n = len(s['cuts']); cd = (b - a) / n
                for j in range(n):
                    sfx.append(dict(at=int(a + j * cd), name='impact', gain=0.34 if j == 0 else 0.22))
            if s['k'] == 'score':
                sfx.append(dict(at=a + 20, name='impact', gain=0.3))
            if s['k'] == 'quote':
                sfx.append(dict(at=a, name='sub', gain=0.35))
            if s.get('chip'):
                sfx.append(dict(at=a + 8, name='blip', gain=0.1))
        beat['from'] = beat.pop('from_')
        beats.append(beat)
        if beat['caption']:
            ws = WORDS.get(bid, [])
            for i, w in enumerate(ws):
                nxt = ws[i + 1]['w'] if i + 1 < len(ws) else ''
                a_ms, e_ms = round((voAt + w['s']) * 1000), round((voAt + w['e']) * 1000)
                words.append(dict(text=(' ' if words else '') + w['w'], startMs=a_ms, endMs=e_ms, timestampMs=(a_ms + e_ms) // 2, confidence=None, tone=tag(w['w'], nxt)))
        t = end
    total = f(t)
    out['shorts'][sh['id']] = dict(title=sh['title'], total=total, beats=beats, sfx=sfx,
                                 captions=[{k: v for k, v in w.items() if k != 'tone'} for w in words], tones=[w['tone'] for w in words])
    print(sh['id'], round(t, 2), 's', total, 'frames', len(words), 'caption words')  # captions: Remotion Caption[] for ShortsCaptions
out['beats'] = [dict(b, id=b['id']) for sh in out['shorts'].values() for b in sh['beats']]  # flat view for scripts/production tools
json.dump(out, open(os.path.join(PROD, 'timeline.json'), 'w'), indent=0)
