"""The standard GLITCHLAB production order, enforced. Stages (in order):
  1 sources    research and source verification       5 clips   clip extraction (extract.py)
  2 gameplay   gameplay acquisition (acquire.py)       6 edit    montage and animation
  3 script     narration script                         7 qa      quality control (preflight.py)
  4 narration  voice-over (scripts/agent/voice)         8 render  final 1440p60 master (render/master.sh)

Usage:
  python3 -I scripts/production/pipeline.py new <slug> "<Title>"     scaffold a production
  python3 -I scripts/production/pipeline.py status <slug>             one line per stage
  python3 -I scripts/production/pipeline.py done <slug> <stage> [note] mark a stage done (refused if an earlier one is open)
  python3 -I scripts/production/pipeline.py gate <slug> <stage>       exit 1 unless every earlier stage is done
  python3 -I scripts/production/pipeline.py reopen <slug> <stage>     reopen a stage and every later one
"""
import datetime as dt
import sys

sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))  # works under python3 -I
from common import ROOT, STAGES, die, load, paths, save

CLIPS_TEMPLATE = {
    '_doc': 'Sources and clips for this production. One sources entry per downloaded file, one clips entry per cut. '
            'Credits, the asset manifest and clips.gen.ts are generated from this file. See glitchlab-production-standards.',
    'game': '', 'platforms': [],
    'output': {'w': 640, 'h': 480},
    'sources': {},
    'clips': [],
}
SOURCE_EXAMPLE = {
    'file': 'example.mp4', 'title': '', 'longplayer': '', 'site': 'World of Longplays (longplays.org)',
    'page': '', 'download': '', 'platform': '', 'region': '',
    'terms': 'World of Longplays: reuse allowed with credit to the longplayer and the site (check the page)',
    'terms_checked': '', 'version_verified': '', 'notes': '',
}


def state(slug):
    return load(paths(slug)['pipeline'], {'slug': slug, 'stages': {s: {'done': False} for s in STAGES}})


def main(a):
    if len(a) < 2:
        die(__doc__)
    cmd, slug = a[0], a[1]
    P = paths(slug)
    if cmd == 'new':
        if P['clips'].exists():
            die(f'{slug} exists')
        t = dict(CLIPS_TEMPLATE, title=a[2] if len(a) > 2 else slug, _source_example=SOURCE_EXAMPLE)
        save(P['clips'], t)
        save(P['pipeline'], state(slug))
        P['prod'].mkdir(parents=True, exist_ok=True)
        (ROOT / f'public/{slug}/footage').mkdir(parents=True, exist_ok=True)
        print(f'created scripts/{slug}/clips.json, pipeline.json, src/productions/{slug}/')
        return
    st = state(slug)
    S = st['stages']
    if cmd == 'status':
        for i, s in enumerate(STAGES, 1):
            x = S[s]
            print(f"{i} {s:<9} {'done ' + x.get('at', '') if x['done'] else 'open'} {x.get('note', '')}".rstrip())
        return
    stage = a[2] if len(a) > 2 else die('stage?')
    if stage not in STAGES:
        die(f'stage must be one of {STAGES}')
    i = STAGES.index(stage)
    open_before = [s for s in STAGES[:i] if not S[s]['done']]
    if cmd == 'gate':
        if open_before:
            die(f'BLOCKED: {stage} needs {", ".join(open_before)} done first')
        print(f'gate {stage}: OK')
    elif cmd == 'done':
        if open_before:
            die(f'BLOCKED: finish {", ".join(open_before)} before {stage}')
        S[stage] = {'done': True, 'at': dt.date.today().isoformat(), 'note': ' '.join(a[3:])}
        save(P['pipeline'], st)
        print(f'{stage}: done')
    elif cmd == 'reopen':
        for s in STAGES[i:]:
            S[s] = {'done': False}
        save(P['pipeline'], st)
        print(f'reopened {stage} and later stages')
    else:
        die(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
