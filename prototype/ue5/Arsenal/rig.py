import os,sys,json,math,struct,bpy,numpy as np
from pathlib import Path
from mathutils import Matrix as M,Vector as V,Euler
from math import *
wd=Path(__file__).resolve().parent
sys.path[:0]=[str(wd),str(wd.parent)]
from gloves import create
D=bpy.data
types={'akm':('SM_AKM_Walnut',(.149,0,-.078),-.38,21.5,38,0,False,(0,0,-5),1),'ak74':('SM_AK74_Plum',(.145,0,-.066),-.345,17,38,0,False,(0,0,-5),1),'svd':('SM_SVD_Scope',(.158,0,-.034),-.19,19,41,-10,False,(-3,0,-7),.96),'ppsh':('SM_PPSh41',(.188,0,-.077),-.10,38,49,-6,True,(-15,0,-6),.96),'rpk':('SM_RPK_Drum',(.131,.051,-.093),-.015,22,41,0,True,(0,0,-5),1),'pm':('SM_PM_Sidearm',(-.009,0,-.067),-.245,14,21,-33,False,(-5,0,-9),.86)}
def tr(p):return M.Translation(V(p))
def rot(y=0,x=0,z=0):return Euler((x,y,z),'XYZ').to_matrix().to_4x4()
def smooth(t):return min(1,max(0,t))**2*(3-2*min(1,max(0,t)))
def steps(t,*keys):
 if t<=keys[0][0]:return keys[0][1]
 for (a,p),(b,q) in zip(keys,keys[1:]):
  if a<=t<=b:return p+(q-p)*smooth((t-a)/(b-a))
 return keys[-1][1]
# Local art pose offsets, from matching the glove to the rendered exterior
# of the two visual props. Index order follows bones[4:11].
_corrections={'akm': [[(-1.015, -0.49, 7.559), (-0.019, -1.776, 1.359), (-0.271, 6.655, -0.877), (0.0, 1.783, 0.211), (0.102, 0.991, 0.476), (0.0, 1.879, 0.206), (0.064, -0.381, 0.483)], [(-1.581, 2.21, -1.006), (-0.019, -1.776, 1.359), (3.17, 1.524, 2.166), (0.662, 0.786, 0.142), (2.85, 1.22, 1.47), (7.46, 1.01, 4.55), (-1.43, 0.812, 0.09)]], 'rpk': [[(-0.004, -0.005, 9.196), (-0.019, -1.776, 1.359), (-0.67, 9.82, -3.485), (-0.0, 4.802, -0.127), (-0.049, 4.022, -0.472), (0.0, 4.218, -1.336), (-0.004, -4.157, -0.039)], [(-1.026, 1.024, -0.896), (-0.019, -1.776, 1.359), (10.274, -4.317, -2.586), (13.463, 0.614, 0.073), (12.835, 0.36, 0.012), (10.747, -0.522, 2.395), (-8.8, 1.17, -2.0)]]}
def filtered(t,*keys):
 # Softening scalar controls preserves rotations and rigid contacts.
 # The eight-stage symmetric binomial filter also suppresses knot jerk.
 return sum(c*steps(t+i-4,*keys) for i,c in enumerate((1,8,28,56,70,56,28,8,1)))/256.

def glide(x):
 return .5-.5*cos(pi*max(0.,min(1.,x)))

