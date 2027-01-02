"""Prova completa su un film in miniatura: 3D vero sul processore, unione, audio, interruzioni, modifiche.
    GL_FFMPEG=CARTELLA python test/completa.py --blender ESEGUIBILE --python PYTHON_CON_BPY CARTELLA_DI_LAVORO
Serve un Python con numpy e OpenImageIO; `--blender` riceve gli stessi argomenti di Blender."""
import argparse, glob, json, os, shutil, signal, subprocess, sys, time

sys.dont_write_bytecode = True; QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI)
p = argparse.ArgumentParser(); p.add_argument('--blender', required=True); p.add_argument('--python', required=True); p.add_argument('dir'); a = p.parse_args(); T = os.path.abspath(a.dir); assert not os.path.exists(T), 'la cartella di lavoro deve essere nuova'; os.makedirs(T)
import numpy as np
import finta, film as F, spezzoni as V, audio as A, gestione as Q
import grafica as G

r = os.path.join(T, 'PC prova'); os.makedirs(r); d = finta.film(r); esiti = []; REG = [sys.executable, os.path.join(QUI, '..', 'motore', 'regista.py'), '--', '--root', r, '--blender', a.blender, '--device', 'CPU', '--procs', '2']


def prova(nome, ok, x=''): esiti.append(bool(ok)); print('ok     ' if ok else 'FALLITO', nome, x, flush=True)
def M(): return F.Film(d, r)
def S(i): return next(s for s in M().scene if s.id == i)
def vai(*x): q = subprocess.run([*REG, *x], capture_output=True, text=True, stdin=subprocess.DEVNULL); return q.returncode, q.stdout.replace('\r', '\n') + q.stderr
def cambia(p, **k): F.scrivi(p, dict(F.leggi(p), **k))
def quando():
    x = {}
    for q in glob.glob(os.path.join(glob.escape(M().lavoro), '**', '*.*'), recursive=True):
        if q.endswith(('.exr', '.png', '.mp4')):
            try: x[q] = os.stat(q).st_mtime_ns
            except FileNotFoundError: pass  # file provvisorio rinominato proprio adesso
    return x
def finito(n, c, t, e=0): prova(n, c == e, f'-> codice {c}' + ('' if c == e else '\n' + t[-1500:]))


def clip(p, film, n, tinta):
    yy, xx = np.mgrid[0:108, 0:192]
    def f():
        for i in range(n): y = ((xx + yy + i * 2) % 180 + 40).astype(np.uint8); yield y.tobytes() + bytes([tinta]) * (96 * 54) + bytes([255 - tinta]) * (96 * 54)
    V.codifica(p, film, V.MKV, V.mkv(film, f()), os.path.join(T, 'log'))


for i, k in (('010-apre', 1), ('030-gira', 2)):
    x = [f'{d}/condivisi/comune.blend'] if k == 2 else []
    if x: subprocess.run([a.python, QUI + '/scena_finta.py', x[0], '3'], check=True, capture_output=True); os.remove(f'{d}/condivisi/comune.txt'); cambia(f'{d}/scene/030-gira/scena.json', condivisi=['condivisi/comune.blend'])
    subprocess.run([a.python, QUI + '/scena_finta.py', f'{d}/scene/{i}/scena.blend', str(k), *x], check=True, capture_output=True)
clip(f'{d}/scene/020-sigla/clip.mp4', M(), 12, 90); clip(f'{d}/scene/040-testo/clip.mp4', M(), 40, 150); w, h = 60, 14; o = np.zeros((h, w, 4), np.float32); o[..., :] = (1, 1, 1, 1); o[2:-2, 2:-2, :3] = 0; os.makedirs(d + '/sottotitoli'); G.write_png(o, d + '/sottotitoli/a.png'); F.scrivi(d + '/sottotitoli/indice.json', {str(i): [['a.png', 65, 85]] for i in range(5, 20)}); open(d + '/sottotitoli/prova.srt', 'w').write('1\n00:00:00,083 --> 00:00:00,333\nciao\n')
x = F.leggi(d + '/film.json'); x['esportazione'] = dict(crf=4); x['sottotitoli'] = dict(srt='sottotitoli/prova.srt', grafica='sottotitoli'); x['scene'] = [dict(id='010-apre', da=2, fotogrammi=24), dict(id='020-sigla', fotogrammi=12), dict(id='030-gira', fotogrammi=14), dict(id='035-sfuma', tipo='raccordo', fotogrammi=6), dict(id='040-testo', da=6, fotogrammi=34)]; F.scrivi(d + '/film.json', x); finta.wav(d + '/audio/voce.wav', .35); finta.impronte(d)

