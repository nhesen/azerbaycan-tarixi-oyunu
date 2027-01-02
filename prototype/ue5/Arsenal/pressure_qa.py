"""Measure leather-only deformation in a duplicate pose with the pad channels neutral.
Compare the QAN byte skin, never the displacement of the entire finger.
"""
from pathlib import Path
import os,sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
os.environ['NO_KEYS']='1'
import numpy as np
import contact_qa as qa
import rig

def validate(k):
    sc,arm,objects,bones,keys=rig.setup(k)
    obj=objects[3]
    ids,w,q=qa.weights(obj,bones)
    skin=qa.Skin(qa.points(obj.data),ids,q)
    seq=(qa.C@np.array(rig.grip_frames(k))@qa.Ci).astype('f')
    assert len(bones)==60 and seq.shape==(97,60,4,4)
    assert np.max(abs(seq[0]-seq[-1]))<1e-4 and np.max(abs(seq[0]-qa.C@np.array(keys[0])@qa.Ci))<1e-4
    for side,opened in [('L',19),('R',62)]:
        starts=[]
        for digit in ['Index','Middle','Ring','Little','Thumb']:
            mid,end,fold,pad=[bones.index(digit+'.'+part+'.'+side) for part in ('mid','end','fold','pad')]
            t=seq[:,end]
            start=int(np.nonzero(np.max(abs(t-t[:1]),axis=(1,2))>1.e-4)[0][0])
            starts.append(start)
            diffs=[]
            for frame in [0,opened,96]:
                pose=seq[frame]
                neutral=pose.copy()
                neutral[[fold,pad]]=pose[[mid,end]]
                delta=np.linalg.norm(skin.apply(pose)-skin.apply(neutral),axis=1)*1000.
                diffs.append(float(delta.max()))
            assert abs(diffs[0]-diffs[2])<1e-3 and diffs[0]>.1 and diffs[1]<1e-3, diffs
            print('PRESSURE',k,side,digit,'start',start,'closed/open peak mm',*(round(f,4) for f in diffs[:2]),flush=True)
        assert len(set(starts))>=4,starts
    print('PASS',k,'10 independent tracks, pad deformation, grip seam',flush=True)

if __name__=='__main__':
    for key in ('akm','rpk'):validate(key)
