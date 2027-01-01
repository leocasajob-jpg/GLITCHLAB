"""Una sola traccia audio per tutto il film, scritta a blocchi: la memoria usata non dipende dalla durata."""
import json, os, re, shutil, subprocess, wave
import numpy as np
import film as F, spezzoni as V

SR, BLOCCO = 48000, 1 << 19
SOTTO_SIGLA, GIU, SU = .18, 12 / 60, 18 / 60  # la musica sotto la sigla, come <LongForm> in src/glitchlab/branding


class Pezzo:
    """Un WAV che comincia a `t0` secondi, con volume e curva facoltativa [[secondi del film, volume], ...]."""
    def __init__(self, p, t0=0, volume=1, curva=None, tipo=''):
        self.w = wave.open(p); self.nome, self.tipo = os.path.basename(p), tipo; self.c, self.n, self.b = self.w.getnchannels(), self.w.getnframes(), self.w.getsampwidth()
        if self.w.getframerate() != SR or self.b not in (2, 3) or self.c not in (1, 2): raise F.Errore(f'{self.nome}: serve un WAV a 48 kHz, 16 o 24 bit, mono o stereo')
        self.t0, self.volume, self.curva = round(t0 * SR), volume, curva

    def leggi(self, a, n):
        """Campioni del film da `a`, lunghi `n`, già al volume giusto; None se qui il pezzo tace."""
        i, j = max(a, self.t0), min(a + n, self.t0 + self.n)
        if i >= j: return None
        self.w.setpos(i - self.t0); b = self.w.readframes(j - i)
        x = np.frombuffer(b, '<i2') / 32768 if self.b == 2 else ((np.frombuffer(b, np.uint8).reshape(-1, 3).astype(np.int32) * np.array([1 << 8, 1 << 16, 1 << 24], np.int64)).sum(1).astype(np.int32)) / 2147483648
        x = x.reshape(-1, self.c); x = np.repeat(x, 2, 1) if self.c == 1 else x; g = self.volume
        if self.curva: g = (g * np.interp(np.arange(i, j) / SR, *zip(*self.curva)))[:, None]
        out = np.zeros((n, 2)); out[i - a:j - a] = x * g; return out


def pezzi(film, lavoro):
    """Voce, effetti, musica (abbassata sotto la sigla) e l'audio proprio dei filmati."""
    v = film.d.get('audio', {}); inizi = {s.id: s.inizio / film.fps for s in film.scene}; P = []; sigle = [(s.inizio / film.fps, (s.inizio + s.n) / film.fps) for s in film.scene if s.sigla]
    for tipo in ('voce', 'effetti', 'musica'):
        for x in v.get(tipo, []):
            if x.get('scena') and x['scena'] not in inizi: raise F.Errore(f'audio: la scena {x["scena"]} non esiste')
            c = x.get('curva')
            if tipo == 'musica' and sigle and not c: c = [q for a, b in sigle for q in ((max(0, a - GIU), 1), (a, SOTTO_SIGLA), (b, SOTTO_SIGLA), (b + SU, 1))]
            P.append(Pezzo(F.dentro(film.cartella, x['file']), x.get('da', 0) + inizi.get(x.get('scena'), 0), x.get('volume', 1), c, tipo))
    for s in film.scene:
        if s.tipo in ('filmato', 'remotion') and s.d.get('audio'): w = os.path.join(lavoro, f'audio-{s.id}.wav'); V.run('ffmpeg', '-y', '-i', s.file, '-vn', '-ar', SR, '-ac', 2, '-c:a', 'pcm_s16le', w); P.append(Pezzo(w, s.inizio / film.fps - s.da / film.fps, tipo='filmato'))
    return P


def mescola(film, dst, lavoro):
    """Scrive la traccia e ritorna (picco, [voce sopra la sigla], [pezzi che escono dal film])."""
    P = pezzi(film, lavoro); n = round(film.n * SR / film.fps); picco, sopra = 0, set(); sigle = [(round(s.inizio * SR / film.fps), round((s.inizio + s.n) * SR / film.fps)) for s in film.scene if s.sigla]
    with wave.open(dst + '.tmp', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        for a in range(0, n, BLOCCO):
            k = min(BLOCCO, n - a); m = np.zeros((k, 2))
            for p in P:
                x = p.leggi(a, k)
                if x is None: continue
                m += x
                if p.tipo == 'voce' and any(np.abs(x[max(0, i - a):max(0, j - a)]).max(initial=0) > .003 for i, j in sigle): sopra.add(p.nome)
            picco = max(picco, np.abs(m).max()); w.writeframes(np.round(m * 32767).clip(-32768, 32767).astype('<i2').tobytes())
    lunghi = [p.nome for p in P if p.t0 + p.n > n + SR * .1]; [p.w.close() for p in P]; os.replace(dst + '.tmp', dst); return float(picco), sorted(sopra), lunghi


def volume(p):
    """LUFS e picco vero di un file, letti a flusso da FFmpeg."""
    e = subprocess.run([*V.cmd('ffmpeg')[:1], '-hide_banner', '-nostats', '-i', p, '-vn', '-af', 'loudnorm=print_format=json', '-c:a', 'pcm_s16le', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace', creationflags=V.BASSO).stderr
    j = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', e)[0]); return float(j['input_i']), float(j['input_tp'])


def sincronia(mix, letto, finestra=10):
    """Ritardo in ms fra la traccia scritta e quella riletta dal video, in tre punti: inizio, metà e fine. Ritorna [(secondo, ms, somiglianza)]."""
    a, b = Pezzo(mix), Pezzo(letto); k = min(finestra * SR, a.n); out = []
    for terzo in range(3):
        da, al = a.n * terzo // 3, a.n * (terzo + 1) // 3; prove = range(da, max(da + 1, al - k + 1), max(1, k // 2)); q = max(prove, key=lambda i: float((a.leggi(i, k)[:, 0] ** 2).sum())); q = min(q, a.n - k); x, y = a.leggi(q, k)[:, 0], b.leggi(q, k)
        if y is None or (x ** 2).sum() < 1e-4 * SR * .01: continue
        y = y[:, 0]; c = np.fft.irfft(np.fft.rfft(y, 2 * k) * np.conj(np.fft.rfft(x, 2 * k)), 2 * k); i = int(c.argmax()); out.append((q / SR, 1000 * (i - 2 * k if i > k else i) / SR, float(c.max() / (np.sqrt((x ** 2).sum() * (y ** 2).sum()) + 1e-9))))
    a.w.close(); b.w.close(); return out
