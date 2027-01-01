"""Director on the PC: takes every production in produzioni/, renders on the GPU, composes, edits, checks. Started by avvia.ps1 inside Blender's Python.
Nothing finished is ever done twice: after an interruption the same double click goes on from there."""
import argparse, glob, json, os, shutil, statistics, subprocess, sys, time, traceback, zipfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import comune
p = argparse.ArgumentParser(); p.add_argument('--root', required=True); p.add_argument('--blender', required=True); p.add_argument('--preset', default=''); p.add_argument('--device', default='HIP'); p.add_argument('--ram', type=float, default=0); p.add_argument('--stall', type=int, default=600); p.add_argument('--only', default=''); p.add_argument('--procs', type=int, default=0); a = comune.args(p)
ROOT = a.root; CONF = [(1, 1), (0, 1), (0, 0)]  # HIP RT, denoising on the GPU
LOW = 0x4000 if os.name == 'nt' else 0  # the composition must not slow down Windows or the GPU step


class Stop(Exception): pass


def last_error(log):
    """Only if it is the very last thing written: an old error must not explain a new crash."""
    e = comune.events(log)[-1:]; return e[0].get('text', '') if e and e[0]['event'] == 'error' else ''


def out(t=''): print(t, flush=True)
def line(t): sys.stdout.write('\r  ' + t.ljust(86)[:86]); sys.stdout.flush()
def clock(s): s = int(s); return f'{s // 3600} h {s % 3600 // 60:02d} min' if s >= 3600 else f'{s // 60} min {s % 60:02d} s'


def blender(script, arguments, log, scene=None, low=False):
    cmd = [a.blender, '-b', '--factory-startup'] + ([scene] if scene else []) + ['--python-exit-code', '4', '--python', os.path.join(HERE, script), '--'] + [str(x) for x in arguments]
    f = open(log, 'ab'); q = subprocess.Popen(cmd, stdout=f, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, cwd=os.path.dirname(log), creationflags=LOW if low and os.name == 'nt' else 0); f.close(); return q


def unpack():
    """A production can be dropped in produzioni/ as the ZIP it comes in."""
    base = os.path.join(ROOT, 'produzioni')
    for z in sorted(glob.glob(os.path.join(base, '*.zip'))):
        with zipfile.ZipFile(z) as q:
            inside = [n for n in q.namelist() if n.endswith('produzione.json')]
            if len(inside) != 1: out(f'  {os.path.basename(z)}: non è una produzione, lo ignoro.'); continue
            name = json.loads(q.read(inside[0]))['nome']; dst = os.path.join(base, comune.re.sub('[^a-z0-9-]', '', name))
            if os.path.exists(dst): continue
            out(f'  Estraggo la produzione {name}...'); tmp = dst + '.tmp'; shutil.rmtree(tmp, ignore_errors=True); q.extractall(tmp); os.replace(os.path.join(tmp, os.path.dirname(inside[0])) if os.path.dirname(inside[0]) else tmp, dst); shutil.rmtree(tmp, ignore_errors=True)


def check_files(P):
    f = P.path('impronte.json')
    if not os.path.exists(f): raise Stop('Il pacchetto non ha l\'elenco delle impronte (impronte.json): scaricalo di nuovo.')
    wrong = [n for n, h in json.load(open(f, encoding='utf-8')).items() if not os.path.exists(P.path(n)) or comune.digest(P.path(n)) != h]
    if wrong: raise Stop(f'File danneggiati o mancanti nel pacchetto: {", ".join(wrong[:4])}. Scaricalo di nuovo.')


