"""From v6: OPENBLAS_NUM_THREADS=1 blender -t 2 -b --factory-startup --python-exit-code 1 -P qa6/digits.py
Env M=akm,rpk TAKE=grip,reload STEPS=1 ONLY=qan (or blender) F=0,25,52.
Tests every pair of fingers on each hand, including seam/patch geometry.
The first 0.5 of four artist-defined centreline segments is tagged as the
embedded socket region only when both triangle centroids lie inside it.
"""
import os,sys,itertools,collections
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
takes=os.environ.pop('TAKE','grip,reload').split(',')
os.environ.setdefault('ONLY','qan')
os.environ.setdefault('STEPS','1')
if os.environ['ONLY']=='qan':os.environ['NO_KEYS']='1'
import contact_qa as qa
import rig,numpy as np,bpy
from hands6 import parameter
from mathutils import Vector
digits=['Index','Middle','Ring','Little','Thumb']

def group(ob,xyz,faces,info):
    side,j,lo,hi,path,_=info
    name=digits[j]+('.L' if side==4 else '.R')
    tri=faces[(faces[:,0]>=lo)&(faces[:,0]<hi)]-lo
    assert tri.min()>=0 and tri.max()<hi-lo
    t=parameter(xyz[lo:hi],path)[0]
    # First connected closed component is the finger shell, before piping.
    shell=np.zeros(hi-lo,bool);shell[0]=True
    while True:
        size=shell.sum();shell[tri[shell[tri].any(axis=1)]]=True
        if size==shell.sum():break
    return name,lo,hi,tri,t[tri].mean(axis=1),shell

def depth(aa,bb,faces):
    # Sample corners and centroids of the crossing triangles against the
    # opposite closed leather shell. Seams are tested, never used as a solid.
    xyz=aa[1];tri=aa[4][np.unique(faces)]
    shell=qa.tree(bb[1],bb[4][bb[6][bb[4][:,0]]])
    ids=np.unique(tri.ravel())
    samples=np.concatenate([xyz[ids],xyz[tri].mean(axis=1)])
    worst=0;index=0
    for i,x in enumerate(samples):
        q,n,_,d=shell.find_nearest(tuple(x))
        if d>worst and (Vector(x)-q).dot(n)<0:
            worst=d
            index=int(aa[7]+(ids[i]if i<len(ids)else tri[i-len(ids),0]))
    return round(worst*1000.,3),index

def report(k,label,parts,frames,xyz):
    rows={}
    for f,coords in frames:
        cache={}
        for name,lo,hi,tri,t,shell in parts:
            p=coords[lo:hi]
            cache[name]=(qa.tree(p,tri),p,p.min(0),p.max(0),tri,t,shell,lo)
        for left,right in itertools.combinations(cache,2):
            if left[-1]!=right[-1]:continue
            a,b=cache[left],cache[right]
            if (a[2]>b[3]).any() or (b[2]>a[3]).any():continue
            hits=a[0].overlap(b[0])
            if not hits:continue
            u,v=np.asarray(hits).T
            ta,tb=a[5][u],b[5][v]
            outer=np.maximum(ta,tb)>.5
            solid=a[6][a[4][u,0]]&b[6][b[4][v,0]]
            rec=rows.setdefault((left,right),[[],[],[],0,None,0,(0.,0.,0)])
            rec[0].append(f)
            rec[5]=max(rec[5],float(max(ta.max(),tb.max())))
            if not outer.any():continue
            rec[1].append(f)
            if (outer&solid).any():rec[2].append(f)
            if os.getenv("DEPTH"):
                distance,vertex=max(depth(a,b,u[outer]),depth(b,a,v[outer]))
                rec[6]=max(rec[6],(distance,f,vertex))
            if outer.sum()>rec[3]:
                rec[3]=int(outer.sum())
                ix=np.argmax((ta+tb)*outer)
                rec[4]=(f,(a[7]+a[4][u[ix]]).tolist(),(b[7]+b[4][v[ix]]).tolist(),round(float(ta[ix]),2),round(float(tb[ix]),2))
    print(k,label,qa.ONLY,'pairs with intersections',len(rows),flush=True)
    for pair,(all_hits,outer,main,peak,example,reach,maxdepth) in rows.items():
        print(k,label,*pair,'any',len(all_hits),'outside_socket',len(outer),'shell-shell',len(main),
              'peak_pairs',peak,'reach',round(reach,2),'example',example,'depth_mm_frame_id',maxdepth if os.getenv('DEPTH') else 'not measured',flush=True)

def run(k):
    info=[]
    create=rig.create
    def capture(*args,**kw):
        result=create(*args,**kw);info.extend(args[-1]);return result
    rig.create=capture
    try:sc,arm,obs,bones,anim=rig.setup(k)
    finally:rig.create=create
    hand=obs[3]
    xyz,tri=qa.points(hand.data),qa.triangles(hand.data)
    ids,full,byte=qa.weights(hand,bones)
    sk=qa.Skin(xyz,ids,byte)
    parts=[group(hand,xyz,tri,segment)for segment in info]
    assert len(parts)==10
    old=arm.animation_data.action
    for label in takes:
        track=anim if label=='reload' else rig.grip_frames(k)
        if qa.ONLY=='blender':
            if label=='grip':qa.grip_action(arm,bones,track)
            else:arm.animation_data.action=old
        def samples():
            pal=(qa.C@np.asarray(track)@qa.Ci).astype('f')
            for f in (range(97) if not os.getenv('F') else map(int,os.environ['F'].split(','))):
                for j in range(qa.STEPS if f<96 else 1):
                    a=j/qa.STEPS
                    if qa.ONLY=='blender':
                        sc.frame_set(f,subframe=a)
                        p=qa.points(hand.evaluated_get(bpy.context.evaluated_depsgraph_get()).data)
                    else:p=sk.apply(pal[f] if not j else pal[f]+(pal[f+1]-pal[f])*a)
                    yield f+a,p
        report(k,label,parts,samples(),xyz)
if __name__=='__main__':
    for k in os.getenv('M','akm,rpk').split(','):run(k)
