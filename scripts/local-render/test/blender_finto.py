import sys,runpy,bpy
a=sys.argv[1:];k=a.index('--') if '--' in a else len(a);scene=next((x for x in a[:k] if x.endswith('.blend')),None);script=a[a.index('--python')+1]
if scene: bpy.ops.wm.open_mainfile(filepath=scene)
else: bpy.ops.wm.read_factory_settings()
runpy.run_path(script,run_name='__main__')
