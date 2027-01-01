"""Seals a production folder: checks produzione.json, writes impronte.json (SHA-256 of every file) and the ZIP to drop into produzioni/.
python pack_production.py FOLDER OUT.zip"""
import json, os, sys, zipfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'motore')); import comune
d, z = sys.argv[1:3]; P = comune.Production(d); files = sorted(os.path.relpath(os.path.join(b, n), d).replace(os.sep, '/') for b, _, N in os.walk(d) for n in N if '__pycache__' not in b and n != 'impronte.json')
must = [P.d['scena'], P.d['composizione']] + P.d.get('audio', []) + ([P.d['sottotitoli']['srt']] if P.d.get('sottotitoli') else []) + ([P.d['riferimento']] if P.d.get('riferimento') else []); lost = [m for m in must if m not in files]; assert not lost, lost
seen = {f for c in P.d['camere'] for f in range(c['da'], c['a'] + 1)}; assert seen == set(range(P.frames)) and all(P.needs(f) for f in range(P.frames)), 'every frame needs a camera and a pass'
json.dump({f: comune.digest(os.path.join(d, f)) for f in files}, open(os.path.join(d, 'impronte.json'), 'w'), indent=0)
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as q:
    for f in files + ['impronte.json']: q.write(os.path.join(d, f), f'{P.name}/{f}', zipfile.ZIP_STORED if f.endswith(('.blend', '.png', '.npz')) else None)
print(P.name, len(files), 'files', os.path.getsize(z) // 2 ** 20, 'MB')
