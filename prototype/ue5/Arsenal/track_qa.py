"""Check decoded GLB skin transforms against every QAN frame of both exported rigs."""
from pathlib import Path
from scipy.spatial.transform import Rotation
import struct,json
import numpy as np

def validate(k):
    with open(Path('animated/GLB')/('SK_'+k.upper()+'_Reload.glb'),'rb') as stream:
        stream.seek(12)
        n,tag=struct.unpack('<I4s',stream.read(8))
        assert tag==b'JSON'
        g=json.loads(stream.read(n))
        n,tag=struct.unpack('<I4s',stream.read(8))
        buf=stream.read(n)
        assert tag==b'BIN\0' and len(buf)==n
    def data(index):
        a=g['accessors'][index]
        v=g['bufferViews'][a['bufferView']]
        dim={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        assert a['componentType']==5126 and v.get('byteStride',dim*4)==dim*4
        return np.frombuffer(buf,'<f4',a['count']*dim,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,dim)
    skin=g['skins'][0]
    inv=data(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    joints=skin['joints']
    parent={i:node for node,x in enumerate(g['nodes']) for i in x.get('children',[])}
    # Map the QAN transforms from game centimetres
    # into the glTF XYZ basis, with +Y up and Blender's +Y pointing to -Z.
    conv=np.eye(4)[[0,2,1,3]]*np.array([.01,.01,.01,1.])
    with open(Path('game/Content/Scene')/(k+'.anim'),'rb') as fd:
        tag,n,count=struct.unpack('<4sII',fd.read(12))
        assert tag==b'QAN1' and n==len(joints)==60 and count==len(g['animations'])==6
        for _ in range(count):
            name,sec,num=struct.unpack('<32sfI',fd.read(40))
            name=name.rstrip(b'\0').decode()
            clip,=[x for x in g['animations'] if x['name'].lower()==name]
            target=np.empty((num,n,4,4))
            target[:,:,:3]=np.frombuffer(fd.read(num*n*48),'<f4').reshape(num,n,3,4)
            target[:,:,3]=[0,0,0,1]
            target=conv@target@np.linalg.inv(conv)
            frame=np.arange(num)/30.
            tracks={}
            for channel in clip['channels']:
                dest=channel['target']
                sample=clip['samplers'][channel['sampler']]
                assert sample.get('interpolation','LINEAR')=='LINEAR'
                times=data(sample['input']).ravel()
                vals=data(sample['output'])
                # Blender bakes active channels at every frame and compacts constants.
                if len(times)!=num:
                    assert np.max(abs(vals-vals[0]))<1e-5
                    vals=np.broadcast_to(vals[0],(num,vals.shape[1]))
                else:assert np.max(abs(times-frame))<2e-6
                tracks[dest['node'],dest['path']]=vals
            matrices={}
            for i in joints:
                local=np.broadcast_to(np.eye(4),(num,4,4)).copy()
                local[:,:3,:3]=Rotation.from_quat(tracks[i,'rotation']).as_matrix()*tracks[i,'scale'][:,None,:]
                local[:,:3,3]=tracks[i,'translation']
                matrices[i]=matrices.get(parent.get(i),np.eye(4))@local
            result=np.stack([matrices[i] for i in joints],1)@inv
            diff=abs(result-target)
            print('TRACK',k,name,num,'frames, max affine coefficient delta',float(diff.max()),flush=True)
            assert np.isfinite(diff).all() and diff.max()<.0001
        assert not fd.read(1)

if __name__=='__main__':
    for k in ('akm','rpk'):validate(k)
