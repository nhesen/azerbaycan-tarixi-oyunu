"""Round-trip packed QGM inputs and check failure handling without altering game content."""
from pathlib import Path
import tempfile,sys,shutil,hashlib,json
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
    s.restore()
    s.restore()
    r=json.loads((archive/'index.json').read_text())
    for n in s.NAMES:assert s.digest(out/(n+'.qgm'))==r[n]['sha256']
    p=out/'lane.qgm';p.write_bytes(b'user edits');reject()
    assert p.read_bytes()==b'user edits'
print('Archive round-trip, repeat, truncation, missing input and preservation passed.')