def transform(f,k,hinges):
 name,c,angle,d,sp,h,drum,off,sz=types[k]
 center=V(c)
 r=steps(f,(0,0),(5,0),(18,1),(32,.97),(45,.90),(56,.94),(68,1),(76,.98),(93,0),(96,0))
 j=steps(f,(0,0),(25,0),(29,-.8),(37,0),(67,0),(70,1.0),(73,-.24),(77,0))
 w={'pm':.74,'akm':1.,'ak74':.98,'rpk':.83,'svd':.71,'ppsh':.85}[k]
 gun=tr((-.016*r,.012*r,.028*r+.0039*j))@rot(-.11*w*r-.013*j,.195*r+.032*j,-.153*r)
 if k in _corrections:
  # Separately timed translation and roll. The heavier variant follows
  # a shorter arc and settles a fraction of a beat later.
  w=.80 if k=="rpk" else 1.
  breath=sin(pi*f/96)**2
  def arc(t):
   return filtered(t,(0,0),(4,0),(19,1),(43,.88),(69,1),(76,.96),(90,0))
  r=arc(f)
  roll=arc(f-1.4+(w-1.))
  drop=filtered(f,(0,0),(23,0),(36,1),(45,.44),(54,.64),(66,0))
  settle=filtered(f+(w-1.)*2,(0,0),(64,0),(70,1),(74,-.43),(79,.21),(86,0))
  lean=sin(.153*f-.31)*breath
  gun=tr((-.012*r-.004*drop+.0016*lean,.007*r+.0031*breath*cos(.15*f),.022*r-.0075*drop+.003*settle+.002*lean))@rot(-.093*w*r+.023*drop-.018*settle,.208*w*roll+.034*settle-.015*drop,-.14*r+.011*drop+.014*breath*cos(.089*f))
 # Two separate stage props travel along different arcs, a hold at each contact.
 a=steps(f,(0,0),(25,0),(37,.52),(46,1))
 b=steps(f,(0,1),(47,1),(60,.24),(67,.034),(70,0))
 turn=-.05 if k=='pm' else .25 if drum else .48
 def sweep(t,inc):
  drift=(.076 if inc else -.12)*(t**1.28)
  if k=='pm':drift-=.08*t
  return tr(center+V((drift,(.052 if inc else .067)*sin(t*pi*.75),-.553*t)))@rot((-1 if inc else 1)*turn*t,.25*t,(.096 if inc else -.32)*t)@tr(-center)
 out=sweep(a,False);inn=sweep(b,True)
 def hide(p):return tr(center)@M.Scale(.0001,4)@tr(-center) if p else M.Identity(4)
 # hand follows old and then new magazine, blending behind the lower edge of the shot
 fx=smooth((f-43)/7.)
 if k in _corrections:
  # A single uninterrupted arc. Carry sideways momentum through the low
  # point rather than decelerating to zero at the middle of the exchange.
  depth=glide((f-25.)/21.5) if f<46.5 else glide((70.-f)/23.5)
  fx=glide((f-33.)/27.)
  out=sweep(depth,False);inn=sweep(depth,True)
 mag=out.lerp(inn,fx)
 hold=steps(f,(0,1),(4,1),(20,0),(75,0),(93,1))
 if k in _corrections:
  hold=filtered(f,(0,1),(4,1),(20,0),(77,0),(92,1))
 lift=sin(hold*pi)
 side=0.008 if k=='pm' else 0.
 offset=V((.004*lift,.067*lift+side,-.058*lift))
 rest={'akm':(.264,-.002,.026,-.56),'ak74':(.263,-.002,.025,-.56),'svd':(.336,-.001,.031,-.54),'pm':(.024,.028,-.023,-.51),'rpk':(.272,-.031,.037,-.49),'ppsh':(.319,-.020,.029,-.48)}[k]
 wrist=tr(rest[:3])@rot(rest[3],-.05 if k!='pm' else -.32,-.245 if k!='pm' else -.13)
 if k not in ['pm','ppsh']:
  wrist=tr((rest[0]+.013,.005,.052 if k!='svd' else .054)) @ rot(-.06,.075,-.105) @ M(((0.,0.,1.,0.),(-1.,0.,0.,0.),(0.,-1.,0.,0.),(0.,0.,0.,1.)))@M.Diagonal(V((.865,1.,1.,1.)))
 if k in ["akm","rpk"]:
  wrist=tr((rest[0]+.013,.001,.054)) @rot(-.043,.028,-.06)@M(((0.,0.,1.,0.),(-1.,0.,0.,0.),(0.,-1.,0.,0.),(0.,0.,0.,1.)))
 if k in _corrections:
  # Round the wrist trajectory, with a small directional bias on return.
  lift*=1.+.22*cos(pi*hold)**2
  back=1. if f>48 else 0.
  offset=V((.011*lift+.058*lift*hold if k=='rpk' else .011*lift,.077*lift*(1.-hold**2)+.011*lift**2*back,-.097*lift+.008*lift**2*back))
 hand=gun@tr(offset)@(mag@tr(center)@rot(angle,-.51 if k=="rpk" else 0)).lerp(wrist,hold)
 grip=gun@rot(-.22 if k!='ppsh' else .25)
 outmat=gun@out@hide(f>46);inmat=gun@inn@hide(f<46)
 if k in _corrections:
  # A and B have identical geometry. Carry A through the entire take;
  # keep B as the reserved legacy slot. No 46→47 cross-scale or loop pop.
  outmat=gun@mag
  inmat=outmat@hide(True)
 result=[M.Identity(4),gun,outmat,inmat,hand,grip]
 for finger,p,alpha in hinges:
  u=steps(f,(0,.04),(4+.18*(finger-6),.04),(11+.16*(finger-6),1),(17,1),(22+.3*(finger-6),0),(75,0),(81+.20*(finger-6),1),(88,1),(94,.04))
  if k in _corrections:
   u=filtered(min(f,96-f),(0,.04),(4+.18*(finger-6),.04),(11+.16*(finger-6),1),(17,1),(22+.3*(finger-6),0))
  pinch=V((.006 if k in _corrections else .013,-.001,.002))*hold if finger==10 and k in ['akm','rpk','ak74','svd'] else V((0,0,0))
  result.append(hand@tr(p+pinch)@rot(0,0,alpha*u)@tr(-p))
 if k in _corrections:
  a1,b1=_corrections[k]
  for i,(pa,pb) in enumerate(zip(a1,b1),4):
   adjust=out.lerp(inn,fx).to_3x3()@V(pb) if i!=5 else V(pb)
   delta=adjust.lerp(V(pa),hold)
   if i==10:delta.y+=steps(hold,(0,0),(.91,0),(.974,2.3),(.996,0))
   # Give the outer fingertips a slight outward drift while passing the
   # silhouette. Both tips and the back of the glove clear interpolated poses.
   if k=='rpk' and i in (6,7,8):
    delta.y-=1.65*steps(min(f,96-f),(2,0),(5,1),(9,0))
   if k=='akm' and i==7:
    delta.y-=1.1*steps(f,(17,0),(20,1),(21.5,0))
   result[i]=tr(gun.to_3x3()@delta*.001)@result[i]
 return result
