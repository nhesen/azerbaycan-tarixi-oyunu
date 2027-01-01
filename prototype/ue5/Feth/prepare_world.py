"""Convert Baku Drive v1 art to a compact indexed vertex-colour atlas (Python 3 + numpy + ffmpeg).

Baku Drive by orzazade and contributors, CC BY 4.0
https://github.com/orzazade/baku-drive  https://creativecommons.org/licenses/by/4.0/
Assets are reindexed, quantised, reduced for distant views and selectively retextured.
Selected embedded colour maps are transcoded to WebP.
Run: python3 prepare_world.py /workspace/baku-drive/art /workspace/qala-web/feth/assets/world
"""
import argparse
import gzip
import json
import subprocess
from pathlib import Path
from struct import unpack, pack

import numpy as np

# Only named meshes from the project's art archive; no third-party engine content.
PARTS = {
    'oldcity/StoneArch': ['StoneArch'],
    'oldcity/Wall': ['WallRun', 'WallTower'],
    'oldcity/OldCity': ['OldCity' + name for name in
        'Carved Studded Arch Shutters Shebeke Plain Bars Bench Tea Walnut Blue Iron Lantern Vine'.split()],
    'oldcity/CarpetRack': ['CarpetRack'],
    'oldcity/Pots': ['Pots'],
    'oldcity/Fountain': ['Fountain'],
    'oldcity/Caravanserai': ['Caravanserai'],
    'places/ShirvanshahPalace': ['ShirvanshahPalace'],
    'heroes/DoubleGates': ['DoubleGates'],
    'heroes/MaidenTower': ['MaidenTower'],
    'heroes/FlameNorth': ['FlameNorth'],
    'trees/Trees': ['CypressB', 'OliveA']
}


def read_glb(path):
    with path.open('rb') as f:
        magic, version, _, size, kind = unpack('<4sIII4s', f.read(20))
        if (magic, version, kind) != (b'glTF', 2, b'JSON'):
            raise ValueError(path)
        doc = json.loads(f.read(size))
        size, kind = unpack('<I4s', f.read(8))
        raw = f.read(size)
        if kind != b'BIN\0' or len(raw) != size:
            raise ValueError(path)

    def attribute(index):
        a = doc['accessors'][index]
        b = doc['bufferViews'][a['bufferView']]
        typ = {5121:'u1', 5123:'<u2', 5125:'<u4', 5126:'<f4'}[a['componentType']]
        size = {'SCALAR':1, 'VEC2':2, 'VEC3':3, 'VEC4':4}[a['type']]
        if 'byteStride' in b:
            raise ValueError('Expected planar arrays in ' + str(path))
        data = np.frombuffer(raw, typ, a['count'] * size, a.get('byteOffset',0) + b.get('byteOffset',0))
        data = data.reshape(a['count'], size)
        return data / np.iinfo(typ).max if a.get('normalized') else data
    return doc, attribute, raw


def reduce_distant(pos, rgb, faces, step):
    # Merge adjoining micro-facets at subpixel spacing in the skyline. Reconstruct
    # normals from the retained faces so isolated masonry does not turn black.
    keys = np.rint(pos / step).astype('i4')
    key = (keys[:,0].astype('i8') * 10000 + keys[:,1]) * 10000 + keys[:,2]
    _, refs, counts = np.unique(key, return_inverse=True, return_counts=True)
    faces = refs[faces]
    a,b,c = faces.T
    faces = faces[(a != b) & (b != c) & (a != c)]
    faces = faces[np.unique(np.sort(faces,axis=1),axis=0,return_index=True)[1]]
    def average(arr):
        return np.stack([np.bincount(refs,v)/counts for v in arr.T],axis=1)
    pos, rgb = average(pos), average(rgb)
    a,b,c = pos[faces].transpose(1,0,2)
    normals = np.zeros_like(pos)
    n = np.cross(b-a,c-a)
    for col in faces.T:
        np.add.at(normals,col,n)
    normals /= np.maximum(1e-8,np.linalg.norm(normals,axis=1,keepdims=True))
    return pos, normals, rgb, faces


