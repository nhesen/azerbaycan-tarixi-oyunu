#!/usr/bin/env python3
"""Bake Qala's GLB animation clips to row-major skinning transforms in UE cm.
Run with Python 3 and numpy: python Anim.py path/to/assets path/to/Content/Scene
This reads the original project GLBs only. No Unreal or Godot installation needed.
"""
import argparse
import io
import json
from pathlib import Path
import struct

import numpy as np

# Column-vector convention. glTF Y-up, looking along -Z, in metres.
C = np.array([[0., 0., -100., 0.], [100., 0., 0., 0.], [0., 100., 0., 0.], [0., 0., 0., 1.]])
C_INV = np.linalg.inv(C)
SADDLE = np.eye(4)
SADDLE[1, 3] = 1.60


def check(ok, msg):
    if not ok:
        raise ValueError(msg)


class GLB:
    """Subset used by the authored rigs. Reject layouts we cannot safely read."""
    def __init__(self, path):
        data = path.read_bytes()
        tag, version, size, length, kind = struct.unpack_from('<4sIII4s', data)
        check((tag, version, size, kind) == (b'glTF', 2, len(data), b'JSON'), 'Not a GLB v2 file')
        self.doc = json.loads(data[20:20 + length])
        size, kind = struct.unpack_from('<I4s', data, 20 + length)
        self.buffer = memoryview(data)[28 + length:]
        check(kind == b'BIN\0' and len(self.buffer) == size, 'Missing BIN chunk')
        check(len(self.doc['skins']) == 1, 'Expected one armature')
        self.nodes = self.doc['nodes']
        skin = self.doc['skins'][0]
        self.joints = skin['joints']
        self.bind_inv = self.read(skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
        check(len(self.bind_inv) == len(self.joints), 'Bind matrix count')

    def read(self, idx):
        a = self.doc['accessors'][idx]
        v = self.doc['bufferViews'][a['bufferView']]
        check(v['buffer'] == 0 and 'sparse' not in a and not a.get('normalized'), 'Unsupported accessor')
        dtype = np.dtype({5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']])
        width = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
        offset = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.ndarray((a['count'], width), dtype, buffer=self.buffer, offset=offset,
                          strides=(v.get('byteStride', width * dtype.itemsize), dtype.itemsize))

    def sample(self, frozen, timeline):
        tracks = {}
        for channel in frozen['channels']:
            target = channel['target']
            name = target['path']
            check(name in ('translation', 'rotation', 'scale'), 'Unsupported channel')
            sampler = frozen['samplers'][channel['sampler']]
            ts = self.read(sampler['input']).ravel().astype(float)
            vals = self.read(sampler['output']).astype(float)
            mode = sampler.get('interpolation', 'LINEAR')
            check(mode in ('LINEAR', 'STEP') and len(ts) == len(vals) and len(ts)
                  and (np.diff(ts) > 0).all(), 'Invalid animation samples')
            lo = np.clip(np.searchsorted(ts, timeline, side='right') - 1, 0, len(ts) - 1)
            first = vals[lo]
            if mode == 'LINEAR' and len(ts) > 1:
                hi = np.minimum(lo + 1, len(ts) - 1)
                span = np.maximum(ts[hi] - ts[lo], 1.e-12)
                t = np.clip((timeline - ts[lo]) / span, 0., 1.)[:, None]
                if name == 'rotation':
                    first = slerp(first, vals[hi], t)
                else:
                    first = first * (1. - t) + vals[hi] * t
            tracks[target['node'], name] = first

        world = {}
        def visit(i, parent):
            n = self.nodes[i]
            if 'matrix' in n:
                local = np.asarray(n['matrix']).reshape(4, 4).T
            else:
                tr = tracks.get((i, 'translation'), n.get('translation', [0., 0., 0.]))
                q = tracks.get((i, 'rotation'), n.get('rotation', [0., 0., 0., 1.]))
                sc = tracks.get((i, 'scale'), n.get('scale', [1., 1., 1.]))
                local = np.zeros((len(timeline), 4, 4))
                local[:, :3, :3] = matrices(q) * np.asarray(sc)[..., None, :]
                local[:, :3, 3] = tr
                local[:, 3, 3] = 1.
            world[i] = parent @ local
            for child in n.get('children', []):
                visit(child, world[i])

        for root in self.doc['scenes'][self.doc.get('scene', 0)]['nodes']:
            visit(root, np.broadcast_to(np.eye(4), (len(timeline), 4, 4)))
        return np.stack([world[j] for j in self.joints], axis=1) @ self.bind_inv


def slerp(a, b, t):
    # glTF LINEAR rotation uses the shortest arc on the unit hypersphere.
    ab = np.sum(a*b, axis=1, keepdims=True)
    b = np.where(ab < 0., -b, b)
    theta = np.arccos(np.clip(np.abs(ab), 0., 1.))
    blend = np.sin(theta)
    return np.where(theta < 1.e-5, a*(1.-t) + b*t,
                    (np.sin((1.-t)*theta)*a + np.sin(t*theta)*b) / np.maximum(blend, 1.e-12))


def matrices(quaternions):
    q = np.atleast_2d(quaternions)
    x, y, z, w = (q / np.linalg.norm(q, axis=1, keepdims=True)).T
    return np.stack((1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w),
                     2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w),
                     2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)), axis=1).reshape(-1, 3, 3)


