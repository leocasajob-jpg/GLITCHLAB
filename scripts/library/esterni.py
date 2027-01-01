"""Asset esterni: provenienza, licenza, impronte. I file stanno solo in cache/esterni (e nel backup), mai in Git.
Poly Haven è automatico; ogni altra fonte entra con `aggiungi`, dichiarando licenza e pagina."""
import concurrent.futures as cf, json, os, shutil, time, urllib.parse, urllib.request
import comune as C

AGENTE = {'User-Agent': 'AssetLibraryTool/1.0 (offline asset catalogue; python-urllib)'}  # si identifica, senza nomi di persone o progetti
PH = 'https://api.polyhaven.com/'; MAPPE = (('Diffuse', 'c'), ('nor_gl', 'n'), ('Rough', 'r'), ('Displacement', 'h'))
HOST = {'api.polyhaven.com', 'dl.polyhaven.org'}


def prendi(u, tentativi=3):
    if urllib.parse.urlparse(u).scheme != 'https': raise C.Errore('solo https: ' + u)
    for i in range(tentativi):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=AGENTE), timeout=60).read()
        except OSError as e:
            if i == tentativi - 1: raise C.Errore(f'download non riuscito: {u} ({e})')
            time.sleep(2 ** i)


def polyhaven(r, slug, nome, categoria, sotto, ris='2k', da=None, extra=None):
    """Scheda di provenienza completa da Poly Haven. `da` = cartella con file già scaricati: si usano se l'MD5 dichiarato dalla fonte coincide."""
    info, F = json.loads(prendi(PH + 'info/' + slug)), json.loads(prendi(PH + 'files/' + slug)); tipo = ('cielo', 'materiale', 'modello')[info['type']]; jobs = []
    if tipo == 'materiale': jobs = [(F[m][ris]['jpg'], f'{slug}_{k}.jpg', k) for m, k in MAPPE if m in F]
    elif tipo == 'cielo': jobs = [(F['hdri'][ris]['hdr'], f'{slug}.hdr', 'cielo')]
    else:
        g = (F['gltf'].get(ris) or next(iter(F['gltf'].values())))['gltf']; ris = ris if ris in F['gltf'] else next(iter(F['gltf'])); jobs = [(g, f'{slug}.gltf', 'scena')] + [(v, q, 'texture' if q.endswith(('.jpg', '.png')) else 'geometria') for q, v in g['include'].items()]
    i = slug.lower().replace('_', '-'); S = C.schede(r); v = 1; d = os.path.join(r, 'cache', 'esterni', f'{i}@{v}')
    files = []
    def uno(j):
        e, rel, ruolo = j; p = C.dentro(d, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
        if not (os.path.isfile(p) and C.impronta(p, 'md5') == e['md5']):
            q = next((x for x in ([os.path.join(da, 'tex', rel), os.path.join(da, 'mod', slug, rel), os.path.join(da, rel)] if da else []) if os.path.isfile(x) and C.impronta(x, 'md5') == e['md5']), None)
            if q: shutil.copyfile(q, p)
            else: scarica_file(e['url'], p, md5=e['md5'])
        return dict(percorso=rel, ruolo=ruolo, byte=os.path.getsize(p), sha256=C.impronta(p), md5_fonte=e['md5'], url=e['url'])
    with cf.ThreadPoolExecutor(6) as ex: files = list(ex.map(uno, jobs))
    m = dict(id=i, versione=v, nome=nome, categoria=categoria, sottocategoria=sotto, tipo=tipo, origine='esterno', codice_fonte=f'polyhaven:{slug}:{ris}', versione_fonte=info.get('files_hash', ''), risoluzione=ris,
             descrizione=info.get('description') or info['name'], parole=sorted({*info.get('tags', []), *[c for c in info.get('categories', []) if not c.startswith('collection')]}),
             licenza=dict(codice='CC0-1.0', autore=', '.join(info['authors']), fonte=f'https://polyhaven.com/a/{slug}', data_download=time.strftime('%Y-%m-%d'), pubblicato=time.strftime('%Y-%m-%d', time.gmtime(info['date_published'])), testo='licenze/CC0-1.0.txt'),
             dimensioni_fonte_mm=info.get('dimensions'), ingresso=dict(file=next((f['percorso'] for f in files if f['ruolo'] == 'scena'), files[0]['percorso'])), dipendenze=dict(asset=[], programmi=dict(blender='5.3') if tipo != 'cielo' else {}), file=files)
    m.update(extra or {}); C.scrivi(os.path.join(r, 'esterni', f'{i}@{v}.json'), m); return m


def scarica_file(u, p, sha=None, md5=None):
    if urllib.parse.urlparse(u).hostname not in HOST: raise C.Errore(f'sito non ammesso per il download automatico: {u}')
    b = prendi(u); t = p + '.part'; os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(t, 'wb') as f: f.write(b)
    if (sha and C.impronta(t) != sha) or (md5 and C.impronta(t, 'md5') != md5): os.remove(t); raise C.Errore(f'{os.path.basename(p)}: impronta diversa da quella registrata, file rifiutato. La fonte potrebbe averlo cambiato: usa la copia del backup')
    os.replace(t, p)


def scarica(r, nomi, prova=False):
    """Rimette in cache i file degli asset scelti e ne controlla l'impronta. Non tocca quelli già a posto. Ritorna (presenti, scaricati, mancanti)."""
    S = C.schede(r); ok = new = 0; manca = []
    for k in C.chiudi(S, nomi):
        s = S[k]
        if s['origine'] != 'esterno': continue
        d = C.cartella(r, s)
        for f in s['file']:
            p = C.dentro(d, f['percorso'])
            if os.path.isfile(p) and C.impronta(p) == f['sha256']: ok += 1
            elif not prova and not f.get('url') and os.path.isfile(C.riserva(r, s, f)) and C.impronta(C.riserva(r, s, f)) == f['sha256']: os.makedirs(os.path.dirname(p), exist_ok=True); shutil.copyfile(C.riserva(r, s, f), p); new += 1
            elif prova or not f.get('url'): manca.append(f"{k}/{f['percorso']}")
            else: scarica_file(f['url'], p, sha=f['sha256']); new += 1
    return ok, new, manca


def aggiungi(r, cartella, dati):
    """Asset di un'altra fonte, da una cartella locale; una copia dei file resta nel repository, se la licenza lo permette, perché non c'è un indirizzo da cui riprenderli. `dati`: id, nome, categoria, tipo, licenza {codice, autore, fonte, data_download, testo}, codice_fonte."""
    L = dati.get('licenza', {})
    if L.get('codice') not in C.LICENZE: raise C.Errore(f"licenza non ammessa: {L.get('codice') or 'assente'}")
    k = f"{dati['id']}@{dati.get('versione', 1)}"; C.dividi(k); d = os.path.join(r, 'cache', 'esterni', k); files = []
    for rel in C.elenco(cartella):
        p = os.path.join(d, rel); os.makedirs(os.path.dirname(p), exist_ok=True); shutil.copyfile(os.path.join(cartella, rel), p); files.append(dict(percorso=rel, ruolo=dati.get('ruoli', {}).get(rel, 'file'), byte=os.path.getsize(p), sha256=C.impronta(p)))
    m = dict(dict(versione=1, origine='esterno', sottocategoria='', parole=[], dipendenze=dict(asset=[], programmi={}), ingresso=dict(file=files[0]['percorso'])), **{a: b for a, b in dati.items() if a != 'ruoli'}, file=files)
    for f in files if C.LICENZE[L['codice']]['copia'] else []: q = C.riserva(r, m, f); os.makedirs(os.path.dirname(q), exist_ok=True); shutil.copyfile(C.dentro(d, f['percorso']), q)
    C.scrivi(os.path.join(r, 'esterni', k + '.json'), m); return m
