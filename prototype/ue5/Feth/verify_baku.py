"""Compare the high-detail WebGL landmarks with their Baku Drive GLB sources.

Decode the compressed byte streams independently of the browser. Verify
triangle order and winding, exact position bits, UVs, vertex shading,
original texture bytes, and the three distinct district frames.
"""
import argparse
import gzip
import json
from pathlib import Path

import numpy as np
from prepare_world import read_glb, sites


def read_pack(path):
    with gzip.open(path, 'rb') as stream:
        header = json.loads(stream.read(int.from_bytes(stream.read(4), 'little')))
        return header, stream.read()


def unpack(raw, part):
    byte, n = part['byte'], part['points']

    def channel(w, dtype, count=n):
        nonlocal byte
        values = np.frombuffer(raw, dtype, count*w, byte)
        byte += values.nbytes
        decoded = np.cumsum(values, dtype=values.dtype).reshape(w, count).T
        return decoded

    if not part.get('native'):
        raise ValueError('Missing original-precision landmark')
    pos = channel(3, '<u4').view('<f4')
    uv = channel(2, '<u4').view('<f4')
    normal = channel(3, '<u4').view('<f4')
    rgb = channel(3, 'u1') / 255
    byte += -byte%4
    indices = channel(1, '<u4', part['indices']).ravel()
    return pos, uv, normal, rgb, indices


def compare(path, model, world):
    doc, read, source = read_glb(path)
    original = next(m for m in doc['meshes'] if m['name'] == model)['primitives']
    meta, raw = read_pack(world/(model+'.bin'))
    parts = meta['models'][model]
    count, images = 0, set()
    for part, p in zip(parts, original, strict=True):
        pos, uv, normal, rgb, indices = unpack(raw, part)
        attrs = p['attributes']
        source_ids = read(p['indices']).ravel()
        vertices = np.unique(source_ids)
        if part['points'] != len(vertices) or not np.array_equal(vertices[indices], source_ids):
            raise ValueError(f'{model}: triangle order changed')
        count += len(indices)//3
        for key, plane in [('POSITION', pos), ('NORMAL', normal), ('TEXCOORD_0', uv)]:
            if key in attrs:
                original_bits = read(attrs[key])[vertices].view('<u4')
                np.testing.assert_array_equal(plane.view('<u4'), original_bits, err_msg=model+' '+key)
                if not np.all(np.isfinite(plane)):
                    raise ValueError('Nonfinite '+key)
        if 'COLOR_0' in attrs:
            np.testing.assert_array_equal(rgb,read(attrs['COLOR_0'])[vertices,:3])
        material = doc['materials'][p['material']]
        pbr = material.get('pbrMetallicRoughness', {})
        for key, spec in [('color',pbr.get('baseColorTexture')), ('normal',material.get('normalTexture')),
                          ('orm',pbr.get('metallicRoughnessTexture'))]:
            if not spec:
                continue
            name = part['surface'][key]
            image = doc['images'][doc['textures'][spec['index']]['source']]
            ref = doc['bufferViews'][image['bufferView']]
            at = ref.get('byteOffset',0)
            if (world/name).read_bytes() != source[at:at+ref['byteLength']]:
                raise ValueError('Texture changed: '+name)
            images.add(name)
    print(f'{model}: {count:,} triangles, exact vertex attributes, {len(images)} original textures')
    return count


def preview_gate(world):
    header, raw = read_pack(world/'DoubleGates-medium.bin')
    count, bounds = 0, set()
    for part in header['models']['DoubleGates']:
        n, start = part['points'], part['byte']
        if part['surface']['name'] != 'HeroIron':
            bounds.add((*part['origin'], *part['step']))
        xyz = np.frombuffer(raw, '<u2', n*3, start)
        grid = np.cumsum(xyz, dtype=xyz.dtype).reshape(3,n).T.astype('i8')
        normals = np.frombuffer(raw, 'i1', n*3, start+10*n)
        normals = np.cumsum(normals, dtype='i1').reshape(3,n).T
        if np.any(~np.any(normals, axis=1)):
            raise ValueError('Invalid preview normal')
        stream = np.frombuffer(raw, '<u4' if n>65535 else '<u2', part['indices'], start+16*n)
        indices = np.cumsum(stream,dtype=stream.dtype).reshape(-1,3)
        a,b,c = grid[indices].transpose(1,0,2)
        if np.any(~np.any(np.cross(b-a,c-a),axis=1)):
            raise ValueError('Collapsed gate triangle')
        count += len(indices)
    if len(bounds)!=1 or not 100000 <= count <= 170000:
        raise ValueError('Check shared gate grid and triangle budget')
    print(f'Gate preview: {count:,} triangles, shared grid, no collapsed faces')


