import bpy,bmesh
from mathutils.bvhtree import BVHTree
from mathutils import Vector,Matrix
for o in bpy.context.scene.objects:
 me=o.data
 assert o.matrix_world==Matrix.Identity(4)
 if o.name.endswith('_MAG'):assert o.parent.name+'_MAG'==o.name
 else:assert not o.parent and len(o.children)==1
 bm=bmesh.new();bm.from_mesh(me)
 assert all(e.is_manifold for e in bm.edges)
 assert not any(f.calc_area()==0 for f in bm.faces)
 print(o.name,len(me.loop_triangles))
 T=BVHTree.FromBMesh(bm,epsilon=.00019)
 d={}
 def find(i):
  if i not in d:d[i]=i
  while d[i]!=i:d[i]=d[d[i]];i=d[i]
  return i
 def union(i,j):
  a=find(i);b=find(j)
  if a!=b:d[b]=a
 for e in bm.edges:union(e.link_faces[0].index,e.link_faces[1].index)
 for i,j in T.overlap(T):union(i,j)
 groups={}
 for f in bm.faces:groups.setdefault(find(f.index),set()).update(f.verts)
 groups=sorted(groups.values(),key=len,reverse=True)
 print('groups',len(groups))
 assert len(groups)==1, o.name
 for gp in groups[1:10]:
  c=sum((v.co for v in gp),Vector())*1000/len(gp)
  print(' extra:',len(gp),'verts',tuple(round(x,1) for x in c))
 bm.free()
