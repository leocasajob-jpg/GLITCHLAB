"""Formato del film e delle scene, impronte e stato di ogni scena. Solo libreria standard: nessun calcolo, nessuna cancellazione.
film.json: ordine delle scene, fotogrammi al secondo, audio, sottotitoli. scene/<id>/scena.json: una scena che si calcola da sola.
Catena delle impronte: passaggi 3D -> fotogrammi finiti -> spezzone -> spezzone con sottotitoli. Ogni anello contiene il precedente, mai il seguente."""
import hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [p for p in (HERE, os.path.join(HERE, '..', '..', 'local-render', 'motore')) if p not in sys.path]
import comune  # del motore precedente, usato com'è

# Si alzano solo quando cambia l'immagine prodotta: una correzione che non tocca i pixel non deve far rifare il 3D.
CALCOLO, COMPOSIZIONE, SPEZZONE = 1, 1, 2
TIPI = ('3d', 'remotion', 'filmato', 'raccordo'); NOME = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*')
LIVELLI = dict(calcolo='calcolo 3D', finali='colori e grafica', spezzone='montaggio della scena', sottotitoli='sottotitoli')


class Errore(ValueError): pass


def nome(t, cosa):
    if not isinstance(t, str) or len(t) > 48 or not NOME.fullmatch(t) or re.fullmatch(r'(con|prn|aux|nul|com\d|lpt\d)', t): raise Errore(f'{cosa} non valido: {str(t)[:60]!r}')
    return t


def intero(t, cosa, minimo=1, massimo=10 ** 7):
    if type(t) is not int or not minimo <= t <= massimo: raise Errore(f'{cosa}: serve un numero intero da {minimo} a {massimo}, non {t!r}')
    return t


def dentro(base, p, cosa='file'):
    """Percorso relativo che resta nella cartella `base`, anche passando da un collegamento."""
    if not isinstance(p, str) or not p or '\\' in p or ':' in p or p.startswith('/') or '..' in p.split('/'): raise Errore(f'{cosa} non valido: {p!r}')
    b = os.path.realpath(base); q = os.path.join(b, *p.split('/'))
    if os.path.commonpath([b, os.path.realpath(q)]) != b: raise Errore(f'{cosa} fuori dalla cartella: {p}')
    return q


def leggi(p):
    try: return json.load(open(p, encoding='utf-8-sig'))
    except (OSError, ValueError) as e: raise Errore(f'{os.path.basename(p)} non si legge: {e}')


def scrivi(p, x):
    with open(p + '.tmp', 'w', encoding='utf-8') as f: json.dump(x, f, ensure_ascii=False, indent=1)
    os.replace(p + '.tmp', p)


