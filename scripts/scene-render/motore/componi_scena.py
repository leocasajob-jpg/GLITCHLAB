"""Passo sul processore, più copie insieme: passaggi 3D -> fotogrammi finiti di una scena. Lavora mentre la scheda calcola ancora.
compose(f, passaggi, tmp) è quella del motore precedente; f è il fotogramma dell'animazione, a 60 fps anche con mezzo fotogramma."""
import argparse, importlib, os, sys, time, traceback
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1'); os.environ.setdefault('OMP_NUM_THREADS', '1')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import film as F
from film import comune
p = argparse.ArgumentParser(); [p.add_argument(x, required=True) for x in ('--film', '--root', '--scena', '--log')]; p.add_argument('--worker', type=int); p.add_argument('--workers', type=int); p.add_argument('--beat', default=''); a = comune.args(p); say = comune.Log(a.log)


def main():
    import OpenImageIO as oiio, grafica as G
    oiio.attribute('threads', 1); S = next(s for s in F.Film(a.film, a.root).scene if s.id == a.scena); sys.path.insert(0, S.cartella); C = importlib.import_module(S.d['composizione'][:-3]); G2 = G.Overlays(S.p(S.d['grafica'])) if S.d.get('grafica') else None
    fuori = S.dove('finali'); todo = [g for g in S.da_comporre() if g % a.workers == a.worker]; male = {}
    while todo:
        resto = []; comune.alive(a.beat)
        for g in todo:
            comune.alive(a.beat); f = S.f(g); file = {k: S.exr(k, g) for k in S.servono(f)}
            if not all(comune.image_ok(q) for q in file.values()): resto.append(g); continue
            t = time.time(); letti = {}

            def leggi(k):
                if k not in letti:
                    try: letti[k] = G.read_exr(file[k])
                    except Exception as e:  # rovinato da un'interruzione: la scheda lo rifà, il file rotto resta da parte
                        os.replace(file[k], file[k] + '.rotto'); raise OSError(f'DAMAGED {k} {g}') from e
                return letti[k]
            try: x = C.compose(f, leggi, os.path.join(fuori, f'tmp{a.worker}.png'))
            except OSError as e:
                if 'DAMAGED' not in str(e) or male.get(g, 0) > 2: raise
                male[g] = male.get(g, 0) + 1; say('damaged', g=g, text=str(e)); resto.append(g); continue
            x = G2.over(x, int(f)) if G2 else x; G.write_png(x, S.png(g), g); say('compose', g=g, s=round(time.time() - t, 2))
        if resto and len(resto) == len(todo):
            if os.path.exists(os.path.join(fuori, 'FERMA')): break
            time.sleep(.5)
        todo = resto
    say('end', missing=len(todo))


try: main(); code = 0
except BaseException as e: say('error', text=f'{type(e).__name__}: {e}'[:600]); traceback.print_exc(); code = 3
sys.stdout.flush(); sys.stderr.flush(); os._exit(code)
