import sys,os,bpy
from pathlib import Path
sys.path.insert(0,os.getcwd())
from rig import *
from finish import prep
import collections,struct
def game(k,objs,bones,frames):
 target=wd/'game/Content/Scene'
 sections=collections.defaultdict(list)
 for o in objs:
  me=o.data;me.calc_loop_triangles()
  co=np.empty((len(me.vertices),3),'f');me.vertices.foreach_get('co',co.ravel())
  n=np.empty((len(me.loops),3),'f');me.corner_normals.foreach_get('vector',n.ravel())
  if np.any(np.linalg.norm(n,axis=1)<1e-7):
   for f in me.polygons:
    for li in f.loop_indices:
     if np.linalg.norm(n[li])<1e-7:n[li]=f.normal if f.normal.length>.1 else (0,0,1)
  ids=np.empty(len(me.loops),'i');me.loops.foreach_get('vertex_index',ids)
  ix=np.empty((len(me.loop_triangles),3),'i');me.loop_triangles.foreach_get('loops',ix.ravel())
  mat=np.empty(len(me.loop_triangles),'i');me.loop_triangles.foreach_get('material_index',mat)
  from skin6 import weights as skin_weights
  boneids,_,influence=skin_weights(o,bones)
  uv=np.empty((len(me.loops),2),'f');me.uv_layers.active.data.foreach_get('uv',uv.ravel())
  me.calc_tangents()
  tangent=np.empty((len(me.loops),3),'f');me.loops.foreach_get('tangent',tangent.ravel())
  sign=np.empty(len(me.loops),'f');me.loops.foreach_get('bitangent_sign',sign)
  tint=np.empty((len(me.vertices),4),'f');me.color_attributes['Patina'].data.foreach_get('color',tint.ravel())
  for m,ma in enumerate(me.materials):
   pick=ix[mat==m]
   if not len(pick):continue
   mid=ma["mid"]
   li=pick.ravel()
   keys=np.column_stack([ids[li],np.round(4096*n[li]),np.round(16384*uv[li]),np.round(4096*tangent[li]),sign[li]]).astype('i')
   _,at,inv=np.unique(np.ascontiguousarray(keys).view('V40').ravel(),return_index=True,return_inverse=True)
   li=li[at];vid=ids[li];xyz=co[vid];nor=n[li]
   data=np.zeros((len(vid),60),'u1')
   a=data.view('<f4');a[:,:3]=xyz*[100,-100,100];a[:,3:6]=nor*[1,-1,1]
   t=tangent[li]*[1.,-1.,1.]
   nm=a[:,3:6]
   t-=nm*np.sum(nm*t,axis=1,keepdims=True)
   t=np.where((np.linalg.norm(t,axis=1)<.1)[:,None],np.cross(nm,np.where((abs(nor[:,2])>.86)[:,None],[0.,1,0],[0.,0,1])),t)
   a[:,6:9]=t/np.linalg.norm(t,axis=1)[:,None];a[:,9]=np.where(sign[li]<0,-1,1)
   a[:,10:12]=uv[li]*[1,-1]+[0,1]
   assert np.isfinite(a[:,:12]).all()
   data[:,48:51]=np.maximum(1,np.rint(255*tint[vid,:3])).clip(0,255).astype('u1')
   data[:,51]=255;data[:,52:56]=boneids[vid];data[:,56:60]=influence[vid]
   sections[mid].append((data,inv.astype('<u4').ravel()))
 out=bytearray(struct.pack('<4sIII',b'QGM1',len(sections),0,1))
 for mid,items in sections.items():
  total=0;buf=[];index=[]
  for data,indices in items:
   buf.append(data);index.append(indices+total);total+=len(data)
  tri=np.concatenate(index).astype('<u4')
  out+=struct.pack('<4I',mid,0,total,len(tri))+np.concatenate(buf).tobytes()+tri.tobytes()
 (target/(k+'.qgm')).write_bytes(out)
 buf=bytearray(struct.pack('<4sII',b'QAN1',len(bones),6));a=np.array(frames)
 C=np.diag([100,-100,100,1])
 v=(C@a@np.linalg.inv(C))[...,:3,:].astype('<f4')
 assert np.isfinite(v).all() and np.allclose(v[0,:2],v[-1,:2])
 for name,(duration,track) in {**motion_cycles(k,frames),'grip':(3.2,grip_frames(k)),'reload':(3.2,frames)}.items():
  n=name.encode('ascii')
  clip=(C@np.asarray(track)@np.linalg.inv(C))[...,:3,:].astype('<f4')
  buf+=struct.pack('<32sfI',n,duration,len(clip))+clip.tobytes()
 (target/(k+'.anim')).write_bytes(buf)
 print('GAME',k,len(out),len(buf),len(bones),flush=True)
