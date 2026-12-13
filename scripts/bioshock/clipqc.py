"""Write scripts/bioshock/clips.qc.json (read by preflight.py / check_shots.py): ffprobe of every excerpt and
black-frame detection over every source window the edit uses (+/-0.5 s). Run after plan_check.py --dump.
  python3 -I scripts/bioshock/clipqc.py"""
import json, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
clips = json.load(open(os.path.join(ROOT, 'scripts/bioshock/clips.json')))['clips']
W = json.load(open(os.path.join(ROOT, 'out/shots.json')))

def probe(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate:format=duration', '-of', 'json', f], capture_output=True, text=True)
    j = json.loads(r.stdout); s = j['streams'][0]
    return {'dur': float(j['format']['duration']), 'w': s['width'], 'h': s['height'], 'fps': s['r_frame_rate']}

def black(f, a, z):
    r = subprocess.run(['ffmpeg', '-v', 'info', '-ss', str(max(0, a)), '-t', str(z - max(0, a)), '-i', f, '-vf', 'scale=320:-2,blackdetect=d=0.1:pix_th=0.10', '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return [[round(max(0, a) + float(x), 2), round(max(0, a) + float(y), 2)] for x, y in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', r)]

def one(c):
    f = os.path.join(ROOT, 'public/bioshock/footage', f"{c['id']}.mp4")
    p = probe(f)
    wins = sorted([(a - 0.5, z + 0.5) for _, cid, a, z in W if cid == c['id']])
    spans = [s for a, z in wins for s in black(f, a, min(z, p['dur']))]
    issues = [] if p['w'] >= 1920 and p['h'] >= 1080 else [f"low resolution {p['w']}x{p['h']}"]
    return c['id'], {'probe': p, 'scan': {'black': sorted(map(list, {tuple(s) for s in spans})), 'windows_scanned': [[round(a, 2), round(z, 2)] for a, z in wins]}, 'issues': issues}

with ThreadPoolExecutor(4) as ex:
    out = dict(ex.map(one, clips))
json.dump({'clips': out}, open(os.path.join(ROOT, 'scripts/bioshock/clips.qc.json'), 'w'), indent=1)
print(f"{len(out)} clips probed; black spans in used windows: {sum(len(v['scan']['black']) for v in out.values())}")
