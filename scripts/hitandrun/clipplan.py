"""Generate scripts/hitandrun/clips.json (sources + clips) from the shot plan (src/productions/hitandrun/edit.json)
and the timeline, so only the footage the edit uses is cut. Shots of one excerpt that are close together share a clip.
  python3 -I scripts/hitandrun/clipplan.py      then: python3 -I scripts/production/extract.py hitandrun"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'src/productions/hitandrun')
E = json.load(open(os.path.join(P, 'edit.json')))
TL = json.load(open(os.path.join(P, 'timeline.json')))
import importlib.util
_sp = importlib.util.spec_from_file_location('excerpts', os.path.join(ROOT, 'scripts/hitandrun/excerpts.py'))
_ex = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_ex)
LP, EXCERPTS = _ex.LP, _ex.EXCERPTS
WOL = ('World of Longplays FAQ (longplays.org/infusions/faq/faq.php?cat_id=1, re-read 2026-12-14): parts of the videos may be used '
       'in reviews and documentaries if the video and its description credit the website, the channel and the longplayer; footage '
       'edited (no more than one minute between edits); no plain re-uploads.')
TRAILER_TERMS = ('Official announce trailer published by Activision on its Steam store page (app 4231510, read 2026-12-14). Used in short, '
                 'credited excerpts for news reporting and commentary on the announcement (fair use / fair dealing); never presented as gameplay '
                 'of the 2003 game.')
uses = {}  # excerpt -> list of (start, end) seconds in the excerpt
def add(x, at, dur, rate=1.0):
    uses.setdefault(x, []).append((max(0.0, at - 0.3), at + dur * rate + 0.6))
beats = {b['id']: b for b in TL['beats']}
hook = E['hook']
CUT = round(0.62 * 60) / 60  # HitAndRunDoc Hook: equal cuts, the last shot runs to the end of the hook
hook_durs = [CUT] * (len(hook) - 1) + [TL['hook_frames'] / 60 - CUT * (len(hook) - 1)]
for s, d in zip(hook, hook_durs):
    add(s['x'], s['at'], d + 0.3)
for sec in TL['sections']:
    c = E['cards'][sec['id']]
    add(c['x'], c['at'], sec['card_end'] - sec['start'] + 0.3)
for bid, shots in E['beats'].items():
    b = beats[bid]
    span = b['vis_end'] - b['start']
    W = sum(s.get('w', 1) for s in shots) or 1
    for s in shots:
        if 'x' in s:
            add(s['x'], s['at'], span * s.get('w', 1) / W + 0.4, s.get('rate', 1.0))
# graphics that embed footage
for x, at, d in [('rr', 1356, 8), ('hr-b', 30, 8), ('g3-c', 22, 8), ('hr-g', 74, 8), ('g3-a', 20, 5), ('hr-a', 62, 6), ('hr-h', 128, 9),
                 ('hr-c', 90, 9), ('hr-h', 22, 9), ('hr-k', 30, 9), ('hr-n', 52, 9), ('hr-q', 50, 9), ('hr-trailer-announce', 13, 6),
                 ('hr-trailer-announce', 15, 6), ('hr-p', 196, 8), ('hr-t', 100, 8), ('hr-v', 100, 6), ('hr-j', 4, 8), ('rr', 1596, 12)]:
    add(x, at, d)
def src_of(x):
    if x == 'rr':
        return 'rr-full'
    return x
sources, clips = {}, []
for x, spans in sorted(uses.items()):
    spans.sort(); merged = []
    for a, z in spans:
        if merged and a <= merged[-1][1] + 6:
            merged[-1][1] = max(merged[-1][1], z)
        else:
            merged.append([a, z])
    sid = src_of(x)
    if x == 'hr-trailer-announce':
        sources[sid] = {'file': f'{x}.mp4', 'title': 'The Simpsons: Hit & Run (2027 remaster), official announce trailer', 'longplayer': 'Activision',
                        'site': 'Activision · Steam store page', 'page': 'https://store.steampowered.com/app/4231510/', 'download': 'Steam store trailer (HLS, 1080p)',
                        'platform': 'Trailer', 'region': 'WW', 'terms': TRAILER_TERMS, 'terms_checked': '2026-12-14',
                        'version_verified': 'Announce trailer of the remaster by Beenox/Activision ("Coming Summer 2027" end card checked on the contact sheet, 2026-12-14).',
                        'notes': 'Stream copy of the Steam HLS rendition (1920x1080, 59.94 fps).', 'output': {'w': 1920, 'h': 1080},
                        'credit_site': 'Official trailer · Activision'}
    else:
        key = 'RR' if x == 'rr' else EXCERPTS[x][0]
        url, item, title, who = LP[key]
        plat = {'HR': 'PS2', 'RR': 'Xbox', 'G3': 'PS2'}[key]
        out = {'HR': {'w': 1536, 'h': 1080}, 'RR': {'w': 1440, 'h': 1080}, 'G3': {'w': 1440, 'h': 1080}}[key]
        ex = '' if x == 'rr' else f', excerpt {EXCERPTS[x][1]}-{EXCERPTS[x][2]} s'
        game = {'HR': 'The Simpsons: Hit & Run (2003)', 'RR': 'The Simpsons: Road Rage (2001)', 'G3': 'Grand Theft Auto III (2001)'}[key]
        sources[sid] = {'file': f'{sid}.mp4', 'title': title + ex, 'longplayer': who, 'site': 'World of Longplays (longplays.org)',
                        'page': f'https://archive.org/details/{item}', 'download': url, 'platform': plat, 'region': 'US' if key != 'HR' else 'US',
                        'game': game, 'terms': WOL, 'terms_checked': '2026-12-14',
                        'version_verified': f'{game}, {plat} version: title screen / HUD checked on contact sheets (2026-12-14).',
                        'notes': 'Stream copy of the original file window, no re-encode.' if x != 'rr' else 'Full archive.org re-upload (CC BY 4.0) of the World of Longplays recording by RickyC (credit card at 0:00 checked 2026-12-14).',
                        'output': out}
    for a, z in merged:
        clips.append({'id': f'{x}-{int(round(a * 10)):05d}', 'src': sid, 'start': round(a, 2), 'dur': round(z - a, 2), 'what': f'{x} {a:.1f}-{z:.1f}s'})
spec = {'_doc': 'Generated by scripts/hitandrun/clipplan.py from edit.json + timeline.json. Do not edit by hand.',
        'game': 'The Simpsons: Hit & Run', 'title': 'The Simpsons: Hit & Run - The Sequel We Never Got', 'platforms': ['PS2', 'Xbox'],
        'output': {'w': 1536, 'h': 1080}, 'sources': sources, 'clips': clips}
json.dump(spec, open(os.path.join(ROOT, 'scripts/hitandrun/clips.json'), 'w'), indent=1, ensure_ascii=False)
print(len(clips), 'clips', round(sum(c['dur'] for c in clips) / 60, 1), 'min of footage')

# Shot list for check_shots.py / credits.py: timeline.json beats[].shots = [{"uses": [{id, from, dur}]}] (source seconds),
# split exactly like HitAndRunDoc (hook cuts and chapter cards are listed under the first beat of the film / section).
def find(x, at):
    for c in clips:
        tail = c['id'][len(x) + 1:]
        if c['id'].startswith(x + '-') and len(tail) == 5 and tail.isdigit() and c['start'] <= at < c['start'] + c['dur']:
            return c['id'], round(at - c['start'], 3)
    raise SystemExit(f'no clip covers {x} @ {at}')
fr = lambda t: round(t * 60)
def use(x, at, dur):
    cid, frm = find(x, at)
    return {'uses': [{'id': cid, 'from': frm, 'dur': round(dur, 3)}]}
first_of = {}
for b in TL['beats']:
    first_of.setdefault(b['sec'], b['id'])
for b in TL['beats']:
    b['shots'] = []
TB = {b['id']: b for b in TL['beats']}
TB[TL['beats'][0]['id']]['shots'] += [dict(use(s['x'], s['at'], d), k='hook') for s, d in zip(hook, hook_durs)]
for sec in TL['sections']:
    c = E['cards'][sec['id']]
    TB[first_of[sec['id']]]['shots'].append(dict(use(c['x'], c['at'], (fr(sec['card_end']) - fr(sec['start'])) / 60), k='card'))
for bid, shots in E['beats'].items():
    b = TB[bid]
    a = 0 if bid == 'c01' else fr(b['start']); z = fr(b['vis_end']); W = sum(s.get('w', 1) for s in shots) or 1; t = a
    for k, s in enumerate(shots):
        n = z - t if k == len(shots) - 1 else round((z - a) * s.get('w', 1) / W)
        if 'x' in s:
            b['shots'].append(use(s['x'], s['at'], n / 60 * s.get('rate', 1.0)))
        t += n
TL['fps'] = 60
TL['total_frames'] = TL['hook_frames'] + 180 + TL['body_frames']  # hook + official intro + body (render/master.sh)
json.dump(TL, open(os.path.join(P, 'timeline.json'), 'w'), indent=1)
print('timeline.json: shots written for', sum(len(b['shots']) for b in TL['beats']), 'footage shots')
