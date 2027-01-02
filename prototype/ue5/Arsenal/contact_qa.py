"""Blender 4.3 contact QA for the two visible props and weighted glove mesh.
OPENBLAS_NUM_THREADS=1 blender -b -t 2 --factory-startup --python-exit-code 1 -P contact_qa.py

Default 97 integer poses and 288 interpolated poses on each of two paths.
Blender uses evaluated mesh vertices. QAN uses signed centimetres, byte
weights and float32 palette interpolation. This measures surface crossings,
not self-intersection, shader deformation or a live Unreal session.
Optional M=akm or rpk, F=0,25,52, INTEGER=1, STEPS=4, ONLY=blender or qan,
TAKE=reload or grip, MAX_HITS=30, DIST=0,25,52 and HIGH=1. With STEPS>1 each requested frame also starts a gap.
"""
import os, sys, time
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Matrix
import numpy as np
import rig

UNIT=np.array([100.,-100.,100.],np.float32)
C=np.diag([100.,-100.,100.,1.])
Ci=np.linalg.inv(C)
STEPS=1 if os.getenv('INTEGER') else int(os.getenv('STEPS','4'))
LIMIT=int(os.getenv('MAX_HITS','30'))
TAKE=os.getenv('TAKE','reload').lower()
DIST={float(x) for x in os.getenv('DIST','0,25,52').split(',') if x}
if TAKE not in ('reload','grip'):raise ValueError('TAKE=reload or grip')
ONLY=os.getenv('ONLY','both').lower()
if ONLY not in ('blender','qan','both') or STEPS<1:
    raise ValueError('ONLY=blender, qan or both. STEPS must be positive.')

def points(me):
    xyz=np.empty((len(me.vertices),3),'f')
    me.vertices.foreach_get('co',xyz.ravel())
    return xyz

def triangles(me):
    me.calc_loop_triangles()
    tri=np.empty((len(me.loop_triangles),3),'i')
    me.loop_triangles.foreach_get('vertices',tri.ravel())
    return tri

def tree(pts,tri):
    return BVHTree.FromPolygons(pts.tolist(),tri.tolist(),all_triangles=True)

def weights(hand,bones):
    count=len(hand.data.vertices)
    ids=np.zeros((count,4),np.int32)
    weights=np.zeros((count,4),np.float64)
    lookup={g.index:bones.index(g.name) for g in hand.vertex_groups if g.name in bones}
    for i,v in enumerate(hand.data.vertices):
        inf=sorted(((lookup[g.group],g.weight) for g in v.groups if g.weight>0 and g.group in lookup),
                   key=lambda item:-item[1])[:4]
        if not inf:raise ValueError(f'Vertex {i} has no positive influences')
        for j,(bone,w) in enumerate(inf):
            ids[i,j]=bone
            weights[i,j]=w
    total=weights.sum(axis=1,keepdims=True)
    if not np.isfinite(total).all() or not 1<=len(bones)<=64:
        raise ValueError('Invalid rig or weights')
    weights/=total
    quant=np.rint(weights*255).astype(np.int32)
    quant[:,0]+=255-quant.sum(axis=1)
    if quant.min()<0 or quant.max()>255:raise ValueError('Invalid packed weights')
    return ids,weights,quant.astype(np.uint8)

class Skin:
    """One palette entry per distinct combination of influences."""
    def __init__(self,xyz,ids,w):
        self.co=xyz*UNIT
        rows,inv=np.unique(np.column_stack([ids,w]),axis=0,return_inverse=True)
        self.bones=rows[:,:4].astype(np.int32)
        self.w=rows[:,4:].astype('f')
        if w.dtype==np.uint8:self.w*=np.float32(1./255.)
        self.entries=inv.ravel()
        self.width=int((self.w>0).any(axis=0).nonzero()[0][-1])+1

    def apply(self,pose):
        mats=pose[self.bones[:,0],:3,:]*self.w[:,0,None,None]
        for j in range(1,self.width):
            mats+=pose[self.bones[:,j],:3,:]*self.w[:,j,None,None]
        m=mats[self.entries]
        xyz=np.einsum('ijk,ik->ij',m[:,:,:3],self.co)+m[:,:,3]
        return xyz/UNIT

