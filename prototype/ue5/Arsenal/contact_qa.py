"""Run in the same directory as rig.py. Blender 4.3.2, no third party add-ons.
blender --background --factory-startup --python-exit-code 1 -P contact_qa.py
"""
import sys, os, bpy
from pathlib import Path
from mathutils.bvhtree import BVHTree
sys.path.insert(0,str(Path(__file__).resolve().parent))
import rig
import numpy as np

def mesh(ob):
    m=ob.data
    m.calc_loop_triangles()
    return [p.co.copy()for p in m.vertices],[t.vertices[:]for t in m.loop_triangles]

def surfaces(points,triangles):
    return BVHTree.FromPolygons(points,triangles,all_triangles=True)

def check(k):
    scene,arm,objects,bones,keys=rig.setup(k)
    pts,tris=mesh(objects[3])
    ids=[bones.index(objects[3].vertex_groups[p.groups[0].group].name)for p in objects[3].data.vertices]
    props=[surfaces(*mesh(ob))for ob in objects[:2]]
    hits=[]
    for frame,mats in enumerate(keys):
        for part,index in enumerate([1,2 if frame<=46 else 3]):
            local=[mats[index].inverted()@mat for mat in mats]
            v=[local[g]@p for g,p in zip(ids,pts)]
            hand=surfaces(v,tris)
            touched={h for _,h in props[part].overlap(hand)}
            if touched:hits.append((frame,part,len(touched)))
            if frame in (0,23):
                for side in ['R','L']:
                    if (side=='R' and part) or (side=='L' and part!=int(frame==23)):continue
                    near=[props[part].find_nearest(q,.0025)[3] for q,g in zip(v,ids)if (g==5)==(side=='R')]
                    near=[a for a in near if a is not None]
                    print('Surface distance',k,frame,side,len(near),'vertices within 2.5mm, nearest mm',round(min(near)*1000,4) if near else 'n/a',flush=True)
                    assert near
        if os.getenv('QUICK') and frame>=23:break
    print('Triangle overlaps',k,frame+1,len(hits),hits[:5],flush=True)
    assert not hits
    for label,(seconds,loop) in rig.motion_cycles(k,keys).items():
        assert np.allclose(loop[0],loop[-1]) and np.isfinite(np.asarray(loop)).all()
        print('Loop',k,label,len(loop),seconds,flush=True)
for k in ['akm','rpk']:check(k)

