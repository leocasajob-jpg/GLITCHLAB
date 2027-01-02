"""Regista del motore a scene. Calcola ogni scena per conto suo, poi unisce il film. Avviato da avvia.ps1 con il Python di Blender.
Modi: calcola (di norma), stato, recupera, libera. Non cancella mai un render: solo `libera`, dopo la conferma scritta dall'utente."""
import argparse, json, os, shutil, statistics, subprocess, sys, time, traceback
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import film as F, gestione as Q, pacchi, sessione
from film import comune
p = argparse.ArgumentParser(); p.add_argument('--root', required=True); p.add_argument('--blender', required=True); p.add_argument('--preset', default=''); p.add_argument('--device', default='HIP'); p.add_argument('--ram', type=float, default=0); p.add_argument('--stall', type=int, default=600); p.add_argument('--only', default=''); p.add_argument('--procs', type=int, default=0); p.add_argument('--modo', default=os.environ.get('GL_MODO') or 'calcola'); a = comune.args(p)
ROOT = os.path.abspath(a.root); CONF = [(1, 1), (0, 1), (0, 0)]; LOW = 0x4000 if os.name == 'nt' else 0


class Ferma(Exception): """Problema di una scena: le altre proseguono."""
class FermaTutto(Exception): """Problema del PC: inutile proseguire."""


def out(t=''): print(t, flush=True)
def riga(t): sys.stdout.write('\r  ' + t.ljust(86)[:86]); sys.stdout.flush()
def ultimo_errore(log): e = comune.events(log)[-1:]; return e[0].get('text', '') if e and e[0]['event'] == 'error' else ''
def libero(): return shutil.disk_usage(ROOT).free / 1e6


def blender(script, arg, log, scena=None, low=False):
    cmd = [a.blender, '-b', '--factory-startup'] + ([scena] if scena else []) + ['--python-exit-code', '4', '--python', os.path.join(HERE, script), '--'] + [str(x) for x in arg]
    with open(log, 'ab') as f: return subprocess.Popen(cmd, stdout=f, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, cwd=os.path.dirname(log), creationflags=LOW if low else 0)


def nota(M, t):
    q = os.path.join(M.lavoro, 'note.json')
    try: x = F.leggi(q)
    except F.Errore: x = []
    F.scrivi(q, [*x, t][-40:])