print('--- stato prima di calcolare'); c, t = vai('--modo', 'stato'); prova('dice che cosa manca e non calcola', c == 5 and t.count('[MANCA]') == 5 and not quando(), f'-> codice {c}')
print('--- interruzioni forzate'); tagli = 0
for giro in range(14):
    q = subprocess.Popen(REG, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, stdin=subprocess.DEVNULL, start_new_session=True); ho = len(quando()); fine = time.time() + 60  # si taglia dopo qualche file nuovo, in punti diversi
    while q.poll() is None and time.time() < fine and len(quando()) < ho + 3 + giro % 4: time.sleep(.02)
    if q.poll() is not None: break
    os.killpg(q.pid, signal.SIGKILL); q.wait(); tagli += 1; n = quando(); vero = lambda k: 'tmp' not in os.path.basename(k); exr = [k for k in n if k.endswith('.exr') and vero(k)]
    if giro == 1 and exr: open(exr[-1], 'r+b').truncate(2500)  # un'immagine rovinata dallo spegnimento
    if giro > 1: male = [k for k in prima if k.endswith(('.exr', '.png')) and vero(k) and n.get(k) not in (None, prima[k])]; prova(f'taglio {giro + 1}: le immagini già fatte non si rifanno', len(male) <= 2, f'-> {len(exr)} immagini 3D, {len(male)} rifatte')
    prima = n
