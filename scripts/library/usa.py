"""Prende gli asset dalla libreria dentro una scena Blender (o, per codice e suoni, in un Python qualsiasi).

    import sys; sys.path.insert(0, '<strumenti>'); from usa import Libreria
    LIB = Libreria()                                  # cartella: argomento, GLITCHLAB_ASSETS o ../glitchlab-assets
    LIB.modulo('tavolo@1').costruisci(collezione)     # codice nostro
    LIB.metti(collezione, 'sedia@1', (2, 0, 0))   # modello esterno, origine a terra
    LIB.dati('nome-luce@1')               # configurazione, poi regia.applica_luce(...)
    LIB.blocca('nome-video')                          # elenco esatto di asset, versioni, impronte e programmi

Il codice degli originali riceve la variabile LIB: le dipendenze passano tutte da qui, quindi vengono registrate da sole."""
import functools, inspect, importlib.util, math, os, platform, sys, time

QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI) if QUI not in sys.path else None
import comune as C

MOTORE = os.environ.get('GLITCHLAB_MOTORE') or os.path.join(QUI, '../local-render/motore')  # solo lettura: grafica.py


def programmi():
    """Versioni dei programmi presenti ora."""
    p = {'python': platform.python_version()}
    try: import bpy; p['blender'] = bpy.app.version_string
    except ImportError: pass
    for m, k in (('numpy', 'numpy'), ('scipy', 'scipy')):
        try: p[k] = __import__(m).__version__
        except ImportError: pass
    return p


def compatibile(richiesta, presente):
    """'5.3' accetta 5.3.x. Un'altra serie può dare immagini diverse: si segnala, non si blocca."""
    return presente is not None and (presente + '.').startswith(richiesta + '.')


