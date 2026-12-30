"""Convert Qala's own Godot snapshot and original GLB skins to the runtime mesh layout.
Usage: python Convert.py path/to/snapshot path/to/prototype/m1/assets. No third party service or engine at runtime.
"""
from pathlib import Path
import json,hashlib,struct,sys,collections,zlib
import numpy as np
here=Path(__file__).resolve().parent
out=here.parent/'Content/Scene'
art=here/'SourceArt'
src,assets=map(Path,sys.argv[1:3])
materials=[]
files={}
AXIS=np.array([[0.,0.,-1.],[1.,0.,0.],[0.,1.,0.]])
def blank(name,rgb):
    # Constants for untextured material slots, no external image inputs.
    def chunk(k,v):return struct.pack('>I',len(v))+k+v+struct.pack('>I',zlib.crc32(k+v))
    head=struct.pack('>IIBBBBB',8,8,8,2,0,0,0)
    raw=(b'\0'+bytes(rgb)*8)*8
    (art/name).write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',head)+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))
blank('white.png',[255]*3);blank('orm.png',[255]*3);blank('flat.png',[128,128,255])
def texture(b,slot):
    if not b:return ''
    if isinstance(b,str):b=(src/b).read_bytes()
    key=(slot,hashlib.sha256(b).hexdigest())
    if key not in files:
        ext='.png' if b.startswith(b'\x89PNG') else '.jpg'
        assert ext=='.png' or b[:2]==b'\xff\xd8'
        name='%s%03d%s'%(slot,len(files),ext)
        (art/name).write_bytes(b)
        files[key]=name
    return files[key]
def material(base,normal,orm,r,m,role=None,normal_scale=1.):
    d=dict(base=texture(base,'d'),normal=texture(normal,'n'),orm=texture(orm,'o'),r=round(r,5),m=round(m,5))
    # Keep an actor override independent of matching environment factors.
    if role:d['role']=role
    if normal and normal_scale!=1.:d['normal_scale']=round(normal_scale,5)
    if d not in materials:materials.append(d)
    return materials.index(d)
def unit(v,default):
    l=np.linalg.norm(v,axis=1)
    return np.where((l>1e-7)[:,None],v/np.maximum(l[:,None],1e-7),np.array(default))
def geom(p,n,t,uv,c,idx,j=None,w=None):
    # Force clockwise front faces in UE space. Compute signs from UV derivatives.
    n=unit(n,[0,0,1])
    t=unit(t[:,:3]-n*np.sum(t[:,:3]*n,axis=1)[:,None],[1,0,0])
    idx=idx.reshape(-1,3).astype('uint32')
    a,b,k=idx.T
    e1=p[b]-p[a];e2=p[k]-p[a]
    flip=np.einsum('ij,ij->i',np.cross(e1,e2),n[a]+n[b]+n[k])>0
    u=uv[b]-uv[a];v=uv[k]-uv[a]
    sign=np.sign(u[:,0]*v[:,1]-u[:,1]*v[:,0])
    bitan=(e2*u[:,0,None]-e1*v[:,0,None])*sign[:,None]
    tanY=np.cross(n,t)
    s=np.ones(len(p))
    nonzero=sign!=0
    for ix in [a,b,k]:
        s[ix[nonzero]]=np.where(np.einsum('ij,ij->i',tanY[ix[nonzero]],bitan[nonzero])<0,-1,1)
    idx[flip]=idx[flip][:,[0,2,1]]
    record=[('v','<f4',(12,)),('c','u1',(4,))]
    if j is not None:record.extend([('j','u1',(4,)),('w','u1',(4,))])
    result=np.zeros(len(p),dtype=record)
    result['v']=np.column_stack((p*100,n,t,s,uv))
    assert np.isfinite(result['v']).all() and (idx<len(p)).all()
    result['c']=np.rint(np.clip(c,0,1)*255)
    if j is not None:
        assert j.max()<64
        result['j']=j
        weight=(w*255).round().astype(int)
        weight[np.arange(len(p)),w.argmax(axis=1)]+=255-weight.sum(axis=1)
        assert weight.min()>=0 and weight.max()<=255
        result['w']=weight
    return result,idx
def write(name,groups,boxes,skin):
    vcount=icount=0
    with (out/(name+'.qgm')).open('wb') as f:
        f.write(struct.pack('<4sIII',b'QGM1',len(groups),len(boxes),skin))
        f.write(np.array(boxes,dtype='<f4').tobytes())
        for (mid,tag),parts in groups.items():
            v=sum(len(g[0])for g in parts); nf=sum(len(g[1])for g in parts)
            f.write(struct.pack('<IIII',mid,tag,v,nf*3))
            for data,idx in parts:f.write(data.tobytes())
            offset=0
            for data,idx in parts:
                f.write(np.asarray(idx+offset,dtype='<u4').tobytes());offset+=len(data)
            vcount+=v;icount+=nf
    print(name,len(groups),'groups',vcount,'vertices',icount,'triangles',len(boxes),'boxes',flush=True)
