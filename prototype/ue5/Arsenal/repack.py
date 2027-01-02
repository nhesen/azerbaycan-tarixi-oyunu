"""Pin GLB material bytes to the exact maps sampled by the game."""
import io,struct,json,hashlib
from pathlib import Path
from PIL import Image
out=Path('animated')
def run(path):
 b=path.read_bytes()
 assert b[:4]==b'glTF'
 n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);binary=memoryview(b)[28+n:]
 data=bytearray();updates={}
 for im in j['images']:
  name=im['name']
  if name.startswith('a5_'):
   file=Path('game/Tools/SourceArt')/(name+('.jpg' if name.endswith('_base') else '.png'))
   buf=file.read_bytes()
   target=1024 if any(s in name for s in ('hide','cloth','suede')) else 2048
   assert Image.open(io.BytesIO(buf)).size==(target,target)
   updates[im['bufferView']]=buf
   im['mimeType']='image/jpeg' if name.endswith('_base') else 'image/png'
 for i,v in enumerate(j['bufferViews']):
  p=v.get('byteOffset',0);d=updates.get(i,binary[p:p+v['byteLength']])
  v['byteOffset']=len(data);v['byteLength']=len(d)
  data+=d;data+=b'\0'*(-len(d)%4)
 j['buffers'][0]['byteLength']=len(data)
 assert len(updates) in (3,12)
 meta=json.dumps(j,separators=(',',':')).encode();meta+=b' '*(-len(meta)%4)
 new=struct.pack('<4sIII4s',b'glTF',2,len(meta)+28+len(data),len(meta),b'JSON')+meta+struct.pack('<I4s',len(data),b'BIN\0')+data
 if b!=new:path.write_bytes(new)
 print('GLB',path,len(b),'->',len(new),flush=True)
if __name__=='__main__':
 import sys
 paths=list(map(Path,sys.argv[1:])) or [*out.glob('GLB/*.glb'),*out.glob('Static/*.glb')]
 for p in sorted(paths):run(p)