c, t = vai(); finito(f'dopo {tagli} interruzioni il film esce', c, t); m = M(); prova('tutte completate', all(s.stato()['stato'] == 'completata' for s in m.scene) and Q.pronto(m)); R = open(f'{r}/VIDEO/prova-RAPPORTO.txt', encoding='utf-8-sig').read(); prova('rapporto superato', 'ESITO: SUPERATO' in R, '' if 'ESITO: SUPERATO' in R else R); prova('sottotitoli, provino e stato consegnati', all(os.path.isfile(os.path.join(r, q)) for q in ('VIDEO/prova-con-sottotitoli.mp4', 'VIDEO/prova.srt', 'VIDEO/prova-provino.png', 'STATO-prova.txt')))
v = f'{r}/VIDEO/prova.mp4'; n, passi = V.tempi(v); prova('90 fotogrammi a ritmo regolare', n == m.n == 90 and len(passi) == 1, f'{n} {passi}'); z = V.controlli(v, m); prova('la sigla è identica all\'originale', z[24:36] == V.controlli(f'{d}/scene/020-sigla/clip.mp4', m)); prova('3D a 30 fps: immagini in coppia; a 60: tutte diverse', len({g for g in (S('010-apre').di_m(i) for i in range(24))}) == 12 and len({S('030-gira').di_m(i) for i in range(14)}) == 14)
b = list(V.fotogrammi(f'{r}/VIDEO/prova-con-sottotitoli.mp4', 192 * 108 * 3 // 2)); y = lambda i: np.frombuffer(b[i], np.uint8)[:192 * 108].reshape(108, 192); prova('la didascalia compare solo nei suoi tempi', y(10)[92, 90] < 30 and y(3)[92, 90] > 40 and y(22)[92, 90] > 40, f'{y(3)[92, 90]} {y(10)[92, 90]} {y(22)[92, 90]}')
m = M(); n = A.volume(v); fi = glob.glob(glob.escape(m.lavoro) + '/film/audio-*.wav'); prova('volume letto a flusso', -60 < n[0] < -5, f'{n[0]:.1f} LUFS'); pz = A.Pezzo(max(fi, key=os.path.getmtime)); x = pz.leggi(0, pz.n)[:, 0]; g = lambda s0, s1: np.sqrt((x[int(s0 * 48000):int(s1 * 48000)] ** 2).mean()); prova('musica abbassata sotto la sigla', g(.45, .55) < .3 * g(1.1, 1.4), f'{g(.45, .55):.4f} contro {g(1.1, 1.4):.4f}')
a0 = quando(); c, t = vai(); prova('riavviando non si fa nulla', c == 0 and 'Già pronto' in t and quando() == a0)


def resoconto():
    """La parte QUESTA ESECUZIONE del RAPPORTO, letta come la legge una persona."""
    import re
    t = open(f'{r}/VIDEO/prova-RAPPORTO.txt', encoding='utf-8-sig').read(); q = re.search(r'\nQUESTA ESECUZIONE\n(.*?)\n\nSCENE\n', t, re.S)
    if not q: return None
    q = q[1]; m, s = map(int, re.search(r'Tempo totale: (\d+) min (\d+) s', q).groups())
    return dict(rifatte=set(re.findall(r'^    (\S+): (?:3D|rimontata|solo)', q, re.M)), riusate=int(re.search(r'riutilizzate: (\d+)', q)[1]), calcolate=int(re.search(r'3D calcolate: (\d+)', q)[1]), secondi=m * 60 + s)


def modifica(nome, f, tocca, mai=('.exr',), codice=0):
    """Dopo la modifica si rifanno solo i risultati di `tocca`, e mai i file di tipo `mai`; niente di prima sparisce."""
    prima = quando(); f(); finta.impronte(d); t0 = time.time(); c, t = vai(); ora = quando(); nuovi = {q for q in ora if prima.get(q) != ora[q] and os.sep + 'film' + os.sep not in q and 'tmp' not in os.path.basename(q)}; scene = {os.path.relpath(q, M().lavoro).split(os.sep)[0] for q in nuovi}; persi = [q for q in prima if q not in ora and os.sep + 'film' + os.sep not in q and 'tmp' not in os.path.basename(q)]
    prova(nome, c == codice and scene == set(tocca) and not [q for q in nuovi if q.endswith(mai)] and not persi, f'-> {sorted(scene)}, {len(nuovi)} file nuovi, {len(persi)} spariti, {time.time() - t0:.0f} s' + ('' if c == codice else f'\ncodice {c}\n' + t[-1200:]))
    x = resoconto(); exr = sum(q.endswith('.exr') for q in nuovi); prova('  il resoconto dice il vero', x and x['rifatte'] == scene and x['calcolate'] == exr and x['riusate'] == len(M().scene) - len(scene) and x['secondi'] <= time.time() - t0, f"-> {exr} immagini 3D nuove, resoconto {x}")
print('--- modifiche'); J = lambda i: f'{d}/scene/{i}/scena.json'; h0 = V.controlli(v, M())
modifica('voce nuova: nessuna scena rifatta', lambda: finta.wav(d + '/audio/voce.wav', .3, 330), [], ('.exr', '.png')); prova('immagini del film identiche', V.controlli(v, M()) == h0); prova('il video di prima è conservato', len(glob.glob(glob.escape(r) + '/VIDEO/precedenti/prova-2*.mp4')) == 1)
modifica('effetto sonoro aggiunto: nessuna scena rifatta', lambda: (finta.wav(d + '/audio/colpo.wav', .1, 800), cambia(d + '/film.json', audio=dict(F.leggi(d + '/film.json')['audio'], effetti=[dict(file='audio/colpo.wav', scena='030-gira', da=.05)]))), [], ('.exr', '.png'))
def dida(): o[..., 0] = .4; G.write_png(o, d + '/sottotitoli/a.png')
modifica('didascalia nuova: solo la sua scena, senza 3D', dida, ['010-apre'], ('.exr', '.png')); modifica('colori di una scena: senza 3D; si rifà anche il raccordo che la usa', lambda: open(f'{d}/scene/030-gira/colori.py', 'w').write(finta.COMPONI.replace('1.0', '0.8')), ['030-gira', '035-sfuma'])
modifica('filmato sostituito: lui e il raccordo', lambda: clip(f'{d}/scene/040-testo/clip.mp4', M(), 40, 60), ['035-sfuma', '040-testo'], ('.exr', '.png')); modifica('campioni di una scena 3D: solo lei', lambda: cambia(J('010-apre'), campioni=6), ['010-apre'], ()); modifica('e tornando indietro non si ricalcola nulla', lambda: cambia(J('010-apre'), campioni=4), [], ('.exr', '.png')); modifica('da 30 a 60 fps: solo lei', lambda: cambia(J('010-apre'), fps=60), ['010-apre'], ())
print('--- guasti'); blend = f'{d}/scene/010-apre/scena.blend'; copia = open(blend, 'rb').read(); cond = J('030-gira'); cambia(cond, condivisi=[], campioni=5); finta.impronte(d); cambia(J('010-apre'), campioni=5); finta.impronte(d); c, t = vai(); x = {s.id: s.stato()['stato'] for s in M().scene}; prova('una scena sbagliata non ferma le altre', c == 2 and x['010-apre'] == 'completata' and x['030-gira'] != 'completata' and 'non è dichiarato' in t, f'-> {x}'); cambia(cond, condivisi=['condivisi/comune.blend']); finta.impronte(d); c, t = vai(); finito('corretta, riparte solo da quella', c, t)
open(blend, 'ab').write(b'!'); c, t = vai(); prova('file rovinato nel pacchetto: si ferma e lo dice', c == 2 and 'danneggiati' in t); open(blend, 'wb').write(copia); mp = S('040-testo').video(); q = open(mp, 'r+b'); q.seek(3000); q.write(b'\0' * 64); q.close(); open(d + '/film.json', 'a').write('\n'); cambia(d + '/film.json', titolo='Prova 2', controlli=dict(lufs=[-61, -5]), audio=dict(voce=[dict(file='audio/voce.wav')])); finta.impronte(d); c, t = vai(); prova('spezzone rovinato sul disco: se ne accorge e rifà solo quello', c == 0 and 'solo quella' in t and os.path.isfile(mp + '.rotto'), f'-> {c}')
print('--- audio'); finta.wav(d + '/audio/voce.wav', .5); finta.impronte(d); c, t = vai(); prova('voce sopra la sigla: segnalata', c == 2 and 'GUARDA  La voce tace' in open(f'{r}/VIDEO/prova-RAPPORTO.txt', encoding='utf-8-sig').read())
print(f'\n{sum(esiti)} prove riuscite su {len(esiti)}'); sys.exit(0 if all(esiti) else 1)
