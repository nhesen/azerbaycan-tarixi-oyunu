"""Create native master atlases and mip-aware runtime textures from our surface bake."""
import numpy as np,json,sys
from pathlib import Path as P
from PIL import Image
d=P('game/Tools/SourceArt');m=P('Masters');m.mkdir(exist_ok=True)
matfile=d/'materials.json'
rows=json.loads(matfile.read_bytes())[:66];assert len(rows)==66
def output(key,data):
 row=dict(r=1.,m=1.,normal_scale=1.)
 for idx,s in enumerate(('base','normal','orm')):
  img=Image.fromarray(np.ascontiguousarray(data[:,:,idx*3:idx*3+3]))
  f='a5_'+key+'_'+s
  if key in ('akm','rpk'):
   img.save(m/(f+'.png'),compress_level=2)
   img=img.resize((2048,2048),Image.Resampling.LANCZOS)
  if s=='base':
   row[s]=f+'.jpg';img.save(d/row[s],quality=95,subsampling=0)
  else:
   row[s]=f+'.png';img.save(d/row[s],compress_level=4)
 rows.append(row);print(key,row,flush=True)
for key in ['akm','rpk']:
 src=P('cache/'+key+'/atlas.bin')
 if not src.exists():break
 b=np.memmap(src,dtype='u1',mode='r',shape=(4096,4096,10))
 print(key,int((b[:,:,9]==1).sum()),flush=True)
 output(key,b)
if len(rows)!=68:sys.exit(0)
from tactile import gloves
for key,data in gloves():output(key,data)
assert len(rows)==71
matfile.write_text(json.dumps(rows,indent=2)+'\n')