def check_district(area, raw, world):
    expected, count, foliage = 0, 0, 0
    for start, vertices, flags, *sheets in area['blocks']:
        if start != expected or vertices%3:
            raise ValueError('Misaligned district geometry')
        if flags & 16:
            points = np.frombuffer(raw, '<i2', vertices*3, start).reshape(-1,3)/area['scale']
            offsets = [(0,0),(1.35,39.33)] if area['model']=='DoubleGates' else [(0,0)]
            for x,z in offsets:
                if np.any((abs(points[:,0]+x)<72) & (abs(points[:,2]+z)<84)):
                    raise ValueError('Distant foliage intersects a lighting volume')
            foliage += vertices//3
        expected += 9*vertices + vertices%2
        if not sheets:
            continue
        sheet, = sheets
        img = world/f'color-wall-{sheet}.webp'
        if not img.is_file() or img.read_bytes()[8:12] != b'WEBP':
            raise ValueError('Missing façade texture '+sheet)
        uv = np.frombuffer(raw,'<i2',2*vertices,expected).reshape(-1,2)
        if not np.ptp(uv.astype(float),axis=0).all():
            raise ValueError('Missing wall texture coordinates')
        expected += uv.nbytes
        count += vertices//3
    if not 0 < foliage < 100000 or not area['stats']['foliage']:
        raise ValueError('Missing or excessive foliage detail')
    if expected != len(raw) or not count or count != area['stats']['facades']:
        raise ValueError('Incorrect district byte or façade count')


def check_layers(build):
    horizon, raw = read_pack(build/'assets/district/horizon.bin')
    visible = [0,0,0]
    total = 0
    for offset, count, flags in horizon['blocks']:
        if count%3 or offset%2 or offset + 9*count > len(raw) or flags & 24 == 24:
            raise ValueError('Invalid skyline block')
        if flags & 8:
            total += count//3
            for index in range(3):
                if flags & (1<<index):
                    visible[index] += count//3
    if total != horizon['stats']['nativeTriangles'] or not all(visible):
        raise ValueError('Incomplete skyline detail layer')
    print('Skyline detail triangles per site',visible)
    survey, _ = read_pack(build/'assets/world/survey.bin')
    for site,store in enumerate(survey['extra']):
        if not any(key.startswith(f'@{site}/street/') for key in survey['models']):
            raise ValueError('Missing landmark approach')
        for model,rows in store.items():
            if model not in survey['models'] or not rows:
                raise ValueError('Missing survey model '+model)
            for row in rows:
                if len(row) not in (15,16) or not np.isfinite(row).all():
                    raise ValueError('Invalid placement for '+model)
                edge = max(abs(row[9]-6),abs(row[11]+1))
                if abs(edge-56) > .00001 and (edge>=56) != (len(row)==16):
                    raise ValueError('Mismatch at the inset boundary for '+model)
    page = (build/'index.html').read_text('utf-8')
    if 'data-irradiance' in page:
        for i in range(4):
            field = gzip.decompress((build/f'assets/world/light{i}.bin').read_bytes())
            if len(field) != 160*48*256*4 or min(field[3::4])==max(field[3::4]):
                raise ValueError('Invalid irradiance volume '+str(i))
    if 'data-views' in page:
        for i in range(3):
            if not (build/f'assets/views/{i}.jpg').read_bytes().startswith(b'\xff\xd8\xff'):
                raise ValueError('Invalid view '+str(i))


def check(build, art, content):
    world = build/'assets/world'
    preview_gate(world)
    check_layers(build)
    kit, _ = read_pack(world/'icheri.bin')
    if kit['extra']['layouts'] != sites(content):
        raise ValueError('Landmark position or bearing differs from city.json')
    skyline, _ = read_pack(world/'skyline.bin')
    if set(skyline['models']) != {'FlameNorth','FlameSouth','FlameWest','FlamePodium'}:
        raise ValueError('Incomplete Flame Towers')
    total = 0
    for i,layout in enumerate(kit['extra']['layouts']):
        name = layout['model']
        total += compare(art/'heroes'/(name+'.glb'),name,world)
        area, packed = read_pack(build/f'assets/district/{i}.bin')
        check_district(area, packed, world)
        if area['model'] != name:
            raise ValueError(f'Wrong district at {i}')
        print('  terrain and placements', area['stats'])
    print('Verified', total, 'landmark triangles and all three frames')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('build',type=Path)
    parser.add_argument('--art',type=Path,default=Path('/workspace/baku-drive/art'))
    parser.add_argument('--content',type=Path,default=Path('/workspace/Qala_UE58/Content'))
    check(**vars(parser.parse_args()))
