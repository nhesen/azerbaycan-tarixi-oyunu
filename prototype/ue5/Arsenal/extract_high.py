import bpy
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
with bpy.data.libraries.load(str(Path('late/late.blend').resolve())) as (src,dst):
 dst.objects=[n for n in src.objects if n in ('SM_AKM_Walnut','SM_AKM_Walnut_MAG','SM_RPK_Drum','SM_RPK_Drum_MAG')]
s=bpy.context.scene
assert len(dst.objects)==4
for obj in dst.objects:
 s.collection.objects.link(obj)
 if obj.name.startswith('SM_RPK') and not obj.parent:obj.location.z=.43
 print(obj.name,len(obj.data.loop_triangles))
s.unit_settings.system='METRIC'
for a in bpy.context.screen.areas:
 if a.type=='VIEW_3D':
  v=a.spaces.active
  v.region_3d.view_distance=1.38
  v.region_3d.view_location=(.12,0,.18)
  v.shading.color_type='MATERIAL';v.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(Path('Qala_High.blend').resolve()),compress=True)

