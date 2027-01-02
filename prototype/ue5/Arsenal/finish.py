import bpy,os,numpy as np
from pathlib import Path
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
D=bpy.data
wd=Path(__file__).resolve().parent
paths=wd/'game/Tools/SourceArt'
# target RGB under neutral room light before tone mapping
tones=[(134,141,150),(112,117,123),(218,221,222),(169,94,51),(173,120,112),(84,85,85),(116,101,84),(153,145,117),(104,99,93),(240,232,209)]
table={'Gunmetal':(0,'41454b'),'Edge':(0,'686d70'),'Bolt':(2,'9a9b99'),'Charcoal':(1,'303236'),'Shade':(5,'100f10'),'Rubber':(5,'262526'),
 'Amber':(3,'73391c'),'Ply':(3,'824322'),'Walnut':(3,'713522'),'Bakelite':(4,'622c20'),'RedMag':(4,'8e4020'),'Plum':(4,'422e33'),'PlumEdge':(4,'52373b'),'Glass':(0,'204248'),'Ivory':(9,'dfd1a6'),'Stamp':(9,'918266'),'Scuff':(2,'757878'),'WornLeather':(6,'684732'),'Pewter':(2,'877e70'),
 'Oxide leather':(6,'503e30'),'Threaded piping':(7,'72543c'),'Black suede':(8,'2c2522'),'Cavalry weave':(7,'51533e'),'Braided cord':(7,'676247'),'Oiled band':(6,'342921'),'Waxed thread':(9,'8f744f')}
def look(m):
 n=m.name.split('.')[0].replace('QQ_','')
 if n in table:
  mid,col=table[n];rgb=np.array(list(bytes.fromhex(col)))
 else:
  mid=3 if any(s in n.lower() for s in ['qoz','ağac','birch']) else 0 if m.metallic>.44 else 4
  rgb=(np.array(m.diffuse_color[:3])**.4545)*220
 return mid,np.clip(((rgb+11)/(np.array(tones[mid])+11))**2.35,.005,1)
def pic(p,base):
 if p.name in D.images:return D.images[p.name]
 im=D.images.load(str(p));im.colorspace_settings.name='sRGB' if base else 'Non-Color';im.pack()
 return im
def material(m,i):
 m['mid']={6:68,7:69,8:70}.get(i,56+i)
 m.use_nodes=True
 tree=m.node_tree;ns=tree.nodes;ns.clear();link=tree.links.new
 def add(typ,x,y):
  b=ns.new('ShaderNode'+typ);b.location=(x,y);return b
 p=add('BsdfPrincipled',10,260);link(p.outputs[0],add('OutputMaterial',405,260).inputs[0])
 def img(suf,y):
  t=add('TexImage',-720,y);t.name='QQ_'+suf;fname=('a5_'+{6:'hide',7:'cloth',8:'suede'}[i]+'_'+suf+('.jpg' if suf=='base' else '.png')) if i in [6,7,8] else 'a3_%02d_%s.png'%(i,suf)
  t.image=pic(paths/fname,suf=='base')
  return t.outputs[0]
 tex=img('base',500);mx=add('MixRGB',-257,485);mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1.
 tint=add('VertexColor',-627,188);tint.layer_name='Patina'
 link(tex,mx.inputs[1]);link(tint.outputs[0],mx.inputs[2]);link(mx.outputs[0],p.inputs['Base Color'])
 orm=add('SeparateColor',-262,-35);link(img('orm',-40),orm.inputs[0]);link(orm.outputs[1],p.inputs['Roughness']);link(orm.outputs[2],p.inputs['Metallic'])
 normal=add('NormalMap',-237,-355);link(img('normal',-354),normal.inputs['Color']);link(normal.outputs[0],p.inputs['Normal'])
 if i in [3,4]:
  p.inputs['Coat Weight'].default_value=.23 if i==3 else .09;p.inputs['Coat Roughness'].default_value=.29
 if i in (6,7,8):
  p.inputs['Sheen Weight'].default_value={6:.038,7:.115,8:.128}[i]
  p.inputs['Sheen Roughness'].default_value=.74
  if i==6:p.inputs['Coat Weight'].default_value=.046;p.inputs['Coat Roughness'].default_value=.38
