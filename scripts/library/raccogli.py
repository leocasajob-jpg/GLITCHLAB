"""A fine produzione raccoglie gli asset nuovi usati nel video e prepara la tavola da approvare. Non carica e non aggiunge nulla.

Fonti:  <produzione>/asset/<id>/asset.json + file      pezzi nati come codice o configurazione
        scena .blend (via Blender, raccogli_blend.py)   collezioni senza il segno `gl_asset`, cioè non prese dalla libreria
Ogni candidato finisce in candidati/<slug>/<id>/ con il suo esito: ammesso, da chiarire, scartato."""
import base64, hashlib, html, json, os, shutil, subprocess, sys, tempfile
import comune as C, duplicati, schede


def esamina(r, d, S):
    """Scheda provvisoria ed esito di una cartella candidata."""
    x = C.leggi(os.path.join(d, 'asset.json')); file = [f for f in C.elenco(d) if f not in ('asset.json', 'anteprima.jpg', 'misure.json', 'esito.json')]; no, forse = [], []
    for k in ('id', 'nome', 'categoria', 'tipo', 'descrizione'):
        if not x.get(k): (no if k == 'id' else forse).append(f'manca "{k}"')
    if x.get('categoria') and x['categoria'] not in C.CATEGORIE: forse.append(f"categoria sconosciuta: {x['categoria']}")
    if not file: no.append('nessun file')
    x = dict(dict(versione=1, origine='nostro', dipendenze=dict(asset=[], programmi={}), parole=[]), **x); x['file'] = [dict(percorso=f, byte=os.path.getsize(os.path.join(d, f)), sha256=C.impronta(os.path.join(d, f))) for f in file]
    type(x['versione']) is int and x['versione'] > 0 or no.append('versione non valida'); x['impronta'] = hashlib.sha256('\n'.join(sorted(f"{f['percorso']} {f['sha256']}" for f in x['file'])).encode()).hexdigest(); m = os.path.join(d, 'misure.json'); x['misure'] = C.leggi(m) if os.path.isfile(m) else {}
    for f in x['file']:
        if f['byte'] > C.MAX_FILE and x['origine'] == 'nostro': no.append(f"{f['percorso']}: {f['byte'] / 1e6:.0f} MB, oltre il limite di 10 MB")
        for s in C.segreti(os.path.join(d, f['percorso'])): no.append(f"{f['percorso']}: contiene {s}")
    L = x.get('licenza', {}).get('codice')
    if x['origine'] == 'esterno' and L not in C.LICENZE: no.append(f'licenza non ammessa: {L or "assente"}')
    for t in x.get('texture_ignote', []): no.append(f'texture "{t}" senza provenienza dichiarata')
    for a in x['dipendenze'].get('asset', []):
        try: C.scegli(S, a)
        except C.Errore as e: forse.append(f'dipendenza: {e}')
    b, a = duplicati.confronta(S, x, r, os.path.join(d, 'anteprima.jpg')); no += b; forse += a
    return x, dict(id=x.setdefault('id', ''), nome=x.get('nome', ''), categoria=x.get('categoria', ''), origine=x['origine'], licenza=C.LICENZE['GLITCHLAB']['nome'] if x['origine'] == 'nostro' else C.LICENZE.get(L, {}).get('nome', 'assente'), mb=round(sum(f['byte'] for f in x['file']) / 1e6, 3), esito='scartato' if no else 'da chiarire' if forse else 'ammesso', motivi=no + forse, anteprima=os.path.isfile(os.path.join(d, 'anteprima.jpg')))


# ---------- cartella dei candidati: l'unico posto in cui questo file cancella qualcosa
def posto(r, slug, prima='', dopo=''):
    """candidati/<slug>, solo se è davvero lì: nome valido e nessun collegamento che porti altrove. `prima` e `dopo` per le cartelle di servizio."""
    C.identificativo(slug, 'nome della produzione'); base = os.path.join(os.path.realpath(r), 'candidati'); p = os.path.join(base, prima + slug + dopo)
    if os.path.realpath(p) != p or os.path.dirname(p) != base: raise C.Errore(f'{p}: un collegamento porta fuori dalla cartella dei candidati')
    return p