class Libreria:
    def __init__(s, radice=None, silenzioso=False):
        s.r = C.radice(radice); s.S = C.schede(s.r); s.vecchie = C.superate(s.S); s.usati, s._moduli, s._modelli, s._avvisi = set(), {}, {}, set(); s.fps, s.fotogrammi = 30, 150; s.zitto = silenzioso

    def avvisa(s, t):
        if t not in s._avvisi: s._avvisi.add(t); s.zitto or print('AVVISO libreria:', t, file=sys.stderr)

    # ---------- schede
    def scheda(s, nome):
        k = C.scegli(s.S, nome); x = s.S[k]
        if k not in s.usati:
            s.usati.add(k)
            if k in s.vecchie: s.avvisa(f'{k} è superato da {s.vecchie[k]}')
            p = programmi()
            for q, v in x['dipendenze'].get('programmi', {}).items():
                if not compatibile(v, p.get(q)): s.avvisa(f'{k} è collaudato con {q} {v}, qui c\'è {p.get(q) or "nessun " + q}')
        return x

    def cartella(s, nome):
        x = s.scheda(nome); d = C.cartella(s.r, x)
        if not os.path.isdir(d): raise C.Errore(f"{x['id']}@{x['versione']}: file non presenti. Scaricali con: libreria.py scarica {x['id']}@{x['versione']}")
        return d

    def file(s, nome, quale):
        p = C.dentro(s.cartella(nome), quale)
        if not os.path.isfile(p): raise C.Errore(f'{nome}: manca {quale}')
        return p

    def dati(s, nome): return C.leggi(s.file(nome, 'configurazione.json'))

    def modulo(s, nome):
        """Codice dell'asset, caricato una volta. Riceve LIB prima di essere eseguito."""
        x = s.scheda(nome); k = f"{x['id']}@{x['versione']}"
        if k not in s._moduli:
            p = s.file(k, x['ingresso']['file']); sp = importlib.util.spec_from_file_location('gl_' + k.replace('-', '_').replace('@', '_v'), p); m = importlib.util.module_from_spec(sp); m.LIB = s
            vecchio, sys.dont_write_bytecode = sys.dont_write_bytecode, True
            try: sp.loader.exec_module(m)
            finally: sys.dont_write_bytecode = vecchio
            [setattr(m, n, s._firmata(f, k)) for n, f in vars(m).copy().items() if inspect.isfunction(f) and f.__module__ == m.__name__ and n[0] != '_' and next(iter(inspect.signature(f).parameters), '') in ('coll', 'c', 'collection')]
            s._moduli[k] = m; s._tempo(m)
        return s._moduli[k]

    @staticmethod
    def _firmata(f, k):
        """Gli oggetti che una funzione della libreria aggiunge a una collezione portano il nome dell'asset: a fine produzione non si ripropongono."""
        @functools.wraps(f)
        def g(coll, *a, **q):
            if not hasattr(coll, 'objects'): return f(coll, *a, **q)
            prima = set(coll.objects.keys()); r = f(coll, *a, **q)
            for o in coll.objects:
                if o.name in prima: continue
                if 'gl_asset' not in o: o['gl_asset'] = k
                if o.data and 'gl_asset' not in o.data: o.data['gl_asset'] = k
            return r
        return g

    def tempo(s, fps, fotogrammi):
        """Durata della scena per gli asset animati (quelli con FPS e END). Da chiamare prima di costruirli."""
        s.fps, s.fotogrammi = fps, fotogrammi; [s._tempo(m) for m in s._moduli.values()]

    def _tempo(s, m):
        if hasattr(m, 'FPS') and hasattr(m, 'END'): m.FPS, m.END = s.fps, s.fotogrammi

    def generati(s, nome):
        """Cartella delle texture che il nostro codice rigenera. Se mancano le crea; l'impronta dice se sono identiche a quelle registrate."""
        x = s.scheda(nome); k = f"{x['id']}@{x['versione']}"; d = os.path.join(s.r, 'cache', 'generati', k)
        if [g for g in x.get('generati', []) if not os.path.isfile(os.path.join(d, g['percorso']))] or not os.path.isdir(d):
            import subprocess
            os.makedirs(d, exist_ok=True); subprocess.run([sys.executable, '-c', "import sys, runpy; sys.argv = sys.argv[1:]; runpy.run_path(sys.argv[0], run_name='__main__')", s.file(k, x['ingresso']['file']), d], check=True, stdout=subprocess.DEVNULL)
        return d

    @property
    def grafica(s):
        """Strumenti di immagine del motore di Local Render (solo letti)."""
        if MOTORE not in sys.path: sys.path.insert(0, MOTORE)
        import grafica; return grafica

    # ---------- esterni
    def texture(s, nome, ruolo):
        """Percorso di una mappa: c colore, n normali, r ruvidità, h rilievo. Accetta il nome della fonte o quello della libreria."""
        x = s.scheda(nome.lower().replace('_', '-'))
        for f in x['file']:
            if f.get('ruolo') == ruolo: return s.file(f"{x['id']}@{x['versione']}", f['percorso'])
        raise C.Errore(f'{nome}: nessuna mappa "{ruolo}"')

    def pezzi(s, nome):
        """Modello importato una volta: {nome del pezzo: (mesh, matrice)}. Le copie successive condividono la stessa mesh."""
        import bpy
        x = s.scheda(nome); k = f"{x['id']}@{x['versione']}"
        if k not in s._modelli:
            p = s.file(k, x['ingresso']['file']); prima = set(bpy.data.objects)
            if p.endswith('.blend'):
                with bpy.data.libraries.load(p) as (da, a): a.objects = list(da.objects)
            else: bpy.ops.import_scene.gltf(filepath=p)
            nuovi = [o for o in bpy.data.objects if o not in prima]; s._modelli[k] = {o.name: (o.data, o.matrix_world.copy()) for o in nuovi if o.type == 'MESH'}
            for o in nuovi: bpy.data.objects.remove(o)
        return s._modelli[k]

    def metti(s, coll, nome, posizione=(0, 0, 0), gira=0.0, solo=None, scala=1.0, centra=False):
        """Copia di un modello nella collezione. `solo` = nomi dei pezzi; `centra` = origine sul primo pezzo scelto."""
        import bpy, mathutils
        P = {n: v for n, v in s.pezzi(nome).items() if not solo or n in solo}; c = mathutils.Vector(next(iter(P.values()))[1].translation) if centra else mathutils.Vector(); out = []
        M = mathutils.Matrix.Translation(posizione) @ mathutils.Matrix.Rotation(math.radians(gira), 4, 'Z') @ mathutils.Matrix.Scale(scala, 4) @ mathutils.Matrix.Translation(-c)
        for n, (d, m) in P.items(): o = bpy.data.objects.new('p.' + n, d); coll.objects.link(o); o.matrix_world = M @ m; o['gl_asset'] = C.scegli(s.S, nome); out.append(o)
        return out

    def segna(s, coll, nome):
        """Ricorda da quale asset viene una collezione: a fine produzione non verrà riproposta come nuova."""
        coll['gl_asset'] = C.scegli(s.S, nome); return coll

    # ---------- produzione
    def blocca(s, slug, cartella=None):
        """Scrive l'elenco esatto di ciò che la scena ha usato. Con quello il video si rifà identico."""
        k = C.chiudi(s.S, sorted(s.usati)); d = dict(produzione=slug, data=time.strftime('%Y-%m-%d'), programmi=programmi(), asset={q: s.S[q]['impronta'] for q in sorted(k)})
        C.scrivi(os.path.join(cartella or os.path.join(s.r, 'produzioni', slug), 'asset.json'), d); return d


def estensione(LIB):
    """set_prova.py della libreria, se c'è: il suo set per fotografare luci, camere, ricette ed effetti. Altrimenti si usa il banco generico di misura.py."""
    import importlib.util
    p = os.path.join(LIB.r, 'set_prova.py')
    if not os.path.isfile(p): return None
    sp = importlib.util.spec_from_file_location('set_prova', p); m = importlib.util.module_from_spec(sp); sys.dont_write_bytecode = True; sp.loader.exec_module(m); return m


def controlla_blocco(r, slug, file=None):
    """Differenze tra l'elenco di una produzione e la libreria di adesso (vuoto = si può rifare identica)."""
    d = C.leggi(file or os.path.join(r, 'produzioni', slug, 'asset.json')); S = C.schede(r); e = []; p = programmi()
    for k, h in d['asset'].items():
        if k not in S: e.append(f'{k}: non c\'è più')
        elif S[k]['impronta'] != h: e.append(f'{k}: il contenuto è cambiato')
    return e + [f'{q}: allora {v}, ora {p.get(q) or "assente"}' for q, v in d['programmi'].items() if p.get(q) != v]
