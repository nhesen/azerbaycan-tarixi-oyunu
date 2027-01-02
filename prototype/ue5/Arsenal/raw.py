"""Prepare licensed source maps as ordinary texture buffers for the atlas renderer."""
import numpy as np,json
from pathlib import Path as P
from PIL import Image
base=P('cache');base.mkdir(exist_ok=True)
for i,key in enumerate(('Metal046B','Metal055A','lacquered_cherry_wood','dark_wood','rosewood_veneer1','Leather026','Leather030','Wood051')):
 def src(k):
  if i in [2,3,4]:return P('external')/key/(['Diffuse','Rough','nor_gl'][k]+'.jpg')
  return P('research/4/materials')/key/(key+'_1K-JPG_'+['Color','Roughness','NormalGL'][k]+'.jpg')
 n=4096 if i in [2,3,4] else 1024
 b=np.empty((n,n,4),'u1')
 for k in range(3):
  im=Image.open(src(k));assert im.size==(n,n)
  if k==0:b[:,:,0]=im.convert('L')
  if k==1:b[:,:,1]=im.convert('L')
  if k==2:b[:,:,2:4]=np.asarray(im.convert('RGB'))[:,:,:2]
 print(i,key,b.reshape(-1,4).mean(axis=0),b.reshape(-1,4).std(axis=0),flush=True)
 b.tofile(base/('mat%d.bin'%i))
