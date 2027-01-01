"""Comandi della libreria di asset GLITCHLAB. Lavora solo sul disco locale: nessun comando carica nulla.

  controlla                     schede, impronte, versioni, dipendenze, licenze, segreti, doppioni (uscita 1 se c'è un errore)
  cerca "testo" [--categoria C] [--distanza M] [--costo basso]
  proposta "testo" | file.json  che cosa riusare in un nuovo video; --scrivi FILE.md
  scheda id@v                   tutto su un asset, con ciò di cui ha bisogno
  scarica id ... | --tutti      rimette in cache gli asset esterni e controlla le impronte
  blocco slug                   la produzione si può rifare identica con ciò che c'è ora?
  polyhaven codice --nome N --categoria C --sotto S [--ris 2k]      nuovo asset esterno, con licenza e impronte
  raccogli slug [--cartella D] [--blend F --blender B]              candidati di una produzione, da approvare
  approva slug tutti | id ... [--tranne id ...]                     entra in libreria solo ciò che l'utente ha approvato
  misura [id ...]               comandi per misure e anteprime    schede   ricompila le schede    catalogo [--unico F]
  spazio                        quanto occupa ogni parte
  copia.py salva | verifica | ripristina                            backup, si veda copia.py"""
import argparse, json, os, subprocess, sys

sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import catalogo, cerca, comune as C, duplicati, esterni, raccogli, schede
from usa import controlla_blocco


def _git(r, *a): return subprocess.run(['git', '-C', r, *a], capture_output=True, text=True)


def controlla(r, rete=False):
    """(errori, avvisi). Una versione già registrata in Git non può cambiare contenuto: serve la successiva."""
    e, w = [], []; S = C.schede(r); D = schede.dichiarati(r)
    for k in sorted(set(D) ^ set(S)): e.append(f'{k}: scheda {"mancante" if k in D else "senza asset"}, lancia `schede`')
    for k, s in S.items():
        e += [f'{k}: {x}' for x in C.difetti_scheda(s)]
        if k not in D: continue
        d = C.cartella(r, s); presenti = os.path.isdir(d)
        if s['origine'] == 'nostro':
            vero = {f: C.impronta(os.path.join(d, f)) for f in C.elenco(d) if f != 'asset.json'}; scritto = {f['percorso']: f['sha256'] for f in s['file']}
            e += [f'{k}: {f} diverso dalla scheda' for f in sorted(set(vero) | set(scritto)) if vero.get(f) != scritto.get(f)]
        elif presenti: e += [f"{k}: {f['percorso']} in cache è rovinato o manca" for f in s['file'] if not os.path.isfile(C.dentro(d, f['percorso'])) or C.impronta(C.dentro(d, f['percorso'])) != f['sha256']]
        else: w.append(f'{k}: file esterni non in cache')
        for f in s['file'] if s['origine'] == 'esterno' else []:
            q = C.riserva(r, s, f)
            if os.path.isfile(q): C.impronta(q) != f['sha256'] and e.append(f"{k}: {f['percorso']} nella riserva è rovinato")
            elif not f.get('url'): w.append(f"{k}: {f['percorso']} non ha un indirizzo né una copia in esterni/file")
        t = s['licenza'].get('testo'); t and not os.path.isfile(os.path.join(r, t)) and e.append(f'{k}: manca il testo della licenza {t}')
        g = _git(r, 'show', f'HEAD:schede/{k}.json')
        if g.returncode == 0 and json.loads(g.stdout)['impronta'] != s['impronta']: e.append(f"{k}: il contenuto di una versione registrata è cambiato. Lascia {k} com'era e crea {s['id']}@{s['versione'] + 1}")
        if any(s.get(q) != v for q, v in D[k].items() if q not in ('costo_dichiarato', 'qualita', 'file')): e.append(f'{k}: la dichiarazione e la scheda non coincidono, lancia `schede`')
        v = s.get('sostituisce'); v and v not in S and e.append(f'{k}: sostituisce {v}, che non c\'è')
    try: C.chiudi(S, list(S))
    except C.Errore as x: e.append(str(x))
    for f in C.elenco(r):
        if f.split('/')[0] in ('cache', 'candidati'): continue
        p = os.path.join(r, f); n = os.path.getsize(p); n > C.MAX_FILE and e.append(f'{f}: {n / 1e6:.0f} MB, oltre il limite di 10 MB'); e += [f'{f}: contiene {x}' for x in C.segreti(p)]
    for a, b, m in duplicati.dentro_libreria(r): (e if m in ('identici', 'stessa fonte') else w).append(f'{a} e {b}: {m}')
    d = os.path.join(r, 'produzioni')
    for s in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if os.path.isfile(os.path.join(d, s, 'asset.json')): e += [f'produzione {s}: {x}' for x in controlla_blocco(r, s) if ': allora ' not in x]
    return e, w