class Prop:
    def __init__(self,ob):
        self.name=ob.name
        p=points(ob.data)
        self.faces=triangles(ob.data)
        self.bvh=tree(p,self.faces)
        self.lo=p.min(axis=0)-2.e-6
        self.hi=p.max(axis=0)+2.e-6

    def candidates(self,xyz,faces):
        # Reject only triangles wholly outside at least one bounding plane.
        code=np.zeros(len(xyz),np.uint8)
        for i in range(3):
            code|=(xyz[:,i]<self.lo[i]).astype(np.uint8)<<(i*2)
            code|=(xyz[:,i]>self.hi[i]).astype(np.uint8)<<(i*2+1)
        a,b,c=faces.T
        return np.flatnonzero((code[a]&code[b]&code[c])==0)

    def overlap(self,xyz,faces):
        selected=self.candidates(xyz,faces)
        if not len(selected):return []
        sub=faces[selected]
        used=np.zeros(len(xyz),bool)
        used[sub]=True
        indices=np.cumsum(used,dtype=np.int32)-1
        moving=tree(xyz[used],indices[sub])
        return [(p,int(selected[q]))for p,q in self.bvh.overlap(moving)]

def contact(k,frame,source,prop,xyz,ids,bones):
    near=np.flatnonzero(((xyz>=prop.lo-.0025)&(xyz<=prop.hi+.0025)).all(axis=1))
    closest={}
    for i in near:
        distance=prop.bvh.find_nearest(tuple(xyz[i]),.0025)[3]
        if distance is None:continue
        bone=bones[ids[i,0]]
        if bone not in closest or distance<closest[bone][0]:
            closest[bone]=(distance,i)
    detail=' '.join(f'{n}={d*1000:.4f}mm@{i}' for n,(d,i) in sorted(closest.items()))
    print('NEAR',k,source,frame,prop.name,detail or 'none within 2.5mm',flush=True)
    return bool(closest)

def grip_action(arm,bones,keys):
    # Match the Blender exporter in memory. No edits to the rig source,
    # no persistent action, no file saves or key changes in the reload.
    action=bpy.data.actions.new('QA_grip')
    arm.animation_data.action=action
    for i,name in enumerate(bones[1:],1):
        p=arm.pose.bones[name]
        p.rotation_mode='QUATERNION'
        for f,frame in enumerate(keys):
            loc,q,sca=rig.local_channels(p,Matrix(frame[i]))
            if f and p.rotation_quaternion.dot(q)<0:q.negate()
            p.location=loc
            p.rotation_quaternion=q
            p.scale=sca
            for ch in ('location','rotation_quaternion','scale'):
                p.keyframe_insert(data_path=ch,frame=f,group=name)
    for curve in action.fcurves:
        for p in curve.keyframe_points:p.interpolation='LINEAR'
    bpy.context.view_layer.update()

