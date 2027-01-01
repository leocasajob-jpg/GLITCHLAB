"""Spazio insufficiente e chiusure forzate durante montaggio e unione, sulla cartella già completata da completa.py.
    GL_FFMPEG=CARTELLA python test/limiti.py --blender ESEGUIBILE CARTELLA_DI_COMPLETA"""
import argparse, glob, os, signal, subprocess, sys, time

sys.dont_write_bytecode = True; QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI)
p = argparse.ArgumentParser(); p.add_argument('--blender', required=True); p.add_argument('dir'); a = p.parse_args()
import finta, film as F, spezzoni as V, gestione as Q
r = os.path.join(os.path.abspath(a.dir), 'PC prova'); d = r + '/produzioni/prova'; REGISTA = os.path.join(QUI, '..', 'motore', 'regista.py'); ARG = ['--root', r, '--blender', a.blender, '--device', 'CPU']; esiti = []
# lo stesso regista, con un disco finto: `liberi` MB, poi `dopo` MB dal quinto controllo
DISCO = "import sys,shutil,runpy,collections;L=[float(x)*1e6 for x in sys.argv[1:3]];n=[0];U=collections.namedtuple('U','total used free')\ndef f(p): n[0]+=1; return U(10**12,0,L[n[0]>4])\nshutil.disk_usage=f;sys.argv=[sys.argv[3],*sys.argv[4:]];sys.path.insert(0,__import__('os').path.dirname(sys.argv[0]));runpy.run_path(sys.argv[0],run_name='__main__')"


def prova(n, ok, x=''): esiti.append(bool(ok)); print('ok     ' if ok else 'FALLITO', n, x, flush=True)
def M(): return F.Film(d, r)
def file(): return {q: os.path.getsize(q) for q in glob.glob(os.path.join(glob.escape(M().lavoro), '**', '*.*'), recursive=True) if q.endswith(('.exr', '.png', '.mp4')) and 'tmp' not in os.path.basename(q)}
def vai(cmd): q = subprocess.run(cmd, capture_output=True, text=True, stdin=subprocess.DEVNULL); return q.returncode, q.stdout.replace('\r', '\n') + q.stderr
def cambia(p, **k): F.scrivi(p, dict(F.leggi(p), **k))
NORMALE = [sys.executable, REGISTA, '--', *ARG]; disco = lambda *mb: [sys.executable, '-c', DISCO, *map(str, mb), REGISTA, '--', *ARG]

J = d + '/scene/010-apre/scena.json'; cambia(J, campioni=7); finta.impronte(d); prima = file()
c, t = vai(disco(Q.RISERVA - 500, Q.RISERVA - 500)); prova('spazio insufficiente: si ferma prima di calcolare', c == 2 and 'Spazio insufficiente' in t and file() == prima, f'-> codice {c}')
c, t = vai(disco(900000, 200)); prova('spazio che finisce durante il calcolo: si ferma e non cancella nulla', c == 2 and 'sta finendo' in t and not set(prima) - set(file()), f'-> codice {c}')
c, t = vai(NORMALE); v = r + '/VIDEO/prova.mp4'; prova('con lo spazio di nuovo libero finisce', os.path.isfile(v) and all(s.stato()['stato'] == 'completata' for s in M().scene), f'-> codice {c}'); giusto = V.controlli(v, M()); consegnati = set(glob.glob(r + '/VIDEO/**/*.mp4', recursive=True))

print('--- chiusure forzate durante montaggio e unione'); cambia(d + '/film.json', esportazione=dict(crf=6)); finta.impronte(d); tagli = []; prima = file(); ritardi = [0, .15, .3, .5, .8, 0, .2, .4, .6, 1]
for giro, k in enumerate(ritardi):
    fase = ('spezzone-', 'sottotitoli-', 'film' + os.sep)[giro % 3]; q = subprocess.Popen(NORMALE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, stdin=subprocess.DEVNULL, start_new_session=True); t0 = time.time(); visto = ''
    while q.poll() is None and time.time() - t0 < 60:
        x = [p for p in glob.glob(os.path.join(glob.escape(M().lavoro), '**', '*.mp4*'), recursive=True) if fase in p and os.path.getmtime(p) >= t0]
        if x: visto = os.path.basename(x[0]); break
        time.sleep(.01)
    if q.poll() is not None: break
    time.sleep(k); os.killpg(q.pid, signal.SIGKILL); q.wait(); tagli.append(visto)
c, t = vai(NORMALE); m = M(); x = V.controlli(v, m)
prova(f'dopo {len(tagli)} chiusure il film è completo', len(tagli) >= 3 and len(x) == m.n and all(s.stato()['stato'] == 'completata' for s in m.scene) and [q for s in m.scene for q in s.sigillo()['controlli']] == x, f'-> tagliato su {sorted(set(tagli))}')
prova('i video consegnati prima ci sono ancora', len(glob.glob(r + '/VIDEO/**/*.mp4', recursive=True)) >= len(consegnati)); prova('nessuna immagine 3D rifatta o sparita', {q: n for q, n in file().items() if q.endswith(('.exr', '.png')) and 'provino' not in q} == {q: n for q, n in prima.items() if q.endswith(('.exr', '.png')) and 'provino' not in q})
print('--- unione di molti spezzoni'); import random, types; random.seed(3); w = os.path.join(r, 'lavoro', 'prova-unione'); os.makedirs(w, exist_ok=True); K = []
for i, n in enumerate((1, 2, 3, 5, 7, 11, 24, 40)): q = f'{w}/{i}.mp4'; V.codifica(q, m, V.MKV, V.mkv(m, (bytes([(40 + g * 9 + i) % 200 + 20]) * (192 * 108 * 3 // 2) for g in range(n))), w + '/log'); K.append((q, n))
P = [random.choice(K) for _ in range(120)]; V.unisci(types.SimpleNamespace(fps=m.fps, scene=[types.SimpleNamespace(n=n) for _, n in P]), [q for q, _ in P], d + '/audio/voce.wav', w + '/unito.mp4', w, w + '/log'); n, passi = V.tempi(w + '/unito.mp4'); prova('120 spezzoni cortissimi uniti a ritmo regolare', n == sum(k for _, k in P) and len(passi) == 1, f'-> {n} fotogrammi, distanze {passi}')
print(f'\n{sum(esiti)} prove riuscite su {len(esiti)}'); sys.exit(0 if all(esiti) else 1)
