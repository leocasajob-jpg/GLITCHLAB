"""Automatic QC of a rendered file (preview or master). Results cached in out/<slug>/qc/<file>.json.

  python3 -I scripts/production/qc_render.py <file.mp4> [--master | --preview] [--allow-black S-E,S-E]

Master spec: 2560x1440 or 3840x2160 (RES=2160), 60 fps, -14 LUFS integrated (+-1), true peak <= -1 dBTP.
Preview spec: 1280x720, 60 fps; loudness reported, not enforced.
Also: black spans over 0.25 s (except --allow-black ranges, in seconds) and frozen spans over 4 s.
Prints one summary line, exit 1 on any failure. A file already checked (same name + size) is not decoded again.
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))  # works under python3 -I
from common import ROOT, die, ff, fkey, load, probe, save


def main(a):
    if not a:
        die(__doc__)
    f = Path(a[0]).resolve()
    master = '--master' in a
    allow = []
    if '--allow-black' in a:
        allow = [tuple(map(float, r.split('-'))) for r in a[a.index('--allow-black') + 1].split(',')]
    cache_p = ROOT / 'out/qc' / (f.name + '.json')
    c = load(cache_p, {})
    if c.get('key') != fkey(f):
        p = probe(f)
        r = ff(['-i', str(f), '-vf', 'blackdetect=d=0.25:pix_th=0.06,freezedetect=n=0.002:d=4', '-af', 'ebur128=peak=true', '-f', 'null', '-'], check=False).stderr
        s = r[r.rfind('Summary:'):]
        c = {'key': fkey(f), 'probe': p,
             'black': [[float(x), float(y)] for x, y in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', r)],
             'freeze': [float(x) for x in re.findall(r'freeze_start: ([\d.]+)', r)],
             'I': float(re.search(r'I:\s+(-?[\d.]+)', s).group(1)),
             'TP': float(re.search(r'Peak:\s+(-?[\d.inf]+)', s).group(1)),
             'LRA': float(re.search(r'LRA:\s+(-?[\d.]+)', s).group(1))}
        save(cache_p, c)
    p, fails = c['probe'], []
    want = [(2560, 1440), (3840, 2160)] if master else [(1280, 720)]
    if (p['w'], p['h']) not in want:
        fails.append(f"size {p['w']}x{p['h']} not in {want}")
    if not p['fps'] or abs(p['fps'] - 60) > 0.05:
        fails.append(f"fps {p['fps']} != 60")
    black = [b for b in c['black'] if not any(x <= b[0] and b[1] <= y for x, y in allow)]
    if black:
        fails.append(f'black {black}')
    if c['freeze']:
        fails.append(f"frozen from {c['freeze']}")
    if master and abs(c['I'] + 14) > 1:
        fails.append(f"loudness {c['I']} LUFS (target -14)")
    if master and c['TP'] > -1:
        fails.append(f"true peak {c['TP']} dBTP > -1")
    print(f"qc {f.name}: {p['w']}x{p['h']}@{p['fps']} {p['dur'] / 60:.2f} min, {c['I']} LUFS, TP {c['TP']}, LRA {c['LRA']} -> "
          + ('OK' if not fails else 'FAIL: ' + '; '.join(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main(sys.argv[1:])
