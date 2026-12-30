"""Check QAN playback at the authored poses, including the mounted swing."""
from pathlib import Path
import struct
import sys

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'Tools'))
import Anim


def check(role):
    src = Anim.GLB(ROOT.parent / 'm1/assets' / (role + '.glb'))
    data = Anim.encode(src, role == 'horse')
    _, joints, count = struct.unpack_from('<4sII', data)
    assert count == len(src.doc['animations'])
    offset = 12
    for clip in src.doc['animations']:
        name, duration, frames = struct.unpack_from('<32sfI', data, offset)
        offset += 40
        assert name.rstrip(b'\0').decode() == clip['name'].lower()
        track = max((src.read(s['input']).ravel() for s in clip['samplers']), key=len)
        poses = np.frombuffer(data, '<f4', frames*joints*12, offset).reshape(frames, joints, 3, 4)
        offset += poses.nbytes
        # QalaMesh interpolates the palette by normalized phase. A 24 Hz
        # rebake used to skip frames during ride_sword and gallop.
        cursor = track.astype(float) / duration * (frames-1)
        lo = cursor.astype(int)
        alpha = (cursor-lo)[:, None, None, None]
        playback = poses[lo] + alpha * (poses[np.minimum(lo+1, frames-1)] - poses[lo])
        source = Anim.C @ src.sample(clip, track.astype(float)) @ Anim.C_INV
        np.testing.assert_allclose(playback[:, :len(src.joints)], source[:, :, :3],
                                   rtol=0, atol=.001, err_msg=role + '/' + clip['name'])
    assert offset == len(data)


if __name__ == '__main__':
    for actor in ('horse', 'rider', 'enemy'):
        check(actor)
