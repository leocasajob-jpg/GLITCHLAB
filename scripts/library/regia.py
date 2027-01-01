"""Applica le configurazioni cinematografiche salvate come dati: camere, luci, lampade, materiali, impostazioni di render, colore.
La matematica delle camere non richiede Blender. Formato dei file in README.md."""
import math, os


# ---------- camera
def _morbido(k): return k * k * (3 - 2 * k)


def avanzamento(a, x, durata):
    """0..1 lungo il movimento. x = tempo relativo 0..1, durata in secondi."""
    t = a['tipo']
    if t == 'lineare': return x
    if t == 'misto': return (1 - a['peso']) * x + a['peso'] * _morbido(x)
    if t == 'carrello':  # partenza e arresto morbidi, velocità costante in mezzo
        r = a['rampa_s']; u = min(durata, max(0, x * durata)); v = 1 / (durata - r); S = lambda q: r * (q ** 3 - q ** 4 / 2)
        return v * S(u / r) if u < r else 1 - v * S((durata - u) / r) if u > durata - r else v * (u - r / 2)
    raise ValueError('andamento sconosciuto: ' + t)


def camera(c, f, fps=None, fotogrammi=None, origine=(0, 0, 0), ruota=0.0, scala=1.0):
    """Posizione, mira, fuoco al fotogramma f. Senza altri numeri rifà il movimento originale; `origine`, `ruota` (gradi) e `scala` lo portano in un'altra scena,
    `fotogrammi` lo allunga o accorcia."""
    fps = fps or c['fps']; n = fotogrammi or round(c['fotogrammi'] * fps / c['fps']); d = (n - 1) / fps; x = f / (n - 1); k = avanzamento(c['andamento'], x, d); t = f / fps
    m = lambda e: [p + (q - p) * k for p, q in zip(c['da'][e], c['a'][e])]; p, q = m('posizione'), m('mira')
    h = c.get('mano')
    if h:  # mano ferma: tre onde lente per asse, mai un tremolio
        j = lambda s, a: a * sum(w * math.sin(t * v + g * s) for w, v, g in h['onde']); p = [p[0] + j(0, h['posizione_m']), p[1], p[2] + j(1, h['posizione_m'])]; q = [q[0] + j(2, h['mira_m']), q[1], q[2] + j(3, h['mira_m'])]
    a = math.radians(ruota); W = lambda v: [round(origine[0] + scala * (v[0] * math.cos(a) - v[1] * math.sin(a)), 5), round(origine[1] + scala * (v[0] * math.sin(a) + v[1] * math.cos(a)), 5), round(origine[2] + scala * v[2], 5)]
    return dict(pos=W(p), target=W(q), lens=c['obiettivo_mm'], focus=round(scala * (c['da']['fuoco'] + (c['a']['fuoco'] - c['da']['fuoco']) * k), 4), stop=c['diaframma'])


def applica_camera(c, sc, chiavi=True, **k):
    """Crea la camera della scena e, con chiavi=True, un fotogramma chiave per ogni fotogramma (uno in più prima e dopo, per il mosso)."""
    import bpy, mathutils
    o = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(o); sc.camera = o; v = o.data; v.clip_end = 900; v.sensor_width = 36; v.dof.use_dof = True; v.dof.aperture_blades = c.get('lame', 7); v.dof.aperture_ratio = c.get('anamorfico', 1.0)
    n = k.get('fotogrammi') or round(c['fotogrammi'] * (k.get('fps') or c['fps']) / c['fps'])
    for f in range(-1, n + 1) if chiavi else [0]: punta(o, camera(c, f, **k), f if chiavi else None)
    return o


def punta(o, q, f=None):
    import mathutils
    o.location = q['pos']; o.rotation_euler = (mathutils.Vector(q['target']) - mathutils.Vector(q['pos'])).to_track_quat('-Z', 'Y').to_euler(); d = o.data; d.lens = q['lens']; d.dof.focus_distance = q['focus']; d.dof.aperture_fstop = q['stop']
    if f is not None: [o.keyframe_insert(k, frame=f) for k in ('location', 'rotation_euler')]; d.dof.keyframe_insert('focus_distance', frame=f)


