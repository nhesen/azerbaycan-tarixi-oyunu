"""Local contact QA. blender -b -t 2 --factory-startup --python-exit-code 1 -P contact_qa.py
Checks surface crossings between gloves and the two visible prop meshes.
The rigid inspection cycles use the first pose plus a shared transform.
Set STEPS=4 for quarter-frame interpolation, EXACT=1 to skip pose reuse,
HIGH=1 for the sculpt. This measures external contact, not self-intersection.
"""
import os,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from mathutils.bvhtree import BVHTree
import rig
import numpy as np

def mesh(ob):
    m=ob.data
    m.calc_loop_triangles()
    pts=np.empty((len(m.vertices),3),'f')
    tris=np.empty((len(m.loop_triangles),3),'i')
    m.vertices.foreach_get('co',pts.ravel())
    m.loop_triangles.foreach_get('vertices',tris.ravel())
    return pts.astype('f8'),tris

def split_gloves(ob,bones):
    pts,tris=mesh(ob)
    groups=np.array([bones.index(ob.vertex_groups[p.groups[0].group].name) for p in ob.data.vertices])
    assert (groups[tris]==groups[tris[:,0:1]]).all(), 'cross-bone triangles require skinning'
    for j in sorted(set(groups)):
        faces=tris[groups[tris[:,0]]==j]
        ids,ix=np.unique(faces.ravel(),return_inverse=True)
        yield int(j),pts[ids],ix.reshape(-1,3).tolist()

def bvh(pts,faces):
    return BVHTree.FromPolygons(pts.tolist(),faces,all_triangles=True)

def check(k):
    sc,arm,obs,bones,keys=rig.setup(k)
    props=[]
    for ob in obs[:2]:
        pts,tris=mesh(ob)
        props.append((bvh(pts,tris.tolist()),pts.min(axis=0),pts.max(axis=0)))
    split=list(split_gloves(obs[3],bones))
    hits=[]
    cache={}
    checks=0
    missing=[]
    def inspect(frame,mats,source):
        nonlocal checks
        checks+=1
        for ix,(tree,low,high) in enumerate(props):
            current=np.linalg.inv(mats[ix+1])@mats
            for j,pt,tri in split:
                m=current[j]
                dist=frame in (0,25,52) and ix==int(frame>0 and j!=5)
                key=(ix,j,m.tobytes() if os.getenv("EXACT") else np.rint(m*1.e6).astype('i').tobytes())
                if dist or key not in cache:
                    v=pt@m[:3,:3].T+m[:3,3]
                    if (v.max(axis=0)<low).any() or (v.min(axis=0)>high).any():
                        cache[key]=0
                    else:
                        touch=tree.overlap(bvh(v,tri))
                        cache[key]=len({pair[1]for pair in touch})
                    if dist:
                        near=[tree.find_nearest(tuple(q),.0025)[3]for q in v]
                        near=[a for a in near if a is not None]
                        if not near:missing.append((frame,ix,j))
                        print('distance',k,frame,ix,j,len(near),'near (<2.5mm), closest mm',round(min(near)*1000,4)if near else '-',flush=True)
                if cache[key]:
                    hits.append((source,frame,ix,j,cache[key]))
                    if len(hits)<30:print('CROSS',k,*hits[-1],flush=True)
    frames=np.asarray(keys)
    # Mirror the signed centimetre conversion and 32-bit QAN layout.
    axis=np.diag([100.,-100.,100.,1.])
    inverse=np.linalg.inv(axis)
    packed=(axis@frames@inverse).astype('<f4')
    # A single identical display copy stays visible throughout the action.
    assert np.allclose(np.linalg.det(frames[:,2,:3,:3]),1.,atol=2e-6)
    assert (np.abs(np.linalg.det(frames[:,3,:3,:3]))<1.e-9).all()
    assert np.allclose(frames[0],frames[-1],atol=2.e-6)
    for f,m in enumerate(frames):
        if os.getenv('QUICK') and 26<=f<74:continue
        inspect(f,m,'integer')
        if f<96 and not os.getenv('INTEGER'):
            count=int(os.getenv('STEPS','2'))
            for step in range(1,count):
                fraction=step/count
                # Blender evaluates quaternion and position curves independently.
                sc.frame_set(f,subframe=fraction)
                interp=np.asarray([arm.pose.bones[n].matrix.copy() for n in bones])
                inspect(f+fraction,interp,'blender')
                # QalaMesh::blend interpolates affine matrices element by element.
                state=packed[f]+(packed[f+1]-packed[f])*np.float32(fraction)
                inspect(f+fraction,inverse@state@axis,'game')
    print('Triangle overlaps',k,'evaluations',checks,'crossing groups',len(hits),'cache keys',len(cache),flush=True)
    for label,(seconds,loop) in rig.motion_cycles(k,keys).items():
        a=np.asarray(loop)
        assert np.array_equal(a[0],a[-1]) and np.isfinite(a).all()
        delta=a[:,1]@np.linalg.inv(frames[0,1])
        error=np.max(abs(delta[:,None]@frames[0,1:]-a[:,1:]))
        assert error<1.e-6
        print('Loop',k,label,len(loop),seconds,'shared transform residual',error,flush=True)
    if missing:print('Missing contact',k,missing,flush=True)
    return len(hits)+len(missing)

if __name__=='__main__':
    failures=sum(check(k) for k in os.getenv('M','akm,rpk').split(','))
    if failures:raise AssertionError(f'{failures} contact checks failed')
