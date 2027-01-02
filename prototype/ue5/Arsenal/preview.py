"""Animated geometry inspection without textures, city data or Unreal."""
import sys, bpy
from pathlib import Path
folder=Path(__file__).resolve().parent
sys.path.insert(0,str(folder))
from rig import setup, D
from motion_set import actionset
bpy.context.preferences.filepaths.save_version=0
output=folder/'preview'
output.mkdir(exist_ok=True)
for k in ('akm','rpk'):
    scene,arm,objects,bones,keys=setup(k)
    actionset(k,arm,bones,keys)
    assert {a.name for a in D.actions}=={'Reload','idle','walk','run','switch','grip'} and len(bones)==60
    scene.frame_set(0)
    for screen in D.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                v=area.spaces.active
                v.overlay.show_overlays=False
                v.shading.color_type='MATERIAL'
                v.shading.show_cavity=True
                v.region_3d.view_distance=1.53
                v.region_3d.view_location=(.1,0,0)
    bpy.ops.wm.save_as_mainfile(filepath=str(output/(k+'.blend')),compress=True)
    print('READY',k,sorted(a.name for a in D.actions),flush=True)