def spazio(r):
    """{parte: (file, byte)}"""
    out = {}
    for f in C.elenco(r): p = f.split('/'); k = '/'.join(p[:2]) if p[0] == 'cache' and len(p) > 2 else p[0]; a, b = out.get(k, (0, 0)); out[k] = (a + 1, b + os.path.getsize(os.path.join(r, f)))
    return out


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument('--radice'); s = p.add_subparsers(dest='c', required=True); c = lambda n, *a: [s.add_parser(n)] and [s.choices[n].add_argument(*x[0], **x[1]) for x in a]; A = lambda *n, **k: (n, k)
    c('controlla'); c('cerca', A('testo'), A('--categoria', choices=C.CATEGORIE), A('--tipo', choices=C.TIPI), A('--origine'), A('--distanza', type=float), A('--costo')); c('proposta', A('brief'), A('--scrivi'), A('--json', action='store_true')); c('scheda', A('id')); c('scarica', A('id', nargs='*'), A('--tutti', action='store_true')); c('blocco', A('slug'))
    c('polyhaven', A('codice'), A('--nome', required=True), A('--categoria', required=True, choices=C.CATEGORIE), A('--sotto', default=''), A('--ris', default='2k')); c('raccogli', A('slug'), A('--cartella'), A('--blend'), A('--blender')); c('approva', A('slug'), A('scelta', nargs='+'), A('--tranne', nargs='*', default=[])); c('misura', A('id', nargs='*')); c('schede'); c('catalogo', A('--unico')); c('spazio'); a = p.parse_args(); r = C.radice(a.radice)
    if a.c == 'controlla':
        e, w = controlla(r); [print('ERRORE ', x) for x in e]; [print('avviso ', x) for x in w]; print(f'{len(C.schede(r))} asset, {len(e)} errori, {len(w)} avvisi'); return 1 if e else 0
    S = C.schede(r); cerca.vocabolario(r)
    if a.c == 'cerca':
        R = cerca.cerca(S, a.testo, dict(categoria=a.categoria, tipo=a.tipo, origine=a.origine, distanza=a.distanza, costo=a.costo))
        for q, k, _ in R: x = S[k]; d = x['qualita'].get('distanza_min_m'); print(f"{q:5.1f}  {k:34} {x['nome']}  [{x['categoria']}]" + (f' da {d} m' if d else '') + (f", render {x['costo']['classe']}" if x['costo']['indice'] else ''))
        print('' if R else 'nessun asset: va creato o cercato fuori')
    elif a.c == 'proposta':
        b = C.leggi(a.brief) if a.brief.endswith('.json') and os.path.isfile(a.brief) else a.brief; x = cerca.proposta(r, b); t = json.dumps(x, ensure_ascii=False, indent=1) if a.json else cerca.testo(x); print(t)
        if a.scrivi: open(a.scrivi, 'w', encoding='utf-8').write(t)
    elif a.c == 'scheda': k = C.scegli(S, a.id); print(json.dumps(S[k], ensure_ascii=False, indent=1)); print('con le dipendenze:', ', '.join(C.chiudi(S, [k])))
    elif a.c == 'scarica': o, n, m = esterni.scarica(r, list(S) if a.tutti else a.id); print(f'{o} file già a posto, {n} scaricati, {len(m)} mancanti'); [print('  manca', x) for x in m]; return 1 if m else 0
    elif a.c == 'blocco': e = controlla_blocco(r, a.slug); print('\n'.join(e) or 'tutto uguale: si può rifare identica'); return 1 if e else 0
    elif a.c == 'polyhaven': m = esterni.polyhaven(r, a.codice, a.nome, a.categoria, a.sotto, a.ris); print(f"{m['id']}@{m['versione']}: {len(m['file'])} file, autore {m['licenza']['autore']}. Ora: misura, schede, catalogo")
    elif a.c == 'raccogli':
        T = raccogli.raccogli(r, a.slug, a.cartella, a.blend, a.blender or sys.executable)
        for e in T: print(f"{e['esito']:12} {e['id']:28} {e['mb']:8.3f} MB  {e['licenza']:28} {'; '.join(e['motivi'])}")
        ok = [e for e in T if e['esito'] == 'ammesso']; print(f"{len(T)} candidati, {len(ok)} ammessi ({sum(e['mb'] for e in ok):.2f} MB). Nulla entra senza l'approvazione dell'utente.")
    elif a.c == 'approva': print('in libreria:', ', '.join(raccogli.approva(r, a.slug, 'tutti' if a.scelta == ['tutti'] else a.scelta, a.tranne)) or 'nessuno')
    elif a.c == 'misura':
        k = [C.scegli(S, x) for x in a.id] or [x for x in S if not S[x].get('anteprima')]; su = [x for x in k if S[x]['tipo'] == 'audio' or 'suono' in (S[x].get('prova') or {})]; im = [x for x in k if {'tavola', 'carattere', 'apertura', 'colore', 'effetto'} & set(S[x].get('prova') or {})]; tre = [x for x in k if x not in su + im]
        for q, n in ((tre, 'PYTHON-BLENDER misura.py'), (im, 'PYTHON-BLENDER anteprime.py immagini'), (su, 'PYTHON-SCIPY anteprime.py suoni')): q and print(n, r, ' '.join(q))
    elif a.c == 'schede': m = schede.tutte(r); [print(k, '; '.join(x)) for k, x in m.items()]; print(f'{len(C.schede(r))} schede, {len(m)} incomplete'); return 1 if m else 0
    elif a.c == 'catalogo': q, n = catalogo.genera(r, a.unico); print(f'{q}: {n} asset, {os.path.getsize(q) / 1e6:.1f} MB')
    elif a.c == 'spazio': T = spazio(r); [print(f'{k:28} {n:5} file {b / 1e6:9.2f} MB') for k, (n, b) in sorted(T.items())]; print(f"{'da caricare (senza cache)':28} {sum(n for k, (n, _) in T.items() if not k.startswith(('cache', 'candidati'))):5} file {sum(b for k, (_, b) in T.items() if not k.startswith(('cache', 'candidati'))) / 1e6:9.2f} MB")
    return 0


if __name__ == '__main__':
    try: sys.exit(main())
    except C.Errore as e: sys.exit(f'FERMO: {e}')