def _elimina(r, slug, dopo):
    """Cancella soltanto le cartelle di servizio (.<slug>.nuova, .<slug>.precedente) dentro candidati/."""
    if dopo not in ('.nuova', '.precedente'): raise C.Errore(f'cancellazione non ammessa: {dopo!r}')
    p = posto(r, slug, '.', dopo)
    if os.path.isdir(p): shutil.rmtree(p)


def _collegamenti(d):
    return sorted(os.path.relpath(os.path.join(b, n), d) for b, D, F in os.walk(d) for n in D + F if os.path.islink(os.path.join(b, n)))


def raccogli(r, slug, cartella=None, blend=None, blender=None):
    """Prepara candidati/<slug>/ e ritorna la tabella. `blender` = eseguibile di Blender o il Python che contiene bpy.
    Lavora in una cartella provvisoria: se qualcosa va storto i candidati di prima restano com'erano. Se riesce, quelli di prima
    passano in candidati/.<slug>.precedente (si tiene solo l'ultima)."""
    dest, nuova, vecchia = posto(r, slug), posto(r, slug, '.', '.nuova'), posto(r, slug, '.', '.precedente')
    if not os.path.exists(dest) and os.path.isdir(vecchia): os.replace(vecchia, dest)  # interrotto proprio durante lo scambio
    _elimina(r, slug, '.nuova'); os.makedirs(nuova)
    try: T = _prepara(r, slug, nuova, cartella, blend, blender)
    except BaseException: _elimina(r, slug, '.nuova'); raise
    if os.path.exists(dest): _elimina(r, slug, '.precedente'); os.replace(dest, vecchia)
    try: os.replace(nuova, dest)
    except BaseException:
        if os.path.isdir(vecchia) and not os.path.exists(dest): os.replace(vecchia, dest)
        raise
    return T


def _prepara(r, slug, dest, cartella, blend, blender):
    S = C.schede(r); a = os.path.join(cartella, 'asset') if cartella else None; link = {}
    if a and not os.path.isdir(a):
        if not blend or not os.path.isdir(cartella): raise C.Errore(f'{a} non esiste')
        a = None
    for i in sorted(os.listdir(a)) if a else []:
        o = os.path.join(a, i)
        if not os.path.isfile(os.path.join(o, 'asset.json')): continue
        C.identificativo(i, 'nome della cartella'); link[i] = [i] if os.path.islink(o) else _collegamenti(o)
        if link[i]: os.makedirs(os.path.join(dest, i)); continue  # un collegamento può portare dentro file presi da altrove
        shutil.copytree(o, os.path.join(dest, i), ignore=shutil.ignore_patterns('__pycache__', '*.pyc'))
    if blend:
        q = os.path.join(C.QUI, 'raccogli_blend.py'); c = [blender, '-b', '--factory-startup', '--python', q, '--'] if 'python' not in os.path.basename(blender) else [blender, q]; p = subprocess.run([*c, r, os.path.abspath(blend), dest], capture_output=True, text=True)
        if p.returncode: raise C.Errore('lettura della scena non riuscita: ' + (p.stderr or p.stdout)[-800:])
    T = []; visti = {}
    for i in sorted(os.listdir(dest)):
        d = os.path.join(dest, i)
        if link.get(i): e = dict(id=i, nome=i, categoria='', origine='', licenza='non esaminata', mb=0, esito='scartato', motivi=[f'contiene un collegamento: {", ".join(link[i][:3])}'], anteprima=False)
        else:
            x, e = esamina(r, d, S)
            if x['id'] != i: e.update(id=i, esito='scartato'); e['motivi'].insert(0, f'identificativo {str(x["id"])[:80]!r} diverso dalla cartella')  # dai percorsi si usa solo il nome della cartella
            elif x['impronta'] in visti: e['esito'] = 'scartato'; e['motivi'].append(f'identico a {visti[x["impronta"]]}')
            else: visti[x['impronta']] = i
        C.scrivi(os.path.join(d, 'esito.json'), e); T.append(e)
    C.scrivi(os.path.join(dest, 'tabella.json'), T); tavola(dest, slug, T); return T