def v4_material(k,objs):
 ma=D.materials.new("MI_Qala_"+k.upper())
 ma.use_nodes=True;ma['mid']=66+(k=='rpk')
 ns=ma.node_tree.nodes;link=ma.node_tree.links.new;p=ns['Principled BSDF']
 from finish import pic,paths
 def tex(s,y):
  g=ns.new('ShaderNodeTexImage');g.location=(-845,y)
  g.name='QQ_'+s
  f=wd/'Masters'/('a5_'+k+'_'+s+'.png')
  g.image=pic(f,s=='base')
  return g.outputs[0]
 orm=ns.new('ShaderNodeSeparateColor');orm.location=(-493,2);link(tex('orm',-55),orm.inputs[0])
 link(orm.outputs[1],p.inputs['Roughness']);link(orm.outputs[2],p.inputs['Metallic'])
 mx=ns.new('ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.location=(-315,365);mx.inputs[0].default_value=.68
 link(tex('base',355),mx.inputs[1]);link(orm.outputs[0],mx.inputs[2]);link(mx.outputs[0],p.inputs['Base Color'])
 norm=ns.new('ShaderNodeNormalMap');norm.location=(-305,-265);link(tex('normal',-410),norm.inputs[1]);link(norm.outputs[0],p.inputs['Normal'])
 for ob in objs[:3]:
  me=ob.data;me.materials.clear();me.materials.append(ma)
  me.polygons.foreach_set('material_index',np.zeros(len(me.polygons),'i'))
  ca=me.color_attributes.new(name='Patina',type='BYTE_COLOR',domain='POINT')
  ca.data.foreach_set('color',np.ones(4*len(me.vertices),dtype='f'));me.color_attributes.active_color=ca;me.update()
 from prep import tri
 tri(objs[3]);prep(objs[3],k)
 return ma
from motion_set import actionset
def export(k):
 sc,rig,objs,bones,frames=setup(k)
 ma=v4_material(k,objs)
 if not os.getenv("ONLY"):actionset(k,rig,bones,frames)
 game(k,objs,bones,frames)
 if os.getenv('ONLY'):return
 dst=wd/'animated'
 for path in ('Blender','GLB','FBX'): (dst/path).mkdir(parents=True,exist_ok=True)
 cam=setstudio(sc,k)
 for f in range(97):
  camera(cam,f,k)
  for prop in ('location','rotation_euler'):cam.keyframe_insert(data_path=prop,frame=f)
  cam.data.keyframe_insert(data_path='lens',frame=f);cam.data.dof.keyframe_insert(data_path='focus_distance',frame=f)
 sc.frame_set(0)
 for screen in bpy.data.screens:
  for area in screen.areas:
   if area.type=='VIEW_3D':
    v=area.spaces.active;v.overlay.show_overlays=False;v.shading.color_type='TEXTURE';v.shading.show_cavity=True;v.shading.light='STUDIO'
    v.region_3d.view_rotation=cam.rotation_euler.to_quaternion();v.region_3d.view_perspective='CAMERA';v.region_3d.view_location=V((.03 if k=='pm' else .125,0,-.04))
    v.region_3d.view_distance=.64 if k=='pm' else 1.43
 sc.name='Qala Qapısı • '+k.upper()
 sc.render.filepath='//Shot.png';bpy.context.preferences.filepaths.save_version=0
 bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=rig
 for o in objs+[rig]:o.select_set(True)
 name='SK_'+k.upper()+'_Reload'
 snd=sc.sequence_editor_create().sequences.new_sound('Qala / '+k,str(wd/'foley'/(k+'.wav')),1,0)
 snd.volume=.67;sc.sync_mode='AUDIO_SYNC';bpy.ops.file.pack_all()
 bpy.ops.wm.save_as_mainfile(filepath=str(dst/'Blender'/(name+'.blend')),compress=True)
 print("SOURCE",name,flush=True)
if __name__=='__main__':
 for k in os.getenv('M','akm,rpk').split(','):export(k)

