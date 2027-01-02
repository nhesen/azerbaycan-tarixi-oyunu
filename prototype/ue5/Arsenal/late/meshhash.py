from pathlib import Path
import bpy,hashlib,json
import numpy as np
data={}
for o in bpy.context.scene.objects:
 m=o.data
 uv=m.uv_layers[0]
 h=hashlib.sha256()
 for obj,name,w,typ in [(m.vertices,'co',3,'f'),(m.loops,'vertex_index',1,'i'),(m.polygons,'loop_total',1,'i'),(m.polygons,'material_index',1,'i'),(uv.data,'uv',2,'f')]:
  a=np.empty(w*len(obj),dtype=typ);obj.foreach_get(name,a)
  if typ=='f':assert np.isfinite(a).all()
  h.update(a.tobytes())
 data[o.name]=h.hexdigest()
assert data==json.loads(Path(__file__).with_name('reference.json').read_text())
print('PASS',len(data),'meshes')
