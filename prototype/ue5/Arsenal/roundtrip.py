"""Blender 4.3, fresh imported scenes and actual binary GLB image data."""
import bpy,sys,os,struct,json,hashlib
import numpy as np
from pathlib import Path as P
dst=P('animated').resolve()
for k,id in [('AKM','SM_AKM_Walnut'),('RPK','SM_RPK_Drum')]:
 sk='SK_'+k+'_Reload'
 bpy.ops.wm.open_mainfile(filepath=str(dst/'Blender'/(sk+'.blend')),load_ui=False)
 d=bpy.data;sc=bpy.context.scene
 assert sc.sequence_editor.sequences[0].sound.packed_file
 assert all(q.packed_file for q in d.images if q.source=='FILE')
 for name in ['Housing','Magazine_A']:
  me=d.objects[name].data
  x=np.empty((len(me.loops),2),'f');me.uv_layers.active.data.foreach_get('uv',x.ravel());x=x.reshape(-1,3,2)
  assert not (abs(np.linalg.det(x[:,1:]-x[:,0:1]))<1e-12).any()
  assert x.min()>=0 and x.max()<=1
  print('UV',k,name,len(x),'valid packed texture coordinates',flush=True)
 for s in ['base','normal','orm']:
  img=d.materials['MI_Qala_'+k].node_tree.nodes['QQ_'+s].image
  assert tuple(img.size)==(4096,4096)
  assert hashlib.sha256(img.packed_file.data).digest()==hashlib.sha256((P('Masters')/img.name).read_bytes()).digest()
 lods=json.loads((dst/'Static'/(k.lower()+'.json')).read_text())
 for f in [dst/'GLB'/(sk+'.glb'),dst/'FBX'/(sk+'.fbx'),P('game/Extras/Arsenal').resolve()/(id+'.fbx'),*sorted((dst/'Static').glob(id+'*.glb'))]:
  animated=f.stem==sk
  bpy.ops.wm.read_factory_settings(use_empty=True)
  if f.suffix=='.glb':
   b=f.read_bytes();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n])
   if animated:assert set(a['name']for a in j['animations'])=={'idle','Reload','switch','walk','run','grip'}
   m=next(m for m in j['materials'] if m['name'].startswith('MI_Qala_'))
   assert m['occlusionTexture']['index']==m['pbrMetallicRoughness']['metallicRoughnessTexture']['index']
   for im in j['images']:
    if im['name'].startswith('a5_'):
     v=j['bufferViews'][im['bufferView']];a=28+n+v.get('byteOffset',0)
     assert b[a:a+v['byteLength']]==(P('game/Tools/SourceArt')/(im['name']+('.jpg' if im['name'].endswith('_base') else '.png'))).read_bytes()
   bpy.ops.import_scene.gltf(filepath=str(f),disable_bone_shape=True)
  else:bpy.ops.import_scene.fbx(filepath=str(f),use_image_search=False)
  d=bpy.data;bpy.context.view_layer.update()
  meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
  for o in meshes:
   o.data.calc_loop_triangles()
   assert o.data.uv_layers.active and len(o.data.materials) and np.isfinite(np.array([v.co[:]for v in o.data.vertices])).all()
  t=sum(len(o.data.loop_triangles) for o in meshes)
  if animated:
   print('Skeleton',f.name,len(d.armatures[0].bones),[a.name for a in d.actions],flush=True)
   assert len(d.armatures[0].bones)==60 and len(d.actions)==6 and len(meshes)==4
   for name in ['idle','Reload','switch','walk','run','grip']:assert any(name in a.name for a in d.actions)
   assert max(a.frame_range[1]-a.frame_range[0] for a in d.actions)>=95
  else:
   assert len(meshes)==1 and t==lods[int(f.stem[-1]) if '_LOD' in f.stem else 0]['triangles']
  print('PASS',f.name,t,'triangles',len(d.images),'images',flush=True)

