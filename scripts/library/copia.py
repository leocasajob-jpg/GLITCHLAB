"""Copia completa della libreria e ripristino. Solo Python standard: il ripristino non ha bisogno di internet, Git o Blender.

  python copia.py salva RADICE CARTELLA [--max-mb 180]     uno o più ZIP autonomi, ognuno con l'indice completo
  python copia.py verifica CARTELLA                        controlla ogni file dentro gli ZIP senza estrarre
  python copia.py ripristina CARTELLA DESTINAZIONE         ricostruisce tutto in una cartella vuota e confronta ogni impronta"""
import argparse, hashlib, json, os, platform, subprocess, sys, tempfile, time, zipfile, zlib

QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI); sys.dont_write_bytecode = True
import comune as C

LEGGIMI = """GLITCHLAB, copia della libreria di asset

Dentro ogni ZIP:
  libreria/     contenuto del repository e cache (asset esterni, texture generate)
  strumenti/    i programmi che servono: scripts/library e la parte grafica di Local Render;
                in strumenti/istruzioni le regole per Claude: CLAUDE.md e la skill glitchlab-library
  storia.bundle tutta la storia Git (solo nel primo ZIP)
  INDICE.json   elenco completo con le impronte di ogni file, uguale in tutti gli ZIP

I file sono normali: si possono anche aprire ed estrarre a mano.
Ripristino controllato, senza internet, con tutti gli ZIP nella stessa cartella:
  python strumenti/library/copia.py ripristina CARTELLA-DEGLI-ZIP CARTELLA-NUOVA
"""


def _git(r, *a): return subprocess.run(['git', '-C', r, *a], capture_output=True, text=True)


def istruzioni():
    """CLAUDE.md e la skill della libreria, dal repository oppure da una copia ripristinata."""
    su = os.path.join(QUI, '..', '..')
    for m, k in ((os.path.join(su, 'CLAUDE.md'), os.path.join(su, '.agents/skills/glitchlab-library')), (os.path.join(QUI, '../istruzioni/CLAUDE.md'), os.path.join(QUI, '../istruzioni/skill/glitchlab-library'))):
        if os.path.isfile(m) and os.path.isfile(os.path.join(k, 'SKILL.md')): return {'strumenti/istruzioni/CLAUDE.md': m, **{'strumenti/istruzioni/skill/glitchlab-library/' + f: os.path.join(k, f) for f in C.elenco(k)}}
    return {}


def da_salvare(r):
    """{percorso nello ZIP: file}. Gli esterni entrano solo se la licenza permette di conservarli. Ritorna anche gli esclusi."""
    S = C.schede(r); out = {}; esclusi = []
    for f in C.elenco(r):
        if f.split('/')[0] not in ('cache', 'candidati'): out['libreria/' + f] = os.path.join(r, f)
    for k, s in S.items():
        if s['origine'] == 'esterno':
            if not C.LICENZE[s['licenza']['codice']]['copia']: esclusi.append(f'{k}: la licenza non permette la copia'); continue
            for f in s['file']:
                p = C.dentro(C.cartella(r, s), f['percorso'])
                if not os.path.isfile(p): raise C.Errore(f"{k}/{f['percorso']} non è in cache: prima `libreria.py scarica --tutti`")
                if C.impronta(p) != f['sha256']: raise C.Errore(f"{k}/{f['percorso']}: impronta diversa dalla scheda")
                out[f"libreria/cache/esterni/{k}/{f['percorso']}"] = p
        for g in s.get('generati', []): out[f"libreria/cache/generati/{k}/{g['percorso']}"] = os.path.join(r, 'cache', 'generati', k, g['percorso'])
    for f in C.elenco(QUI): out['strumenti/library/' + f] = os.path.join(QUI, f)
    m = os.environ.get('GLITCHLAB_MOTORE') or os.path.join(QUI, '../local-render/motore'); out['strumenti/local-render/motore/grafica.py'] = os.path.join(m, 'grafica.py'); i = istruzioni(); out.update(i); i or esclusi.append('istruzioni per Claude: non trovate accanto agli strumenti'); return out, esclusi


