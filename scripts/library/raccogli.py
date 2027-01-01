"""A fine produzione raccoglie gli asset nuovi usati nel video e prepara la tavola da approvare. Non carica e non aggiunge nulla.

Fonti:  <produzione>/asset/<id>/asset.json + file      pezzi nati come codice o configurazione
        scena .blend (via Blender, raccogli_blend.py)   collezioni senza il segno `gl_asset`, cioè non prese dalla libreria
Ogni candidato finisce in candidati/<slug>/<id>/ con il suo esito: ammesso, da chiarire, scartato."""
import base64, hashlib, html, json, os, shutil, subprocess, sys
import comune as C, duplicati, schede


def esamina(r, d, S):
    """Scheda provvisoria ed esito di una cartella candidata."""
    x = C.leggi(os.path.join(d, 'asset.json')); file = [f for f in C.elenco(d) if f not in ('asset.json', 'anteprima.jpg', 'misure.json', 'esito.json')]; no, forse = [], []
    for k in ('id', 'nome', 'categoria', 'tipo', 'descrizione'):
        if not x.get(k): (no if k == 'id' else forse).append(f'manca "{k}"')
    if x.get('categoria') and x['categoria'] not in C.CATEGORIE: forse.append(f"categoria sconosciuta: {x['categoria']}")
    if not file: no.append('nessun file')
    x = dict(dict(versione=1, origine='nostro', dipendenze=dict(asset=[], programmi={}), parole=[]), **x); x['file'] = [dict(percorso=f, byte=os.path.getsize(os.path.join(d, f)), sha256=C.impronta(os.path.join(d, f))) for f in file]
    x['impronta'] = hashlib.sha256('\n'.join(sorted(f"{f['percorso']} {f['sha256']}" for f in x['file'])).encode()).hexdigest(); m = os.path.join(d, 'misure.json'); x['misure'] = C.leggi(m) if os.path.isfile(m) else {}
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
    return x, dict(id=x['id'], nome=x.get('nome', ''), categoria=x.get('categoria', ''), origine=x['origine'], licenza=C.LICENZE['GLITCHLAB']['nome'] if x['origine'] == 'nostro' else C.LICENZE.get(L, {}).get('nome', 'assente'), mb=round(sum(f['byte'] for f in x['file']) / 1e6, 3), esito='scartato' if no else 'da chiarire' if forse else 'ammesso', motivi=no + forse, anteprima=os.path.isfile(os.path.join(d, 'anteprima.jpg')))


def raccogli(r, slug, cartella=None, blend=None, blender=None):
    """Prepara candidati/<slug>/ e ritorna la tabella. `blender` = eseguibile di Blender o il Python che contiene bpy."""
    dest = os.path.join(r, 'candidati', slug); S = C.schede(r)
    if os.path.exists(dest): shutil.rmtree(dest)
    os.makedirs(dest); a = os.path.join(cartella, 'asset') if cartella else None
    for i in sorted(os.listdir(a)) if a and os.path.isdir(a) else []:
        if os.path.isfile(os.path.join(a, i, 'asset.json')): shutil.copytree(os.path.join(a, i), os.path.join(dest, i), ignore=shutil.ignore_patterns('__pycache__', '*.pyc'))
    if blend:
        q = os.path.join(C.QUI, 'raccogli_blend.py'); c = [blender, '-b', '--factory-startup', '--python', q, '--'] if 'python' not in os.path.basename(blender) else [blender, q]; p = subprocess.run([*c, r, os.path.abspath(blend), dest], capture_output=True, text=True)
        if p.returncode: raise C.Errore('lettura della scena non riuscita: ' + (p.stderr or p.stdout)[-800:])
    T = []
    for i in sorted(os.listdir(dest)):
        d = os.path.join(dest, i)
        if os.path.isdir(d): x, e = esamina(r, d, S); C.scrivi(os.path.join(d, 'esito.json'), e); T.append(e)
    visti = {}  # due candidati uguali nella stessa produzione
    for e in T:
        h = C.leggi(os.path.join(dest, e['id'], 'asset.json')) and esamina(r, os.path.join(dest, e['id']), {})[0]['impronta']
        if h in visti: e['esito'] = 'scartato'; e['motivi'].append(f'identico a {visti[h]}'); C.scrivi(os.path.join(dest, e['id'], 'esito.json'), e)
        else: visti[h] = e['id']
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
    d = os.path.join(r, 'candidati', slug); T = {e['id']: e for e in C.leggi(os.path.join(d, 'tabella.json'))}; dentro = []
    for i in [*([] if scelta == 'tutti' else scelta), *tranne]:
        if i not in T: raise C.Errore(f'{i} non è fra i candidati di {slug}')
        if i not in tranne and T[i]['esito'] == 'scartato': raise C.Errore(f"{i} è scartato: {'; '.join(T[i]['motivi'])}")
    for i, e in T.items():
        if i in tranne or e['esito'] == 'scartato' or scelta != 'tutti' and i not in scelta: continue
        c = os.path.join(d, i); x = C.leggi(os.path.join(c, 'asset.json')); v = x.setdefault('versione', 1); x.setdefault('produzioni', [slug])
        if x.get('origine') == 'esterno':
            import esterni
            pulita = c + '.file'; shutil.copytree(c, pulita, ignore=shutil.ignore_patterns('asset.json', 'anteprima.jpg', 'misure.json', 'esito.json'))
            esterni.aggiungi(r, pulita, x); shutil.rmtree(pulita)
        else:
            o = os.path.join(r, 'originali', i, str(v)); shutil.copytree(c, o, ignore=shutil.ignore_patterns('anteprima.jpg', 'misure.json', 'esito.json')); x.pop('origine', None); C.scrivi(os.path.join(o, 'asset.json'), x)
        k = f'{i}@{v}'; m = os.path.join(c, 'misure.json')
        if os.path.isfile(os.path.join(c, 'anteprima.jpg')): shutil.copyfile(os.path.join(c, 'anteprima.jpg'), os.path.join(r, 'anteprime', k + '.jpg')); C.scrivi(os.path.join(r, 'cache', 'misure', k + '.json'), dict(C.leggi(m) if os.path.isfile(m) else {}, anteprima=f'anteprime/{k}.jpg'))
        dentro.append(k)
    schede.tutte(r); return dentro
