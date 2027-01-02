# Called with CPython from Blender. xatlas 0.0.11. UV set shared across the shell and its loose magazine.
import numpy as np, xatlas, sys
from pathlib import Path
base=Path(sys.argv[1])
atlas=xatlas.Atlas()
parts=[]
for p in ('Housing','Magazine_A'):
 d=np.load(base/(p+'.npz'))
 co,tri=d['co'],d['tri']
 parts.append((p,co,tri))
 atlas.add_mesh(co*100.,tri)
pack=xatlas.PackOptions()
pack.padding=5;pack.resolution=4096;pack.bilinear=True;pack.blockAlign=True
charts=xatlas.ChartOptions();charts.max_iterations=1;charts.max_cost=3.6
atlas.generate(chart_options=charts,pack_options=pack)
assert atlas.atlas_count==1
for i,(p,co,tri) in enumerate(parts):
 ids,t,uv=atlas[i]
 assert np.all(ids[t]==tri)
 v=uv[t];assert np.isfinite(v).all()
 assert not (abs(np.linalg.det(v[:,1:]-v[:,0:1]))<1e-12).any()
 print(p,"unmapped",int((abs(np.linalg.det(v[:,1:]-v[:,0:1]))<1e-12).sum()),flush=True)
 np.save(base/(p+'.uv.npy'),v)
print('UV',atlas.width,atlas.height,atlas.chart_count,atlas.utilization,flush=True)