def prepare(attr, mesh, textured):
    name = mesh['name']
    chunks=[]
    for i,p in enumerate(mesh['primitives']):
        if name == 'FlameNorth' and i:  # retain the sculpted glass skin
            continue
        a = p['attributes']
        pos, norm, col = (attr(a[k])[:,:3] for k in ('POSITION','NORMAL','COLOR_0'))
        tri = attr(p['indices']).reshape(-1,3)
        if name == 'MaidenTower':
            tri=tri[(pos[tri,1].max(1)>-1) & (pos[tri,0].mean(1)<23)]
        if name in ('CypressB','OliveA') and i:
            # Thin leaves in groups of two triangles; enlarge each retained leaf
            # around its own centre so distant trees maintain a dense canopy.
            tri = tri[:len(tri)//2*2].reshape(-1,6)[::44]
            leaves=pos[tri]
            pos=(leaves.mean(1,keepdims=True) + (leaves-leaves.mean(1,keepdims=True))*4.5).reshape(-1,3)
            col=col[tri].reshape(-1,3)
            norm=norm[tri].reshape(-1,3)
            tri=np.arange(len(pos)).reshape(-1,3)
        elif name in ('ShirvanshahPalace','MaidenTower','DoubleGates','FlameNorth','OliveA','CypressB'):
            step={'ShirvanshahPalace':.22,'MaidenTower':.63,'DoubleGates':.43,'FlameNorth':4.5,'CypressB':.17,'OliveA':.18}[name]
            pos,norm,col,tri=reduce_distant(pos,col,tri,step)
        ids,refs=np.unique(tri.ravel(),return_inverse=True)
        uv=attr(a['TEXCOORD_0'])[ids] if textured else None
        chunks.append((pos[ids],norm[ids],col[ids],refs,uv))
    pos,norm,col=[np.concatenate([part[i] for part in chunks]) for i in range(3)]
    offsets=np.cumsum([0]+[len(c[0]) for c in chunks])
    idx=np.concatenate([chunk[3]+o for chunk,o in zip(chunks,offsets)])
    uv=np.concatenate([c[4] for c in chunks]) if textured else None
    return pos,norm,col,idx,uv


def main(source,dest):
    dest.mkdir(parents=True,exist_ok=True)
    info={}
    buf=bytearray()
    for folder, names in PARTS.items():
        doc,attr,raw=read_glb(source/(folder+'.glb'))
        texture=None
        if folder.startswith('oldcity/'):
            view=doc['bufferViews'][doc['images'][0]['bufferView']]
            start=view.get('byteOffset',0)
            image=raw[start:start+view['byteLength']]
            texture=folder.split('/')[1]
            if texture=='OldCity':
                assert image == wall_image
                texture='Wall'
            else:
                if texture=='Wall': wall_image=image
                subprocess.run(['ffmpeg','-v','error','-y','-i','pipe:0','-q:v','78',
                                str(dest/(texture+'.webp'))], input=image,check=True)
        meshes={m['name']:m for m in doc['meshes']}
        for name in names:
            pos,norm,col,idx,uv=prepare(attr,meshes[name],texture)
            if len(pos)>65535 or len(pos)==0: raise ValueError((name,len(pos)))
            lo=pos.min(axis=0)
            scale=np.maximum(pos.max(axis=0)-lo,.0001)/65535
            info[name]=[len(buf),len(pos),len(idx),lo.tolist(),scale.tolist(),texture]
            buf.extend(np.rint((pos-lo)/scale).astype('<u2').tobytes())
            buf.extend(np.rint(norm*127).astype('i1').tobytes())
            buf.extend(np.rint(np.clip(col,0,1)*255).astype('u1').tobytes())
            buf.extend(idx.astype('<u2').tobytes())
            if uv is not None:
                q=np.rint(uv*4096)
                if np.abs(q).max()>32767:
                    raise ValueError((name,q.min(),q.max()))
                buf.extend(q.astype('<i2').tobytes())
            print(name,len(pos),len(idx)//3)
    header=json.dumps(info,separators=(',',':')).encode()
    header+=b' '*(len(header)%2)
    (dest/'icheri.bin').write_bytes(gzip.compress(pack('<I',len(header))+header+buf,mtime=0))
    (dest/'CREDITS.txt').write_text(__doc__.split('Run:')[0],encoding='utf8')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('art',type=Path)
    parser.add_argument('output',type=Path)
    args=parser.parse_args()
    main(args.art,args.output)
