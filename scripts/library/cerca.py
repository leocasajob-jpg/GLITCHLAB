"""Ricerca e proposta di riuso. Capisce italiano e inglese, singolari e plurali, e dice anche che cosa manca."""
import json, os, re
import comune as C

# gruppi di parole con lo stesso significato. Qui solo termini comuni: quelli dei propri asset stanno in sinonimi.json nella libreria
COMUNI = ['auto car macchina veicolo vehicle', 'muro wall parete', 'legno wood', 'metallo metal ferro steel', 'vetro glass', 'sedia chair seggiola', 'tavolo table', 'persona people person uomo', 'pianta plant', 'pioggia rain bagnato wet', 'notte night', 'tramonto sunset sera', 'alba sunrise mattino morning', 'cielo sky hdri', 'luce light lampada lamp', 'camera inquadratura shot', 'suono sound audio', 'colore color grading', 'computer pc hardware', 'processore processor cpu chip']
VUOTE = set('il lo la i gli le un uno una di a da in con su per tra fra e o che del della dei delle dello al alla ai alle nel nella sul sulla dal dalla si non piu molto poi come mentre quando the of and with on at to an is it scena video mostra vede inquadra finale iniziale vicino lontano primo piano verso dopo prima sull all dall nell passa passano gira davanti dietro sopra sotto'.split())


def radice(w):
    """Riduzione semplice: plurali e generi italiani, -s inglese."""
    w = re.sub(r'(ss|sh|ch)es$', r'\1', w); w = w[:-1] if len(w) > 3 and w[-1] == 's' and w[-2] not in 'su' else w
    return re.sub(r'(h?[aeio])$', '', w) if len(w) > 4 else w


SINONIMI, GRUPPI = [], {}


def vocabolario(r=None):
    """Sinonimi comuni più quelli della libreria."""
    p = os.path.join(r, 'sinonimi.json') if r else ''; SINONIMI[:] = [s.split() for s in COMUNI + (C.leggi(p) if os.path.isfile(p) else [])]; GRUPPI.clear()
    for g in SINONIMI:
        for w in g: GRUPPI.setdefault(radice(w), set()).update(radice(x) for x in g)


vocabolario()


def termini(t): return [radice(w) for w in C.parole(t) if w not in VUOTE and len(w) > 1]


def punti(s, query):
    """(punteggio, parole trovate). Il nome pesa più delle etichette, le etichette più della descrizione; il sinonimo vale meno della parola esatta."""
    campi = ((5, s['nome'] + ' ' + s['id']), (3, ' '.join(s.get('parole', []))), (2, s['categoria'] + ' ' + s.get('sottocategoria', '') + ' ' + s['tipo']), (1, s['descrizione'])); I = [(p, set(termini(t))) for p, t in campi]; tot = 0; trovate = []
    for q in dict.fromkeys(query):
        m = max([p for p, t in I if q in t] + [.6 * p for p, t in I if GRUPPI.get(q, set()) & t] + [.5 * p for p, t in I if len(q) > 3 and any(w.startswith(q) for w in t)] + [0]); tot += m; trovate += [q] if m else []
    return tot, trovate


def cerca(S, testo, filtri=None, n=12):
    """Asset in ordine di pertinenza. filtri: categoria, tipo, origine, costo, distanza (metri a cui starà la camera)."""
    q = termini(testo); f = filtri or {}; V = C.superate(S); out = []
    for k, s in S.items():
        if k in V or any(f.get(c) and s[c] != f[c] for c in ('categoria', 'tipo', 'origine')) or f.get('costo') and s['costo']['classe'] != f['costo']: continue
        if f.get('distanza') and s['qualita'].get('distanza_min_m', 0) > f['distanza']: continue
        p, t = punti(s, q) if q else (1, [])
        if q and len(t) * 2 < len(set(q)): continue  # una parola su tre non basta: meglio dire che non c'è
        if p: out.append((p * len(t) / len(set(q)) + (0 if not (i := termini(s['id'])[:1]) else .5 if i == q[:1] else .3 if i[0] in GRUPPI.get(q[0], ()) else 0) if q else 1, k, t))
    return sorted(out, key=lambda x: (-x[0], x[1]))[:n]


