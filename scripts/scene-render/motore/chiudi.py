"""Chiude una scena (spezzone video, controlli, sigillo) oppure il film (unione, audio, controlli, rapporto).
blender -b --factory-startup --python chiudi.py -- --film DIR --root DIR [--scena ID]"""
import argparse, json, os, shutil, statistics, subprocess, sys, time, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import zlib
import numpy as np
import film as F, spezzoni as V, audio as A
import grafica as G
from film import comune
p = argparse.ArgumentParser(); [p.add_argument(x, required=True) for x in ('--film', '--root')]; p.add_argument('--scena', default=''); a = comune.args(p); M = F.Film(a.film, a.root); W, H = M.w, M.h; Y = W * H; prove = []


def prova(n, ok, v): prove.append([n, bool(ok), str(v)]); print(('OK   ' if ok else 'GUARDA ') + n, v, flush=True)
def esito(x): return 'SUPERATO' if all(q[1] for q in x) else 'DA GUARDARE'
def tinta(b): v = np.frombuffer(b, np.uint8); return [float(q[::7].mean()) for q in (v[:Y], v[Y:Y * 5 // 4], v[Y * 5 // 4:])]


def segna(fotogrammi, L):
    for b in fotogrammi: L.append(tinta(b)); yield b


def colori(nome, prima, dopo):
    """I tre piani dell'immagine prima e dopo la codifica: nessuno spostamento di colore."""
    d = np.abs(np.array(prima) - np.array(dopo)).max() if len(prima) == len(dopo) else 99; prova(nome, d < .5, f'scarto massimo {d:.2f} su 255')


def luce(b): return float(np.frombuffer(b, np.uint8, Y).reshape(H, W)[::8, ::8].mean() - 16) * 255 / 219


# ---------- fotogrammi di una scena, in ordine di film
def piccola(x): h, w = x.shape[:2]; k = max(2, h // 135); return x[:h // k * k, :w // k * k, :3].reshape(h // k, k, w // k, k, 3).mean((1, 3)) * 255


def da_png(S, mini):
    """Byte PNG di ogni fotogramma del film; a 30 fps ogni immagine esce due volte. Riempie `mini` per il controllo."""
    prima, b = None, None
    for m in range(S.n):
        g = S.di_m(m)
        if g != prima:
            try: x = G.read_png(S.png(g)); assert x.shape[:2] == (H, W)
            except Exception: os.replace(S.png(g), S.png(g) + '.rotto'); print('rovinato', S.png(g), flush=True); raise Rotto()
            mini[g] = piccola(x); prima = g
            with open(S.png(g), 'rb') as f: b = f.read()
        yield b


class Rotto(Exception): pass


def da_file(S, da, n, formato='yuv420p', filtro=None):
    """Fotogrammi di un filmato al ritmo del film, da `da` per `n`."""
    i = V.info(S.file); passo = M.fps / i['fps']
    if passo not in (1, 2) or (i['w'], i['h']) != (W, H): raise F.Errore(f'{S.id}: il filmato è {i["w"]}x{i["h"]} a {i["fps"]:g} fps, il film {W}x{H} a {M.fps}')
    if i['spazio'] != 'bt709' or i['gamma'] == 'pc': raise F.Errore(f'{S.id}: il filmato va esportato con i colori BT.709')
    passo = int(passo); g0, g1 = da // passo, (da + n - 1) // passo; byte = Y * 3 // (1 if formato == 'rgb24' else 2); m = da
    for g, b in enumerate(V.fotogrammi(S.file, byte, formato, filtro, g0, g1 - g0 + 1), g0):
        while m < da + n and m // passo == g: yield b; m += 1
    if m != da + n: raise F.Errore(f'{S.id}: il filmato è più corto di quanto chiede il film')


TORGB = 'zscale=matrixin=709:rangein=limited:matrix=gbr:range=full,format=gbrp,format=rgb24'


def rgb(S, da, n):
    """Fotogrammi decimali 0..1 di una scena qualsiasi, per i raccordi."""
    if S.tipo == '3d':
        for m in range(da, da + n): yield G.read_png(S.png(m * S.fps // M.fps))[..., :3]
    else:
        for b in da_file(S, da, n, 'rgb24', TORGB): yield np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32) / 255


def raccordo(S):
    """Dissolvenza: i fotogrammi dopo lo stacco della scena prima, quelli prima dell'inizio della scena dopo."""
    x, y = S.vicine()
    if y.da < S.n or (x.tipo == '3d' and (x.da + x.n + S.n - 1) * x.fps // M.fps >= x.passi): raise F.Errore(f'{S.id}: le scene vicine non hanno {S.n} fotogrammi in più per la dissolvenza')
    for i, (p, q) in enumerate(zip(rgb(x, x.da + x.n, S.n), rgb(y, y.da - S.n, S.n))): t = G.smooth(0, 1, (i + 1) / (S.n + 1)); yield p * (1 - t) + q * t


def yuv(x, i):
    """RGB 0..1 -> yuv420p BT.709, con rumore di arrotondamento come nel resto del film."""
    r, g, b = (x[..., c] for c in range(3)); y = .2126 * r + .7152 * g + .0722 * b; c = lambda v: v.reshape(H // 2, 2, W // 2, 2).mean((1, 3)); n = np.random.default_rng(i).random((H, W), np.float32)
    return b''.join(np.floor(q).clip(0, 255).astype(np.uint8).tobytes() for q in (16 + 219 * y + n, 128.5 + 224 * c(b - y) / 1.8556, 128.5 + 224 * c(r - y) / 1.5748))


# ---------- sottotitoli: si sommano allo spezzone già fatto, quindi il 3D e i colori non si toccano
class Scritte:
    def __init__(self, S): self.S, self.base, self.memo = S, os.path.join(M.cartella, *M.sottotitoli['grafica'].split('/')), (None, None)

    def strato(self, e):
        k = json.dumps(e)
        if self.memo[0] != k:
            L = []
            for n, px, py in e:
                o = G.read_png(os.path.join(self.base, n)); h, w = o.shape[:2]; x0, y0 = px // 2 * 2, py // 2 * 2; q = np.zeros(((py + h - y0 + 1) // 2 * 2, (px + w - x0 + 1) // 2 * 2, 4), np.float32); q[py - y0:py - y0 + h, px - x0:px - x0 + w] = o; q = q[:H - y0, :W - x0]
                r, g, b, t = (q[..., c] for c in range(4)); y = .2126 * r + .7152 * g + .0722 * b; c = lambda v: v.reshape(v.shape[0] // 2, 2, v.shape[1] // 2, 2).mean((1, 3)); L.append((x0, y0, [(16 * t + 219 * y, t), (c(128 * t + 224 * (b - y) / 1.8556), c(t)), (c(128 * t + 224 * (r - y) / 1.5748), c(t))]))
            self.memo = (k, L)
        return self.memo[1]

    def sopra(self, b, m):
        e = M._ind.get(str(self.S.inizio + m))
        if not e: return b
        a = np.frombuffer(b, np.uint8).copy(); P = [a[:Y].reshape(H, W), a[Y:Y * 5 // 4].reshape(H // 2, W // 2), a[Y * 5 // 4:].reshape(H // 2, W // 2)]
        for x0, y0, C in self.strato(e):
            for p, (v, t), d in zip(P, C, (1, 2, 2)): s = p[y0 // d:y0 // d + t.shape[0], x0 // d:x0 // d + t.shape[1]]; s[:] = np.round(s * (1 - t) + v).clip(0, 255)
        return a.tobytes()


# ---------- scena
def sigilla(S, livello, dst, extra):
    """Ultima cosa scritta: da qui in poi la scena è completata."""
    F.scrivi(S.dove(livello, '.json'), dict(scena=S.id, livello=livello, firma=S.firma(livello), byte=os.path.getsize(dst), sha256=comune.digest(dst), esito=esito(prove), prove=list(prove), quando=time.strftime('%d/%m/%Y %H:%M'), **extra)); S.ricorda(livello)
    for l in S.fonti():
        if livello == 'spezzone' and l.startswith(('calcolo', 'finali')): S.ricorda(l)


def scena(S):
    t0 = time.time(); os.makedirs(S.lavoro, exist_ok=True); log = os.path.join(S.lavoro, 'ffmpeg.log')
    if not S.video():
        dst = S.dove('spezzone', '.mp4'); mini = {}; origine, resa = [], []; x = {}
        if S.tipo == '3d': V.codifica(dst, M, V.png(M), da_png(S, mini), log, filtro=V.RGB)
        elif S.tipo == 'raccordo': V.codifica(dst, M, V.MKV, V.mkv(M, segna((yuv(q, i) for i, q in enumerate(raccordo(S))), origine)), log)
        else:
            i = V.info(S.file); intero = not S.da and i['n'] == S.n and V.adatto(i, M)
            if S.sigla and not intero: raise F.Errore(f'{S.id}: la sigla va usata intera e così com\'è ({i["n"]} fotogrammi a {i["fps"]:g} fps)')
            if intero: shutil.copyfile(S.file, dst + '.tmp'); os.replace(dst + '.tmp', dst)
            else: V.codifica(dst, M, V.MKV, V.mkv(M, segna(da_file(S, S.da, S.n), origine)), log)
        i = V.info(dst); prova('Formato', V.adatto(i, M), f'{i["w"]}x{i["h"]}, {i["fps"]:g} fps, {i["spazio"]}'); crc, L = [], []
        for b in V.fotogrammi(dst, Y * 3 // 2): crc.append(zlib.crc32(b)); L.append(luce(b)); origine and resa.append(tinta(b))
        n, passi = V.tempi(dst); prova('Numero di fotogrammi', len(crc) == n == S.n, f'{len(crc)} su {S.n}'); prova('Ritmo regolare', len(passi) <= 1, f'{len(passi)} distanze diverse'); neri = [m for m, l in enumerate(L) if l < 4]; prova('Nessun fotogramma nero', not neri or S.d.get('neri_ammessi') or S.sigla, f'{len(neri)} sotto 4 su 255' + (' (ammessi)' if neri and (S.sigla or S.d.get('neri_ammessi')) else ''))
        if origine: colori('Colori identici all\'originale', origine, resa)
        if S.tipo == '3d' and len(crc) == S.n: controlla_3d(S, dst, mini)
        sigilla(S, 'spezzone', dst, dict(fotogrammi=S.n, controlli=crc, secondi=round(time.time() - t0, 1))); prove.clear(); t0 = time.time()
    if 'sottotitoli' in S.fonti() and not S.video(True):
        dst = S.dove('sottotitoli', '.mp4'); T = Scritte(S); origine = []; V.codifica(dst, M, V.MKV, V.mkv(M, segna((T.sopra(b, m) for m, b in enumerate(V.fotogrammi(S.video(), Y * 3 // 2))), origine)), log, crf=max(1, M.d.get('esportazione', {}).get('crf', 14) - 2)); resa = []; crc = [zlib.crc32(b) for b in segna(V.fotogrammi(dst, Y * 3 // 2), resa)]; colori('Colori identici all\'originale, con sottotitoli', origine, resa); i = V.info(dst); prova('Formato, con sottotitoli', V.adatto(i, M), f'{i["fps"]:g} fps'); prova('Numero di fotogrammi, con sottotitoli', len(crc) == S.n, f'{len(crc)} su {S.n}'); sigilla(S, 'sottotitoli', dst, dict(fotogrammi=S.n, controlli=crc, secondi=round(time.time() - t0, 1)))


def controlla_3d(S, video, mini):
    """Gli stessi controlli del motore precedente, sulle immagini calcolate di questa scena."""
    G0, G1 = S.di_m(0), S.di_m(S.n - 1); th, tw = mini[G0].shape[:2]; rip = M.fps // S.fps; c = S.d.get('controlli', {}); T = [mini[g] for g in range(G0, G1 + 1)]; err, male = [], []
    filtro = f'zscale=matrixin=709:rangein=limited:matrix=gbr:range=full,format=gbrp16,scale={tw}:{th}:flags=area,format=rgb48le'
    for m, b in enumerate(V.fotogrammi(video, tw * th * 6, 'rgb48le', filtro)):
        x = np.frombuffer(b, '<u2').reshape(th, tw, 3) / 257; i = S.di_m(m) - G0; e = np.abs(x - T[i]).mean(); err.append(e)
        if any(np.abs(x - T[j]).mean() < e - .02 for j in (i - 1, i + 1) if 0 <= j < len(T)): male.append(m)
    prova('Ogni fotogramma al suo posto', not male and max(err) < 1.5, f'scarto massimo {max(err):.2f} su 255' + (f', da guardare {male[:5]}' if male else ''))
    f = [S.f(g) for g in range(G0, G1 + 1)]; salti = set(S.d.get('stacchi', [])); stacco = {i for i in range(1, len(T)) if any(f[i - 1] < s <= f[i] for s in salti)}; step = np.array([np.abs(T[i + 1] - T[i]).mean() for i in range(len(T) - 1)] or [1]); luci = np.array([t.mean() for t in T])
    fermi = [i + 1 for i in range(len(T) - 1) if step[i] < .01]; prova('Nessun fotogramma ripetuto', not fermi or c.get('fermo'), f'{len(fermi)} ripetuti {fermi[:5]}' + (f' (ogni immagine 3D dura {rip} fotogrammi, come previsto)' if rip > 1 else ''))
    jump = [i + 1 for i in range(len(T) - 1) if i + 1 not in stacco and step[i] > 4 * np.median(step[max(0, i - 8):i + 9]) + 1]; prova('Nessun salto fuori dagli stacchi', not jump or c.get('salti'), f'{len(jump)} salti {jump[:5]}')
    sb = [i for i in range(1, len(T) - 1) if not {i, i + 1} & stacco and abs(luci[i] - (luci[i - 1] + luci[i + 1]) / 2) > 1]; prova('Luminosità stabile', not sb or c.get('luce'), f'{len(sb)} sbalzi {sb[:5]}')
    if S.d.get('riferimento') and S.fps == S.anim:
        z = np.load(S.p(S.d['riferimento'])); rif, quali = z['miniature'].astype(np.float32), z['fotogrammi']; k = [i for i, q in enumerate(quali) if G0 <= q <= G1]
        if k and rif.shape[1:] == T[0].shape: e = np.array([np.abs(rif[i] - T[quali[i] - G0]).mean() for i in k]); prova('Uguale al riferimento preparato nel cloud', e.max() < 3, f'{len(k)} fotogrammi, scarto medio {e.mean():.2f}, massimo {e.max():.2f} su 255')


# ---------- film
def conserva(p):
    """Un video già consegnato non si sovrascrive: passa in VIDEO/precedenti."""
    if not os.path.exists(p): return
    d = os.path.join(os.path.dirname(p), 'precedenti'); os.makedirs(d, exist_ok=True); b, e = os.path.splitext(os.path.basename(p)); q = os.path.join(d, f'{b}-{time.strftime("%Y%m%d-%H%M%S", time.localtime(os.path.getmtime(p)))}'); k = ''
    while os.path.exists(f'{q}{k}{e}'): k = f'-{int(k[1:] or 1) + 1}' if k else '-2'
    try: os.replace(p, f'{q}{k}{e}')
    except PermissionError: raise F.Errore(f'{os.path.basename(p)} è aperto in un altro programma: chiudilo e fai di nuovo doppio clic')


def film():
    t0 = time.time(); D = os.path.join(M.lavoro, 'film'); X = os.path.join(M.radice, 'VIDEO'); [os.makedirs(d, exist_ok=True) for d in (D, X)]; log = os.path.join(D, 'ffmpeg.log'); mix = os.path.join(D, f'audio-{M.firma_audio()}.wav'); fatti = []; provino = []
    picco, sopra, lunghi = A.mescola(M, mix, D); prova('Audio senza distorsione', picco < 1, f'picco {picco:.3f}'); prova('Audio dentro la durata del film', not lunghi, ', '.join(lunghi) or 'sì')
    if any(s.sigla for s in M.scene): prova('La voce tace durante la sigla', not sopra, ', '.join(sopra) or 'sì')
    scelti = set(np.linspace(0, M.n - 1, 25).astype(int).tolist())
    for sotto in (False, True) if M._ind else (False,):
        tag = ', con sottotitoli' if sotto else ''; nome = M.nome + ('-con-sottotitoli' if sotto else '') + '.mp4'; tmp = os.path.join(D, nome); pezzi = [s.video(sotto) for s in M.scene]
        for s, q in zip(M.scene, pezzi):
            l = 'sottotitoli' if sotto and 'sottotitoli' in s.fonti() else 'spezzone'
            if comune.digest(q) != s.sigillo(l)['sha256']: os.replace(q, q + '.rotto'); print('rovinato', q, flush=True); raise Rotto()
        V.unisci(M, pezzi, mix, tmp, D, log); attesi = [c for s in M.scene for c in s.sigillo('sottotitoli' if sotto and 'sottotitoli' in s.fonti() else 'spezzone')['controlli']]; diversi = []; n = 0
        for n, b in enumerate(V.fotogrammi(tmp, Y * 3 // 2), 1):
            if n > len(attesi) or zlib.crc32(b) != attesi[n - 1]: diversi.append(n - 1)
            if not sotto and n - 1 in scelti: provino.append(piccolo_rgb(b))
        prova('Ogni fotogramma identico a quello della sua scena' + tag, n == len(attesi) == M.n and not diversi, f'{n - len(diversi)} su {M.n}' + (f', diversi {diversi[:5]}' if diversi else '')); k, passi = V.tempi(tmp); prova('Ritmo regolare' + tag, k == M.n and len(passi) == 1, f'{k} fotogrammi, {len(passi)} distanza'); i = V.info(tmp); prova('Formato' + tag, V.adatto(i, M) and i['audio'], f'{i["w"]}x{i["h"]}, {i["fps"]:g} fps, {i["spazio"]}'); fatti.append((tmp, os.path.join(X, nome)))
    letto = os.path.join(D, 'audio-letto.wav'); V.run('ffmpeg', '-y', '-i', fatti[0][0], '-vn', '-ar', A.SR, '-ac', 2, '-c:a', 'pcm_s16le', letto); z = A.sincronia(mix, letto); muto = not any(M.d.get('audio', {}).get(q) for q in ('voce', 'musica', 'effetti')) and not any(s.d.get('audio') for s in M.scene)
    if not muto:
        prova('Audio sincronizzato', z and all(abs(ms) <= 5 and r > .97 for _, ms, r in z), '; '.join(f'a {s:.0f} s ritardo {ms:.2f} ms, somiglianza {r:.3f}' for s, ms, r in z)); l, pk = A.volume(letto); lo, hi = M.d.get('controlli', {}).get('lufs', [-20, -13]); prova('Volume', lo <= l <= hi and pk <= -1, f'{l:.1f} LUFS, picco {pk:.1f} dB')
    os.remove(letto); G.write_png(np.concatenate([np.concatenate((provino[i:i + 5] + [np.zeros_like(provino[0])] * 5)[:5], 1) for i in range(0, len(provino), 5)]), os.path.join(D, 'provino.png'))
    for da, al in fatti: conserva(al); os.replace(da, al)
    shutil.copyfile(os.path.join(D, 'provino.png'), os.path.join(X, M.nome + '-provino.png')); s = M.sottotitoli
    if s and s.get('srt'): shutil.copyfile(F.dentro(M.cartella, s['srt']), os.path.join(X, M.nome + '.srt'))
    rapporto(X, fatti, t0); F.scrivi(os.path.join(D, 'stato.json'), dict(firma=M.firma(), firma_sotto=M.firma(True) if M._ind else '', esito=esito(tutte()), video={os.path.basename(al): os.path.getsize(al) for _, al in fatti}))


def piccolo_rgb(b):
    v = np.frombuffer(b, np.uint8); y = (v[:Y].reshape(H, W)[::4, ::4].astype(np.float32) - 16) / 219; u, w = ((q.reshape(H // 2, W // 2)[::2, ::2][:y.shape[0], :y.shape[1]].astype(np.float32) - 128) / 224 for q in (v[Y:Y * 5 // 4], v[Y * 5 // 4:])); r, bl = y + 1.5748 * w, y + 1.8556 * u; return np.clip(np.stack([r, (y - .2126 * r - .0722 * bl) / .7152, bl], -1), 0, 1)


def tutte(): return prove + [q for s in M.scene for q in s.sigillo()['prove']]


def rapporto(X, fatti, t0):
    R = [f'RAPPORTO GLITCHLAB, MOTORE A SCENE - {M.d.get("titolo", M.nome)}', f'Data: {time.strftime("%d/%m/%Y %H:%M")}   Durata: {F.durata(M.n, M.fps)}, {M.fps} fps, {W}x{H}   Revisione: {M.d.get("revisione", 0)}', '', f'ESITO: {esito(tutte())}', '', 'SCENE']
    for s in M.scene:
        z = s.sigillo(); R.append(f'  {s.id}: {s.tipo}, {F.durata(s.n, M.fps)}, {z["esito"]}' + (f', {s.campioni} campioni, {s.fps} fps' if s.tipo == '3d' else '') + f', montata il {z["quando"]}')
        if s.tipo == '3d':
            ev = comune.events(os.path.join(s.lavoro, 'registri', 'rendering.jsonl')); ora = set(s.immagini()); ren = {(e['k'], e['g']): e['s'] for e in ev if e['event'] == 'render' and e.get('campioni') == s.campioni and (e['k'], e['g']) in ora}; g = [e for e in ev if e['event'] == 'gpu']
            if g: R.append(f'    {g[-1]["name"]}, HIP RT {"attivo" if g[-1]["rt"] else "spento"}, pulizia dal rumore sulla scheda: {"sì" if g[-1]["gpu_denoise"] else "no"}')
            for q in s.passaggi: v = [x for (k, _), x in ren.items() if k == q['nome']]; R += [f'    Passaggio {q["nome"]}: {len(v)} immagini, mediana {statistics.median(v):.2f} s, totale {sum(v) / 60:.1f} min'] if v else []
            if len(ren) < len(ora): R.append(f'    {len(ora) - len(ren)} immagini riprese da un calcolo precedente')
        R += [f'    {"OK    " if o else "GUARDA"}  {n}: {v}' for n, o, v in z['prove']]
    try: note = F.leggi(os.path.join(M.lavoro, 'note.json'))
    except F.Errore: note = []
    R += ['', 'FILM'] + [f'  {"OK    " if o else "GUARDA"}  {n}: {v}' for n, o, v in prove] + ['', 'FILE'] + [f'  {os.path.basename(al)}  {os.path.getsize(al) / 1e6:.1f} MB' for _, al in fatti] + ['', 'NOTE'] + ([f'  - {n}' for n in note] or ['  Nessun problema.']) + [f'  Unione, audio e controlli del film: {(time.time() - t0) / 60:.1f} min.', '', 'Da fare a mano: guardare il video e ascoltare l\'audio.']
    with open(os.path.join(X, M.nome + '-RAPPORTO.txt'), 'w', encoding='utf-8-sig', newline='\r\n') as f: f.write('\n'.join(R) + '\n')


try: scena(next(s for s in M.scene if s.id == a.scena)) if a.scena else film(); code = 0
except Rotto: code = 6
except BaseException as e: print(f'ERRORE {e}', flush=True); traceback.print_exc(); code = 3
sys.stdout.flush(); sys.stderr.flush(); os._exit(code)