def encode(glb, horse):
    out = io.BytesIO()
    clips = glb.doc['animations']
    count = len(glb.joints) + int(horse)
    out.write(struct.pack('<4sII', b'QAN1', count, len(clips)))
    if horse:
        back = [glb.nodes[j]['name'] for j in glb.joints].index('Back')
    names = set()
    for clip in clips:
        name = clip['name'].lower().encode('ascii')
        check(0 < len(name) < 32 and name not in names, 'Invalid clip name')
        names.add(name)
        # QAN stores only a duration and a frame count. Preserve the authored
        # grid rather than resampling fast swings and strides at 24 Hz.
        keys = np.unique(np.concatenate([glb.read(s['input']).ravel()
                                         for s in clip['samplers']])).astype(float)
        duration, frames = keys[-1], len(keys)
        check(np.isfinite(duration) and duration > 0. and frames >= 2
              and np.allclose(keys, np.linspace(0., duration, frames), rtol=0., atol=1e-6),
              'Expected evenly spaced animation keys from zero: ' + clip['name'])
        skin = glb.sample(clip, keys)
        if horse:
            # Additional socket, never a skin influence. Includes the rider's lift.
            seat = skin[:, back:back+1] @ SADDLE
            skin = np.concatenate((skin, seat), axis=1)
        baked = (C @ skin @ C_INV)[:, :, :3, :].astype('<f4')
        check(baked.shape == (frames, count, 3, 4) and np.isfinite(baked).all(), 'Bad matrix')
        out.write(struct.pack('<32sfI', name, duration, frames))
        out.write(baked.tobytes(order='C'))
    return out.getvalue()


def verify(glb, horse, data):
    """Check the serialized layout, then skin real geometry in UE coordinates."""
    tag, joints, count = struct.unpack_from('<4sII', data)
    check(tag == b'QAN1' and joints == len(glb.joints) + int(horse)
          and count == len(glb.doc['animations']), 'Unexpected QAN header')
    clips = {}
    if horse:
        back = [glb.nodes[j]['name'] for j in glb.joints].index('Back')
    offset = 12
    for source in glb.doc['animations']:
        name, duration, n = struct.unpack_from('<32sfI', data, offset)
        name = name.rstrip(b'\0').decode('ascii')
        check(name == source['name'].lower() and duration > 0. and n >= 2, 'Invalid clip')
        offset += 40
        clips[name] = np.frombuffer(data, '<f4', n*joints*12, offset).reshape(n, joints, 3, 4)
        if horse:
            m = clips[name]
            check(np.allclose(m[:, -1, :, 3], m[:, back, :, 3] + 160.*m[:, back, :, 2], atol=.0001),
                  'Saddle transform does not follow Back')
        offset += n * joints * 48
    check(offset == len(data), 'Trailing frame bytes')

    def pose(clip):
        mats = clips[clip][0]
        result = []
        for node in glb.nodes:
            if 'mesh' not in node or node['name'] == 'Bow':
                continue
            if clip != 'ride' and node['name'] in ('Stirrups', 'Mantle'):
                continue
            for mesh in glb.doc['meshes'][node['mesh']]['primitives']:
                attrs = mesh['attributes']
                v = glb.read(attrs['POSITION']) @ C[:3, :3].T
                j = glb.read(attrs['JOINTS_0'])
                w = glb.read(attrs['WEIGHTS_0'])
                check(j.max() < len(glb.joints) and np.allclose(w.sum(axis=1), 1., atol=.0001),
                      'Invalid weights')
                p = np.column_stack((v, np.ones(len(v))))
                result.append(np.einsum('ni,nijk,nk->nj', w, mats[j], p))
        return np.vstack(result)

    idle = pose('idle')
    check(-1.5 < idle[:, 2].min() < 1.5 and 180. < idle[:, 2].max() < 220., 'Incorrect idle height')
    if horse:
        check(150. < clips['idle'][0, -1, 2, 3] < 170., 'Incorrect seat height')
    else:
        seated = pose('ride')[:, 2] + 160.
        check(70. < seated.min() < 95. and 270. < seated.max() < 310., 'Incorrect riding posture')
    return (f'{count} clips, {joints} transforms, {sum(len(a) for a in clips.values())} frames, '
            f'idle Z {idle[:, 2].min():.2f}..{idle[:, 2].max():.2f} cm')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('assets', type=Path)
    parser.add_argument('scene', type=Path)
    args = parser.parse_args()
    files = {}
    for role in ('rider', 'enemy', 'horse'):
        doc = GLB(args.assets / (role + '.glb'))
        data = encode(doc, role == 'horse')
        print(role, verify(doc, role == 'horse', data))
        files[role] = data
    args.scene.mkdir(parents=True, exist_ok=True)
    for role, data in files.items():
        dest = args.scene / (role + '.anim')
        dest.write_bytes(data)
        check(dest.read_bytes() == data, 'Write failed: ' + str(dest))


if __name__ == '__main__':
    main()