def nota(s, distanza=None, disponibili=None):
    """Che cosa sapere prima di riusarlo."""
    e = []; d = s['qualita'].get('distanza_min_m')
    if d and distanza and distanza < d: e.append(f'la camera sta a {distanza:g} m, l\'asset regge da {d:g} m: serve una versione più dettagliata')
    if s['costo']['classe'] == 'alto': e.append('pesa sul tempo di render')
    if s.get('memoria_mb', {}).get('totale', 0) > 1000: e.append(f"occupa {s['memoria_mb']['totale'] / 1000:.1f} GB di memoria video")
    if C.LICENZE[s['licenza']['codice']]['credito']: e.append('richiede il credito in descrizione')
    return e


def proposta(r, brief):
    """Dal progetto di un video alle scelte di riuso. `brief`: testo libero, oppure {"titolo", "scene": [{"nome", "serve": ["..."], "distanza_m"}]}.
    Per ogni bisogno: RIUSA, ADATTA (c'è ma ha un limite) oppure CREA (in libreria non c'è nulla di adatto)."""
    S = C.schede(r); vocabolario(r)
    if isinstance(brief, str):
        visti, pezzi, senza = set(), [], []  # testo libero: una parola alla volta, perché una frase intera non è mai il nome di un asset
        for w in C.parole(brief):
            if not termini(w) or termini(w)[0] in visti: continue
            visti.add(termini(w)[0]); R = [x for x in cerca(S, w, n=1) if x[0] >= 2.5]; a = R[0][1] if R else None
            if a is None: senza.append(w)
            elif a not in visti: visti.add(a); pezzi.append(w)
        brief = dict(titolo='', scene=[dict(nome='Testo', serve=pezzi)], senza=senza)
    out = []
    for sc in brief['scene']:
        for b in sc['serve']:
            q = set(termini(b)); R = [x for x in cerca(S, b, n=6) if len(x[2]) * 2 >= len(q) and x[0] >= 1.5]; d = sc.get('distanza_m'); v = []
            for p, k, t in R:
                if p < R[0][0] * .45: continue
                s = S[k]; v.append(dict(asset=k, nome=s['nome'], punti=round(p, 1), copre=len(t) / len(q), limiti=nota(s, d)))
            esito = 'CREA' if not v else 'ADATTA' if any('camera sta' in l for l in v[0]['limiti']) or v[0]['copre'] < 1 else 'RIUSA'; out.append(dict(scena=sc['nome'], serve=b.strip(), esito=esito, scelte=v[:4]))
    usa = sorted({x['scelte'][0]['asset'] for x in out if x['scelte']}); tutti = C.chiudi(S, usa); ext = [k for k in tutti if S[k]['origine'] == 'esterno']
    return dict(titolo=brief.get('titolo', ''), senza_riscontro=brief.get('senza', []), bisogni=out, asset=usa, con_dipendenze=tutti, da_scaricare_mb=round(sum(S[k]['peso_mb'] for k in ext if not os.path.isdir(C.cartella(r, S[k]))), 1), memoria_mb=round(sum(S[k]['memoria_mb']['totale'] for k in tutti)), crediti=sorted({f"{S[k]['nome']}: {S[k]['licenza']['autore']} ({C.LICENZE[S[k]['licenza']['codice']]['nome']})" for k in ext if C.LICENZE[S[k]['licenza']['codice']]['credito']}))


def testo(p):
    """La proposta in forma leggibile (Markdown)."""
    L = [f"# Riuso dalla libreria{': ' + p['titolo'] if p['titolo'] else ''}", '', '| Scena | Serve | Proposta | Asset | Da sapere |', '|---|---|---|---|---|']
    for b in p['bisogni']:
        a = b['scelte']; L.append(f"| {b['scena']} | {b['serve']} | **{b['esito']}** | {a[0]['nome'] + ' (`' + a[0]['asset'] + '`)' if a else 'nessuno'}{'<br>oppure ' + ', '.join('`' + x['asset'] + '`' for x in a[1:]) if a[1:] else ''} | {'; '.join(a[0]['limiti']) if a else 'da creare o cercare fuori'} |")
    return '\n'.join(L + (['', 'Parole senza riscontro in libreria: ' + ', '.join(p['senza_riscontro']) + '.'] if p.get('senza_riscontro') else []) + ['', f"Asset scelti: {len(p['asset'])}, con le dipendenze {len(p['con_dipendenze'])}. Da scaricare: {p['da_scaricare_mb']} MB. Memoria video stimata: {p['memoria_mb']} MB."] + (['', 'Crediti da mettere in descrizione:'] + ['- ' + c for c in p['crediti']] if p['crediti'] else [])) + '\n'