def calcola(M, S, battito):
    """Scheda video e composizione insieme, per una scena. Si può interrompere in qualsiasi momento."""
    reg = os.path.join(S.lavoro, 'registri'); fin = S.dove('finali'); [os.makedirs(d, exist_ok=True) for d in (reg, fin, *(S.dove('calcolo ' + k['nome']) for k in S.passaggi))]; log3d = os.path.join(reg, 'rendering.jsonl'); ferma = os.path.join(fin, 'FERMA')
    jobs = S.immagini(); manca = S.mancano(); batti = lambda: (open(battito, 'w').close(), os.utime(battito)); batti()
    if os.path.exists(ferma): os.remove(ferma)
    n = max(1, min(8, (os.cpu_count() or 4) // 3, S.passi)); n = max(1, min(n, int((a.ram - 6) / 1.6))) if a.ram else n; n = a.procs or n; base = ['--film', M.cartella, '--root', ROOT, '--scena', S.id, '--beat', battito]
    comp = lambda i: blender('componi_scena.py', [*base, '--worker', i, '--workers', n, '--log', os.path.join(reg, f'componi-{i}.jsonl')], os.path.join(reg, f'componi-{i}.log'), low=True)
    gpu, conf, colpi, team, cadute, finiti, visto, mosso, prima = None, 0, 0, {}, {}, set(), -1, time.time(), len(manca)
    try:
        team = {i: comp(i) for i in range(n)}
        while True:
            batti(); manca = S.mancano(); fatti = S.passi - len(S.da_comporre())
            if libero() < Q.RISERVA / 2: raise FermaTutto(f'Lo spazio sul disco sta finendo ({libero() / 1000:.1f} GB liberi). Il lavoro fatto resta: libera spazio e fai di nuovo doppio clic.')
            if manca and gpu is None: rt, dn = CONF[conf]; gpu = blender('rendi_scena.py', [*base, '--device', a.device, '--rt', rt, '--gpu-denoise', dn, '--log', log3d], os.path.join(reg, 'rendering.log'), S.blend); prima, mosso = len(manca), time.time()
            size = os.path.getsize(log3d) if os.path.exists(log3d) else 0
            if size != visto: visto, mosso = size, time.time()
            if gpu is not None:
                code = gpu.poll(); fermo = code is None and time.time() - mosso > a.stall
                if fermo: gpu.kill(); gpu.wait(); code = -1
                if code is not None:
                    gpu = None; manca = S.mancano()
                    if code:
                        err = ultimo_errore(log3d); why = f'nessun progresso per {a.stall} s' if fermo else err or f'chiuso all\'improvviso (codice {code})'; riga(''); out(f'\r  Calcolo 3D interrotto: {why}'.ljust(88)); nota(M, f'{S.id}: calcolo 3D ripreso dopo: {why}')
                        if 'NO_GPU' in why: raise FermaTutto('Blender non riesce a usare la scheda AMD. Il processore non viene usato al suo posto. ' + why)
                        if 'FILE:' in why: raise Ferma('la scena usa file che non ha con sé. ' + why)
                        colpi = 1 if len(manca) < prima else colpi + 1
                        if colpi >= 2: conf, colpi = conf + 1, 0
                        if conf >= len(CONF): raise Ferma('la scheda video si è fermata più volte sullo stesso punto. Il lavoro fatto resta.')
                        if conf: nota(M, f'{S.id}: configurazione di riserva, HIP RT {"attivo" if CONF[conf][0] else "spento"}, pulizia dal rumore {"sulla scheda" if CONF[conf][1] else "sul processore"}.')
                        time.sleep(3)
            for i, q in team.items():
                if q.poll() is not None and i not in finiti:
                    if q.returncode == 0: finiti.add(i); continue
                    cadute[i] = cadute.get(i, 0) + 1; err = ultimo_errore(os.path.join(reg, f'componi-{i}.jsonl')) or f'codice {q.returncode}'
                    if cadute[i] > 2: raise Ferma(f'composizione non riuscita: {err}')
                    team[i] = comp(i); break
            x, _ = Q.secondi(S); riga(f'{S.id}: 3D {len(jobs) - len(manca)}/{len(jobs)}, finiti {fatti}/{S.passi}   ' + (f'mancano circa {Q.orologio(x * len(manca))}' if manca and x else '' if manca else '3D completato'))
            if not manca and len(finiti) == len(team):
                if not S.da_comporre(): break
                raise Ferma('la composizione è finita ma mancano fotogrammi: fai di nuovo doppio clic.')
            time.sleep(1)
    finally:
        open(ferma, 'w').close()
        if gpu is not None and gpu.poll() is None: gpu.kill()
        fine = time.time() + 20
        for q in team.values():
            while q.poll() is None and time.time() < fine: time.sleep(.2)
            if q.poll() is None: q.kill()
    out()


def chiudi(M, S=None):
    """Montaggio e controlli di una scena, o del film. Ritorna 6 se un file era rovinato e va rifatto."""
    d = os.path.join(S.lavoro if S else os.path.join(M.lavoro, 'film'), 'registri'); os.makedirs(d, exist_ok=True); log = os.path.join(d, 'chiudi.log'); da = os.path.getsize(log) if os.path.exists(log) else 0
    c = blender('chiudi.py', ['--film', M.cartella, '--root', ROOT, *(['--scena', S.id] if S else [])], log, low=True).wait()
    if c not in (0, 6):
        with open(log, encoding='utf-8', errors='replace') as f: f.seek(da); t = f.read()
        raise Ferma('montaggio non riuscito: ' + (next((r[7:] for r in t.splitlines() if r.startswith('ERRORE ')), '') or t[-300:]))
    return c


def fai(M, S, battito):
    for giro in range(3):
        if S.tipo == '3d' and not S.video() and (S.mancano() or S.da_comporre()): calcola(M, S, battito)
        if S.finita(): return
        riga(f'{S.id}: montaggio e controlli...'); c = chiudi(M, S); riga('')
        if c == 0: z = S.sigillo(); out(f'\r  {S.id}: pronta, {z["esito"].lower()}'.ljust(88)); return
        out('\r  Un file era rovinato da un\'interruzione: lo rifaccio.'.ljust(88))
    raise Ferma('un file continua a risultare rovinato: controlla il disco')


def film(M, battito, ancora=True):
    male = pacchi.integro(M.cartella)
    if male: raise Ferma(f'file danneggiati o mancanti nel pacchetto: {", ".join(male[:4])}. Scaricalo di nuovo.')
    os.makedirs(M.lavoro, exist_ok=True); E = stato(M)
    if E['film']: out('  Già pronto, niente da fare.'); return True
    serve = E['mb'] + Q.RISERVA
    if E['libero'] < serve: raise FermaTutto(f'Spazio insufficiente: servono {serve / 1000:.0f} GB liberi, ce ne sono {E["libero"] / 1000:.0f}. Non ho calcolato nulla.')
    if os.path.exists(os.path.join(M.lavoro, 'note.json')) and all(r['stato'] == 'mancante' for r in E['scene']): F.scrivi(os.path.join(M.lavoro, 'note.json'), [])
    costo = {r['id']: (r['tipo'] == 'raccordo', r['mancano'] if r['secondi'] is None else r['secondi'], r['mb']) for r in E['scene']}; male = {}  # prima le brevi, i raccordi dopo le loro vicine
    for S in sorted(M.scene, key=lambda s: costo[s.id]):
        if S.finita(): continue
        if S.tipo == 'raccordo' and any(v.tipo == '3d' and v.da_comporre() for v in S.vicine()): male[S.id] = 'aspetta le scene vicine'; continue
        try: fai(M, S, battito)
        except (Ferma, F.Errore) as e: riga(''); male[S.id] = str(e); out(f'\r  {S.id}: FERMA. {e}'.ljust(88)); nota(M, f'{S.id}: {e}')
        finally: scrivi_stato(M)
    if male: out(f'  {len(M.scene) - len(male)} scene pronte su {len(M.scene)}. Da rifare: {", ".join(male)}. Fai di nuovo doppio clic: riparto solo da quelle.'); return False
    riga('Unione, audio e controlli del film...')
    if chiudi(M) == 6:
        if not ancora: raise Ferma('una scena continua a risultare rovinata: controlla il disco')
        riga(''); out('\r  Una scena era rovinata sul disco: rifaccio solo quella.'.ljust(88)); return film(F.Film(M.cartella, ROOT), battito, False)
    r = F.leggi(os.path.join(M.lavoro, 'film', 'stato.json')); riga(''); out(f'\r  {r["esito"]}: VIDEO/{M.nome}.mp4'.ljust(88)); scrivi_stato(M)
    if r['esito'] != 'SUPERATO': out('  Il video c\'è, ma un controllo segnala qualcosa: vedi il RAPPORTO.')
    return r['esito'] == 'SUPERATO'


def scrivi_stato(M):
    M = F.Film(M.cartella, ROOT); E = Q.stima(M); L = Q.righe(M, E); d = os.path.join(ROOT, f'STATO-{M.nome}.txt')
    with open(d + '.tmp', 'w', encoding='utf-8-sig', newline='\r\n') as f: f.write(f'{time.strftime("%d/%m/%Y %H:%M")}\n' + '\n'.join(L) + '\n')
    os.replace(d + '.tmp', d); return E, L


def stato(M): E, L = scrivi_stato(M); out(); [out('  ' + r if i else r) for i, r in enumerate(L)]; out(); return E


def main():
    pacchi.installa(ROOT, out); base = os.path.join(ROOT, 'produzioni'); D = [os.path.join(base, n) for n in sorted(os.listdir(base)) if F.NOME.fullmatch(n) and any(os.path.isfile(os.path.join(base, n, j)) for j in ('film.json', 'produzione.json'))]; bene = True
    if not D: out('  Nessun film nella cartella produzioni.'); return 2
    battito = os.path.join(ROOT, 'lavoro', 'vivo'); os.makedirs(os.path.dirname(battito), exist_ok=True)
    for d in D:
        if a.only and os.path.basename(d) != a.only: continue
        try:
            M = F.Film(d, ROOT)
            if a.modo == 'stato': stato(M)
            elif a.modo == 'libera': Q.libera(M, out, input)
            elif a.modo == 'recupera': Q.recupera(M, [x for x in os.environ.get('GL_DA', '').split('|') if os.path.isdir(x)] or [os.path.dirname(ROOT)], out); stato(M)
            else:
                Z = sessione.Sessione(M); fatto = os.path.join(M.lavoro, 'film', 'stato.json'); era = sessione._data(fatto)
                try: bene = film(M, battito) and bene
                finally: Z.chiudi(out, rapporto=sessione._data(fatto) != era)  # il RAPPORTO riguarda il film appena unito, non un tentativo interrotto
        except (Ferma, F.Errore, KeyError, TypeError) as e: out(); out(f'  {os.path.basename(d)}: FERMO. {e if not isinstance(e, KeyError) else f"manca {e}"}'); bene = False
        except FermaTutto as e: out(); out(f'  FERMO: {e}'); return 2
    return (5 if a.modo != 'calcola' else 0) if bene else 2


try: code = main()
except (KeyboardInterrupt, EOFError): code = 2
except BaseException: traceback.print_exc(); code = 4
sys.stdout.flush(); os._exit(code)
