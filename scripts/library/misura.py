"""Misure e anteprime, sempre con la stessa luce e la stessa camera. Gira nel Python di Blender:
    python misura.py RADICE id@v ...          (modulo bpy)      oppure    blender -b --factory-startup --python misura.py -- RADICE id@v ...
Scrive anteprime/<id>@<v>.jpg e cache/misure/<id>@<v>.json. Il costo è il tempo di un fotogramma pieno dell'asset rispetto a una sfera grigia,
sulla stessa macchina e con gli stessi campioni: vale come confronto fra asset, non come previsione dei secondi sul PC."""
import json, math, os, sys, time, traceback

QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI)
import bpy, mathutils, numpy as np
import comune as C, schede, regia
from usa import Libreria, estensione, programmi

W, H, SPP = 1024, 768, 20; PIXEL_M = 1920 * 35 / 36  # pixel per metro a 1 m, video 1920 con obiettivo 35 mm
picco = [0.0]


def _stat(*a):
    for x in a:
        for k in str(x).split('|'):
            if 'Mem:' in k:
                v = k.split('Mem:')[1].split(',')[0].strip().rstrip('M'); picco[0] = max(picco[0], float(v) if v.replace('.', '').isdigit() else 0)


def scena(sfondo=(.62, .66, .72), forza=.7, sole=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = SPP; c.use_adaptive_sampling = False; c.use_denoising = True; c.seed = 7; c.max_bounces = 6; c.sample_clamp_indirect = 3; r = s.render; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; i = r.image_settings; i.file_format = 'JPEG'; i.quality = 84
    w = bpy.data.worlds.new('w'); s.world = w; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = (*sfondo, 1); b.inputs[1].default_value = forza
    if sole: l = bpy.data.lights.new('k', 'SUN'); l.energy = 3.2; l.angle = .12; o = bpy.data.objects.new('k', l); o.rotation_euler = (.75, .15, .7); s.collection.objects.link(o)
    return s


def camera(s, pos, target, lens=60):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o; c.clip_end = 2000; c.lens = lens; o.location = pos; o.rotation_euler = (mathutils.Vector(target) - mathutils.Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o


def grigio(nome='grigio', k=.18, rough=.9):
    m = bpy.data.materials.new(nome); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (k, k, k, 1); b.inputs['Roughness'].default_value = rough; return m


def foto(s, p):
    """Un fotogramma; ritorna secondi e memoria di picco dichiarata da Cycles."""
    picco[0] = 0; bpy.app.handlers.render_stats[:] = [_stat]; s.render.filepath = p; t = time.time(); bpy.ops.render.render(write_still=True); return time.time() - t, picco[0]


def sfera(s, mat, x=0, y=0, r=1.0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=r, location=(x, y, r)); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(mat); return o


def piano(s, mat, size=60, z=0.0):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z)); o = bpy.context.object; o.data.materials.append(mat); return o


def limiti(oggetti):
    P = [o.matrix_world @ mathutils.Vector(c) for o in oggetti for c in o.bound_box]; return [mathutils.Vector(map(f, zip(*P))) for f in (min, max)]


# ---------- misure
def geometria(s, oggetti):
    dg = bpy.context.evaluated_depsgraph_get(); tri = 0; viste = set(); uniche = 0
    for o in oggetti:
        e = o.evaluated_get(dg); m = e.to_mesh(); n = len(m.loop_triangles) or sum(len(p.vertices) - 2 for p in m.polygons); tri += n
        if o.data.name not in viste: viste.add(o.data.name); uniche += n
        e.to_mesh_clear()
    a, b = limiti(oggetti); return dict(dimensioni_m=[round(v, 2) for v in b - a], triangoli=tri, triangoli_unici=uniche, oggetti=len(oggetti))


def texture(materiali):
    """Immagini usate e memoria che occupano sulla scheda grafica, non compresse come le tiene Cycles."""
    V = {}
    def cerca(t):
        for n in t.nodes:
            i = getattr(n, 'image', None)
            if i and i.size[0]: V[i.name] = i
            if getattr(n, 'node_tree', None): cerca(n.node_tree)
    for m in materiali:
        if m and m.node_tree: cerca(m.node_tree)
    out = []
    for i in V.values(): out.append(dict(nome=os.path.basename(i.filepath) or i.name, lato=list(i.size), mb=round(i.size[0] * i.size[1] * (16 if i.is_float else 4) / 1e6, 1)))
    return sorted(out, key=lambda x: -x['mb'])


