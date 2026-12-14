"""Find where things happen in a long source without watching it: scene cuts + ONE contact sheet image.

  scenes.py <file> [--from S] [--to S] [--thresh 0.35] [--every 20]
      Detects scene changes (cached in assets/library/index.json per range) and writes one contact sheet
      out/sheets/<file>-<from>-<to>.jpg: up to 48 timecoded thumbnails (scene starts, or one every N s).
      Look at the sheet (one image read), then pick clip start times. Never step through frames one by one.
  scenes.py --at <file> t1,t2,...   one sheet with just those moments (e.g. to confirm a cut point)

The thumbnails are 320 px wide with the source time burned in, so the sheet maps straight to clips.json.
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))  # works under python3 -I
from common import LIB_INDEX, ROOT, die, ff, fkey, load, probe, save

FONT = next((str(p) for p in [Path('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf')] if p.exists()), None)


def sheet(src: Path, times: list[float], out: Path, cols=6):
    """Grab each time with a fast input seek, label it, tile. One ffmpeg per frame keeps decoding minimal."""
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.parent / (out.stem + '_t')
    tmp.mkdir(exist_ok=True)
    for i, t in enumerate(times):
        lbl = f'{int(t // 60)}\\:{t % 60:05.2f}'
        dt = f",drawtext=text='{lbl}':x=6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6" + (f':fontfile={FONT}' if FONT else '')
        ff(['-y', '-loglevel', 'error', '-ss', f'{t:.3f}', '-i', str(src), '-frames:v', '1', '-vf', 'scale=320:-2' + dt, str(tmp / f'{i:03d}.png')])
    rows = (len(times) + cols - 1) // cols
    ff(['-y', '-loglevel', 'error', '-framerate', '1', '-i', str(tmp / '%03d.png'), '-vf', f'tile={cols}x{rows}:padding=4:color=gray', '-frames:v', '1', '-q:v', '4', str(out)])
    for f in tmp.iterdir():
        f.unlink()
    tmp.rmdir()
    print(f'sheet: {out.relative_to(ROOT)} ({len(times)} frames)')


def main(a):
    if not a:
        die(__doc__)
    if a[0] == '--at':
        src = Path(a[1])
        ts = [float(x) for x in a[2].split(',')]
        sheet(src, ts, ROOT / f'out/sheets/{src.stem}-at-{int(ts[0])}.jpg')
        return
    src = Path(a[0])
    opt = lambda k, d: float(a[a.index(k) + 1]) if k in a else d
    p = probe(src)
    t0, t1 = opt('--from', 0.0), opt('--to', p['dur'])
    th, every = opt('--thresh', 0.35), opt('--every', 0)
    idx = load(LIB_INDEX, {'files': {}})
    e = idx['files'].setdefault(fkey(src), {'file': src.name, 'probe': p})
    rk = f'{t0:.0f}-{t1:.0f}@{th}'
    cuts = e.setdefault('scenes', {}).get(rk)
    if cuts is None:
        r = ff(['-ss', str(t0), '-t', str(t1 - t0), '-i', str(src), '-an', '-vf', f"scale=160:-2,select='gt(scene,{th})',showinfo", '-f', 'null', '-'], check=False).stderr
        cuts = [round(float(x) + t0, 2) for x in re.findall(r'pts_time:([\d.]+)', r)]
        e['scenes'][rk] = cuts
        save(LIB_INDEX, idx)
    print(f'{len(cuts)} scene changes in {t0:.0f}-{t1:.0f}s: ' + ' '.join(f'{c:.1f}' for c in cuts[:200]))
    times = [t0 + i * every for i in range(int((t1 - t0) // every))] if every else [t0 + 0.5] + [c + 0.4 for c in cuts]
    if len(times) > 48:
        step = len(times) / 48
        times = [times[int(i * step)] for i in range(48)]
    sheet(src, times, ROOT / f'out/sheets/{src.stem}-{int(t0)}-{int(t1)}.jpg')


if __name__ == '__main__':
    main(sys.argv[1:])
