"""Catalogo visivo in una sola pagina: ricerca, filtri, categorie, anteprime ingrandibili, ascolto. Nessuna risorsa da internet.
    genera(radice)                 CATALOGO.html nella libreria, immagini accanto
    genera(radice, unico='x.html') pagina singola con tutto dentro, da spedire"""
import base64, json, os
import cerca, comune as C, duplicati


def _url(r, p, unico): return 'data:' + ('audio/ogg' if p.endswith('.ogg') else 'image/jpeg') + ';base64,' + base64.b64encode(open(os.path.join(r, p), 'rb').read()).decode() if unico else p


def dati(r, unico):
    S = C.schede(r); V = C.superate(S); usato = {k: [] for k in S}
    for k, s in S.items(): [usato[d].append(k) for d in s['dipendenze']['asset'] if d in usato]
    sim = {}
    for a, b, m in duplicati.dentro_libreria(r): sim.setdefault(a, []).append([b, m]); sim.setdefault(b, []).append([a, m])
    out = []
    for k, s in S.items():
        L = s['licenza']; T = s['misure'].get('texture', [])
        out.append(dict(k=k, n=s['nome'], c=s['categoria'], s=s.get('sottocategoria', ''), t=s['tipo'], o=s['origine'], d=s['descrizione'], p=s.get('parole', []), img=_url(r, s['anteprima'], unico) if s.get('anteprima') else None, au=_url(r, s['ascolto'], unico) if s.get('ascolto') else None,
                        lic=C.LICENZE[L['codice']]['nome'], com=C.LICENZE[L['codice']]['commerciale'], cre=C.LICENZE[L['codice']]['credito'], aut=L.get('autore'), src=L.get('fonte'), data=L.get('data_download'), q=s['qualita'], co=s['costo'], m=s['memoria_mb'], dim=s['misure'].get('dimensioni_m'), tri=s['misure'].get('triangoli'), tex=[[t['nome'], t['lato'][0], t['lato'][1]] for t in T][:12], ntex=len(T),
                        peso=s['peso_mb'], dip=s['dipendenze']['asset'], prog=s['dipendenze'].get('programmi', {}), us=sorted(usato[k]), prod=s.get('produzioni') or sorted({p for u in usato[k] for p in S[u].get('produzioni', [])}), uso=s['ingresso'].get('uso') or f"LIB.metti(coll, '{k}', (x, y, z))" if s['tipo'] == 'modello' else s['ingresso'].get('uso') or f"LIB.texture('{k}', 'c')  # c, r, h, n" if s['tipo'] == 'materiale' else s['ingresso'].get('uso', ''), v=s['versione'], sup=V.get(k), imp=s['impronta'][:12], sim=sim.get(k, []), anim=bool(s.get('animato'))))
    return out


def genera(r, unico=None):
    cerca.vocabolario(r); d = dati(r, bool(unico)); t = open(os.path.join(C.QUI, 'catalogo.html'), encoding='utf-8').read(); j = json.dumps(dict(asset=d, categorie=C.CATEGORIE), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'); p = unico or os.path.join(r, 'CATALOGO.html')
    with open(p, 'w', encoding='utf-8', newline='\n') as f: f.write(t.replace('/*SINONIMI*/[]', json.dumps(cerca.SINONIMI)).replace('/*DATI*/null', j))
    return p, len(d)
