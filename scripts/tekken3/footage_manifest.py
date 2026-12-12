"""Print the gameplay section of ASSET_MANIFEST.md from clips.json and timeline.json.

Run: python3 -I scripts/tekken3/footage_manifest.py > /tmp/table.md
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
C = json.loads((ROOT / 'scripts/tekken3/clips.json').read_text())
tl = json.loads((ROOT / 'src/productions/tekken3-ps1/timeline.json').read_text())
fps = tl['fps']


def hms(s: float) -> str:
    s = int(round(s))
    return f'{s // 3600}:{s // 60 % 60:02d}:{s % 60:02d}'


use: dict = {}
for b in tl['beats']:
    for s in b['shots']:
        for k in ('id', 'a', 'b'):
            i = s.get(k)
            if i:
                use.setdefault(i, []).append(b['id'] + (' (3D screen)' if s['k'] == 's3d' else ''))

print('| ID | Platform | Longplay (World of Longplays) | Longplayer | Source time | Content | Used in |')
print('|---|---|---|---|---|---|---|')
for c in C['clips']:
    src = C['sources'][c['src']]
    plat = 'Arcade (System 12)' if src['platform'] == 'ARCADE' else ('PS1 (PS1 Classic on PS5)' if c['src'] == 'P5' else 'PS1')
    lp = f"[{c['src']}]({src['page']})"
    t = f"{hms(c['start'])}–{hms(c['start'] + c['dur'])}"
    used = ', '.join(dict.fromkeys(use.get(c['id'], []))) or 'not used'
    print(f"| {c['id']} | {plat} | {lp} | {src['longplayer']} | {t} | {c['what']} | {used} |")
