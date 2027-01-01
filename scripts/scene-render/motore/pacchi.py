"""Installa i film arrivati come ZIP in produzioni/. Una revisione può contenere solo i file cambiati. I file sostituiti si conservano."""
import glob, json, os, shutil, time, zipfile
import film as F
from film import comune


def dentro_zip(z):
    """(cartella nello zip, film.json o produzione.json, impronte) di un pacchetto valido; None se è altro."""
    f = [n for n in z.namelist() if n.split('/')[-1] in ('film.json', 'produzione.json') and n.count('/') <= 1]
    if len(f) != 1: return None
    b = f[0].rpartition('/')[0]; b = b + '/' if b else ''
    if b + 'impronte.json' not in z.namelist(): return None
    return b, json.loads(z.read(f[0])), json.loads(z.read(b + 'impronte.json'))


def installa(radice, dire):
    base = os.path.join(radice, 'produzioni'); os.makedirs(base, exist_ok=True); L = []
    for p in sorted(glob.glob(os.path.join(base, '*.zip'))):
        try:
            with zipfile.ZipFile(p) as z: x = dentro_zip(z)
            if x: L.append((F.nome(x[1].get('nome'), 'nome'), F.intero(x[1].get('revisione', 0), 'revisione', 0), p, x))
            else: dire(f'  {os.path.basename(p)}: non è un film, lo ignoro.')
        except (F.Errore, zipfile.BadZipFile, ValueError, KeyError) as e: dire(f'  {os.path.basename(p)}: non si apre, scaricalo di nuovo ({e}).')
    for n, rev, p, x in sorted(L, key=lambda q: q[:3]):
        try: applica(os.path.join(base, n), rev, p, x, dire)
        except F.Errore as e: dire(f'  {os.path.basename(p)}: {e}')


def applica(dst, rev, p, x, dire):
    """Prima si prepara tutto a parte e si verificano le impronte, poi si scambiano i file; impronte.json per ultimo. Interrotto a metà, riparte da capo."""
    b, _, imp = x; vecchie = {}; mia = -1
    if os.path.isfile(os.path.join(dst, 'impronte.json')):
        vecchie = F.leggi(os.path.join(dst, 'impronte.json')); m = os.path.join(dst, 'film.json'); m = m if os.path.isfile(m) else os.path.join(dst, 'produzione.json'); mia = F.leggi(m).get('revisione', 0) if os.path.isfile(m) else -1
    if vecchie == imp and not os.path.isdir(dst + '.nuovo'): return
    if vecchie and rev < mia or vecchie and rev == mia and vecchie != imp and not os.path.isdir(dst + '.nuovo'):
        if rev == mia: dire(f'  {os.path.basename(p)}: diverso dal film installato ma con lo stesso numero di revisione ({rev}), non lo uso.')
        return
    dire(f'  Installo {os.path.basename(p)}, revisione {rev}...'); tmp = dst + '.nuovo'; shutil.rmtree(tmp, ignore_errors=True) if os.path.isdir(tmp) and not os.path.islink(tmp) else None; os.makedirs(tmp)  # cartella di servizio, mai un render
    with zipfile.ZipFile(p) as z:
        ci = set(z.namelist())
        for n, h in imp.items():
            q = F.dentro(tmp, n)
            if b + n in ci:
                os.makedirs(os.path.dirname(q), exist_ok=True)
                with z.open(b + n) as s, open(q, 'wb') as d: shutil.copyfileobj(s, d, 1 << 22)
                if comune.digest(q) != h: raise F.Errore(f'{n} è rovinato: scaricalo di nuovo')
            elif not os.path.isfile(F.dentro(dst, n)) or comune.digest(F.dentro(dst, n)) != h: raise F.Errore(f'è una revisione parziale e manca la versione di prima ({n}): serve anche il pacchetto completo')
    os.makedirs(dst, exist_ok=True); via = os.path.join(dst + '.precedenti', f'revisione-{max(mia, 0)}-{time.strftime("%Y%m%d-%H%M%S")}')
    for n in sorted(set(vecchie) | set(imp), key=lambda n: n in ('film.json', 'produzione.json')):
        nuovo, mio = os.path.join(tmp, *n.split('/')), F.dentro(dst, n)
        if n in imp and not os.path.isfile(nuovo): continue
        if os.path.isfile(mio): q = os.path.join(via, *n.split('/')); os.makedirs(os.path.dirname(q), exist_ok=True); os.replace(mio, q)
        if n in imp: os.makedirs(os.path.dirname(mio), exist_ok=True); os.replace(nuovo, mio)
    F.scrivi(os.path.join(dst, 'impronte.json'), imp); shutil.rmtree(tmp)


def integro(cartella):
    """File mancanti o rovinati rispetto a impronte.json."""
    imp = F.leggi(os.path.join(cartella, 'impronte.json')); return [n for n, h in imp.items() if not os.path.isfile(F.dentro(cartella, n)) or comune.digest(F.dentro(cartella, n)) != h]
