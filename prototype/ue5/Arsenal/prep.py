import bpy,bmesh,sys,os,json,numpy as np,subprocess
from pathlib import Path
wd=Path(__file__).resolve().parent;sys.path.insert(0,str(wd))
from finish import look
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
from math import sqrt,cos,sin
D=bpy.data
def arr(seq,attr,nd=3,t='f'):
 a=np.empty((len(seq),nd),t);seq.foreach_get(attr,a.ravel());return a
def op(o,kind,**kw):
 bpy.context.view_layer.objects.active=o;m=o.modifiers.new('finish',kind)
 for n,v in kw.items():setattr(m,n,v)
 bpy.ops.object.modifier_apply(modifier=m.name)
def tri(o):
 me=o.data;bm=bmesh.new();bm.from_mesh(me)
 bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>3])
 bm.to_mesh(me);bm.free();me.update()
def data(o,low):
 me=o.data;xyz=arr(me.vertices,'co');idx=arr(me.loops,'vertex_index',1,'i').ravel()
 cr=arr(me.corner_normals,'vector')
 fm=np.repeat(arr(me.polygons,'material_index',1,'i').ravel(),3)
 rgb=[];ids=[]
 for m in me.materials:
  name=m.name.split('.')[0].replace('QQ_','')
  palette=['Gunmetal','Charcoal','Edge','Bolt','Scuff','Shade','Rubber','Amber','Ply','Walnut','Bakelite','Plum','Stamp','Ivory','Glass','WornLeather','Pewter','PlumEdge','RedMag']
  ids.append(palette.index(name) if name in palette else 0)
 if not low:
  return np.column_stack([xyz[idx],cr,np.array(ids)[fm]]).astype('<f')
 me.calc_tangents();ta=arr(me.loops,'tangent');sg=arr(me.loops,'bitangent_sign',1)
 uv=arr(me.uv_layers.active.data,'uv',2);ns=arr(me.vertices,'normal')
 ns=np.where(np.linalg.norm(ns,axis=1)[:,None]<.01,[0,0,1],ns)
 e=arr(me.edges,'vertices',2,'i');a,b=np.concatenate([e,e[:,::-1]]).T
 d=xyz[a]-xyz[b];d/=np.maximum(np.linalg.norm(d,axis=1)[:,None],1e-8)
 lap=np.bincount(a,(d*ns[a]).sum(1),minlength=len(xyz))/np.maximum(1,np.bincount(a,minlength=len(xyz)))
 # Component-local diffuse accessibility. Do not bake a ghost of the loose prop into the housing.
 bvh=BVHTree.FromPolygons(xyz.tolist(),idx.reshape(-1,3).tolist(),all_triangles=True)
 dirs=[]
 for i in range(48):
  z=(i+.5)/24-1;rr=sqrt(1-z*z);dirs.append(V((rr*cos(2.399963*i),rr*sin(2.399963*i),z)))
 def occ(v):
  n=v.normal;p=v.co+n*.000082;v0=w0=0.
  for d in dirs:
   w=n.dot(d)
   if w<.04:continue
   dist=bvh.ray_cast(p,d,.026)[3];w0+=w
   if dist is not None:v0+=w*(1-dist/.026)**2
  return 1-.92*v0/max(.001,w0)
 ao=np.array([occ(v) for v in me.vertices])
 return np.column_stack([xyz[idx],cr,ta,sg,uv,np.array(ids)[fm],lap[idx],ao[idx]]).astype('<f')
def create(k):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 name={'akm':'SM_AKM_Walnut','rpk':'SM_RPK_Drum'}[k]
 sc=bpy.context.scene;out=wd/'cache'/k;out.mkdir(exist_ok=True,parents=True)
 src=wd/'late/late.blend'
 with D.libraries.load(str(src)) as (a,b):b.objects=[name,name+'_MAG']
 pieces=b.objects;hi=[];stats={}
 for o,s in zip(pieces,['Housing','Magazine_A']):
  sc.collection.objects.link(o);o.parent=None;o.name=s
  for layer in list(o.data.uv_layers):o.data.uv_layers.remove(layer)
  tri(o);me=o.data
  t=len(me.polygons)
  hi.append(data(o,False))
  op(o,'DECIMATE',ratio=.608 if s=='Housing' else .675,use_collapse_triangulate=True)
  tri(o)
  op(o,'WEIGHTED_NORMAL',weight=36,keep_sharp=True)
  me=o.data;me.update();me.uv_layers.new(name='Surface')
  stats[s]=[t,len(me.polygons)]
  np.savez(out/(s+'.npz'),co=arr(me.vertices,'co'),tri=arr(me.loops,'vertex_index',1,'i').reshape(-1,3))
 print('mesh',k,stats,flush=True)
 np.concatenate(hi).tofile(out/'source.bin')
 env=dict(os.environ);env.pop('PYTHONHOME',None);env['OPENBLAS_NUM_THREADS']='1';env['PYTHONPATH']=str(wd/'deps')
 subprocess.run([os.getenv('PYTHON_BIN','python'),str(wd/'unwrap.py'),str(out)],env=env,check=True)
 low=[]
 for o in pieces:
  me=o.data;uv=np.load(out/(o.name+'.uv.npy'));me.uv_layers.active.data.foreach_set('uv',uv.astype('f').ravel());me.update()
  low.append(data(o,True))
 np.concatenate(low).tofile(out/'surface.bin')
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=str(out/'surface.blend'))
 (out/'stats.json').write_text(json.dumps(stats,indent=2))
 print('MESH_OK',k,stats,flush=True)
if __name__=='__main__':
 for k in os.getenv('M','akm,rpk').split(','):create(k)

