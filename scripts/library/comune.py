"""Base della libreria di asset GLITCHLAB: schede, versioni, licenze, impronte. Solo libreria standard di Python, così il ripristino funziona ovunque.

Un asset è `id@versione`. Cartelle della libreria (vedi README.md):
  originali/<id>/<v>/   codice e dati nostri, con asset.json      esterni/<id>@<v>.json  provenienza e impronte, mai i file
  schede/<id>@<v>.json  scheda compilata dallo strumento          anteprime/             immagini e ascolti del catalogo
  produzioni/<slug>/    asset e versioni usati da un video         cache/, candidati/     solo locali, fuori da Git"""
import hashlib, json, os, re, unicodedata

QUI = os.path.dirname(os.path.abspath(__file__))
CATEGORIE = ['asset gaming', 'hardware', 'ambienti', 'materiali', 'illuminazione', 'movimenti di camera', 'effetti visivi', 'audio', 'grafica tecnica']
TIPI = ['modello', 'materiale', 'cielo', 'codice', 'configurazione', 'audio', 'grafica']
MAX_FILE = 10 * 2 ** 20  # limite nostro per un file in Git: 10 MB

# Che cosa consente ogni licenza. `copia` = il file può stare nel nostro backup; `credito` = autore da citare nella descrizione del video.
LICENZE = {
    'GLITCHLAB': dict(nome='Nostro', commerciale=True, copia=True, credito=False),
    'CC0-1.0': dict(nome='CC0 1.0 (pubblico dominio)', commerciale=True, copia=True, credito=False, url='https://creativecommons.org/publicdomain/zero/1.0/'),
    'CC-BY-4.0': dict(nome='CC BY 4.0', commerciale=True, copia=True, credito=True, url='https://creativecommons.org/licenses/by/4.0/'),
    'OFL-1.1': dict(nome='SIL Open Font License 1.1', commerciale=True, copia=True, credito=False, url='https://openfontlicense.org/', nota='vietata la vendita del carattere da solo'),
    'QAL': dict(nome='Quaternius Asset License', commerciale=True, copia=True, credito=False, url='https://quaternius.com/faq.html', nota='vietata la rivendita dei file'),
}


class Errore(Exception): pass


def radice(arg=None):
    """Cartella della libreria: argomento, variabile GLITCHLAB_ASSETS, glitchlab-assets accanto al repository, oppure libreria in una copia ripristinata."""
    r = arg or os.environ.get('GLITCHLAB_ASSETS') or next((d for d in (os.path.join(QUI, '../../../glitchlab-assets'), os.path.join(QUI, '../../libreria')) if os.path.isdir(d)), 'glitchlab-assets')
    r = os.path.abspath(r)
    if not os.path.isfile(os.path.join(r, 'libreria.json')): raise Errore(f'libreria non trovata in {r}')
    return r


# ---------- file
def leggi(p):
    with open(p, encoding='utf-8') as f: return json.load(f)


def scrivi(p, d):
    """Scrittura atomica: un'interruzione non lascia mai un file a metà."""
    os.makedirs(os.path.dirname(os.path.abspath(p)), exist_ok=True)
    with open(p + '.tmp', 'w', encoding='utf-8', newline='\n') as f: f.write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    os.replace(p + '.tmp', p)


def impronta(p, tipo='sha256'):
    h = hashlib.new(tipo)
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(2 ** 20), b''): h.update(b)
    return h.hexdigest()


def elenco(cartella):
    """Percorsi relativi con barra normale, in ordine; salta i file provvisori."""
    out = []
    for d, sotto, nomi in os.walk(cartella):
        sotto[:] = sorted(s for s in sotto if s not in ('__pycache__', '.git'))
        out += [os.path.relpath(os.path.join(d, n), cartella).replace(os.sep, '/') for n in nomi if not n.endswith(('.tmp', '.pyc', '.part'))]
    return sorted(out)


def dentro(base, rel):
    """Unisce un percorso letto da un file e rifiuta quelli che escono dalla cartella."""
    p = os.path.normpath(os.path.join(base, rel)); b = os.path.normpath(base)
    if os.path.isabs(rel) or ':' in rel or not p.startswith(b + os.sep): raise Errore(f'percorso non ammesso: {rel}')
    return p


# ---------- nomi e versioni
RISERVATI = {'con', 'prn', 'aux', 'nul', *(f'{a}{i}' for a in ('com', 'lpt') for i in range(1, 10))}  # Windows non li accetta come nomi di file


def identificativo(t, cosa='identificativo'):
    """Nome usabile come cartella: minuscole, numeri e trattini, al massimo 60 caratteri. Tutto il resto viene rifiutato, mai corretto."""
    if not isinstance(t, str) or len(t) > 60 or not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', t) or t in RISERVATI: raise Errore(f'{cosa} non valido: {str(t)[:80]!r} (minuscole, numeri e trattini)')
    return t


def dividi(nome):
    """'sedia@2' -> ('sedia', 2); 'sedia' -> ('sedia', None)"""
    m = re.fullmatch(r'([a-z0-9]+(?:-[a-z0-9]+)*)(?:@(\d+))?', nome)
    if not m: raise Errore(f'nome non valido: {nome!r} (minuscole, numeri e trattini, poi @versione)')
    return m[1], int(m[2]) if m[2] else None