def produce(P, again=True):
    out(); out(f'== {P.d["titolo"]} | {P.preset}, {P.samples} campioni | {P.frames / P.fps:g} s, {P.size[0]}x{P.size[1]}, {P.fps} fps'); t0 = time.time(); check_files(P); sr, sc = P.signatures()
    label = f'{P.name}-{P.preset}'; work = os.path.join(ROOT, 'lavoro', label); exr, fin = os.path.join(work, 'passaggi-' + sr), os.path.join(work, 'finali-' + sc); logs = os.path.join(work, 'registri'); [os.makedirs(d, exist_ok=True) for d in (exr, fin, logs)]; state = os.path.join(work, 'stato.json'); video = os.path.join(ROOT, 'VIDEO', label + '.mp4')
    try: old = json.load(open(state, encoding='utf-8'))
    except (OSError, ValueError): old = {}
    if old.get('firma') == sc and os.path.exists(video) and os.path.getsize(video) == old.get('byte'): out(f'  Già pronto: VIDEO/{label}.mp4 ({old["esito"]})'); return True
    jobs = P.jobs(); left = lambda: [j for j in jobs if not comune.image_ok(f'{exr}/{j[0]}_{j[1]:05d}.exr')]; done = lambda: sum(comune.image_ok(f'{fin}/f_{f:05d}.png') for f in range(P.frames)); missing = left(); need = len(missing) * 12e6 * (P.size[0] * P.size[1] / 2073600) + P.frames * 5e6 + 3e9
    if shutil.disk_usage(ROOT).free < need: raise Stop(f'Spazio insufficiente: servono circa {need / 1e9:.0f} GB liberi.')
    if missing and len(missing) < len(jobs): out(f'  Riprendo: {len(jobs) - len(missing)} immagini 3D su {len(jobs)} sono già pronte.')
    if os.path.exists(fin + '/FERMA'): os.remove(fin + '/FERMA')
    n = max(1, min(8, (os.cpu_count() or 4) // 3, P.frames)); n = max(1, min(n, int((a.ram - 6) / 1.6))) if a.ram else n; log3d, conf, strikes, notes = f'{logs}/rendering.jsonl', 0, 0, []
    n = a.procs or n; beat = f'{work}/vivo'; tick = lambda: (open(beat, 'w').close(), os.utime(beat)); tick()
    comp = lambda i: blender('componi.py', ['--prod', P.dir, '--src', exr, '--out', fin, '--preset', P.preset, '--worker', i, '--workers', n, '--beat', beat, '--log', f'{logs}/componi-{i}.jsonl'], f'{logs}/componi-{i}.log', low=True)
    gpu = None; team, falls, ended = {}, {}, set()
    try:
        team = {i: comp(i) for i in range(n)}
        seen, moved, before, start = -1, time.time(), len(missing), time.time()
        while True:
            tick(); missing = left(); ready = done()
            if missing and gpu is None:
                rt, dn = CONF[conf]; gpu = blender('rendi.py', ['--prod', P.dir, '--out', exr, '--preset', P.preset, '--device', a.device, '--rt', rt, '--gpu-denoise', dn, '--beat', beat, '--log', log3d], f'{logs}/rendering.log', P.path(P.d['scena'])); before = len(missing); moved = time.time()
            size = os.path.getsize(log3d) if os.path.exists(log3d) else 0
            if size != seen: seen, moved = size, time.time()
            if gpu is not None:
                code = gpu.poll(); stuck = code is None and time.time() - moved > a.stall
                if stuck: gpu.kill(); gpu.wait(); code = -1
                if code is not None:
                    gpu = None; missing = left()
                    if code != 0:
                        err = last_error(log3d); why = f'nessun progresso per {a.stall} s' if stuck else err or f'chiuso all\'improvviso (codice {code})'; line(''); out(f'\r  Calcolo 3D interrotto: {why}'.ljust(88)); notes.append(f'Calcolo 3D ripreso dopo: {why}')
                        if 'NO_GPU' in why: raise Stop('Blender non riesce a usare la scheda AMD. Il processore non viene usato al suo posto. ' + why)
                        strikes = 1 if len(missing) < before else strikes + 1
                        if strikes >= 2: conf, strikes = conf + 1, 0
                        if conf >= len(CONF): raise Stop('La scheda video si è fermata più volte sullo stesso punto. Riavvia il PC e fai di nuovo doppio clic: il lavoro fatto resta.')
                        if conf: notes.append(f'Configurazione di riserva: HIP RT {"attivo" if CONF[conf][0] else "spento"}, pulizia dal rumore {"sulla GPU" if CONF[conf][1] else "sul processore"}.')
                        time.sleep(3)
            for i, q in team.items():
                if q.poll() is not None and i not in ended:
                    if q.returncode == 0: ended.add(i); continue
                    falls[i] = falls.get(i, 0) + 1; err = last_error(f'{logs}/componi-{i}.jsonl') or f'codice {q.returncode}'
                    if falls[i] > 2: raise Stop(f'Composizione non riuscita: {err}')
                    team[i] = comp(i); break
            s = [e['s'] for e in comune.events(log3d)[-120:] if e['event'] == 'render']; eta = f'circa {clock(len(missing) * (statistics.mean(s) + .25))}' if s and missing else ('' if not missing else 'stima in corso'); line(f'3D {len(jobs) - len(missing)}/{len(jobs)}   fotogrammi finiti {ready}/{P.frames}   {("mancano al 3D " + eta) if missing else "3D completato"}')
            if not missing and len(ended) == len(team):
                if done() == P.frames: break
                raise Stop('La composizione è finita ma mancano fotogrammi: fai di nuovo doppio clic.')
            time.sleep(1)
    finally:
        open(fin + '/FERMA', 'w').close()
        if gpu is not None and gpu.poll() is None: gpu.kill()
        end = time.time() + 20
        for q in team.values():
            while q.poll() is None and time.time() < end: time.sleep(.2)
            if q.poll() is None: q.kill()
    out(); out('  Montaggio, audio, esportazione e controlli...'); os.makedirs(os.path.join(ROOT, 'VIDEO'), exist_ok=True)
    info = dict(minuti=round((time.time() - start) / 60, 2), note=notes, lavoratori=n, sessione=t0); json.dump(info, open(f'{work}/sessione.json', 'w', encoding='utf-8'), ensure_ascii=False)
    q = blender('finisci.py', ['--root', ROOT, '--prod', P.dir, '--preset', P.preset, '--frames', fin, '--work', work, '--sign', sc], f'{logs}/finisci.log'); q.wait()
    if q.returncode == 6 and again: out('  Alcuni fotogrammi erano rovinati da un\'interruzione: li rifaccio.'); return produce(P, False)
    try: r = json.load(open(state, encoding='utf-8'))
    except (OSError, ValueError): r = {}
    if q.returncode or r.get('firma') != sc: raise Stop(f'Montaggio non riuscito: {open(f"{logs}/finisci.log", encoding="utf-8", errors="replace").read()[-400:]}')
    out(f'  {r["esito"]}: VIDEO/{label}.mp4')
    if r['esito'] != 'SUPERATO': out('  Il video c\'è, ma un controllo automatico segnala qualcosa: vedi il RAPPORTO.')
    return r['esito'] == 'SUPERATO'


def main():
    os.makedirs(os.path.join(ROOT, 'produzioni'), exist_ok=True); unpack(); found = sorted(glob.glob(os.path.join(ROOT, 'produzioni', '*', 'produzione.json'))); good = True
    if not found: out('  Nessuna produzione nella cartella produzioni.'); return 2
    for f in found:
        try:
            P = comune.Production(os.path.dirname(f), a.preset or None)
            if a.only and P.name != a.only: continue
            good = produce(P) and good
        except (Stop, ValueError, KeyError) as e: out(); out(f'  FERMO: {e}'); good = False
    return 0 if good else 2


try: code = main()
except KeyboardInterrupt: code = 2
except BaseException: traceback.print_exc(); code = 4
sys.stdout.flush(); os._exit(code)