# ---------- luce
def _cielo(LIB, c, sc, azimut):
    import bpy, numpy as np
    w = bpy.data.worlds.new('w'); sc.world = w; t = w.node_tree; bg = t.nodes.get('Background') or t.nodes.new('ShaderNodeBackground'); e = t.nodes.new('ShaderNodeTexEnvironment')
    e.image = bpy.data.images.load(LIB.texture(c['asset'], 'cielo') if 'asset' in c else os.path.join(LIB.generati(c['generato']), c['file'])); mp, tc = t.nodes.new('ShaderNodeMapping'), t.nodes.new('ShaderNodeTexCoord')
    if 'rotazione' in c: z = math.radians(c['rotazione'])
    else:  # gira la fotografia finché il suo sole coincide con la luce
        px = np.empty(len(e.image.pixels), np.float32); e.image.pixels.foreach_get(px); iw, ih = e.image.size; lum = px.reshape(ih, iw, 4)[..., :3].sum(-1); col = np.argmax(np.convolve(lum[ih // 2:].sum(0), np.ones(9), 'same')); a = 2 * math.pi * ((col + .5) / iw - .5); z = math.pi - a - math.radians(azimut - c['scarto_gradi'])
    mp.inputs['Rotation'].default_value[2] = z; t.links.new(tc.outputs['Generated'], mp.inputs[0]); t.links.new(mp.outputs[0], e.inputs[0]); out = e.outputs[0]
    if 'tinta' in c: m = t.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = 1; m.inputs[7].default_value = (*c['tinta'], 1); t.links.new(out, m.inputs[6]); out = m.outputs[2]
    t.links.new(out, bg.inputs[0]); bg.inputs[1].default_value = c['forza']; return w


def applica_luce(LIB, c, sc):
    """Cielo, sole e aria. Ritorna l'oggetto dell'aria, se c'è."""
    import bpy, mathutils
    s = c['sole']; _cielo(LIB, c['cielo'], sc, s.get('azimut', 0)); l = bpy.data.lights.new('sun', 'SUN'); l.energy = s['energia']; l.color = s['colore']; l.angle = math.radians(s['angolo']); o = bpy.data.objects.new('sun', l)
    if 'direzione' in s: d = s['direzione']
    else: az, el = math.radians(s['azimut']), math.radians(s['elevazione']); d = (math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el))
    o.rotation_euler = mathutils.Vector(d).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(o)
    return applica_aria(LIB, LIB.dati(c['aria']), sc) if c.get('aria') else None


def applica_aria(LIB, a, sc):
    """Scatola di aria: `scatola` = x, y, z, larghezza, profondità, altezza."""
    import bpy
    x, y, z, l, p, h = a['scatola']; P = [(x + i * l, y + j * p, z + k * h) for k in (0, 1) for j in (0, 1) for i in (0, 1)]; d = bpy.data.meshes.new('air'); d.from_pydata(P, [], [(0, 1, 5, 4), (3, 2, 6, 7), (2, 0, 4, 6), (1, 3, 7, 5), (4, 5, 7, 6), (2, 3, 1, 0)])
    m = bpy.data.materials.new('air'); t = m.node_tree; t.nodes.clear(); u = t.nodes.new('ShaderNodeOutputMaterial'); v = t.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Color'].default_value = (*a['colore'], 1); v.inputs['Density'].default_value = a['densita']; v.inputs['Anisotropy'].default_value = a['anisotropia']
    t.links.new(v.outputs[0], u.inputs['Volume']); d.materials.append(m); o = bpy.data.objects.new('air', d); sc.collection.objects.link(o); o.visible_shadow = False; return o


def lampada(c, nome, coll, posizione, genitore=None, etichetta=None, gira=None):
    """Una lampada con intensità, colore e cono salvati in configurazione."""
    import bpy
    k = c['lampade'][nome]; l = bpy.data.lights.new(etichetta or nome, k['tipo']); l.energy, l.color, l.shadow_soft_size = k['energia'], k['colore'], k['raggio']
    if k['tipo'] == 'SPOT': l.spot_size, l.spot_blend = k['apertura'], k['sfumatura']
    o = bpy.data.objects.new(etichetta or nome, l); o.location = posizione; o.rotation_euler = [math.radians(v) for v in (gira or k.get('gradi', (0, 0, 0)))]; o.parent = genitore; coll.objects.link(o); return o


# ---------- materiali e render
def serie_materiali(LIB, c, base=None):
    """Materiali descritti come numeri: {nome: {ricetta, texture, ...}}. `base` = materiali di partenza da completare."""
    M = dict(base or {})
    for k, v in c['materiali'].items(): v = dict(v); r = LIB.modulo(v.pop('ricetta')); f = getattr(r, v.pop('funzione')); M[k] = f(c.get('prefisso', '') + v.pop('nome', k), v.pop('texture'), v.pop('misura_m'), **v)
    return M


def applica_render(c, sc):
    """Impostazioni di Cycles salvate in una ricetta. I campioni e la scheda grafica li decide GLITCHLAB Local Render."""
    sc.render.engine = 'CYCLES'; [setattr(sc.cycles, k, v) for k, v in c.get('cycles', {}).items()]; r = sc.render; [setattr(r, k, v) for k, v in c.get('render', {}).items()]
    m = c.get('profondita_m')
    if m: s = sc.world.mist_settings; s.start, s.depth, s.falloff = 0, m, 'LINEAR'; sc.view_layers[0].use_pass_mist = True


def linea_retta():
    """Interpolazione lineare per tutte le chiavi già inserite."""
    import bpy
    for act in bpy.data.actions:
        for l in act.layers:
            for st in l.strips:
                for cb in st.channelbags:
                    for fc in cb.fcurves:
                        for k in fc.keyframe_points: k.interpolation = 'LINEAR'