def firma(x): return hashlib.sha256(json.dumps(x, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:12]
def frazione(f): return int(f) if f == int(f) else f
def durata(f, fps): s = f / fps; return f'{s:.1f} s' if s < 60 else f'{int(s // 60)} min {s % 60:04.1f} s'


class Scena:
    """`v` = la riga di film.json, `d` = scena.json. Tempi di una scena 3D in fotogrammi dell'animazione di Blender; `fps` dice quanti se ne calcolano."""

    def __init__(self, film, v):
        self._firme = {}; self.film, self.v, self.id = film, v, nome(v.get('id'), 'nome della scena'); self.cartella = os.path.join(film.cartella, 'scene', self.id); self.lavoro = os.path.join(film.lavoro, self.id)
        self.d = d = dict(v) if v.get('tipo') == 'raccordo' else self._apri(); self.tipo = d.get('tipo'); self.n = intero(v.get('fotogrammi'), f'{self.id}, fotogrammi'); self.da = intero(v.get('da', 0), f'{self.id}, da', 0); self.sigla = bool(d.get('sigla'))
        if self.tipo not in TIPI: raise Errore(f'{self.id}: tipo sconosciuto {self.tipo!r}')
        if self.tipo == '3d': self._tre_d()
        elif self.tipo != 'raccordo':
            self.file = dentro(self.cartella, d.get('file'), f'{self.id}, file')
            if self.sigla and self.da: raise Errore(f'{self.id}: la sigla non si taglia')

    def _apri(self):
        vecchia = os.path.join(self.cartella, 'produzione.json')
        return da_produzione(leggi(vecchia)) if os.path.isfile(vecchia) else leggi(os.path.join(self.cartella, 'scena.json'))

    def _tre_d(self):
        d, F = self.d, self.film; scelte = F.scelte.get(self.id, {}); self.anim = intero(d.get('fps_animazione', 30), f'{self.id}, fps_animazione', 1, 240); self.fps = scelte.get('fps', d.get('fps', 30)); self.campioni = intero(scelte.get('campioni', d.get('campioni', 32)), f'{self.id}, campioni', 1, 4096)
        if self.fps not in (30, 60) or F.fps % self.fps or self.fps % self.anim: raise Errore(f'{self.id}: {self.fps} fps non adatti a un film a {F.fps} con animazione a {self.anim}')
        self.inizio_anim = intero(d.get('inizio', 0), f'{self.id}, inizio', 0); self.lunghezza = intero(d.get('fotogrammi'), f'{self.id}, fotogrammi della scena'); self.passi = self.lunghezza * self.fps // self.anim
        if (self.da + self.n - 1) * self.fps // F.fps >= self.passi: raise Errore(f'{self.id}: il film chiede più fotogrammi di quelli della scena ({durata(self.da + self.n, F.fps)} su {durata(self.passi, self.fps)})')
        self.passaggi = d.get('passaggi') or []; nomi = [p.get('nome') for p in self.passaggi]
        if not nomi or len(set(nomi)) != len(nomi) or not all(isinstance(n, str) and re.fullmatch('[A-Za-z0-9]{1,12}', n) for n in nomi): raise Errore(f'{self.id}: passaggi mancanti o con nomi non validi')
        for g in range(self.passi):
            f = self.f(g)
            if not self.servono(f) or self.camera(f) is None: raise Errore(f'{self.id}: il fotogramma {f} non ha una camera o un passaggio')
        s = d.get('scena'); comune_a_piu = isinstance(s, str) and s.startswith('condivisi/'); self.blend = dentro(F.cartella if comune_a_piu else self.cartella, s, f'{self.id}, scena'); dentro(self.cartella, d.get('composizione'), f'{self.id}, composizione')  # un solo file Blender può servire a più scene
        if not os.path.isfile(self.blend) or not os.path.isfile(self.p(d['composizione'])): raise Errore(f'{self.id}: mancano {d["scena"]} o {d["composizione"]}')

    # ---- tempi: g = immagine calcolata (0, 1, 2...), f = fotogramma dell'animazione (a 60 fps anche ...,5), m = fotogramma del film dentro la scena
    def f(self, g): return frazione(self.inizio_anim + g * self.anim / self.fps)
    def di_m(self, m): return (self.da + m) * self.fps // self.film.fps
    def servono(self, f): return [p['nome'] for p in self.passaggi if p['da'] <= f < p['a'] + 1]
    def camera(self, f): return next((c['oggetto'] for c in self.d['camere'] if c['da'] <= f < c['a'] + 1), None)
    def immagini(self): return [(p['nome'], g) for p in self.passaggi for g in range(self.passi) if p['da'] <= self.f(g) < p['a'] + 1]
    def p(self, *x): return os.path.join(self.cartella, *x)

    # ---- impronte
    def _file(self):
        """Ogni file che può cambiare i fotogrammi finiti, tranne il 3D e quello che riguarda solo audio, tagli e controlli."""
        fuori = {'scena.json', 'produzione.json', 'impronte.json', self.d['scena'], *(self.d.get('riferimento'),)}; x = {}
        for b, _, N in os.walk(self.cartella):
            for n in N:
                r = os.path.relpath(os.path.join(b, n), self.cartella).replace(os.sep, '/')
                if r not in fuori and '__pycache__' not in r and not r.startswith(('audio/', 'sottotitoli/')) and not r.endswith(('.wav', '.srt', '.blend1')): x[r] = self.film.impronta(os.path.join(b, n))
        return x

    def fonti(self):
        """{livello: {cosa: valore}}: serve per l'impronta e per dire che cosa è cambiato."""
        if hasattr(self, '_fonti'): return self._fonti
        d, F = self.d, self.film; K = {}
        if self.tipo == '3d':
            comuni = {'motore del calcolo': CALCOLO, 'campioni': self.campioni, 'dimensioni': [F.w, F.h], 'fps': self.fps, 'fps_animazione': self.anim, 'inizio': self.inizio_anim, 'camere': d['camere'], d['scena']: F.impronta(self.blend), **{c: F.impronta(dentro(F.cartella, c)) for c in d.get('condivisi', [])}}
            for q in self.passaggi: K['calcolo ' + q['nome']] = {**comuni, 'passaggio ' + q['nome']: {k: v for k, v in q.items() if k not in ('da', 'a')}}  # allungare un passaggio non rifà quello che c'è
            K['finali'] = {**{f'calcolo {n}': firma(K[f'calcolo {n}']) for n in (q['nome'] for q in self.passaggi)}, 'motore dei colori': COMPOSIZIONE, 'grafica.py': F.impronta(os.path.join(os.path.dirname(comune.__file__), 'grafica.py')), **self._file()}; immagini = firma(K['finali'])
        elif self.tipo == 'raccordo':
            a, b = self.vicine(); immagini = [[x.fonti()['spezzone']['immagini'], x.da, x.n] for x in (a, b)]
        else: immagini = F.impronta(self.file)
        K['spezzone'] = dict(immagini=immagini, da=self.da, fotogrammi=self.n, motore=SPEZZONE, esportazione=F.d.get('esportazione', {}), fps=F.fps); s = F.sottotitoli_di(self)
        if s: K['sottotitoli'] = dict(spezzone=firma(K['spezzone']), sottotitoli=s)
        self._fonti = K; return K

    def firma(self, livello):
        if livello not in self._firme: self._firme[livello] = firma(self.fonti()[livello])
        return self._firme[livello]
    def dove(self, livello, est=''): return os.path.join(self.lavoro, f'{livello.replace(" ", "-")}-{self.firma(livello)}{est}')
    def exr(self, k, g): return os.path.join(self.dove('calcolo ' + k), f'{g:05d}.exr')
    def png(self, g): return os.path.join(self.dove('finali'), f'{g:05d}.png')
    def vicine(self): i = self.film.scene.index(self); return self.film.scene[i - 1], self.film.scene[i + 1]

    def video(self, sotto=False):
        """Lo spezzone finito da unire, oppure None. Il sigillo viene scritto per ultimo: senza, il file non vale."""
        l = 'sottotitoli' if sotto and 'sottotitoli' in self.fonti() else 'spezzone'; v = self.dove(l, '.mp4'); s = self.sigillo(l); return v if s and os.path.isfile(v) and os.path.getsize(v) == s['byte'] else None

    def sigillo(self, livello='spezzone'):
        try: return leggi(self.dove(livello, '.json'))
        except Errore: return None

    def mancano(self): return [(k, g) for k, g in self.immagini() if not comune.image_ok(self.exr(k, g))]
    def da_comporre(self): return [g for g in range(self.passi) if not comune.image_ok(self.png(g))]
    def finita(self): return bool(self.video()) and (not self.film.sottotitoli or bool(self.video(True)))

    def stato(self):
        """completata | parziale | mancante | da ricalcolare, con quello che resta e perché."""
        t3 = self.immagini() if self.tipo == '3d' else []; m3 = self.mancano() if t3 else []; mf = self.da_comporre() if t3 else []; r = dict(id=self.id, tipo=self.tipo, immagini=len(t3), mancano=len(m3), finiti=self.passi - len(mf) if t3 else 0, fotogrammi=self.passi if t3 else 0, motivi=[])
        if self.finita(): return dict(r, stato='completata')
        prima = self._precedenti(); r['motivi'] = [f'{LIVELLI[l]}: {", ".join(c)}' for l, c in prima.items()]; fatto = len(t3) - len(m3) + r['finiti']
        r['lavoro'] = 'calcolo 3D' if m3 else 'colori e grafica' if mf else 'montaggio della scena' if not self.video() else 'sottotitoli'
        return dict(r, stato='da ricalcolare' if r['motivi'] else 'parziale' if fatto else 'mancante')

    def _precedenti(self):
        """{livello: [che cosa è cambiato]} rispetto all'ultima versione completata. Le conseguenze (il 3D cambia, quindi anche i colori) non si ripetono."""
        try: storia = leggi(os.path.join(self.lavoro, 'storia.json'))
        except Errore: return {}
        out = {}; parole = dict(da='punto di taglio', fotogrammi='durata')
        for l, x in self.fonti().items():
            s = storia.get(l)
            if not s or s['firma'] == firma(x): continue
            c = [k for k in sorted({*s['fonti'], *x}) if s['fonti'].get(k) != x.get(k) and not k.startswith('calcolo ') and k != 'spezzone' and not (k == 'immagini' and self.tipo == '3d')]
            c = [{'immagini': 'scene vicine' if self.tipo == 'raccordo' else 'filmato'}.get(k, parole.get(k, k)) for k in c]
            if c: out.setdefault(l.split()[0], []).extend(k for k in c if k not in out.get(l.split()[0], []))
        return out

    def ricorda(self, livello):
        """Ultima versione completata di un livello, per spiegare la prossima modifica."""
        p = os.path.join(self.lavoro, 'storia.json')
        try: x = leggi(p)
        except Errore: x = {}
        x[livello] = dict(firma=self.firma(livello), fonti=self.fonti()[livello]); scrivi(p, x)


class Film:
    def __init__(self, cartella, radice):
        self.cartella = os.path.abspath(cartella); self._imp = {}; vecchio = os.path.join(cartella, 'produzione.json'); self.vecchio = not os.path.isfile(os.path.join(cartella, 'film.json')) and os.path.isfile(vecchio)
        self.d = d = film_da_produzione(leggi(vecchio)) if self.vecchio else leggi(os.path.join(cartella, 'film.json')); self.nome = nome(d.get('nome'), 'nome del film')
        if d.get('formato') != 1: raise Errore('film.json: formato non riconosciuto')
        self.w, self.h, self.fps = intero(d.get('larghezza'), 'larghezza', 16, 8192), intero(d.get('altezza'), 'altezza', 16, 8192), d.get('fps')
        if self.fps not in (30, 60) or self.w % 2 or self.h % 2: raise Errore('il film è a 60 (o 30) fps, con larghezza e altezza pari')
        self.radice = os.path.abspath(radice); self.lavoro = os.path.join(self.radice, 'lavoro', self.nome); self.scelte = scelte(os.path.join(self.radice, 'SCELTE.txt'), self.nome); self.sottotitoli = d.get('sottotitoli'); self._ind = None
        if self.sottotitoli and self.sottotitoli.get('grafica'): self._ind = leggi(dentro(self.cartella, self.sottotitoli['grafica'] + '/indice.json'))
        self.scene = []; visti = set()
        for v in d.get('scene') or []:
            s = VecchiaScena(self, v) if self.vecchio else Scena(self, v)
            if s.id in visti: raise Errore(f'scena ripetuta: {s.id}')
            visti.add(s.id); self.scene.append(s)
        if not self.scene: raise Errore('il film non ha scene')
        ignote = set(self.scelte) - {s.id for s in self.scene if s.tipo == '3d'}
        if ignote: raise Errore(f'SCELTE.txt: {", ".join(sorted(ignote))} non è una scena 3D di {self.nome}')
        t = 0
        for i, s in enumerate(self.scene):
            s.inizio = t; t += s.n
            if s.tipo == 'raccordo' and (i in (0, len(self.scene) - 1) or 'raccordo' in (self.scene[i - 1].tipo, self.scene[i + 1].tipo) or self.scene[i - 1].sigla or self.scene[i + 1].sigla): raise Errore(f'{s.id}: un raccordo sta fra due scene vere, mai accanto alla sigla')
        self.n = t

    def impronta(self, p):
        if p not in self._imp: self._imp[p] = comune.digest(p)
        return self._imp[p]

    def sottotitoli_di(self, s):
        """Le didascalie che cadono in una scena, con i tempi contati dal suo inizio."""
        if not self._ind: return None
        base = os.path.join(self.cartella, *self.sottotitoli['grafica'].split('/')); i = s.inizio; x = {}
        for m in range(s.n):
            e = self._ind.get(str(i + m))
            if e: x[str(m)] = [[self.impronta(os.path.join(base, n)), px, py] for n, px, py in e]
        return x or None

    def firma(self, sotto=False): return firma([[s.firma('sottotitoli' if sotto and 'sottotitoli' in s.fonti() else 'spezzone') for s in self.scene], self.firma_audio()])

    def firma_audio(self):
        v = self.d.get('audio', {}); return firma([v, self.n, self.fps, {x['file']: self.impronta(dentro(self.cartella, x['file'])) for q in ('voce', 'musica', 'effetti') for x in v.get(q, [])}, [[s.id, s.inizio, s.sigla, self.impronta(s.file) if s.d.get('audio') else ''] for s in self.scene]])


class VecchiaScena(Scena):
    """Una produzione del motore precedente, usata da sola: la cartella della scena è quella della produzione."""
    def __init__(self, film, v):
        self._base = film.cartella; super().__init__(film, v)

    def _apri(self): self.cartella = self._base; return da_produzione(leggi(os.path.join(self._base, 'produzione.json')))


# ---------- compatibilità con il motore precedente
def da_produzione(p):
    """produzione.json -> scena 3D, senza toccare i file."""
    if p.get('formato') != 1 or p.get('preset', 'standard') not in comune.PRESETS: raise Errore('produzione.json non valido')
    return dict({k: p[k] for k in ('scena', 'camere', 'passaggi', 'composizione', 'grafica', 'riferimento', 'stacchi', 'neri_ammessi', 'stima') if k in p}, tipo='3d', fps=p['fps'], fps_animazione=p['fps'], campioni=comune.PRESETS[p.get('preset', 'standard')], fotogrammi=p['fotogrammi'], precedente=True)


def film_da_produzione(p):
    a = p.get('audio', []); s = p.get('sottotitoli'); return dict(formato=1, nome=p['nome'], titolo=p.get('titolo', p['nome']), larghezza=p['larghezza'], altezza=p['altezza'], fps=p['fps'], scene=[dict(id='scena', fotogrammi=p['fotogrammi'])], audio=dict(voce=[dict(file=x) for x in a if 'narration' in x], effetti=[dict(file=x) for x in a if 'narration' not in x]), esportazione=p.get('esportazione', {}), controlli=p.get('controlli', {}), **({'sottotitoli': s} if s else {}))


def scelte(p, film):
    """SCELTE.txt, facoltativo, scritto dall'utente:  film / scena : campioni 64, fps 60"""
    x = {}
    if not os.path.isfile(p): return x
    for i, r in enumerate(open(p, encoding='utf-8-sig'), 1):
        r = r.split('#')[0].strip()
        if not r: continue
        m = re.fullmatch(r'(\S+)\s*/\s*(\S+)\s*:\s*(.+)', r); v = {}
        for q in m[3].split(',') if m else []:
            z = re.fullmatch(r'\s*(campioni|fps)\s*=?\s*(\d+)\s*', q)
            if not z or z[1] in v: m = None; break
            v[z[1]] = int(z[2])
        if not m: raise Errore(f'SCELTE.txt, riga {i}: non la capisco. Esempio: {film} / 010-apertura : campioni 64, fps 60')
        if m[1] == film: x[m[2]] = v
    return x