def obj(mesh,name):
 o=D.objects.new(name,mesh);bpy.context.scene.collection.objects.link(o);return o
def attach(o,rig,bones,ids):
 o.parent=rig
 for ix in sorted(set(ids)):
  ids0=[j for j,v in enumerate(ids) if v==ix]
  o.vertex_groups.new(name=bones[ix]).add(ids0,1.,'REPLACE')
 o.modifiers.new('Qala Rig','ARMATURE').object=rig
_grips={}
def grip_frames(k):return _grips[k]
def skin(hand,arm,bones,ids,weights):
 hand.parent=arm
 groups={i:hand.vertex_groups.new(name=n) for i,n in enumerate(bones) if i>=4}
 for x,b in enumerate(ids):
  w=weights.get(x,[(b,1.)])
  assert len(w)<=4 and abs(sum(a for _,a in w)-1.) < .0001
  for j,v in w:groups[j].add([x],float(v),'REPLACE')
 hand.modifiers.new('Qala Rig','ARMATURE').object=arm
def local_channels(p,m):
 # Rest bones are parallel to Y. Convert object-space skin matrices into
 # pose channels around each artist-editable joint in the bind mesh.
 pivot=p.bone.head_local
 loc,q,sca=m.decompose()
 return loc+(m.to_3x3()@pivot-pivot),q,sca
