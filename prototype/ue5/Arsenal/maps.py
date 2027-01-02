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
  f='a4_'+key+'_'+s
  if key!='hide':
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
a=np.fromfile('cache/mat5.bin','u1').reshape(1024,1024,4).astype('f')
b=np.fromfile('cache/mat6.bin','u1').reshape(1024,1024,4).astype('f')
h=np.empty((1024,1024,9),'u1')
h[:,:,:3]=np.clip((105+(a[:,:,0]-25)*2.4+(b[:,:,0]-44)*1.3)[:,:,None]*[1,.865,.776],0,255)
h[:,:,3:5]=np.clip(128+(a[:,:,2:4]-128)*1.11+(b[:,:,2:4]-128)*.41,0,255)
h[:,:,5]=np.sqrt(np.clip(127**2-np.sum((h[:,:,3:5].astype('f')-128)**2,axis=2),0,None))+128
h[:,:,6]=np.clip(251+(a[:,:,0]-25)*2.6,165,255)
h[:,:,7]=np.clip(124+.65*(b[:,:,1]-120)+.66*(a[:,:,1]-95),68,194)
h[:,:,8]=0
output('hide',h)
matfile.write_text(json.dumps(rows,indent=2)+'\n')
