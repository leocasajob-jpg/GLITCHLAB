"""Stima di tempo e spazio, stato leggibile, recupero dal motore precedente, pulizia su richiesta."""
import glob, os, re, shutil, statistics, time
import film as F
from film import comune

MB_EXR, MB_PNG, MB_VIDEO = 12, 5, .13  # per immagine 3D, per fotogramma finito, per fotogramma di spezzone; a 1920x1080
RISERVA = 3000  # MB lasciati liberi


def orologio(s): s = int(s); return f'{s // 3600} h {s % 3600 // 60:02d} min' if s >= 3600 else f'{s // 60} min {s % 60:02d} s'


def secondi(S):
    """Secondi per immagine e da dove viene il numero: misurati qui, oppure indicati nella scena. None se non si sa."""
    ev = [e for e in comune.events(os.path.join(S.lavoro, 'registri', 'rendering.jsonl')) if e['event'] == 'render' and e.get('campioni')]; qui = [e['s'] for e in ev if e['campioni'] == S.campioni][-200:]
    if len(qui) >= 3: return statistics.mean(qui) + .25, 'misurato su questo PC'
    if len(ev) >= 3: return statistics.mean(e['s'] / e['campioni'] for e in ev[-200:]) * S.campioni + .25, 'in proporzione ai campioni già misurati'
    x = S.d.get('stima')
    if x and x.get('secondi') and x.get('campioni'): return x['secondi'] * S.campioni / x['campioni'], 'in proporzione a una prova precedente'
    return None, 'nessuna misura: arriva dopo le prime immagini'


def peso(d, est, altrimenti):
    """MB medi dei file già fatti, se ce ne sono abbastanza."""
    v = [e.stat().st_size for e in os.scandir(d) if e.name.endswith(est)][:300] if os.path.isdir(d) else []; return sum(v) / len(v) / 1e6 if len(v) >= 5 else altrimenti


def video(s, px):
    """MB dello spezzone: quelli veri se c'è già, altrimenti il massimo consentito dalla codifica."""
    v = s.video(); return (os.path.getsize(v) if v else os.path.getsize(s.file) if s.tipo in ('remotion', 'filmato') and not s.da else 0) / 1e6 or s.n * MB_VIDEO * px


def stima(film):
    """Per ogni scena: stato, secondi e MB che mancano; in fondo il totale con lo spazio libero."""
    px = film.w * film.h / 2073600; R = []; grafica = bool(film._ind)
    for s in film.scene:
        r = s.stato(); r['secondi'], r['fonte'], r['mb'] = 0, '', 0
        if r['stato'] != 'completata':
            if s.tipo == '3d':
                x, r['fonte'] = secondi(s); r['secondi'] = None if x is None and r['mancano'] else (x or 0) * r['mancano']; manca = s.mancano()
                for k in {k for k, _ in manca}: r['mb'] += sum(q == k for q, _ in manca) * peso(s.dove('calcolo ' + k), '.exr', s.d.get('mb_per_immagine', MB_EXR) * px)
                r['mb'] += (s.passi - r['finiti']) * peso(s.dove('finali'), '.png', MB_PNG * px)
            r['mb'] += video(s, px) * ((not s.video()) + bool(grafica and 'sottotitoli' in s.fonti() and not s.video(True)))
        R.append(r)
    fatto = pronto(film); film_mb = 0 if fatto else sum(video(s, px) for s in film.scene) * 2 * (2 if grafica else 1) + film.n / film.fps * .6
    return dict(scene=R, film=fatto, secondi=None if any(r['secondi'] is None for r in R) else sum(r['secondi'] for r in R), mb=sum(r['mb'] for r in R) + film_mb, libero=shutil.disk_usage(film.radice).free / 1e6)


def pronto(film):
    """Il film finale esiste e corrisponde a scene, audio e sottotitoli di adesso."""
    try: x = F.leggi(os.path.join(film.lavoro, 'film', 'stato.json'))
    except F.Errore: return False
    return x['firma'] == film.firma() and x['firma_sotto'] == (film.firma(True) if film._ind else '') and all(os.path.isfile(q) and os.path.getsize(q) == b for q, b in ((os.path.join(film.radice, 'VIDEO', n), b) for n, b in x['video'].items()))


