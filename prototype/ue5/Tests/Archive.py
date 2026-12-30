"""Round-trip packed QGM inputs and check failure handling without altering game content."""
from pathlib import Path
import tempfile,sys,shutil,hashlib,json
from unittest.mock import patch
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'Tools'))
import Scenes as s
def reject():
    try:s.restore()
    except (ValueError,FileNotFoundError):return
    raise AssertionError('bad archive accepted')
with tempfile.TemporaryDirectory() as d:
    out=Path(d)/'Scene'
    archive=Path(d)/'Worlds'
    shutil.copytree(s.ARCH,archive)
    s.DEST=out;s.ARCH=archive
    p=archive/'lane.000'
    good=p.read_bytes();p.unlink();reject()
    assert not list(out.iterdir())
    p.write_bytes(good[2:]);reject()
    assert not list(out.iterdir())
    p.write_bytes(good)
    index=archive/'index.json'
    original=index.read_bytes()
    r=json.loads(original)
    last=archive/('yard.%03d'%(len(r['yard']['blocks'])-1))
    tail=last.read_bytes()
    last.unlink()
    reject()
    assert not list(out.iterdir()), 'late failure must not publish any scene'
    last.write_bytes(tail)
    # A second launcher finishes the same scene before this one publishes.
    unpack = s.unpack
    def concurrent(key,info,path):
        unpack(key,info,path)
        if key=='quarter':shutil.copyfile(path,out/path.name)
    with patch.object(s,'unpack',concurrent):
        s.restore()
    s.restore()
    r=json.loads((archive/'index.json').read_text())
    for n in s.NAMES:assert s.digest(out/(n+'.qgm'))==r[n]['sha256']
    r['yard']['bytes']-=1
    index.write_text(json.dumps(r),encoding='ascii')
    reject()
    index.write_bytes(original)
    for n in s.NAMES:assert s.digest(out/(n+'.qgm'))==r[n]['sha256']
    p=out/'lane.qgm'
    p.unlink()
    def concurrent_edit(key,info,path):
        unpack(key,info,path)
        p.write_bytes(b'user edits')
    with patch.object(s,'unpack',concurrent_edit):
        reject()
    assert p.read_bytes()==b'user edits'
    reject()
    assert p.read_bytes()==b'user edits'
print('Archive round-trip, repeat, truncation, missing input and preservation passed.')