def setup(k,write=False):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 sc=bpy.context.scene;sc.render.fps=30;sc.frame_start=0;sc.frame_end=96;sc.unit_settings.system='METRIC'
 name,c,angle,d,sp,h,drum,off,sz=types[k]
 sub='early' if k=='ppsh' else 'late'
 bundle=wd/'cache'/k/'surface.blend'
 if bundle.is_file() and not os.environ.get('HIGH'):
  with D.libraries.load(str(bundle)) as (a,b):b.objects=['Housing','Magazine_A']
 else:
  with D.libraries.load(str(wd/sub/(sub+'.blend'))) as (a,b):b.objects=[name,name+'_MAG']
 body,old=b.objects
 for o in [body,old]:
  sc.collection.objects.link(o);o.parent=None;o.matrix_world=M.Identity(4)
 new=obj(old.data.copy(),'Magazine_B')
 old.name='Magazine_A';body.name='Housing'
 segments=[]
 me,ids,bones,hinges=create(d,sp,h,drum and k!="rpk",k=='pm',off,sz,segments)
 from hands6 import Hand
 xyz=np.empty((len(ids),3),'f')
 me.vertices.foreach_get('co',xyz.ravel())
 skinning=Hand(xyz,segments,bones,k)
 weights=skinning.weights
 pivots={}
 for side,j,mcp,pip,ctrl in skinning.parts:
  pivots.update({mcp:ctrl[0],pip:ctrl[1],pip+1:ctrl[2].lerp(ctrl[3],.47),
                 pip+2:ctrl[1].lerp(ctrl[2],.61),pip+3:ctrl[3].lerp(ctrl[4],.32)})
 if k in ('akm','rpk'):
  from sleeve6 import bind_sleeves
  arm_weights,sleeves=bind_sleeves(xyz,ids,bones,k)
  assert not (set(weights)&set(arm_weights))
  weights.update(arm_weights)
  pivots.update(sleeves.pivots)
  me.vertices.foreach_set('co',xyz.ravel())
  me.update()
 else:
  def sleeves(f,base):return []
 assert len(bones)<=64
 hand=obj(me,'Gloves')
 rig=obj(D.armatures.new('Qala_Control'),'RIG_'+k)
 bpy.context.view_layer.objects.active=rig;rig.select_set(True)
 bpy.ops.object.mode_set(mode='EDIT');arm=rig.data.edit_bones
 for i,n in enumerate(bones):
  bone=arm.new(n);bone.head=pivots.get(i,V((0,0,0)));bone.tail=bone.head+V((0,.015 if i>=6 else .035,0))
  if i:bone.parent=arm[0]
 bpy.ops.object.mode_set(mode='OBJECT')
 for i,o in enumerate([body,old,new]):attach(o,rig,bones,[i+1]*len(o.data.vertices))
 skin(hand,rig,bones,ids,weights)
 rig.data.display_type='STICK'
 rig.animation_data_create();act=D.actions.new('Reload');act.use_fake_user=True;rig.animation_data.action=act
 def complete(f,demo):
  base=transform(0 if demo else f,k,hinges)
  return skinning.sample(f,base,demo)+sleeves(0 if demo else f,base)
 frames=[complete(f,False) for f in range(97)]
 _grips[k]=[complete(f,True) for f in range(97)]
 if os.environ.get('NO_KEYS'):return sc,rig,[body,old,new,hand],bones,frames
 for i,n in enumerate(bones):
  if i==0:continue
  p=rig.pose.bones[n];p.rotation_mode='QUATERNION'
  for f in range(97):
   loc,q,sca=local_channels(p,frames[f][i])
   if f>0 and p.rotation_quaternion.dot(q)<0:q.negate()
   p.location=loc;p.rotation_quaternion=q;p.scale=sca
   for ch in ('location','rotation_quaternion','scale'):p.keyframe_insert(data_path=ch,frame=f,group=n)
 for fc in act.fcurves:
  for p in fc.keyframe_points:p.interpolation='LINEAR'
 for f,n in [(0,'Start'),(20,'Contact'),(25,'Out'),(46,'Exchange'),(67,'In'),(70,'Seat'),(76,'Release'),(96,'End')]:sc.timeline_markers.new(n,frame=f)
 bpy.context.view_layer.update();sc.frame_set(22)
 return sc,rig,[body,old,new,hand],bones,frames
