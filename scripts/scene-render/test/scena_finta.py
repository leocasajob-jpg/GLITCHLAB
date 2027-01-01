"""Una piccola scena animata: python scena_finta.py USCITA.blend SEME [CONDIVISO.blend]"""
import sys
import bpy
u, k = sys.argv[1], int(sys.argv[2]); bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.render.fps = 30; s.cycles.use_denoising = False; s.cycles.seed = k
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .6 - .1 * k, .7, 1)
bpy.ops.mesh.primitive_plane_add(size=40); bpy.ops.mesh.primitive_monkey_add(size=2, location=(-2, 0, 1)); o = bpy.context.object; m = bpy.data.materials.new('m'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs[0].default_value = (.8, .2 * k, .1, 1); o.data.materials.append(m)
bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
for f in (0, 30): o.location.x = -2 + f * .12; o.rotation_euler.z = f * .05; o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)
bpy.ops.object.light_add(type='SUN', rotation=(.6, .3, 0)); bpy.context.object.data.energy = 3; bpy.ops.object.camera_add(location=(0, -9, 3), rotation=(1.3, 0, 0)); bpy.context.object.name = 'cam'; s.camera = bpy.context.object
if len(sys.argv) > 3:
    with bpy.data.libraries.load(sys.argv[3], link=True) as (da, al): al.objects = [n for n in da.objects if n.startswith('Su')]
    for q in al.objects: s.collection.objects.link(q)
bpy.ops.wm.save_as_mainfile(filepath=u, relative_remap=True)