def righe(film, E):
    """Lo stesso testo per la finestra e per STATO.txt."""
    segni = {'completata': '[FATTA]   ', 'parziale': '[IN CORSO]', 'mancante': '[MANCA]   ', 'da ricalcolare': '[DA RIFARE]'}; L = [f'{film.d.get("titolo", film.nome)}: {F.durata(film.n, film.fps)}, {film.fps} fps, {len(film.scene)} scene, revisione {film.d.get("revisione", 0)}']
    for s, r in zip(film.scene, E['scene']):
        t = f'{segni[r["stato"]]:<12}{s.id}  {s.tipo}, {F.durata(s.n, film.fps)}' + (f', {s.campioni} campioni, {s.fps} fps' if s.tipo == '3d' else '')
        if r['stato'] != 'completata':
            t += f'. Resta: {r["lavoro"]}'
            if r['mancano']: t += f', {r["mancano"]} immagini 3D su {r["immagini"]}, ' + (f'circa {orologio(r["secondi"])} ({r["fonte"]})' if r['secondi'] is not None else r['fonte'])
            elif s.tipo == '3d': t += ', il 3D è già pronto'
        L.append('  ' + t); L += [f'              cambiato, {m}' for m in r['motivi']] if r['stato'] == 'da ricalcolare' else []
    v = f'circa {orologio(E["secondi"])}' if E['secondi'] is not None else 'non ancora stimabile'; n = sum(r['mancano'] for r in E['scene'])
    L += ['  Film finale: ' + ('pronto' if E['film'] else 'da unire'), f'  Tempo di calcolo 3D che manca: {v if n else "nessuno"}' + (', più colori, montaggio e controlli' if not E['film'] else ''), f'  Spazio che serve: {E["mb"] / 1000:.1f} GB. Libero: {E["libero"] / 1000:.1f} GB.']; return L


# ---------- render già fatti dal motore precedente
def recupera(film, cartelle, dire):
    """Copia i passaggi 3D calcolati dal motore precedente quando scena, camere, campioni e passaggi sono gli stessi. L'originale resta dov'è."""
    tot = 0
    for s in (s for s in film.scene if s.tipo == '3d' and s.fps == s.anim and not s.inizio_anim and s.campioni in comune.PRESETS.values()):
        keys = dict(passaggi=s.d['passaggi'], camere=s.d['camere'], larghezza=film.w, altezza=film.h); f = comune.Production.sign(None, [s.blend], comune.json.dumps([keys, s.campioni], sort_keys=True)); n = 0
        for c in cartelle:
            for d in sorted({d for z in range(6) for d in glob.glob(os.path.join(glob.escape(c), *['*'] * z, 'passaggi-' + f))}):
                for k, g in s.mancano():
                    o = os.path.join(d, f'{k}_{g:05d}.exr'); q = s.exr(k, g)
                    if comune.image_ok(o): os.makedirs(os.path.dirname(q), exist_ok=True); shutil.copyfile(o, q + '.tmp'); os.replace(q + '.tmp', q); n += 1
        dire(f'  {s.id}: {n} immagini 3D riprese dal motore precedente' if n else f'  {s.id}: niente da riprendere'); tot += n
    return tot


# ---------- pulizia: solo se l'utente la avvia e scrive la conferma
VECCHIE = re.compile(r'(calcolo-[A-Za-z0-9]{1,12}|finali|spezzone|sottotitoli)-[0-9a-f]{12}(\.mp4|\.json)?')


def grandezza(p): return os.path.getsize(p) if os.path.isfile(p) else sum(os.path.getsize(os.path.join(b, n)) for b, _, N in os.walk(p) for n in N)


def superati(film):
    """Risultati di versioni che il film non usa più, dentro lavoro/<film>/<scena>/. Le scene tolte dal film non si toccano."""
    out = []
    for s in film.scene:
        vivi = {os.path.basename(s.dove(l)) for l in s.fonti()}
        for n in sorted(os.listdir(s.lavoro)) if os.path.isdir(s.lavoro) else []:
            p = os.path.join(s.lavoro, n)
            if VECCHIE.fullmatch(n) and n.split('.')[0] not in vivi and not os.path.islink(p): out.append(p)
    return out


def libera(film, dire, chiedi):
    """Due domande separate, ognuna con la sua conferma."""
    n = _cancella(film, superati(film), 'risultati di versioni superate', 'Il film attuale non li usa. Se torni a una versione precedente, andranno ricalcolati.', dire, chiedi)
    return n + _cancella(film, [d for s in film.scene if s.tipo == '3d' and s.finita() for k in s.passaggi if os.path.isdir(d := s.dove('calcolo ' + k['nome']))], 'gruppi di immagini 3D di scene già finite', 'Il film resta com\'è. Ma per cambiare i colori di queste scene il 3D andrà ricalcolato.', dire, chiedi)


def _cancella(film, L, cosa, effetto, dire, chiedi):
    mb = sum(map(grandezza, L)) / 1e6; dire(f'{film.nome}: {len(L)} {cosa}, {mb / 1000:.1f} GB.')
    if not L: return 0
    for p in L: dire(f'  {os.path.relpath(p, film.radice)}  {grandezza(p) / 1e6:.0f} MB')
    dire('  ' + effetto)
    if chiedi('  Per cancellarli scrivi CANCELLA e premi INVIO. Qualsiasi altra risposta lascia tutto com\'è: ').strip() != 'CANCELLA': dire('  Non ho cancellato nulla.'); return 0
    base = os.path.realpath(film.lavoro)
    for p in L:
        q = os.path.realpath(p)
        if os.path.dirname(os.path.dirname(q)) != base or not VECCHIE.fullmatch(os.path.basename(q)): raise F.Errore(f'percorso inatteso, mi fermo: {p}')
        shutil.rmtree(q) if os.path.isdir(q) else os.remove(q)
    dire(f'  Liberati {mb / 1000:.1f} GB.'); return len(L)
