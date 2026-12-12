"""Build the 3D render cache for "Tekken 3 on PS1 Shouldn't Have Worked".

Every three.js shot (k == 's3d', and 'hw' except the 2D specs card) is rendered once, silent, at
1920x1080 to public/tekken3/prerender/<beat>-<idx>-<sig>.mp4 through composition T3-Shot. The doc
(Tekken3Doc.tsx) plays the cached file when it exists and renders the scene live otherwise.
<sig> hashes the shot's parameters, the scene code and the embedded clip, so any change misses the cache.

The master renders at --scale=2, but its three.js canvases always rendered at dpr 1 (1920x1080) and were
upscaled, so the cached 1080p clips give the same picture as live rendering.

Run: python3 scripts/tekken3/prerender.py [--dry]   (then render as usual)
"""
import hashlib, json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROD = ROOT / 'src/productions/tekken3-ps1'
OUT = 'public/tekken3/prerender'
tl = json.loads((PROD / 'timeline.json').read_text())
clips = {c['id']: c for c in json.loads((ROOT / 'scripts/tekken3/clips.json').read_text())['clips']}

# code that draws a prerendered shot: any edit here invalidates the whole cache
code = hashlib.sha1()
for f in sorted((PROD / 'three').glob('*.tsx')) + [PROD / n for n in ('Gameplay.tsx', 'Graphics.tsx', 'palette.ts', 'shot.ts', 'footage.ts')]:
    code.update(f.read_bytes())


def cached(s):
    return s['k'] == 's3d' or (s['k'] == 'hw' and s.get('v') != 'specs')


def sig(s):
    # keep in step with shotSig() in Tekken3Doc.tsx
    return '|'.join((s['k'], s.get('scene', ''), s.get('v', ''), s.get('id', ''), f"{round(s.get('srcFrom', 0), 3):g}", str(s['dur'])))


jobs, manifest = [], {}
for b in tl['beats']:
    for i, s in enumerate(b['shots']):
        if not cached(s):
            continue
        h = hashlib.sha1((sig(s) + code.hexdigest() + json.dumps(clips.get(s.get('id', ''), {}), sort_keys=True)).encode()).hexdigest()[:10]
        f = f"{b['id']}-{i}-{h}.mp4"
        manifest[f"{b['id']}-{i}"] = {'file': f, 'sig': sig(s)}
        jobs.append({'file': f, 'props': {'beat': b['id'], 'idx': i}, 'frames': s['dur']})

(PROD / 'prerender.json').write_text(json.dumps(manifest, indent=1) + '\n')
spec = {'composition': 'T3-Shot', 'outDir': OUT, 'jobs': jobs,
        # software WebGL: 2 browser tabs beat 4 on a 4-core box (measured); crf 10 is visually lossless here
        'flags': ['--gl=angle', '--concurrency=2', '--crf=10', '--pixel-format=yuv420p']}
spec_file = ROOT / 'out/prerender-jobs.json'
spec_file.parent.mkdir(exist_ok=True)
spec_file.write_text(json.dumps(spec, indent=1))
sys.exit(subprocess.call(['node', 'scripts/agent/prerender.mjs', str(spec_file), '--prune', *sys.argv[1:]], cwd=ROOT))