def salva(r, dest, max_mb=180):
    r, dest = os.path.abspath(r), os.path.abspath(dest); os.makedirs(dest, exist_ok=True); nome = 'GLITCHLAB-Libreria-' + time.strftime('%Y-%m-%d')
    if [n for n in os.listdir(dest) if n.startswith(nome)]: raise C.Errore(f'in {dest} c\'è già una copia di oggi: scegli un\'altra cartella')
    F, esclusi = da_salvare(r)
    with tempfile.TemporaryDirectory() as t:
        b = os.path.join(t, 'storia.bundle'); testa = None
        if _git(r, 'rev-parse', 'HEAD').returncode == 0:
            g = _git(r, 'bundle', 'create', b, '--all')
            if g.returncode: raise C.Errore('storia Git non salvata: ' + g.stderr[-300:])
            F['storia.bundle'] = b; testa = _git(r, 'rev-parse', 'HEAD').stdout.strip()
        I = {a: dict(byte=os.path.getsize(p), sha256=C.impronta(p)) for a, p in F.items()}; vol = [[]]; n = 0
        for a in sorted(F, key=lambda a: (a.startswith('libreria/cache/'), a)):
            if n and n + I[a]['byte'] > max_mb * 1e6: vol.append([]); n = 0
            vol[-1].append(a); n += I[a]['byte']
        for v, q in enumerate(vol): [I[a].update(parte=v + 1) for a in q]
        ind = json.dumps(dict(formato=1, data=time.strftime('%Y-%m-%d %H:%M'), parti=len(vol), commit=testa, programmi=C.leggi(os.path.join(r, 'libreria.json'))['programmi'], esclusi=esclusi, file=I), ensure_ascii=False, indent=1); out = []
        for v, q in enumerate(vol):
            p = os.path.join(dest, f'{nome}-{v + 1}di{len(vol)}.zip')
            with zipfile.ZipFile(p + '.part', 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
                z.writestr('LEGGIMI.txt', LEGGIMI); z.writestr('INDICE.json', ind)
                for a in q: z.write(F[a], a, zipfile.ZIP_STORED if a.lower().endswith(('.jpg', '.png', '.ogg', '.bundle', '.zip')) else None)
            os.replace(p + '.part', p); out.append(p)
    return out, I, esclusi


def _apri(d):
    Z = sorted(os.path.join(d, n) for n in os.listdir(d) if n.startswith('GLITCHLAB-Libreria-') and n.endswith('.zip'))
    if not Z: raise C.Errore(f'nessuna copia in {d}')
    zz, ind = [], []
    for p in Z:
        try: zz.append(zipfile.ZipFile(p)); ind.append(zz[-1].read('INDICE.json'))
        except (zipfile.BadZipFile, zlib.error, KeyError) as e: raise C.Errore(f'{os.path.basename(p)}: rovinato ({e})')
    if len(set(ind)) != 1: raise C.Errore('gli ZIP appartengono a copie diverse: tieni in cartella una sola copia')
    I = json.loads(ind[0]); N = {a: z for z in zz for a in z.namelist()}; manca = sorted({f['parte'] for a, f in I['file'].items() if a not in N})
    if manca: raise C.Errore(f'mancano le parti {manca} di {I["parti"]}')
    return I, N


def _leggi(z, a, f, dest=None):
    """Legge un file dallo ZIP controllando grandezza e impronta; con `dest` lo scrive."""
    h = hashlib.sha256(); n = 0; out = open(dest + '.part', 'wb') if dest else None
    try:
        with z.open(a) as s:
            for b in iter(lambda: s.read(2 ** 20), b''): h.update(b); n += len(b); out and out.write(b)
    except (zipfile.BadZipFile, zlib.error) as e: raise C.Errore(f'{a}: rovinato ({e})')
    finally: out and out.close()
    if n != f['byte'] or h.hexdigest() != f['sha256']: raise C.Errore(f'{a}: impronta diversa, copia rovinata')
    if dest: os.replace(dest + '.part', dest)


def verifica(d):
    I, N = _apri(d); [_leggi(N[a], a, f) for a, f in I['file'].items()]; return I


def ripristina(d, dest):
    d, dest = os.path.abspath(d), os.path.abspath(dest)
    if os.path.exists(dest) and os.listdir(dest): raise C.Errore(f'{dest} non è vuota: il ripristino non sovrascrive nulla')
    I, N = _apri(d)
    for a, f in I['file'].items(): p = C.dentro(dest, a); os.makedirs(os.path.dirname(p), exist_ok=True); _leggi(N[a], a, f, p)
    r = os.path.join(dest, 'libreria'); b = os.path.join(dest, 'storia.bundle'); git = 'nessuna storia nella copia'
    if I['commit'] and os.path.isfile(b):
        try:
            g = [_git(r, *a) for a in (('init', '-q', '-b', 'main'), ('fetch', '-q', b, '+refs/heads/*:refs/remotes/copia/*'), ('update-ref', 'refs/heads/main', I['commit']), ('reset', '-q'))]; git = 'storia Git ripristinata' if not any(x.returncode for x in g) else 'storia Git NON ripristinata: ' + ' '.join(x.stderr for x in g)[-300:]
        except FileNotFoundError: git = 'Git non installato: la storia resta in storia.bundle, i file ci sono tutti'
    return I, r, git


if __name__ == '__main__':
    p = argparse.ArgumentParser(); s = p.add_subparsers(dest='c', required=True); a = s.add_parser('salva'); a.add_argument('radice'); a.add_argument('cartella'); a.add_argument('--max-mb', type=int, default=180); a = s.add_parser('verifica'); a.add_argument('cartella'); a = s.add_parser('ripristina'); a.add_argument('cartella'); a.add_argument('destinazione'); a = p.parse_args()
    try:
        if a.c == 'salva': z, I, e = salva(C.radice(a.radice), a.cartella, a.max_mb); print(f'{len(I)} file in {len(z)} ZIP:'); [print(f'  {q}  {os.path.getsize(q) / 1e6:.0f} MB') for q in z]; [print('  escluso', x) for x in e]
        elif a.c == 'verifica': I = verifica(a.cartella); print(f"copia integra: {len(I['file'])} file, {sum(f['byte'] for f in I['file'].values()) / 1e6:.0f} MB")
        else: I, r, git = ripristina(a.cartella, a.destinazione); print(f"ripristinati e controllati {len(I['file'])} file in {r}; {git}"); sys.exit(1 if 'NON' in git else 0)
    except C.Errore as e: sys.exit(f'FERMO: {e}')
