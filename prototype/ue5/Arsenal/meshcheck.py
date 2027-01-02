import sys,os
sys.dont_write_bytecode=True
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
os.environ["NO_KEYS"]="1"
import bpy,bmesh,numpy as np
from pathlib import Path
import rig,prep,finish
for k in ['akm','rpk']:
 s,arm,objects,bones,keys=rig.setup(k)
 obj=objects[3];m=obj.data
 assert len(bones)==60 and bones[:11]==['Root','Weapon','Old','New','Palm.L','Grip.R','Finger_0.L','Finger_1.L','Finger_2.L','Finger_3.L','Thumb.L']
 m.calc_loop_triangles()
 print(k,'vertices',len(m.vertices),'tris',len(m.loop_triangles),'raw min area',min(t.area for t in m.loop_triangles),flush=True)
 tri=prep.tri(obj)
 bm=bmesh.new();bm.from_mesh(m);assert all(e.is_manifold for e in bm.edges);assert all(v.is_manifold for v in bm.verts)
 print(k,'triangulated min area',min(f.calc_area() for f in bm.faces),'non-positive',sum(f.calc_area()<=0 for f in bm.faces),'nonmanifold edges',sum(not e.is_manifold for e in bm.edges),flush=True)
 assert all(f.calc_area()>0 for f in bm.faces)
 bm.free()
 finish.prep(obj);m.calc_tangents()
 A=prep.arr(m.uv_layers.active.data,'uv',2).astype('f8').reshape(-1,3,2)
 d=A[:,1]-A[:,0];q=A[:,2]-A[:,0]
 u=np.abs(d[:,0]*q[:,1]-d[:,1]*q[:,0])
 print(k,'UV min area',u.min()/2,'zero UV',sum(u==0),'invalid tangent',sum(~np.isfinite(prep.arr(m.loops,'tangent')).all(1)),'zero tangent length',sum(np.linalg.norm(prep.arr(m.loops,'tangent'),axis=1)<1e-6),flush=True)
