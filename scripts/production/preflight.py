"""Gate before any full render. Exit 1 (and print every blocker) when the film is not ready.

  python3 -I scripts/production/preflight.py <slug> [--preview]

Checks, all deterministic and cheap (no video decoding):
  - pipeline stages before `render` are done (--preview: before `qa`)
  - every clip in clips.json is extracted, matches its spec, and has no CHECK issue
  - check_shots: no shot shows black frames or runs past its clip
  - credits: every used source has longplayer, site, terms and a version check
  - narration QC: no `<-- CHECK` line in exports/<slug>/vo-qc.json or scripts/<slug>/vo-qc.json
  - no placeholders: PLACEHOLDER / TODO / FIXME / lorem / "placeholder": true / "slate" shots in the
    production sources and timeline
  - every staticFile('...') literal in the production code exists under public/
"""
import re
import subprocess
import sys

sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))  # works under python3 -I
from common import ROOT, STAGES, die, load, paths

PLACEHOLDER = re.compile(r'PLACEHOLDER|\bTODO\b|FIXME|lorem ipsum|"placeholder"\s*:\s*true|"k"\s*:\s*"slate"', re.I)


def run(script, slug):
    r = subprocess.run([sys.executable, '-I', str(ROOT / 'scripts/production' / script), slug], capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip().splitlines()


def main(a):
    if not a:
        die(__doc__)
    slug, preview = a[0], '--preview' in a
    P = paths(slug)
    B = []
    st = load(P['pipeline'], {'stages': {}})['stages']
    need = STAGES[:STAGES.index('qa' if preview else 'render')]
    B += [f'pipeline: stage "{s}" not done' for s in need if not st.get(s, {}).get('done')]
    spec = load(P['clips'])
    qc = load(P['qc'], {'clips': {}})['clips']
    for c in spec['clips']:
        q = qc.get(c['id'])
        if not q or not (P['footage'] / f"{c['id']}.mp4").exists():
            B.append(f"clip {c['id']}: not extracted (extract.py {slug})")
        elif q['issues']:
            B.append(f"clip {c['id']}: {'; '.join(q['issues'])}")
    for script in ('check_shots.py', 'credits.py'):
        code, out = run(script, slug)
        if code:
            B += [f'{script}: {x}' for x in out if x.startswith(('BLACK', 'MISSING', 'BLOCKER'))] or [f'{script}: failed']
    for vq in (P['exports'] / 'vo-qc.json', ROOT / f'scripts/{slug}/vo-qc.json'):
        if vq.exists() and '<-- CHECK' in vq.read_text():
            B.append(f'narration: {vq.relative_to(ROOT)} has CHECK lines')
    files = [f for f in P['prod'].rglob('*') if f.suffix in ('.ts', '.tsx', '.json') and f.name != 'clips.gen.ts']
    for f in files:
        t = f.read_text(errors='ignore')
        for m in PLACEHOLDER.finditer(t):
            line = t[:m.start()].count('\n') + 1
            B.append(f'placeholder: {f.relative_to(ROOT)}:{line} "{m.group(0)}"')
        for m in re.finditer(r"staticFile\(\s*['\"]([^'\"$`]+)['\"]", t):
            if not (ROOT / 'public' / m.group(1)).exists():
                B.append(f'missing asset: public/{m.group(1)} ({f.relative_to(ROOT)})')
    for x in B:
        print('BLOCKER', x)
    print(f"preflight {slug} ({'preview' if preview else 'master'}):", 'OK' if not B else f'{len(B)} blocker(s), do not render')
    sys.exit(1 if B else 0)


if __name__ == '__main__':
    main(sys.argv[1:])
