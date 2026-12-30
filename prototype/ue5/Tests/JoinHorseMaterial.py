"""Check the horse material override across the GLB, converter and shipped UE inputs."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'Tools/SourceArt'


def check():
    rows = json.loads((ART / 'materials.json').read_bytes())
    with tempfile.TemporaryDirectory() as temp:
        root = Path(temp)
        tools = root / 'Tools'
        scene = root / 'Content/Scene'
        scene.mkdir(parents=True)
        (tools / 'SourceArt').mkdir(parents=True)
        shutil.copy(ROOT / 'Tools/Convert.py', tools)
        # Replay the environment's real material table without re-exporting its geometry.
        sections = []
        for row in rows[:30]:
            mat = dict(row, rgb=[1]*4, uv=[1, 1, 0, 0], modulate=False)
            sections.append(dict(mat=mat, offset=0, sizes=[0]*6, color=[1]*4,
                                 tr=[1,0,0,0,0,1,0,0,0,0,1,0]))
        for name in ('yard','quarter','lane'):
            (root / (name+'.json')).write_text(json.dumps(dict(sections=sections, bounds=[])))
            (root / (name+'.raw')).write_bytes(b'')
            sections = []
        for texture in ART.iterdir():
            if texture.suffix in ('.jpg', '.png'):
                shutil.copy(texture, root)
        subprocess.run([sys.executable, '-B', tools/'Convert.py', root, ROOT.parent/'m1/assets'],
                       check=True)
        actual = json.loads((tools / 'SourceArt/materials.json').read_bytes())
        assert actual[38]['r'] == .41, 'field_mount.gd glint roughness lost'
        hair, cloth = actual[30], actual[45]
        assert hair['normal'] == cloth['normal'] == 'n032.png'
        assert hair.get('normal_scale', 1.) == .67, 'Copper bay normal scale lost'
        assert cloth.get('normal_scale', 1.) == 1., 'hair scale leaked to saddle cloth'
        assert actual == rows, 'generated material slots differ from the active table'
        for actor in ('horse.qgm', 'rider.qgm', 'enemy.qgm'):
            def digest(path):
                return hashlib.sha256(path.read_bytes()).digest()
            assert digest(scene/actor) == digest(ROOT/'Content/Scene'/actor), actor


if __name__ == '__main__':
    check()
