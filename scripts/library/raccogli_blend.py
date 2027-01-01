"""Parte Blender di raccogli.py: apre una scena finita e salva come candidati solo i pezzi che non vengono dalla libreria.
    python raccogli_blend.py LIBRERIA SCENA.blend DESTINAZIONE      (o blender -b --python ... --)"""
import hashlib, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import comune as C, misura

a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]; r, blend, dest = a; noti = {f['sha256'] for s in C.schede(r).values() for f in s['file'] + s.get('generati', [])}
bpy.ops.wm.open_mainfile(filepath=blend); sc = bpy.context.scene; lavori = []


def della_libreria(o, c):
    while o:
        if o.get('gl_asset') or o.data and o.data.get('gl_asset'): return True
        o = o.parent
    return bool(c.get('gl_asset'))


def nome(t): return '-'.join(re.findall('[a-z0-9]+', t.lower())) or 'senza-nome'


def ignota(i):
    if i.source not in ('FILE', 'TILED'): return False
    if i.packed_file: b = bytes(i.packed_file.data)
    else:
        p = bpy.path.abspath(i.filepath)
        if not os.path.isfile(p): return True
        with open(p, 'rb') as f: b = f.read()
    return hashlib.sha256(b).hexdigest() not in noti


def immagini(O):
    out, visti = set(), set()
    def albero(t):
        if t is None or t in visti: return
        visti.add(t)
        for n in t.nodes: getattr(n, 'image', None) and out.add(n.image); albero(getattr(n, 'node_tree', None))
    [albero(m.material.node_tree) for o in O for m in o.material_slots if m.material]; return out


for c in sc.collection.children_recursive:
    O = [o for o in c.objects if o.type == 'MESH' and not della_libreria(o, c)]
    if O: n = nome(c.name)[:50].strip('-'); k = sum(q[3] == n for q in lavori); lavori.append((c.name, O, c.get('gl_scheda'), n, f'{n}-{k + 1}' if k else n))
for c, O, extra, _, i in lavori:
    d = os.path.join(dest, i); os.makedirs(d); im = immagini(O); x = dict(id=i, nome=c, categoria='', tipo='modello', descrizione='', ingresso=dict(file='modello.blend', uso=f"LIB.metti(coll, '{i}@1')"), dipendenze=dict(asset=[], programmi=dict(blender='.'.join(bpy.app.version_string.split('.')[:2]))))
    if extra: import json; x.update(json.loads(extra))  # nome, categoria e descrizione scritti nella collezione durante la produzione
    x['id'] = i  # il nome della cartella comanda, qualunque cosa dica la collezione
    ig = sorted(q.name for q in im if ignota(q))
    if ig: x['texture_ignote'] = ig
    C.scrivi(os.path.join(d, 'asset.json'), x)
    for q in im:  # nessun percorso personale dentro il file
        q.packed_file or q.source != 'FILE' or os.path.isfile(bpy.path.abspath(q.filepath)) and q.pack(); n = '//' + os.path.basename(q.filepath or q.name)
        for z in q.packed_files: z.filepath = n
        q.filepath = q.filepath_raw = n
    bpy.data.libraries.write(os.path.join(d, 'modello.blend'), set(O), path_remap='NONE', compress=False)
fatti = [q[4] for q in lavori]
for i in fatti:  # anteprima e misure di ogni candidato, con il set comune
    d = os.path.join(dest, i); s = misura.scena()
    with bpy.data.libraries.load(os.path.join(d, 'modello.blend')) as (da, al): al.objects = list(da.objects)
    O = [o for o in al.objects if o and o.type == 'MESH']; [s.collection.objects.link(o) for o in O]; [setattr(o, 'parent', None) for o in O if o.parent and o.parent not in O]; bpy.context.view_layer.update(); p, q = misura.limiti(O); cc = (p + q) / 2; rr = (q - p).length / 2; import mathutils, math
    misura.piano(s, misura.grigio(), max(60, rr * 30), p.z); v = mathutils.Vector((.75, -1, .45)).normalized(); misura.camera(s, cc + v * rr / math.sin(math.atan(18 * misura.H / misura.W / 60)) * .93, cc); sec, _ = misura.foto(s, os.path.join(d, 'anteprima.jpg')); T = misura.texture({z.material for o in O for z in o.material_slots}); g = misura.geometria(s, O); k = misura.densita(O)
    m = dict(g, texture=T, memoria_texture_mb=round(sum(t['mb'] for t in T), 1), memoria_geometria_mb=round(g['triangoli_unici'] * 160 / 1e6, 1), secondi_prova=round(sec, 2))
    if k: m['qualita'] = misura.qualita(k)
    C.scrivi(os.path.join(d, 'misure.json'), m)
print('CANDIDATI', len(fatti), fatti)