def setstudio(sc,k,portrait=False):
 from finish import pic,paths
 sc.render.engine='CYCLES';sc.cycles.sample_clamp_indirect=1.45;sc.cycles.sample_clamp_direct=5.0;sc.cycles.samples=28;sc.cycles.use_denoising=False;sc.cycles.max_bounces=3;sc.cycles.use_adaptive_sampling=False
 sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
 sc.render.resolution_x=1600;sc.render.resolution_y=900;sc.render.resolution_percentage=100
 sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB'
 sc.view_settings.exposure=-.22
 sc.world=D.worlds.new('Daylight');sc.world.use_nodes=True;world=sc.world.node_tree
 env=world.nodes.new('ShaderNodeTexEnvironment');env.location=(-500,260)
 f=Path(bpy.utils.system_resource('DATAFILES',path='studiolights/world'))/(os.getenv('HDR','courtyard')+'.exr')
 env.image=D.images.load(str(f));env.image.pack()
 bg=world.nodes.get('Background');world.links.new(env.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.6;sc.world.cycles.sampling_method="MANUAL";sc.world.cycles.sample_map_resolution=384
 cam=obj(D.cameras.new('Optics'),'First person');sc.camera=cam
 cam.data.clip_start=.008;cam.data.clip_end=400
 cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=7.7;cam.data.dof.aperture_blades=8
 def light(p,energy,size,clr,sun=False):
  d=D.lights.new('Key','SUN' if sun else 'AREA');d.energy=energy;d.color=clr
  if sun:d.angle=size
  else:d.shape='RECTANGLE';d.size=size;d.size_y=size*.42
  l=obj(d,'Softbox');l.location=p;l.rotation_euler=(-V(p)).to_track_quat('-Z','Y').to_euler()
 light((.2,-1,.78),1.17,.055,(1,.83,.63),True)
 light((-.45,.66,.48),6,1.04,(.75,.85,1))
 light((.26,-.62,.49),6.5,.68,(1,.88,.75))
 def stage(name,tex,nt,scale,geo):
  ma=D.materials.new(name);ma.use_nodes=True;tree=ma.node_tree;ns=tree.nodes;link=tree.links.new
  bs=ns['Principled BSDF'];bs.inputs['Roughness'].default_value=.78
  for i,n in enumerate([tex,nt]):
   base=ns.new('ShaderNodeTexImage');base.image=pic(paths/n,i==0);base.location=(-780,300-i*420)
   if i==0:link(base.outputs[0],bs.inputs['Base Color'])
   else:
    nor=ns.new('ShaderNodeNormalMap');nor.location=(-340,-100);link(base.outputs[0],nor.inputs[1]);link(nor.outputs[0],bs.inputs['Normal'])
  for pos,s in geo:
   bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
   o=bpy.context.object;o.name=name;o.data.materials.append(ma)
   for v in o.data.vertices:v.co=V([a*b for a,b in zip(v.co,s)])
   o.data.update();uv=o.data.uv_layers.active
   for poly in o.data.polygons:
    for ix in poly.loop_indices:
     v=o.data.vertices[o.data.loops[ix].vertex_index].co+o.location
     uv.data[ix].uv=((v.y if abs(poly.normal.x)>.5 else v.x)/scale,(v.y if abs(poly.normal.z)>.5 else v.z)/scale)
   m=o.modifiers.new('Stone eased edge','BEVEL');m.width=.009;m.segments=2
   o.hide_set(True);o.hide_render=False;o.visible_shadow=False;o.visible_diffuse=False;o.visible_glossy=False
 stage('Paving','d003.jpg','n004.jpg',1.95,[((0,0,-1.52),(40,32,.18))])
 stage('Limestone','d000.jpg','n001.jpg',2.85,[((5.4,2,1),(.7,20,7)),((2,3,1),(9,.36,7)),((1.92,-1.87,.52),(3,.35,5)),((3.95,-1.47,1),(1.2,1.4,6)),((4.24,2.42,.54),(1.35,.8,5)),((1,2.75,-1.21),(12,.5,.5)),((1,2.8,-1.01),(12,.74,.12)),((2.1,-1.51,-1.14),(3,.6,.66))])
 stage('Boards','d006.jpg','n007.jpg',1.85,[((4.96,.55,-.22),(.27,1.6,2.8)),((2.28,1.65,-1.05),(.97,.66,.82)),((2.64,2.05,-.53),(.75,.81,.42)),((1.8,-1.22,-.23),(1,.24,1.12))])
 camera(cam,0,k)
 return cam
def camera(cam,f,k,mode=0):
 u=steps(f,(0,0),(4,0),(28,.9),(46,1),(64,.94),(75,.68),(95,0))
 if k in _corrections:
  u=filtered(f,(0,0),(4,0),(29,.92),(47,1),(67,.87),(91,0))
 small=k=='pm' 
 if not small:
  eye=V((-.257,.216,.213)).lerp(V((-.147,.489,.141)),u)
  aim=V((.144,.022,.056)).lerp(V((.098,.0,.010)),u)
  lens=33.5-3.1*u
 else:
  eye=V((-.173,.140,.11)).lerp(V((-.164,.324,.068)),u)
  aim=V((.034,0,.019)).lerp(V((.008,0,-.046)),u)
  lens=38-6*u
 if k in _corrections and mode==0:
  lag=sin(pi*f/96)**2
  eye+=lag*V((.003*sin(.137*f),.004*cos(.127*f),.0023*sin(.188*f)))
  aim+=lag*V((.003*sin(.102*f),.002*cos(.111*f),-.006*glide((f-30)/13.)*glide((66-f)/12.)))
 if mode==1:
  eye=V((-.313,-.34,.235)).lerp(V((-.16,-.54,.17)),u)
  aim=V((.117,-.004,.041)).lerp(V((.13,0,.011)),u);lens=36
 if mode==2:eye=V((-.13,.48,.172));aim=V((.128,0,.031-.036*u));lens=32
 if mode==3:eye=V((.39,-.46,.18));aim=V((.10,0,.031-.036*u));lens=32
 if mode==4:eye=V((-.395,.205,.20));aim=V((.24,.049,.075));lens=38
 if mode==5:eye=V((-.22,.295,.125));aim=V((.11,.0,.036));lens=39
 cam.location=eye;cam.rotation_euler=((aim-eye).to_track_quat('-Z','Y').to_matrix()@rot(0,0,.042-.123*u).to_3x3()).to_euler()
 cam.data.lens=lens;cam.data.dof.focus_distance=(aim-eye).length*.95

def motion_cycles(k,frames):
 """Closed 30 Hz display loops. The joint set moves about a shared wrist
 pivot. Rotational lag and counter-sway are drawn from the same phases as
 translation so the native rigid preview matches the skinned output.
 """
 out={}
 mass=.81 if k=='rpk' else 1.
 for clip,n in [('idle',120),('walk',32),('run',22),('switch',26)]:
  keys=[]
  for i in range(n+1):
   t=i/n; a=t*tau
   if clip=='idle':
    # Starting exactly at rest matches the inspection and reload poses.
    inhale=sin(a)+.105*sin(2*a)
    lag=sin(a-.48)+sin(.48)
    p=(.0017*lag,.0022*sin(a)+.00055*sin(2*a),.0045*inhale)
    r=(.0075*lag,.0048*inhale,-.0085*sin(a)-.0011*sin(2*a))
   elif clip in ['walk','run']:
    fast=clip=='run';factor=1.53 if fast else 1.
    # A small left/right height asymmetry and delayed rotation lend the
    # wrist inertia without altering contact, root motion or camera input.
    lag=.36+.22*(1.-mass)
    p=(-.009*fast+.0028*factor*sin(2*a-.39),.0115*factor*sin(a-.49),
       -.012*fast+.0061*factor*(cos(2*a-.3)-.065*cos(4*a+.45)+.14*sin(a)))
    r=(.044*fast+.019*factor*sin(2*a-.59-lag),-.053*fast+.019*factor*sin(a-lag),.024*factor*sin(a-.92-lag))
   else:
    # Broad change gesture, with wrists trailing the arm and a continuous
    # velocity profile through the dip and recovery.
    fall=sin(pi*t-.031*sin(a))**2
    follow=sin(pi*t-.11*sin(pi*t))**2
    lead=sin(pi*t+.095*sin(pi*t))**2
    p=(-.054*fall,.068*lead,-.099*fall)
    r=(.438*follow,-.44*lead,.12*follow-.018*sin(a)*fall)
   pivot=(-.029,.004,-.007)
   w=tr(V(p)*mass)@tr(pivot)@rot(*(mass*v for v in r))@tr(-V(pivot))
   keys.append([M.Identity(4)]+[w@q for q in frames[0][1:]])
  keys[-1]=[m.copy()for m in keys[0]]
  out[clip]=(n/30.,keys)
 return out