def tavola(dest, slug, T):
    """TAVOLA.html: una pagina sola con immagine, esito e motivo di ogni candidato, da mostrare all'utente prima del sì."""
    e = html.escape; v = []
    for x in T:
        p = os.path.join(dest, x['id'], 'anteprima.jpg'); i = f'<img alt="" src="data:image/jpeg;base64,{base64.b64encode(open(p, "rb").read()).decode()}">' if os.path.isfile(p) else '<div class="no">nessuna anteprima</div>'
        v.append(f"<li>{i}<h2>{e(x['nome'] or x['id'])}</h2><p class=\"{x['esito'].split()[-1]}\">{x['esito'].capitalize()}</p><p>{e(x['categoria'] or 'senza categoria')}, {x['mb']:.2f} MB, licenza: {e(x['licenza'])}</p>" + ''.join(f'<p class="m">{e(m)}</p>' for m in x['motivi']) + '</li>')
    with open(os.path.join(dest, 'TAVOLA.html'), 'w', encoding='utf-8') as f: f.write(f"""<!DOCTYPE html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Asset nuovi: {e(slug)}</title>
<style>:root{{color-scheme:dark}}body{{background:#07070a;color:#f2f2f0;font:15px/1.5 system-ui,sans-serif;margin:0;padding:24px clamp(16px,3vw,40px)}}h1{{font-size:22px}}ul{{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:16px}}li{{background:#111118;border:1px solid #2a2a36;border-radius:10px;padding:0 14px 14px;overflow:hidden}}img,.no{{display:block;width:calc(100% + 28px);margin:0 -14px 12px;aspect-ratio:4/3;object-fit:cover;background:#1a1a23}}.no{{display:grid;place-items:center;color:#a3a3ab}}h2{{font-size:16px;margin:0}}p{{margin:4px 0;overflow-wrap:anywhere}}.ammesso{{color:#9fe870}}.chiarire{{color:#ffb84d}}.scartato{{color:#ff5479}}.m{{color:#a3a3ab;font-size:13.5px}}</style>
<h1>Asset nuovi: {e(slug)}</h1><p>{len(T)} candidati, {sum(x['esito'] == 'ammesso' for x in T)} ammessi. Nulla entra in libreria senza la tua approvazione.</p><ul>{''.join(v)}</ul></html>""")


def approva(r, slug, scelta, tranne=()):
    """Mette in libreria, solo sul disco locale, i candidati approvati dall'utente. `scelta`: 'tutti' oppure una lista di id.
    Gli scartati non entrano mai: con 'tutti' si saltano, se chiesti per nome è un errore."""
    d = posto(r, slug); T = {e['id']: e for e in C.leggi(os.path.join(d, 'tabella.json'))}; dentro = []
    for i in [*([] if scelta == 'tutti' else scelta), *tranne]:
        if i not in T: raise C.Errore(f'{i} non è fra i candidati di {slug}')
        if i not in tranne and T[i]['esito'] == 'scartato': raise C.Errore(f"{i} è scartato: {'; '.join(T[i]['motivi'])}")
    for i, e in T.items():
        if i in tranne or e['esito'] == 'scartato' or scelta != 'tutti' and i not in scelta: continue
        c = os.path.join(d, i); x = C.leggi(os.path.join(c, 'asset.json')); v = x.setdefault('versione', 1); x.setdefault('produzioni', [slug]); C.identificativo(i)
        if x.get('id') != i or type(v) is not int or v < 1 or _collegamenti(c): raise C.Errore(f'{i}: il candidato è cambiato dopo la raccolta, rifalla')
        if x.get('origine') == 'esterno':
            import esterni
            with tempfile.TemporaryDirectory() as t: pulita = os.path.join(t, 'file'); shutil.copytree(c, pulita, ignore=shutil.ignore_patterns('asset.json', 'anteprima.jpg', 'misure.json', 'esito.json')); esterni.aggiungi(r, pulita, x)
        else:
            o = os.path.join(r, 'originali', i, str(v)); shutil.copytree(c, o, ignore=shutil.ignore_patterns('anteprima.jpg', 'misure.json', 'esito.json')); x.pop('origine', None); C.scrivi(os.path.join(o, 'asset.json'), x)
        k = f'{i}@{v}'; m = os.path.join(c, 'misure.json')
        if os.path.isfile(os.path.join(c, 'anteprima.jpg')): shutil.copyfile(os.path.join(c, 'anteprima.jpg'), os.path.join(r, 'anteprime', k + '.jpg')); C.scrivi(os.path.join(r, 'cache', 'misure', k + '.json'), dict(C.leggi(m) if os.path.isfile(m) else {}, anteprima=f'anteprime/{k}.jpg'))
        dentro.append(k)
    schede.tutte(r); return dentro
