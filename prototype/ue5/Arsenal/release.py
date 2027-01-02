"""Publish standalone game exports from the archived source. Blender 4.3."""
import bpy, bmesh, os, sys, struct, csv, json
from pathlib import Path as P
root=P(__file__).resolve().parent
sys.path.insert(0,str(root))
from finish import pic
from lod_repair import clean_lod
D=bpy.data
out=root/'animated'; static=out/'Static'
static.mkdir(parents=True,exist_ok=True)
extras=root/'game/Extras/Arsenal'
def glb(f,anim):
 bpy.ops.export_scene.gltf(filepath=str(f),export_format='GLB',export_animation_mode='ACTIONS',export_tangents=True,export_force_sampling=True,use_selection=True,export_animations=anim,export_skins=anim,export_yup=True,export_optimize_animation_size=False,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
 b=f.read_bytes();n=struct.unpack_from('<I',b,12)[0]
 j=json.loads(b[20:20+n]);tail=b[20+n:]
 for m in j['materials']:
  if m['name'].startswith('MI_Qala_'):
   p=m['pbrMetallicRoughness'];assert 'baseColorTexture' in p and 'normalTexture' in m
   m['occlusionTexture']=dict(index=p['metallicRoughnessTexture']['index'])
 if anim:
  print('Actions', [a['name'] for a in j['animations']],flush=True)
  assert len(j['animations'])==6
 data=json.dumps(j,separators=(',',':')).encode();data+=b' '*(-len(data)%4)
 f.write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(data)+20+len(tail),len(data),b'JSON')+data+tail)
def fbx(f,anim):
 bpy.ops.export_scene.fbx(filepath=str(f),use_selection=True,object_types={'MESH','ARMATURE'},axis_forward='-Y',axis_up='Z',add_leaf_bones=False,bake_anim=anim,bake_anim_use_all_bones=True,bake_anim_use_all_actions=True,bake_anim_use_nla_strips=False,bake_anim_simplify_factor=0,path_mode='COPY',embed_textures=True,mesh_smooth_type='FACE')
def publish(k):
 name='SK_'+k.upper()+'_Reload'
 bpy.ops.wm.open_mainfile(filepath=str(out/'Blender'/(name+'.blend')),load_ui=False)
 sc=bpy.context.scene;sc.frame_set(0)
 rig=D.objects['RIG_'+k];objs=[D.objects[n] for n in ('Housing','Magazine_A','Magazine_B','Gloves')]
 bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=rig
 for o in objs+[rig]:o.select_set(True)
 for act in list(D.actions):
  if act.name not in ['idle','walk','run','switch','Reload','grip']:D.actions.remove(act)
 assert len(D.actions)==6,[a.name for a in D.actions]
 for ma in set(ma for ob in objs for ma in ob.data.materials):
  nt=ma.node_tree
  if ma.name.startswith('MI_Qala_'):
   for slot,ext in [('base','jpg'),('normal','png'),('orm','png')]:
    path=root/'game/Tools/SourceArt'/('a5_'+k+'_'+slot+'.'+ext)
    im=D.images.load(str(path),check_existing=False);im.colorspace_settings.name="sRGB" if slot=="base" else "Non-Color";im.pack();nt.nodes["QQ_"+slot].image=im
  nt.links.new(nt.nodes['QQ_base'].outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
 glb(out/'GLB'/(name+'.glb'),True)
 fbx(out/'FBX'/(name+'.fbx'),True)
 bpy.ops.object.select_all(action='DESELECT')
 for ob in objs[:2]:
  ob.modifiers.clear();ob.parent=None;ob.vertex_groups.clear();ob.select_set(True)
 body=objs[0];bpy.context.view_layer.objects.active=body;bpy.ops.object.join()
 sid='SM_AKM_Walnut' if k=='akm' else 'SM_RPK_Drum'
 stats=[]
 for i,ratio in enumerate([1.,.53,.51]):
  if i:
   m=body.modifiers.new('Reduce','DECIMATE');m.ratio=ratio;m.use_collapse_triangulate=True
   bpy.ops.object.modifier_apply(modifier=m.name)
   clean_lod(body.data)
   m=body.modifiers.new('Weighted','WEIGHTED_NORMAL');m.keep_sharp=True
   bpy.ops.object.modifier_apply(modifier=m.name)
  body.name=sid+'_LOD'+str(i);me=body.data;me.calc_loop_triangles()
  bm=bmesh.new();bm.from_mesh(me)
  stats.append(dict(name=body.name,triangles=len(me.loop_triangles),open_edges=sum(not e.is_manifold for e in bm.edges),tiny=sum(f.calc_area()<1.e-14 for f in bm.faces),uv=len(me.uv_layers)))
  print('STAT',stats[-1],flush=True);bm.free()
  assert not stats[-1]['open_edges'] and not stats[-1]['tiny'] and stats[-1]['uv']==1
  if not i:
   fbx(extras/(sid+'.fbx'),False)
   table=extras/'Modeller.csv'
   with table.open(encoding='utf-8-sig') as fp:rows=list(csv.reader(fp))
   for row in rows:
    if row[0]==sid:row[3]=str(len(me.loop_triangles))
   with table.open('w',encoding='utf-8-sig',newline='') as fp:csv.writer(fp).writerows(rows)
  glb(static/(body.name+'.glb'),False)
 (static/(k+'.json')).write_text(json.dumps(stats,indent=2))
if __name__=='__main__':
 for k in os.getenv('M','akm,rpk').split(','):publish(k)

