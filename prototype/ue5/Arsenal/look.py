import sys,os,bpy
from pathlib import Path
sys.path.insert(0,os.getcwd())
from rig import camera, V
dst=Path('shots').resolve();dst.mkdir(exist_ok=True)
for f,m in [(0,3)]:
 for k in ['akm','rpk']:
  bpy.ops.wm.open_mainfile(filepath=str(Path('animated/Blender/SK_'+k.upper()+'_Reload.blend').resolve()),load_ui=False)
  s=bpy.context.scene;c=s.camera;c.animation_data_clear();c.data.animation_data_clear()
  s.frame_set(f);camera(c,f,k,m)
  if m==3:
   p=V((.31,-.48,.182));aim=V((.127,0,.021))
   c.location=p;c.rotation_euler=(aim-p).to_track_quat('-Z','Y').to_euler()
   c.data.dof.focus_distance=(p-aim).length-.016;c.data.lens=42
  c.data.dof.aperture_fstop=6.5
  s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=100
  s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
  s.cycles.samples=18;s.cycles.max_bounces=2;s.cycles.use_denoising=False
  s.render.filepath=str(dst/(k+str(m)+'.png'))
  bpy.ops.render.render(write_still=True)