def densita(oggetti):
    """Texel per metro: quanti pixel della texture coprono un metro vero, media pesata sulla superficie."""
    A = U = 0.0
    for o in oggetti:
        m = o.data; uv = m.uv_layers.active
        if not uv or not m.materials: continue
        m.calc_loop_triangles(); M = np.array(o.matrix_world)[:3, :3]; v = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', v); v = v.reshape(-1, 3) @ M.T; n = len(m.loop_triangles)
        iv, il, im = np.empty(n * 3, np.int32), np.empty(n * 3, np.int32), np.empty(n, np.int32); m.loop_triangles.foreach_get('vertices', iv); m.loop_triangles.foreach_get('loops', il); m.loop_triangles.foreach_get('material_index', im); q = np.empty(len(m.loops) * 2, np.float32); uv.data.foreach_get('uv', q); q = q.reshape(-1, 2)[il].reshape(n, 3, 2); p = v[iv].reshape(n, 3, 3)
        a = np.linalg.norm(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]), axis=1) / 2; e, f = q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]; b = np.abs(e[:, 0] * f[:, 1] - e[:, 1] * f[:, 0]) / 2
        for k, mat in enumerate(m.materials):
            T = texture([mat])
            if T: s = im == k; px = max(t['lato'][0] * t['lato'][1] for t in T); A += a[s].sum(); U += b[s].sum() * px
    return math.sqrt(U / A) if A and U else None


def qualita(texel):
    """Distanza a cui un pixel del video 1920 (obiettivo 35 mm) vede un texel: più vicino, la texture si sgrana."""
    d = PIXEL_M / texel; d = round(d, 1); return dict(distanza_min_m=d, metodo='misurata', motivo=f'{texel:.0f} punti di texture per metro')


# ---------- soggetti
def fotografato(LIB, s, k, nome='p'):
    """Materiale di una fonte esterna in scala reale su ogni faccia."""
    x = LIB.scheda(k); m = x['dimensioni_fonte_mm'][0] / 1000; R = {f['ruolo'] for f in x['file']}; z = bpy.data.materials.new(nome); t = z.node_tree; L = t.links.new; b = t.nodes['Principled BSDF']
    g = t.nodes.new('ShaderNodeNewGeometry'); v = t.nodes.new('ShaderNodeMapping'); v.inputs['Scale'].default_value = (1 / m,) * 3; L(g.outputs['Position'], v.inputs['Vector'])
    def mappa(ruolo, dati): i = bpy.data.images.load(LIB.texture(k, ruolo), check_existing=True); i.colorspace_settings.name = 'Non-Color' if dati else 'sRGB'; n = t.nodes.new('ShaderNodeTexImage'); n.image = i; n.projection = 'BOX'; n.projection_blend = .02; L(v.outputs[0], n.inputs[0]); return n.outputs[0]
    L(mappa('c', False), b.inputs['Base Color']); L(mappa('r', True), b.inputs['Roughness'])
    if 'h' in R: q = t.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = 1.0; q.inputs['Distance'].default_value = .02; L(mappa('h', True), q.inputs['Height']); L(q.outputs[0], b.inputs['Normal'])
    return z, m


def campione(s, mat):
    """Parete di 2,4 m e sfera di 1 m: scala e luce si leggono insieme."""
    piano(s, grigio()); bpy.ops.mesh.primitive_cube_add(size=1, location=(-.45, 0, 1.2)); o = bpy.context.object; o.scale = (2.6, .3, 2.4); o.data.materials.append(mat); sfera(s, mat, 1.45, -.75, .6); camera(s, (2.6, -6.2, 2.1), (.35, 0, 1.08), 50)


def serie(s, M):
    """Tutti i materiali di una serie su sfere in fila."""
    M = {k: m for k, m in M.items() if not k.startswith('p.')}; n = math.ceil(math.sqrt(len(M) * 1.5)); piano(s, grigio()); righe = math.ceil(len(M) / n)
    for i, m in enumerate(M.values()): o = sfera(s, m, (i % n - (n - 1) / 2) * 1.15, (i // n) * 1.25, .5)
    camera(s, (0, -n * 1.05, righe * 1.1 + 2.2), (0, (righe - 1) * .6, .3), 42)


CAMERA_BANCO = dict(fps=30, fotogrammi=120, obiettivo_mm=35, diaframma=5.6, lame=7, andamento=dict(tipo='lineare'), da=dict(posizione=[7, -13, 2.6], mira=[0, 0, 1.6], fuoco=14), a=dict(posizione=[5, -11, 2.2], mira=[0, 0, 1.6], fuoco=12))


def banco(s):
    """Set generico: pavimento, blocchi e sfere grigie, buono per qualunque libreria."""
    piano(s, grigio('suolo', .2, .5), 120)
    for i, (x, y, l, h) in enumerate(((-5, 5, 4, 5), (0, 7, 5, 7), (5.5, 5, 4, 4), (-9, 12, 5, 9), (9, 13, 6, 8))): bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, h / 2)); o = bpy.context.object; o.scale = (l, 3, h); o.data.materials.append(grigio(f'b{i}', .12 + .1 * i))
    for i, (x, r) in enumerate(((-2, .8), (0, 1.1), (2.2, .6))): sfera(s, grigio(f's{i}', (.5, .18, .7)[i], (.9, .25, .5)[i]), x, 0, r)