def check(k):
    start=time.monotonic()
    sc,arm,objects,bones,keys=rig.setup(k)
    print('TAKE',k,TAKE,flush=True)
    if TAKE=='grip':
        keys=rig.grip_frames(k)
        if ONLY!='qan':grip_action(arm,bones,keys)
    hand=objects[3]
    xyz=points(hand.data)
    faces=triangles(hand.data)
    ids,full,quant=weights(hand,bones)
    exact=Skin(xyz,ids,full)
    packed=Skin(xyz,ids,quant)
    props=[Prop(ob) for ob in objects[:2]]
    frames=np.asarray(keys)
    if frames.shape!=(97,len(bones),4,4) or not np.isfinite(frames).all():
        raise ValueError('Expected 97 finite matrix frames')
    if not np.allclose(frames[0],frames[-1],atol=2.e-6):
        raise ValueError(TAKE+' seam')
    if not np.allclose(np.linalg.det(frames[:,2,:3,:3]),1.,atol=2e-6) or (
            np.abs(np.linalg.det(frames[:,3,:3,:3]))>1.e-9).any():
        raise ValueError('Unexpected visible/hidden prop transforms')
    palettes=(C@frames@Ci).astype('f')
    print('SKIN',k,'bones',len(bones),'vertices',len(xyz),'influences',
          np.bincount((full>0).sum(axis=1),minlength=5).tolist(),
          'max weight delta',float(abs(full-quant/255.).max()),flush=True)
    counts={'blender':0,'qan':0}
    crossing=set()
    reported=0
    missing=[]
    peak=(0.,0.,0)
    maxdev=(0.,0.,0)
    def inspect(t,source,world,mats):
        nonlocal reported
        counts[source]+=1
        if world.shape!=xyz.shape or not np.isfinite(world).all():raise ValueError('Bad skinning result')
        for j,prop in enumerate(props,1):
            inv=np.linalg.inv(mats[j])
            v=world@inv[:3,:3].T+inv[:3,3]
            if t in DIST:
                close=contact(k,t,source,prop,v,ids,bones)
                if not close and (j==1 or (TAKE=='reload' and t in (25,52))):missing.append((t,source,prop.name))
            hits=prop.overlap(v,faces)
            if not hits:continue
            crossing.add((source,t,prop.name))
            if reported<LIMIT:
                p,q=hits[0]
                corners=faces[q]
                refs=sorted({bones[i] for row in corners for i,w in zip(ids[row],full[row]) if w>0})
                print('CROSS',k,source,t,prop.name,'prop_tri',p,'glove_tri',q,
                      'vertex_ids',corners.tolist(),'bones',refs,'glove_triangles',
                      len({t for _,t in hits}),'centroid_local_mm',np.round(v[corners].mean(0)*1000,3).tolist(),flush=True)
                reported+=1
    def error(old,a,b,t):
        diff=np.linalg.norm(a-b,axis=1)
        i=int(np.argmax(diff))
        return max(old,(float(diff[i])*1000,t,i))
    startframes=range(97) if not os.getenv('F') else sorted({int(x)for x in os.environ['F'].split(',')})
    for f in startframes:
        if not 0<=f<=96:raise ValueError('Frame outside 0..96')
        if os.getenv('QUICK') and 26<=f<74:continue
        for step in range(STEPS if f<96 else 1):
            a=step/STEPS
            t=f+a
            if ONLY!='qan':
                sc.frame_set(f,subframe=a)
                deps=bpy.context.evaluated_depsgraph_get()
                ev=hand.evaluated_get(deps)
                posed=points(ev.data)
                m=[None]+[np.asarray(arm.pose.bones[n].matrix) for n in bones[1:3]]
                inspect(t,'blender',posed,m)
            if ONLY!='blender':
                pal=palettes[f] if not step else palettes[f]+(palettes[f+1]-palettes[f])*np.float32(a)
                world=packed.apply(pal)
                inspect(t,'qan',world,Ci@pal@C)
                if not step:
                    peak=error(peak,world,exact.apply(pal),t)
                    if ONLY!='qan':maxdev=error(maxdev,world,posed,t)
    print('RESULT',k,counts,'crossing pose-object pairs',len(crossing),'missing',missing,
          'elapsed',round(time.monotonic()-start,2),flush=True)
    if ONLY!='blender':
        print('MAX integer displacement (mm,frame,vertex) quantization',peak,
              'QAN vs Blender',maxdev if ONLY=='both' else 'not sampled',flush=True)
    loops=rig.motion_cycles(k,keys) if TAKE=='reload' else {}
    for label,(seconds,loop) in loops.items():
        a=np.asarray(loop)
        if not np.allclose(a[0],a[-1],atol=2.e-6) or not np.isfinite(a).all():
            raise ValueError(label+' invalid or open loop')
        delta=a[:,1]@np.linalg.inv(frames[0,1])
        residual=np.max(abs(delta[:,None]@frames[0,1:]-a[:,1:]))
        print('Loop',k,label,len(loop),seconds,'shared transform residual',residual,flush=True)
    return len(crossing)+len(missing)

if __name__=='__main__':
    failures=sum(check(k) for k in os.getenv('M','akm,rpk').split(','))
    if failures:raise AssertionError(f'{failures} contact checks failed')
