"""Lossless build input for the three large environments. Works offline in Python 3 and UE Python."""
from pathlib import Path
import hashlib, json, os, tempfile, zlib

ROOT=Path(__file__).resolve().parents[1]
ARCH=ROOT/'Tools'/'Worlds'
DEST=ROOT/'Content'/'Scene'
NAMES=('lane','quarter','yard')
def digest(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''): h.update(chunk)
    return h.hexdigest()

def pack(folder):
    folder=Path(folder)
    ARCH.mkdir(exist_ok=True)
    records={}
    for key in NAMES:
        src=folder/(key+'.qgm')
        compressed=zlib.compress(src.read_bytes(),6)
        blocks=[]
        size=3000000
        for i in range(0,len(compressed),size):
            target=ARCH/(key+'.%03d'%(i//size))
            target.write_bytes(compressed[i:i+size])
            blocks.append(digest(target))
        records[key]={'blocks':blocks,'bytes':src.stat().st_size,'sha256':digest(src)}
    (ARCH/'index.json').write_text(json.dumps(records,indent=2)+'\n',encoding='ascii')
def restore():
    records=json.loads((ARCH/'index.json').read_text(encoding='ascii'))
    if set(records)!=set(NAMES): raise ValueError("Unexpected scene list")
    DEST.mkdir(parents=True,exist_ok=True)
    for key in NAMES:
        info=records[key]
        dest=DEST/(key+'.qgm')
        if dest.exists():
            if digest(dest)==info['sha256']:continue
            raise ValueError('Scene differs. Preserve your changes and move the old file before retrying: '+str(dest))
        if not 0<info['bytes']<=180000000:raise ValueError('Invalid scene size')
        obj=zlib.decompressobj()
        with tempfile.NamedTemporaryFile(dir=DEST,delete=False,suffix='.tmp') as tmp:
            path=Path(tmp.name)
        try:
            with path.open('wb') as f:
                for i,h in enumerate(info['blocks']):
                    part=ARCH/(key+'.%03d'%i)
                    data=part.read_bytes()
                    if hashlib.sha256(data).hexdigest()!=h:raise ValueError('Incomplete scene block '+str(part))
                    raw=obj.decompress(data,info['bytes']-f.tell()+1)
                    f.write(raw)
                    if f.tell()>info['bytes'] or obj.unused_data or obj.unconsumed_tail:raise ValueError('Corrupt scene '+key)
                if not obj.eof or f.tell()!=info['bytes']:raise ValueError('Truncated scene '+key)
            if digest(path)!=info['sha256']:raise ValueError('Digest mismatch '+key)
            if dest.exists():raise FileExistsError(dest)
            os.replace(path,dest)
        finally:
            if path.exists():path.unlink()
        print('Verified '+dest.name)
if __name__=='__main__': restore()
