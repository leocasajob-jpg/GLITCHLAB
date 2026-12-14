"""Write out/hitandrun/qc/frames.json: the middle frame of every hook shot, chapter card and beat shot (global frames)."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(R, 'src/productions/hitandrun')
T = json.load(open(os.path.join(P, 'timeline.json'))); E = json.load(open(os.path.join(P, 'edit.json')))
fr = lambda s: round(s * 60)
body = T['hook_frames'] + 180
out = [{'frame': k * fr(0.62) + fr(0.31), 'label': f"hook.{k} {s.get('x')}"} for k, s in enumerate(E['hook'])]
out.append({'frame': T['hook_frames'] - 20, 'label': 'hook end'})
for s in T['sections']:
    out.append({'frame': body + (fr(s['start']) + fr(s['card_end'])) // 2, 'label': f"card {s['id']}"})
for b in T['beats']:
    shots = E['beats'].get(b['id'], [])
    if not shots: continue
    a = 0 if b['id'] == 'c01' else fr(b['start']); z = fr(b['vis_end']); W = sum(s.get('w', 1) for s in shots); t = a
    for k, s in enumerate(shots):
        n = z - t if k == len(shots) - 1 else round((z - a) * s.get('w', 1) / W)
        out.append({'frame': body + t + int(n * 0.6), 'label': f"{b['id']}.{k} {s.get('g') or s.get('x')}{' +' + s['o'] if s.get('o') else ''}"})
        t += n
out.append({'frame': body + fr(T['outro']['start']) + 300, 'label': 'outro'})
os.makedirs(os.path.join(R, 'out/hitandrun/qc'), exist_ok=True)
json.dump(out, open(os.path.join(R, 'out/hitandrun/qc/frames.json'), 'w'))
print(len(out), 'frames')