def prep(o,k='akm'):
 me=o.data;vs=me.vertices;nl=len(me.loops);nv=len(vs)
 def array(ob,key,dim=1,dtype='i'):
  a=np.empty(len(ob)*dim,dtype);ob.foreach_get(key,a)
  return a.reshape(-1,dim) if dim!=1 else a
 xyz=array(vs,'co',3,'f');ix=array(me.loops,'vertex_index')
 n=array(me.polygons,'normal',3,'f');idx=np.repeat(array(me.polygons,'material_index'),array(me.polygons,'loop_total'))
 ax=np.repeat(np.argmax(abs(n),axis=1),array(me.polygons,'loop_total'))
 mid=[];colors=[]
 for m in me.materials:
  i,c=look(m);mid.append(i);colors.append(c)
  if not m.get('mid'):material(m,i)
 p=xyz[ix]
 mt=np.array(mid)[idx];sc=np.array([3.6,4.65,5,2.57,3.58,7,10.6,6.8,11.5,7])[mt]
 tx=np.stack([np.where(ax==0,p[:,1],p[:,0]),np.where(ax==2,p[:,1],p[:,2])],axis=1)
 tx[mt==3,1]*=1.8
 uv=me.uv_layers.active or me.uv_layers.new(name='Projection')
 # Sleeve warps and wefts wrap continuously around the elbow axis. Keep cap faces projected.
 coords=tx*sc[:,None]+.531
 assert len(idx)%3==0
 joint=np.array([o.vertex_groups[v.groups[0].group].name for v in vs])[ix]
 for name,org,direction in [
  ('Palm.L',[-50,39 if k=='akm' else 39.5,27 if k=='akm' else 30],[-.53,.396,-.79]),
  ('Grip.R',[-50,-33.5,-16],[-1,-.53,-.38])]:
  axis=np.array(direction);axis/=np.linalg.norm(axis)
  u=np.cross(axis,[0,1,0]);u/=np.linalg.norm(u)
  v=np.cross(axis,u)
  along=(p-np.array(org)*.001)@axis
  select=np.char.endswith(joint,name[-2:])&(mt==7)
  q=p[select]-np.array(org)*.001
  a=(np.arctan2(q@v,q@u)/(np.pi*2)).reshape(-1,3)
  a-=np.round(a-a[:,0:1])
  strip=np.stack((a.ravel()*2,along[select]*7.3),axis=-1).reshape(-1,3,2)
  absolute=np.abs(np.linalg.det(strip[:,1:]-strip[:,0:1]))
  original=coords[select].reshape(-1,3,2)
  reference=np.abs(np.linalg.det(original[:,1:]-original[:,0:1]))
  ok=(absolute>reference*.29)&(absolute<reference*3.1)
  original[ok]=strip[ok]
  coords[select]=original.reshape(-1,2)
 uv.data.foreach_set('uv',np.asarray(coords,np.float32).ravel())
 # approximate baked cavity and exposed corner wear on bevels
 ns=array(vs,'normal',3,'f');e=array(me.edges,'vertices',2)
 a,b=np.concatenate([e,e[:,::-1]]).T;d=xyz[a]-xyz[b];d/=np.maximum(np.linalg.norm(d,axis=1)[:,None],1.e-7)
 lap=np.bincount(a,(d*ns[a]).sum(1),minlength=nv)/np.maximum(1,np.bincount(a,minlength=nv))
 vid=np.zeros(nv,'i');vid[ix]=idx
 rgb=np.array(colors)[vid];metal=np.isin(np.array(mid)[vid],[0,1,2])
 pat=np.sin(xyz@[93.,365.,101.])*.20+np.cos(xyz@[443.,84.,358.])*.21+np.sin(xyz@[1110.,170.,719.])*.20
 bright=np.clip((lap-.05)*3.8,0,1)*np.clip(.45+pat,0,1)
 rgb+=np.where(metal,.29,.036)[:,None]*bright[:,None]
 # Paint hand-produced stress along the protruding leather ridges, not a white rim.
 leather=np.isin(np.array(mid)[vid],[6,8])
 life=np.clip(.61+.21*np.sin(xyz@[215.,77.,123.])+.19*np.cos(xyz@[937.,347.,197.])+.14*pat,0.,1)
 buff=np.clip((lap-.008)*5.9,0,1)*life*leather
 rgb+=buff[:,None]*[.135,.102,.065]
 rgb*=np.clip(1+lap[:,None]*.63,.58,1.11)
 cloth=np.array(mid)[vid]==7
 soft=np.sin(xyz@[15.,132.,156.])+.5*np.cos(xyz@[411.,138.,96.])
 rgb*=(1+cloth*.052*soft+leather*.035*soft)[:,None]
 if not os.getenv('FAST') and o.name!='Magazine_B':
  bvh=BVHTree.FromPolygons(xyz.tolist(),[f.vertices[:] for f in me.polygons])
  dirs=[V(x).normalized() for x in [(1,1,1),(-1,-1,-1),(1,-1,-1),(-1,1,1),(-1,-1,1),(1,1,-1),(-1,1,-1),(1,-1,1),(0,1,0),(0,-1,0),(1,0,0),(-1,0,0),(0,0,1),(0,0,-1)]]
  def occ(v):
   p=v.co+v.normal*.00013;n=v.normal;v0=0.;w0=0.
   for d in dirs:
    w=n.dot(d)
    if w<.03:continue
    dist=bvh.ray_cast(p,d,.012)[3];w0+=w
    if dist is not None:v0+=w*(1-dist/.012)**2
   return 1-.86*v0/max(w0,.01)
  rgb*=np.array([occ(v) for v in vs])[:,None]
 ca=me.color_attributes.new(name='Patina',type='BYTE_COLOR',domain='POINT')
 me.color_attributes.active_color=ca
 if o.name=='Magazine_B':D.objects['Magazine_A'].data.color_attributes['Patina'].data.foreach_get('color',(val:=np.empty(nv*4,dtype='f')))
 else:val=np.column_stack([np.clip(rgb,0,1),np.ones(nv)]).astype('f').ravel()
 ca.data.foreach_set('color',val);me.update()

