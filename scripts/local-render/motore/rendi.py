"""GPU step. blender -b --factory-startup scena.blend --python rendi.py -- --prod DIR --out DIR --preset standard --rt 1 --gpu-denoise 1
Every finished pass is kept with its final name; running it again renders only what is missing. The CPU never replaces the GPU."""
import argparse, os, sys, time, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import bpy, comune
p = argparse.ArgumentParser(); [p.add_argument(x, required=True) for x in ('--prod', '--out', '--preset')]; p.add_argument('--device', default='HIP'); p.add_argument('--rt', type=int, default=1); p.add_argument('--gpu-denoise', type=int, default=1); p.add_argument('--log', required=True); p.add_argument('--beat', default=''); a = comune.args(p)
say = comune.Log(a.log)


def choose_gpu(sc):
    if a.device == 'CPU': sc.cycles.device = 'CPU'; return 'CPU (prova richiesta apposta)'  # only to test the system in the cloud
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try: prefs.compute_device_type = a.device
    except TypeError: raise RuntimeError(f'NO_GPU: questo Blender non offre {a.device}')
    prefs.refresh_devices(); gpus = [d for d in prefs.devices if d.type == a.device]
    if not gpus: raise RuntimeError(f'NO_GPU: nessuna scheda {a.device} trovata')
    best = max(gpus, key=lambda d: ('RX' in d.name) * 2 + ('PRO' in d.name.upper()))  # not the graphics built into the processor
    for d in prefs.devices: d.use = d == best
    prefs.use_hiprt = bool(a.rt); sc.cycles.device = 'GPU'
    if not prefs.has_active_device() or [(d.name, d.type) for d in prefs.devices if d.use] != [(best.name, a.device)]: raise RuntimeError('NO_GPU: la scheda non si attiva')
    return best.name


def setup(P, k, base):
    """Scene as saved, then the changes of this pass."""
    sc = bpy.context.scene; c = sc.cycles; layer = sc.view_layers[0]
    for o, v in base['hide']: o.hide_render = v
    for n, v in base['cycles'].items(): setattr(c, n, v)
    layer.material_override = None
    if base['world']: base['world'][0].default_value = base['world'][1]
    c.samples = P.samples
    for h in k.get('nascondi', []): kind, name = h.split(':', 1); (bpy.data.collections if kind == 'collection' else bpy.data.objects)[name].hide_render = True
    if k.get('materiale'): layer.material_override = bpy.data.materials[k['materiale']]
    if k.get('mondo_spento') and base['world']: base['world'][0].default_value = 0
    for n, v in k.get('cycles', {}).items(): setattr(c, n, v)


def main():
    P = comune.Production(a.prod, a.preset); sc = bpy.context.scene; c = sc.cycles; r = sc.render; gpu = choose_gpu(sc); passes = {k['nome']: k for k in P.d['passaggi']}
    c.denoising_use_gpu = bool(a.gpu_denoise) and a.device != 'CPU'; r.resolution_x, r.resolution_y = P.size; r.resolution_percentage = 100; r.use_persistent_data = True
    i = r.image_settings; i.media_type = 'MULTI_LAYER_IMAGE'; i.file_format = 'OPEN_EXR_MULTILAYER'; i.color_depth = '16'; i.exr_codec = 'DWAA'
    changed = {n for k in passes.values() for n in k.get('cycles', {})}; back = sc.world.node_tree.nodes.get('Background') if sc.world and sc.world.node_tree else None
    base = dict(hide=[(o, o.hide_render) for o in list(bpy.data.objects) + list(bpy.data.collections)], cycles={n: getattr(c, n) for n in changed}, world=(back.inputs[1], back.inputs[1].default_value) if back else None)
    todo = [(k, f) for k, f in P.jobs() if not comune.image_ok(f'{a.out}/{k}_{f:05d}.exr')]; say('gpu', name=gpu, todo=len(todo), samples=P.samples, rt=a.rt, gpu_denoise=c.denoising_use_gpu); last = None
    for k, f in todo:
        comune.alive(a.beat)
        if k != last: setup(P, passes[k], base); last = k
        sc.camera = bpy.data.objects[next(q['oggetto'] for q in P.d['camere'] if q['da'] <= f <= q['a'])]; tmp, dst = f'{a.out}/tmp_{k}', f'{a.out}/{k}_{f:05d}.exr'
        if os.path.exists(tmp + '.exr'): os.remove(tmp + '.exr')
        say('start', k=k, f=f); sc.frame_set(f); r.filepath = tmp; t, u = time.time(), time.process_time(); bpy.ops.render.render(write_still=True); s = time.time() - t
        if not comune.image_ok(tmp + '.exr'): raise RuntimeError('NO_IMAGE: nessuna immagine prodotta')
        os.replace(tmp + '.exr', dst); say('render', k=k, f=f, s=round(s, 3), cores=round((time.process_time() - u) / max(s, .001), 2))
    say('end')


try: main(); code = 0
except BaseException as e: say('error', text=f'{type(e).__name__}: {e}'[:600]); traceback.print_exc(); code = 3
sys.stdout.flush(); sys.stderr.flush(); os._exit(code)
