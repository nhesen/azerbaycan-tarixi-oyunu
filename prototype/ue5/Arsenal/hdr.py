import bpy,numpy as np,zlib,struct
from pathlib import Path
p=Path(bpy.utils.system_resource('DATAFILES',path='studiolights/world'))/'courtyard.exr'
im=bpy.data.images.load(str(p));w,h=im.size
b=np.empty(w*h*4,'f');im.pixels.foreach_get(b)
c=b.reshape(h,w,4).copy();c[:,:,:3]=np.minimum(c[:,:,:3],14)
Path('studio.bin').write_bytes(struct.pack('<II',w,h)+c.astype('f2').tobytes())
print(w,h,np.mean(c,axis=(0,1)))
