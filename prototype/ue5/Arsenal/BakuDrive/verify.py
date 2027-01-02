"""Check the v6 playable source package, including mesh/material agreement.
Run on the unmodified extracted UE project directory, before starting the editor.
Does not execute files from the package, touch a local Runtime, or require the city.
"""
from pathlib import Path
import sys,json,hashlib,struct
here=Path(__file__).resolve().parent
def check(ok,label):
    if not ok:raise ValueError(label)
def matches(p,sha):
    return p.is_file() and hashlib.sha256(p.read_bytes()).hexdigest()==sha
def check_package(base):
    entries=json.loads((here/'release.json').read_bytes())
    for name,sha in entries.items():check(matches(base/name,sha),'Missing or modified '+name)
    for name in entries:
        if (here/name).is_file():
            check((here/name).read_bytes().replace(b'\r\n',b'\n')==(base/name).read_bytes().replace(b'\r\n',b'\n'),name)
    manifest=json.loads((base/'UE_Baki/Native.json').read_bytes())['files']
    for name,sha in manifest.items():check(matches(base/name,sha),name)
    data=base/'Tools/SourceArt'
    mats=json.loads((data/'materials.json').read_bytes())
    check(len(mats)==71,'Material count')
    for k,mid in [('akm',66),('rpk',67),('hide',68),('cloth',69),('suede',70)]:
        for channel in ('base','normal','orm'):
            p=data/mats[mid][channel]
            check(p.stem=='a5_'+k+'_'+channel,p)
        if mid>=68:continue
        scene=base/'Content/Scene'
        mesh=(scene/(k+'.qgm')).read_bytes()
        tag,n,_,_=struct.unpack_from('<4sIII',mesh)
        check(tag==b'QGM1',k)
        p=16;used=set()
        for _ in range(n):
            row,_,nv,ni=struct.unpack_from('<4I',mesh,p)
            check(0<=row<len(mats) and ni>0 and ni%3==0 and nv>0,k)
            p+=16+nv*60+ni*4;used.add(row)
        check(p==len(mesh) and {mid,68,69,70}.issubset(used),'Mesh section mismatch '+k)
        anim=(scene/(k+'.anim')).read_bytes()
        tag,bones,count=struct.unpack_from('<4sII',anim)
        check((tag,bones,count)==(b'QAN1',60,6),k)
        p=12;clips={}
        for _ in range(count):
            name,length,frames=struct.unpack_from('<32sfI',anim,p)
            check(abs((frames-1)/30-length)<1e-5,k)
            clips[name.split(b'\0',1)[0].decode('ascii')]=frames
            p+=40+bones*48*frames
        check(p==len(anim) and clips==dict(reload=97,idle=121,walk=33,run=23,switch=27,grip=97),'Animation '+k)
        print(k,sorted(used),clips)
    print('OK',len(manifest),'native inputs and',len(entries),'release files')
if __name__=='__main__':
    check_package(Path(sys.argv[1]))