def parole(t):
    """Testo -> parole senza accenti, per cercare."""
    t = unicodedata.normalize('NFKD', str(t)).encode('ascii', 'ignore').decode().lower()
    return re.findall(r'[a-z0-9]+', t)


# ---------- schede
def schede(r):
    d = os.path.join(r, 'schede'); return {n[:-5]: leggi(os.path.join(d, n)) for n in sorted(os.listdir(d)) if n.endswith('.json')} if os.path.isdir(d) else {}


def superate(S):
    """{vecchia: nuova} dalle schede che dichiarano `sostituisce`."""
    return {s['sostituisce']: k for k, s in S.items() if s.get('sostituisce')}


def scegli(S, nome):
    """Nome con o senza versione -> chiave esatta. Senza versione vale la più recente."""
    i, v = dividi(nome)
    if v:
        if f'{i}@{v}' not in S: raise Errore(f'{nome} non è in libreria')
        return f'{i}@{v}'
    vs = sorted(int(k.split('@')[1]) for k in S if k.split('@')[0] == i)
    if not vs: raise Errore(f'{nome} non è in libreria')
    return f'{i}@{vs[-1]}'


def chiudi(S, nomi):
    """I nomi più tutto ciò da cui dipendono, le dipendenze prima. Si ferma su un anello o su un pezzo mancante."""
    out, aperti = [], []
    def visita(k):
        if k in out: return
        if k in aperti: raise Errore('dipendenze ad anello: ' + ' > '.join(aperti + [k]))
        if k not in S: raise Errore(f'{k} manca (richiesto da {aperti[-1] if aperti else "te"})')
        aperti.append(k)
        for d in S[k].get('dipendenze', {}).get('asset', []): visita(d)
        aperti.pop(); out.append(k)
    for n in nomi: visita(scegli(S, n))
    return out


def cartella(r, s):
    """Dove stanno i file dell'asset: nel repository per i nostri, nella cache per gli esterni."""
    k = f"{s['id']}@{s['versione']}"
    return os.path.join(r, 'originali', s['id'], str(s['versione'])) if s['origine'] == 'nostro' else os.path.join(r, 'cache', 'esterni', k)


def riserva(r, s, f):
    """Copia nel repository di un file esterno che non ha un indirizzo da cui riscaricarlo."""
    return dentro(os.path.join(r, 'esterni', 'file', f"{s['id']}@{s['versione']}"), f['percorso'])


def difetti_scheda(s):
    """Elenco dei motivi per cui una scheda non può entrare in libreria (vuoto = va bene)."""
    e = []; serve = lambda c, t: e.append(t) if not c else None
    for k in ('id', 'versione', 'nome', 'categoria', 'tipo', 'origine', 'descrizione', 'licenza', 'file', 'dipendenze'): serve(k in s and s[k] not in ('', None, []), f'manca "{k}"')
    if e: return e
    serve(s['categoria'] in CATEGORIE, f"categoria sconosciuta: {s['categoria']}"); serve(s['tipo'] in TIPI, f"tipo sconosciuto: {s['tipo']}"); serve(s['origine'] in ('nostro', 'esterno'), 'origine: nostro o esterno')
    L = s['licenza']; serve(L.get('codice') in LICENZE, f"licenza non ammessa: {L.get('codice') or 'assente'}")
    if s['origine'] == 'esterno':
        for k in ('autore', 'fonte', 'data_download', 'testo'): serve(L.get(k), f'licenza senza "{k}"')
        serve(L.get('codice') != 'GLITCHLAB', 'un asset esterno non può avere licenza nostra'); serve(s.get('codice_fonte'), 'manca il codice della fonte')
    for f in s['file']: serve(re.fullmatch('[0-9a-f]{64}', f.get('sha256', '')), f"impronta mancante: {f.get('percorso')}")
    for k in ('qualita', 'costo', 'memoria_mb'): serve(k in s, f'manca "{k}"')
    serve(s.get('anteprima'), 'manca l\'anteprima')
    return e


# ---------- dati da non far entrare
SEGRETI = [('credenziale', re.compile(rb'(?<![A-Za-z0-9_])(?:gh[opsu]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|hf_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|xox[abp]-[A-Za-z0-9-]{16,})|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY')),
           ('indirizzo email', re.compile(rb'[A-Za-z0-9._%+-]{2}@(?:gmail|outlook|hotmail|icloud|yahoo|libero|live|proton)\.[a-z]{2,4}')),
           ('cartella personale', re.compile(rb'[A-Za-z]:[\\/]+Users[\\/]+[A-Za-z0-9._-]+|/home/[a-z0-9._-]+/|/Users/[A-Za-z0-9._-]+/|/root/|/tmp/claude')),
           ('hardware del PC', re.compile(rb'(?:Radeon|GeForce|Ryzen)[ A-Za-z]{0,12}\d{1,4}|\bRT?X ?\d{4}\b'))]


def segreti(p):
    """Dati personali o credenziali dentro un file, anche binario. Non mostra mai il valore trovato."""
    with open(p, 'rb') as f: b = f.read()
    return [n for n, x in SEGRETI if x.search(b)]