def environment(name):
    d=json.loads((src/(name+'.json')).read_text())
    raw=(src/(name+'.raw')).read_bytes()
    groups=collections.defaultdict(list)
    for section in d['sections']:
        off=section['offset']; arr=[]
        for size,width,dtype in zip(section['sizes'],[3,3,4,2,4,1],['<f4']*5+['<i4']):
            arr.append(np.frombuffer(raw,dtype=dtype,count=size//4,offset=off).reshape(-1,width))
            off+=size
        p,n,t,uv,c,i=arr
        if not len(i):i=np.arange(len(p))
        trans=AXIS @ np.array(section['tr']).reshape(3,4)
        basis=trans[:,:3]
        mat=section['mat']
        col=np.array(mat['rgb'])*section['color']
        if mat['modulate'] and len(c):col=c*col
        uv=uv*mat['uv'][:2]+mat['uv'][2:]
        mid=material(*(mat[k]for k in ['base','normal','orm','r','m']))
        groups[mid,0].append(geom(p@basis.T+trans[:,3],n@np.linalg.inv(basis),t[:,:3]@basis.T,uv,col,i))
    write(name,groups,d['bounds'],0)
def actor(name):
    data=(assets/(name+'.glb')).read_bytes()
    jl=struct.unpack_from('<I',data,12)[0]
    gltf=json.loads(data[20:20+jl])
    def view(index):
        v=gltf['bufferViews'][index]
        off=28+jl+v.get('byteOffset',0)
        return data[off:off+v['byteLength']]
    def attr(index):
        a=gltf['accessors'][index]
        width={'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
        kind={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]
        assert 'byteStride' not in gltf['bufferViews'][a['bufferView']]
        z=np.frombuffer(view(a['bufferView']),dtype=kind,offset=a.get('byteOffset',0),count=a['count']*width).reshape(-1,width)
        return z/np.iinfo(z.dtype).max if a.get('normalized') else z
    def tex(t):
        if not t:return ''
        return view(gltf['images'][gltf['textures'][t['index']]['source']]['bufferView'])
    groups=collections.defaultdict(list)
    for node in gltf['nodes']:
        if 'mesh' not in node:continue
        tag={'Sword':1,'Bow':2,'Stirrups':3,'Mantle':3}.get(node['name'],0)
        for prim in gltf['meshes'][node['mesh']]['primitives']:
            mat=gltf['materials'][prim['material']]
            a=mat.get('pbrMetallicRoughness',{})
            col=np.array(a.get('baseColorFactor',[1]*4))
            rough=a.get('roughnessFactor',1.)
            if mat['name'].startswith('Copper bay'):
                col[:3]=[.64,.87,.83];rough=.72
            # Match field_mount.gd, keeping the glint out of environment slot 7.
            glint=name=='horse' and mat['name']=='Eye reflection'
            if glint:rough=.41
            mid=material(tex(a.get('baseColorTexture')),tex(mat.get('normalTexture')),tex(a.get('metallicRoughnessTexture')),rough,a.get('metallicFactor',1.),
                         'horse_eye_reflection' if glint else None,
                         normal_scale=mat.get('normalTexture',{}).get('scale',1.))
            meta=prim['attributes']; q=lambda k:attr(meta[k])
            if 'COLOR_0'in meta:
                c=q('COLOR_0')
                col=(c if c.shape[1]==4 else np.column_stack((c,np.ones(len(c)))))*col
            tang=q('TANGENT')[:,:3]@AXIS.T if 'TANGENT'in meta else np.tile([1.,0.,0.],(len(q('POSITION')),1))
            uv=q('TEXCOORD_0') if 'TEXCOORD_0'in meta else np.zeros((len(tang),2))
            groups[mid,tag].append(geom(q('POSITION')@AXIS.T,q('NORMAL')@AXIS.T,tang,uv,col,attr(prim['indices']),q('JOINTS_0'),q('WEIGHTS_0')))
    write(name,groups,[],1)
for name in ('yard','quarter','lane'):environment(name)
for name in ('horse','rider','enemy'):actor(name)
(art/'materials.json').write_text(json.dumps(materials,indent=2))
print(len(materials),'materials',len(files),'maps')
