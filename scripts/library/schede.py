"""Compila schede/<id>@<v>.json da ciò che è dichiarato (originali/*/asset.json, esterni/*.json), misurato (cache/misure) e calcolato (impronte)."""
import hashlib, json, os
import comune as C

CLASSI = ((1.5, 'basso'), (2.5, 'medio'), (1e9, 'alto'))


def dichiarati(r):
    d = os.path.join(r, 'originali'); D = {}
    for i in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        for v in sorted(os.listdir(os.path.join(d, i))):
            p = os.path.join(d, i, v, 'asset.json')
            if os.path.isfile(p): D[f'{i}@{v}'] = dict(C.leggi(p), origine='nostro')
            else: raise C.Errore(f'{i}/{v}: manca asset.json')
    d = os.path.join(r, 'esterni')
    for n in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if n.endswith('.json'): D[n[:-5]] = C.leggi(os.path.join(d, n))
    for k, x in D.items():
        if k != f"{x['id']}@{x['versione']}": raise C.Errore(f'{k}: nome del file e scheda non coincidono')
    return D


def livello(d): return 'primo piano' if d <= 2.5 else 'media distanza' if d <= 10 else 'sfondo'


def compila(r, k, x, vecchia=None):
    s = {q: v for q, v in x.items()}; p = os.path.join(r, 'cache', 'misure', k + '.json'); m = C.leggi(p) if os.path.isfile(p) else {}
    if x['origine'] == 'nostro':
        d = C.cartella(r, x); s['file'] = [dict(percorso=f, byte=os.path.getsize(os.path.join(d, f)), sha256=C.impronta(os.path.join(d, f))) for f in C.elenco(d) if f != 'asset.json']; s['licenza'] = dict(codice='GLITCHLAB', autore='GLITCHLAB')
    s['impronta'] = hashlib.sha256('\n'.join(sorted(f"{f['percorso']} {f['sha256']}" for f in s['file'])).encode()).hexdigest(); s['peso_mb'] = round(sum(f['byte'] for f in s['file']) / 1e6, 3)
    v = vecchia if vecchia and vecchia.get('impronta') == s['impronta'] else {}
    s['misure'] = {q: m[q] for q in ('dimensioni_m', 'triangoli', 'oggetti', 'texture', 'secondi_prova', 'picchi') if q in m} or v.get('misure', {})
    if m:  # il picco dichiarato da Cycles vince sul calcolo; 14 MB sono il set vuoto
        tx, ge, pk = m.get('memoria_texture_mb', 0), m.get('memoria_geometria_mb', 0), m.get('memoria_picco_mb', 0) - 14; s['memoria_mb'] = dict(texture=tx, geometria=round(max(0, pk - tx), 1) if pk > 0 else ge, totale=round(max(pk, 0) or tx + ge, 1), metodo='misurata' if pk > 0 else 'calcolata')
    elif 'memoria_mb' in v: s['memoria_mb'] = v['memoria_mb']
    elif x['tipo'] in ('configurazione', 'audio', 'grafica', 'codice'): s['memoria_mb'] = dict(texture=0, geometria=0, totale=0)
    c = m.get('costo') if m else (v.get('costo') or {}) if v else None
    if c and c.get('indice'): s['costo'] = dict(c, classe=next(n for t, n in CLASSI if c['indice'] <= t))
    else: s['costo'] = dict(indice=None, classe=x.get('costo_dichiarato', 'nessuno'))
    q = x.get('qualita') or m.get('qualita') or v.get('qualita')
    s['qualita'] = dict(q, livello=livello(q['distanza_min_m'])) if q and q.get('distanza_min_m') else dict(q or {}, livello='qualsiasi')
    a = m.get('anteprima') or v.get('anteprima') or f'anteprime/{k}.jpg'; s['anteprima'] = a if os.path.isfile(os.path.join(r, a)) else None
    o = f'anteprime/{k}.ogg'; s.update(ascolto=o) if os.path.isfile(os.path.join(r, o)) else None
    g = os.path.join(r, 'cache', 'generati', k)
    if os.path.isdir(g): s['generati'] = [dict(percorso=f, byte=os.path.getsize(os.path.join(g, f)), sha256=C.impronta(os.path.join(g, f))) for f in C.elenco(g)] if 'generati' not in v else v['generati']
    elif 'generati' in v: s['generati'] = v['generati']
    s.pop('costo_dichiarato', None); return s


def tutte(r):
    """Ricompila ogni scheda. Ritorna {chiave: difetti} delle schede incomplete."""
    V = C.schede(r); D = dichiarati(r); male = {}
    for k, x in D.items():
        s = compila(r, k, x, V.get(k)); e = C.difetti_scheda(s); C.scrivi(os.path.join(r, 'schede', k + '.json'), s)
        if e: male[k] = e
    for k in set(V) - set(D): os.remove(os.path.join(r, 'schede', k + '.json'))
    return male