def prepara(LIB, k, x):
    """Costruisce il soggetto di un'anteprima 3D. Ritorna (oggetti da misurare, qualita, fotogramma)."""
    pr = x.get('prova') or {}; q = None
    if x['origine'] == 'esterno' and x['tipo'] == 'materiale':
        s = scena(); m, lato = fotografato(LIB, s, k); campione(s, m); return s, [], dict(qualita(max(i['lato'][0] for i in texture([m])) / lato)), 1, [m]
    if x['origine'] == 'esterno' and x['tipo'] == 'modello':
        s = scena(); O = LIB.metti(s.collection, k); bpy.context.view_layer.update(); a, b = limiti(O); d = densita(O); q = qualita(d) if d else None; c = (a + b) / 2; r = (b - a).length / 2; piano(s, grigio(), max(60, r * 30), a.z); v = mathutils.Vector((.75, -1, .45)).normalized(); camera(s, c + v * r / math.sin(math.atan(18 * H / W / 60)) * .93, c); return s, O, q, 1, None
    if x['tipo'] == 'cielo':
        s = scena(sole=False); w = s.world.node_tree; e = w.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(LIB.texture(k, 'cielo')); w.links.new(e.outputs[0], w.nodes['Background'].inputs[0]); g = grigio('cromo', .8, .02); g.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 1; sfera(s, g, -1.1); sfera(s, grigio('opaco', .5), 1.1); camera(s, (0, -6.5, .5), (0, 0, 1.35), 30); return s, [], None, 1, []
    m = LIB.modulo(k) if x['ingresso']['file'].endswith('.py') else None; E = dict(LIB=LIB, m=m, regia=regia, bpy=bpy, np=np, math=math)
    if 'codice' in pr:
        scuro = pr.get('sfondo'); s = scena((.05, .06, .08), 1.0) if scuro else scena()
        if scuro: s.objects['k'].rotation_euler = (1.35, 0, 3.0); s.objects['k'].data.energy = 9
        c = bpy.data.collections.new('soggetto'); s.collection.children.link(c); E['coll'] = c; exec(pr['codice'], E); s.frame_set(pr.get('fotogramma', 1)); bpy.context.view_layer.update(); O = [o for o in c.all_objects if o.type == 'MESH']; a, b = limiti(O)
        if 'camera' in pr: camera(s, **pr['camera'])
        else: cc = (a + b) / 2; r = (b - a).length / 2; piano(s, grigio(), max(60, r * 30), a.z); v = mathutils.Vector((.75, -1, .32)).normalized(); camera(s, cc + v * r / math.sin(math.atan(18 * H / W / 60)) * .86, cc)
        return s, O, None, pr.get('fotogramma', 1), None
    if 'serie' in pr: s = scena(); M = eval(pr['serie'], E); serie(s, M); return s, [], None, 1, list(M.values())
    if 'pannello' in pr: s = scena(); a = eval(pr['pannello'], E); campione(s, a); return s, [], None, 1, [a]
    if 'pavimento' in pr:
        s = scena((.5, .42, .36), .9); a = eval(pr['pavimento'], E); piano(s, a, 80); s.objects['k'].rotation_euler = (1.25, 0, .5)
        for i, h in enumerate((.55, .8, .45)): sfera(s, grigio(f'g{i}', (.5, .2, .6)[i]), (i - 1) * 2.1, 1.5 + i * .4, h)
        camera(s, (0, -6.5, 1.35), (0, 0, .35), 32); return s, [], None, 20, [a]
    if 'luce' in pr or 'lampade' in pr or 'ricetta' in pr or 'camera' in pr:
        s = scena(sole=False); X = estensione(LIB)
        if X: cfg, esp = X.prepara(LIB, s, x)
        else:
            d = LIB.dati(f"{x['id']}@{x['versione']}"); banco(s); cfg = LIB.dati(d['camera']) if 'ricetta' in pr else d if 'camera' in pr else CAMERA_BANCO; esp = pr.get('esposizione', 0)
            if 'ricetta' in pr: regia.applica_luce(LIB, LIB.dati(d['luce']), s)
            elif pr.get('luce') is True: regia.applica_luce(LIB, d, s)
            elif 'lampade' in pr: [regia.lampada(d, n, s.collection, ((i - 1) * 3, -2, 4)) for i, n in enumerate(d['lampade'])]
            elif pr.get('luce') == 'aria': regia.applica_aria(LIB, d, s)
            if not ('ricetta' in pr or 'lampade' in pr or pr.get('luce') is True): l = bpy.data.lights.new('k', 'SUN'); l.energy = 3; o = bpy.data.objects.new('k', l); o.rotation_euler = (.75, .15, .7); s.collection.objects.link(o)
        o = camera(s, (0, 0, 0), (0, 1, 0)); regia.punta(o, regia.camera(cfg, cfg['fotogrammi'] // 2)); o.data.sensor_width = 36; o.data.dof.use_dof = True; o.data.dof.aperture_blades = cfg.get('lame', 7); s['cfg'] = json.dumps(cfg); s.view_settings.exposure = esp; return s, [], None, 1, []
    return None


def una(LIB, k, base):
    x = LIB.scheda(k); t0 = time.time(); R = prepara(LIB, k, x)
    if R is None: return None
    s, O, q, f, mat = R; p = os.path.join(LIB.r, 'anteprime', k + '.jpg'); os.makedirs(os.path.dirname(p), exist_ok=True); s.frame_set(f); pr = x.get('prova') or {}
    if 'camera' in pr and pr['camera'] is True:  # tre momenti del movimento, uno sopra l'altro
        cfg = json.loads(s['cfg']); n = cfg['fotogrammi']; s.render.resolution_y = 256; parti = []; tt = 0
        for i, g in enumerate((0, (n - 1) // 2, n - 1)): regia.punta(s.camera, regia.camera(cfg, g)); q_ = os.path.join(LIB.r, 'cache', f'cam{os.getpid()}_{i}.jpg'); tt += foto(s, q_)[0]; parti.append(q_)
        from PIL import Image
        im = Image.new('RGB', (W, H), (7, 7, 10)); [im.paste(Image.open(a), (0, i * 256)) for i, a in enumerate(parti)]; im.save(p, quality=84); [os.remove(a) for a in parti]; return dict(anteprima=f'anteprime/{k}.jpg', costo=None)
    sec, mem = foto(s, p); m = dict(anteprima=f'anteprime/{k}.jpg', secondi_prova=round(sec, 2), costo=dict(indice=round(sec / base, 1)), memoria_picco_mb=round(mem, 1))
    if O: m.update(geometria(s, O))
    T = texture(mat if mat is not None else {z.material for o in O for z in o.material_slots}); m.update(texture=T, memoria_texture_mb=round(sum(i['mb'] for i in T), 1))
    if 'triangoli_unici' in m: m['memoria_geometria_mb'] = round(m['triangoli_unici'] * 160 / 1e6, 1)  # vertici, normali, UV e albero di ricerca: circa 160 byte per triangolo
    if q: m['qualita'] = q
    if x['tipo'] == 'configurazione' and mat == []: rapporta(LIB, m)
    print(f'MISURA {k} {time.time() - t0:.1f}s costo {m["costo"]["indice"]} picco {mem} MB', flush=True); return m


set_base = []


def rapporta(LIB, m):
    """Luci e ricette pesano rispetto allo stesso set con una luce uniforme, non rispetto alla sfera."""
    if not set_base:
        s = scena(); X = estensione(LIB); X.set_base(LIB, s) if X else banco(s); o = camera(s, (0, 0, 0), (0, 1, 0)); c = X.camera_base(LIB) if X else CAMERA_BANCO; regia.punta(o, regia.camera(c, c['fotogrammi'] // 2)); o.data.sensor_width = 36; o.data.dof.use_dof = True; set_base.extend(foto(s, os.path.join(LIB.r, 'cache', 'rif2.jpg'))); print('set con luce uniforme', set_base, flush=True)
    m['costo'] = dict(indice=round(m['secondi_prova'] / set_base[0], 1), confronto='stesso set con luce uniforme'); m['memoria_picco_mb'] = round(max(14, m['memoria_picco_mb'] - set_base[1] + 14), 1)


def riferimento():
    s = scena(); sfera(s, grigio(k=.5)); piano(s, grigio()); camera(s, (2.1, -2.9, 2), (0, 0, 1), 60); foto(s, os.path.join(C.radice(), 'cache', 'rif.jpg')); return foto(s, os.path.join(C.radice(), 'cache', 'rif.jpg'))[0]


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]; os.environ['GLITCHLAB_ASSETS'] = a[0]; os.makedirs(os.path.join(a[0], 'cache'), exist_ok=True); schede.tutte(a[0]); base = riferimento(); print('riferimento', round(base, 2), 's', flush=True); male = 0
    for k in a[1:]:
        try:
            LIB = Libreria(a[0], silenzioso=True); m = una(LIB, k, base)
            if m: C.scrivi(os.path.join(a[0], 'cache', 'misure', k + '.json'), dict(m, programmi={q: v for q, v in programmi().items() if q == 'blender'}))
        except Exception: male += 1; print('ERRORE', k); traceback.print_exc()
    sys.exit(1 if male else 0)
