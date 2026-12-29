"""Static V03 geometry sample for ed54ec75. Run in prototype/m1 with NumPy."""
from pathlib import Path
import json
import struct
import numpy as np


def triangles(filename, node_name, material):
    buf = Path('assets', filename + '.glb').read_bytes()
    n, = struct.unpack_from('<I', buf, 12)
    gltf = json.loads(buf[20:20+n])
    def read(index, dims):
        a = gltf['accessors'][index]
        view = gltf['bufferViews'][a['bufferView']]
        assert not view.get('byteStride')
        off = 28 + n + view.get('byteOffset', 0) + a.get('byteOffset', 0)
        dtype = {5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]
        return np.frombuffer(buf, dtype, a['count']*dims, off).reshape(-1, dims)

    node = next(v for v in gltf['nodes'] if v['name'] == node_name)
    assert not any(t in node for t in ('rotation', 'scale', 'matrix'))
    for prim in gltf['meshes'][node['mesh']]['primitives']:
        if prim['material'] == material:
            p = read(prim['attributes']['POSITION'], 3).astype(float)
            p += node.get('translation', [0., 0., 0.])
            if filename == 'rider':
                p[:, 1] += 1.6
            return p[read(prim['indices'], 1).reshape(-1,3)]
    raise ValueError(material)


def contacts(start, end, target):
    # Strict interior segment/triangle intersections, double-sided.
    a, b, c = target.transpose(1, 0, 2)
    d = end - start
    p = np.cross(d, c - a)
    det = ((b-a) * p).sum(axis=1)
    q = np.cross(start-a, b-a)
    with np.errstate(divide='ignore', invalid='ignore'):
        u = ((start-a) * p).sum(axis=1) / det
        v = (q * d).sum(axis=1) / det
        t = (q * (c-a)).sum(axis=1) / det
        ok = (abs(det)>1e-12)&(u>0)&(v>0)&(u+v<1)&(t>0)&(t<1)
    return start + t[ok,None]*d


boots = triangles('rider', 'Saddle_coat', 3)
hardware = triangles('rider', 'Saddle_coat', 4)
for side in (-1,1):
    # Resolve the first underside along a vertical line through the tread.
    start = np.array([side*.415, .75, -.18])
    end = start + [0, .30, 0]
    plate = contacts(start, end, hardware)
    shoe = contacts(start, end, boots)
    top = max(y for _, y, _ in plate if y < .84)
    bottom = min(shoe[:,1])
    assert (shoe[:,1] > top).any()
    raised = min(contacts(start, end, boots+[0.,.03,0.])[:,1])
    assert abs(raised-bottom-.03) < 1e-6
    print('side=%+d tread=%.6f boot=%.6f delta_mm=%.2f raised_control_mm=%.2f' % (side,top,bottom,1000*(bottom-top),1000*(raised-top)))

fingers = [triangles('rider','Rein_arm',i) for i in (3,4)]
fingers = [f[f[:,:,2].max(axis=1)<-.46] for f in fingers]
reins = triangles('horse', 'Qizili_Skin', 14)
reins = reins[reins[:,:,2].max(axis=1)>-.59]
for side in (-1,1):
    group = reins[(reins[:,:,1].max(axis=1)>1.84) &
                  (side*(reins[:,:,0].mean(axis=1)+.183)>0)]
    points = [p for tri in group for i in range(3) for f in fingers
              for p in contacts(tri[i], tri[(i+1)%3], f)]
    print('x split=%+d, rein edge intersects finger triangles:' % side,
          bool(points), 'sample=',np.array(points[:1]).round(6))
