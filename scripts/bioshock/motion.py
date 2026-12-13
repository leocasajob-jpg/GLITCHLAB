"""Flag gameplay shots whose footage is (nearly) static, e.g. the player standing still, a paused frame.
  python3 -I scripts/bioshock/motion.py   (after plan_check.py --dump)"""
import json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
W = json.load(open(os.path.join(ROOT, 'out/shots.json')))
def go(w):
    n, c, a, z = w
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(z - a), '-i', os.path.join(ROOT, f'public/bioshock/footage/{c}.mp4'), '-vf', 'fps=4,scale=160:-2,signalstats,metadata=print:key=lavfi.signalstats.YDIF:file=-', '-an', '-f', 'null', '-'], capture_output=True, text=True).stdout
    y = [float(l.split('=')[1]) for l in r.splitlines() if 'YDIF' in l][1:]
    still = sum(v < 0.8 for v in y) / max(1, len(y))
    return n, c, a, z, still
for n, c, a, z, s in ThreadPoolExecutor(3).map(go, W):
    if s > 0.5: print(f'STATIC {s:.0%}  {n:6} {c:14} {a:.1f}-{z:.1f}')
print('motion check done')
