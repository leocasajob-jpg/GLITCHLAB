"""Passo sulla scheda video, una scena: blender -b --factory-startup scena.blend --python rendi_scena.py -- --film DIR --root DIR --scena ID ...
Ogni immagine finita ha subito il suo nome definitivo; ripartendo si calcolano solo quelle che mancano. Il processore non sostituisce mai la scheda."""
import argparse, os, sys, time, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import bpy
import film as F
from film import comune
p = argparse.ArgumentParser(); [p.add_argument(x, required=True) for x in ('--film', '--root', '--scena', '--log')]; p.add_argument('--device', default='HIP'); p.add_argument('--rt', type=int, default=1); p.add_argument('--gpu-denoise', type=int, default=1); p.add_argument('--beat', default=''); a = comune.args(p)
say = comune.Log(a.log)


def scheda(sc):
    """Stessa scelta del motore precedente."""
    if a.device == 'CPU': sc.cycles.device = 'CPU'; return 'CPU (prova richiesta apposta)'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try: prefs.compute_device_type = a.device
    except TypeError: raise RuntimeError(f'NO_GPU: questo Blender non offre {a.device}')
    prefs.refresh_devices(); gpus = [d for d in prefs.devices if d.type == a.device]
    if not gpus: raise RuntimeError(f'NO_GPU: nessuna scheda {a.device} trovata')
    best = max(gpus, key=lambda d: ('RX' in d.name) * 2 + ('PRO' in d.name.upper()))  # non la grafica dentro il processore
    for d in prefs.devices: d.use = d == best
    prefs.use_hiprt = bool(a.rt); sc.cycles.device = 'GPU'
    if not prefs.has_active_device() or [(d.name, d.type) for d in prefs.devices if d.use] != [(best.name, a.device)]: raise RuntimeError('NO_GPU: la scheda non si attiva')
    return best.name


def controlla_file(S):
    """Un file usato dalla scena ma non dichiarato renderebbe falsa l'impronta: meglio fermarsi."""
    noti = {os.path.normcase(os.path.realpath(F.dentro(S.film.cartella, c))) for c in S.d.get('condivisi', [])}; male = []
    for x in [*bpy.data.libraries, *(i for i in bpy.data.images if i.source in ('FILE', 'SEQUENCE', 'MOVIE', 'TILED') and not i.packed_file and i.users), *(f for f in bpy.data.fonts if f.filepath != '<builtin>' and not f.packed_file and f.users), *(c for c in bpy.data.cache_files)]:
        q = bpy.path.abspath(x.filepath, library=getattr(x, 'library', None) or getattr(x, 'parent', None))
        if not os.path.isfile(q): male.append(f'{os.path.basename(x.filepath) or x.name} manca')
        elif os.path.normcase(os.path.realpath(q)) not in noti: male.append(f'{os.path.basename(q)} non è dichiarato in "condivisi"')
    if male: raise RuntimeError('FILE: ' + '; '.join(male[:4]))


def prepara(S, k, base):
    """La scena com'è salvata, poi le modifiche di questo passaggio (come nel motore precedente)."""
    sc = bpy.context.scene; c = sc.cycles; layer = sc.view_layers[0]
    for o, v in base['hide']: o.hide_render = v
    for n, v in base['cycles'].items(): setattr(c, n, v)
    layer.material_override = None
    if base['world']: base['world'][0].default_value = base['world'][1]
    c.samples = S.campioni
    for h in k.get('nascondi', []): kind, name = h.split(':', 1); (bpy.data.collections if kind == 'collection' else bpy.data.objects)[name].hide_render = True
    if k.get('materiale'): layer.material_override = bpy.data.materials[k['materiale']]
    if k.get('mondo_spento') and base['world']: base['world'][0].default_value = 0
    for n, v in k.get('cycles', {}).items(): setattr(c, n, v)


def main():
    S = next(s for s in F.Film(a.film, a.root).scene if s.id == a.scena); sc = bpy.context.scene; c = sc.cycles; r = sc.render; controlla_file(S); gpu = scheda(sc); passi = {k['nome']: k for k in S.passaggi}
    c.denoising_use_gpu = bool(a.gpu_denoise) and a.device != 'CPU'; r.resolution_x, r.resolution_y = S.film.w, S.film.h; r.resolution_percentage = 100; r.use_persistent_data = True
    if r.use_motion_blur and S.fps != S.anim: r.motion_blur_shutter *= S.anim / S.fps  # stessa scia in rapporto al tempo di un fotogramma
    i = r.image_settings; i.media_type = 'MULTI_LAYER_IMAGE'; i.file_format = 'OPEN_EXR_MULTILAYER'; i.color_depth = '16'; i.exr_codec = 'DWAA'
    cambiati = {n for k in passi.values() for n in k.get('cycles', {})}; back = sc.world.node_tree.nodes.get('Background') if sc.world and sc.world.node_tree else None
    base = dict(hide=[(o, o.hide_render) for o in list(bpy.data.objects) + list(bpy.data.collections)], cycles={n: getattr(c, n) for n in cambiati}, world=(back.inputs[1], back.inputs[1].default_value) if back else None)
    todo = S.mancano(); say('gpu', name=gpu, todo=len(todo), samples=S.campioni, rt=a.rt, gpu_denoise=c.denoising_use_gpu); prima = None
    for k, g in todo:
        comune.alive(a.beat)
        if k != prima: prepara(S, passi[k], base); prima = k
        f = S.f(g); sc.camera = bpy.data.objects[S.camera(f)]; dst = S.exr(k, g); tmp = os.path.join(os.path.dirname(dst), 'tmp')
        if os.path.exists(tmp + '.exr'): os.remove(tmp + '.exr')
        say('start', k=k, g=g); sc.frame_set(int(f), subframe=f - int(f)); r.filepath = tmp; t = time.time(); bpy.ops.render.render(write_still=True); s = time.time() - t
        if not comune.image_ok(tmp + '.exr'): raise RuntimeError('NO_IMAGE: nessuna immagine prodotta')
        os.replace(tmp + '.exr', dst); say('render', k=k, g=g, s=round(s, 3), campioni=S.campioni)
    say('end')


try: main(); code = 0
except BaseException as e: say('error', text=f'{type(e).__name__}: {e}'[:600]); traceback.print_exc(); code = 3
sys.stdout.flush(); sys.stderr.flush(); os._exit(code)
