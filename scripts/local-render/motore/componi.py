"""CPU step, several at once: passes -> finished frames, with logo, titles and subtitles. Works while the GPU is still rendering.
blender -b --factory-startup --python componi.py -- --prod DIR --src DIR --out DIR --preset P --worker 0 --workers 6 --log FILE"""
import argparse, importlib, os, sys, time, traceback
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1'); os.environ.setdefault('OMP_NUM_THREADS', '1')
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import comune
p = argparse.ArgumentParser(); [p.add_argument(x, required=True) for x in ('--prod', '--src', '--out', '--preset', '--log')]; p.add_argument('--worker', type=int); p.add_argument('--workers', type=int); p.add_argument('--beat', default=''); a = comune.args(p); say = comune.Log(a.log)


def main():
    import numpy as np, OpenImageIO as oiio, grafica as G
    oiio.attribute('threads', 1); P = comune.Production(a.prod, a.preset); sys.path.insert(0, P.dir); C = importlib.import_module(P.d['composizione'][:-3]); graphics = G.Overlays(P.path(P.d['grafica'])) if P.d.get('grafica') else None; subs = G.Overlays(P.path(P.d['sottotitoli']['grafica'])) if P.d.get('sottotitoli', {}).get('grafica') else None
    todo = [f for f in range(P.frames) if f % a.workers == a.worker]; bad = {}
    while todo:
        rest = []
        comune.alive(a.beat)
        for f in todo:
            comune.alive(a.beat)
            dst, sub = f'{a.out}/f_{f:05d}.png', f'{a.out}/s_{f:05d}.png'; want = subs and subs.has(f)
            if comune.image_ok(dst) and (not want or comune.image_ok(sub)): continue
            files = {k: f'{a.src}/{k}_{f:05d}.exr' for k in P.needs(f)}
            if not all(comune.image_ok(q) for q in files.values()): rest.append(f); continue
            t = time.time(); cache = {}
            def read(k):
                if k not in cache:
                    try: cache[k] = G.read_exr(files[k])
                    except Exception as e:  # damaged by an interruption: the GPU step renders it again
                        os.replace(files[k], files[k] + '.rotto'); raise OSError(f'DAMAGED {k} {f}') from e
                return cache[k]
            try: x = C.compose(f, read, f'{a.out}/tmp{a.worker}.png')
            except OSError as e:
                if 'DAMAGED' not in str(e) or bad.get(f, 0) > 2: raise
                bad[f] = bad.get(f, 0) + 1; say('damaged', f=f, text=str(e)); rest.append(f); continue
            x = graphics.over(x, f) if graphics else x; G.write_png(x, dst, f)
            if want: G.write_png(subs.over(x, f), sub, f)
            say('compose', f=f, s=round(time.time() - t, 2))
        if rest and len(rest) == len(todo):
            if os.path.exists(f'{a.out}/FERMA'): break
            time.sleep(.5)
        todo = rest
    say('end', missing=len(todo))


try: main(); code = 0
except BaseException as e: say('error', text=f'{type(e).__name__}: {e}'[:600]); traceback.print_exc(); code = 3
sys.stdout.flush(); sys.stderr.flush(); os._exit(code)
