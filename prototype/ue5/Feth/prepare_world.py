"""Compile licensed Baku Drive geometry, not any Epic template content.

Baku Drive by orzazade and contributors, CC BY 4.0
https://github.com/orzazade/baku-drive  https://creativecommons.org/licenses/by/4.0/
The three main landmarks retain original triangles, floating-point vertex
attributes and embedded JPEGs at high detail. District geometry and preview
levels are simplified, quantised and use transcoded WebP textures.
Poly Haven ground materials are CC0, included in the open developer pack.
"""
import argparse
import gzip
from hashlib import sha256
import json
from math import cos, sin, radians
from pathlib import Path
from struct import unpack, pack
import subprocess

import numpy as np

from prepare_gate import add_gate

HERE = Path(__file__).resolve().parent
KIT = {
    'oldcity/StoneArch': ['StoneArch'],
    'oldcity/Wall': ['WallRun', 'WallRunB', 'WallRunC', 'WallEnd', 'WallTower'],
    'oldcity/OldCity': None,
    'oldcity/CarpetRack': ['CarpetRack'],
    'oldcity/Pots': ['Pots'],
    'oldcity/Fountain': ['Fountain'],
    'oldcity/Caravanserai': ['Caravanserai'],
    'roofs/Roofs': ['TinRoof', 'TinRoofGrey', 'Parapet', 'Chimney', 'StairHut', 'WashingRoof'],
}
SKYLINE = ['FlameNorth', 'FlameSouth', 'FlameWest', 'FlamePodium']
GROUND = ['square_cobblestone', 'patterned_cobblestone', 'sandstone_blocks_04',
          'concrete_pavers_02', 'quay_paving']
# From the upstream city importer, in linear RGB.
TINT = {'MaidenTower': [.93, 1, 1.45], 'ShirvanshahPalace': [.95, 1, 1.35]}
ROLES = ['color','normal','orm']

def read_glb(path):
    with path.open('rb') as f:
        magic, version, _, size, kind = unpack('<4sIII4s', f.read(20))
        if (magic, version, kind) != (b'glTF', 2, b'JSON'):
            raise ValueError(path)
        doc = json.loads(f.read(size))
        size, kind = unpack('<I4s', f.read(8))
        raw = f.read(size)
        if kind != b'BIN\0' or len(raw) != size:
            raise ValueError(path)

    def attribute(index):
        a = doc['accessors'][index]
        b = doc['bufferViews'][a['bufferView']]
        typ = {5121:'u1', 5123:'<u2', 5125:'<u4', 5126:'<f4'}[a['componentType']]
        size = {'SCALAR':1, 'VEC2':2, 'VEC3':3, 'VEC4':4}[a['type']]
        if 'byteStride' in b:
            raise ValueError('Expected planar arrays in ' + str(path))
        data = np.frombuffer(raw, typ, a['count'] * size, a.get('byteOffset',0) + b.get('byteOffset',0))
        data = data.reshape(a['count'], size)
        return data / np.iinfo(typ).max if a.get('normalized') else data
    return doc, attribute, raw


def planar_offsets(data):
    """Group similar bit planes for DEFLATE. Arithmetic wraps at the type width."""
    values = np.ascontiguousarray(data.T).ravel()
    out = np.empty_like(values)
    out[0] = values[0]
    np.subtract(values[1:], values[:-1], out=out[1:])
    return out.tobytes()


def simplify(position, faces, spacing):
    """Only weld for the preview. Retain split normals and UVs on facade seams."""
    if not spacing or len(faces) < 400:
        return position, faces
    grid = np.rint((position - position.min(axis=0)) / spacing).astype('i8')
    key = grid[:, 0] << 40 | grid[:, 1] << 20 | grid[:, 2]
    _, cells, counts = np.unique(key, return_inverse=True, return_counts=True)
    cells = cells.reshape(-1)
    centres = np.stack([np.bincount(cells, weights=v) / counts for v in position.T], axis=1)
    vertices = cells[faces]
    a, b, c = vertices.T
    valid = (a != b) & (a != c) & (b != c)
    if not valid.any():
        return position, faces
    faces, vertices = faces[valid], vertices[valid]
    # Multiple layers of a stone may become the same face. Keep the largest
    # original face per cell triangle, avoiding tiny bevels taking over walls.
    sorted_ids = np.sort(vertices, axis=1).astype('i8')
    keys = sorted_ids[:, 0] << 42 | sorted_ids[:, 1] << 21 | sorted_ids[:, 2]
    a, b, c = position[faces].transpose(1, 0, 2)
    area = np.linalg.norm(np.cross(b-a, c-a), axis=1)
    order = np.lexsort((-area, keys))
    first = np.r_[True, np.diff(keys[order]) != 0]
    return centres[cells], faces[np.sort(order[first])]


def align_preview(pos, faces, normal, colors, uv, material):
    """Collapsed stone bevels can leave a dark inward face on the outside.

    Rebuild the face frame from its new winding. Use the material's median
    albedo as a prior for tiny crevices which are now several metres wide.
    Keep the full size model and its original vertex attributes unchanged.
    """
    points = pos[faces]
    n = np.cross(points[:,1]-points[:,0], points[:,2]-points[:,0])
    magnitude = np.linalg.norm(n,axis=1)
    keep = magnitude > 1.e-7
    if not keep.any():
        return pos, faces, normal, colors, uv
    faces = faces[keep]
    points = points[keep]
    n = n[keep] / magnitude[keep,None]
    tint = colors[faces]
    if material.startswith('Hero') and material != 'HeroGlass':
        tint = .32 * tint + .68 * np.median(colors,axis=0)
    tex = uv[faces]
    # Stone has metre-scale UVs. Avoid collapsed textures on sliver faces.
    if material in ('HeroPave','HeroStone','HeroDressed','HeroRock'):
        dominant = np.abs(n).argmax(axis=1)
        tex = np.stack([np.where((dominant==0)[:,None], points[:,:,2], points[:,:,0]),
                        np.where((dominant==1)[:,None], points[:,:,2], -points[:,:,1])], axis=2) * .51
    ids = np.arange(len(faces)*3,dtype='u4').reshape(-1,3)
    return (points.reshape(-1,3), ids, np.repeat(n,3,axis=0),
            tint.reshape(-1,3),tex.reshape(-1,2))


class Textures:
    def __init__(self, dest):
        self.dest, self.done = dest, {}

    def encode(self, raw, role, limit):
        # Embedded maps can be shared across the old city library.
        key = sha256(raw + str((role, limit)).encode()).hexdigest()[:24]
        if key not in self.done:
            name = f'{role}-{key}.webp'
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'pipe:0',
                            '-vf', f'scale=w=min(iw\\,{limit}):h=min(ih\\,{limit}):'
                            'force_original_aspect_ratio=decrease:flags=lanczos',
                            '-compression_level', '4', '-quality', '89' if role=='color' else '92',
                            str(self.dest / name)], input=raw, check=True)
            self.done[key] = name
        return self.done[key]

    def city_surface(self, folder):
        # These three Poly Haven source JPEGs are embedded verbatim in the
        # uncooked developer pack. Keep the originals read-only.
        output = {}
        for name, role in zip(['Colour', 'Bumps', 'Shade'], ROLES):
            data = (folder / (name + '.uasset')).read_bytes()
            begin = data.find(b'\xff\xd8\xff')
            end = data.find(b'\xff\xd9', begin)
            if begin < 0 or end < begin:
                raise ValueError('Missing embedded JPEG in ' + str(folder / name))
            output[role] = self.encode(data[begin:end+2], role, 1536 if role != 'orm' else 768)
        return output

    def material(self, doc, raw, idx, model):
        src = doc['materials'][idx]
        pbr = src.get('pbrMetallicRoughness', {})
        out = {'name': src['name'], 'base': pbr.get('baseColorFactor', [1,1,1,1])[:3],
               'metal': pbr.get('metallicFactor', 1), 'rough': pbr.get('roughnessFactor', 1)}
        if model in TINT and src['name'] in ('HeroStone','HeroDressed','HeroPave','HeroRock'):
            out['base'] = TINT[model]
        for role, spec in zip(ROLES, [pbr.get('baseColorTexture'), src.get('normalTexture'),
                                      pbr.get('metallicRoughnessTexture')]):
            if not spec:
                continue
            image = doc['images'][doc['textures'][spec['index']]['source']]
            view = doc['bufferViews'][image['bufferView']]
            offset = view.get('byteOffset', 0)
            limit = 1536 if role != 'orm' else 768
            if model.startswith('Flame'):
                limit = 512
            out[role] = self.encode(raw[offset:offset+view['byteLength']], role, limit)
        return out


class LandmarkTextures(Textures):
    def encode(self, raw, role, limit):
        if not raw.startswith(b'\xff\xd8\xff'):
            raise ValueError('Expected the original JPEG material')
        name = f'{role}-{sha256(raw).hexdigest()[:24]}.jpg'
        if name not in self.done:
            (self.dest / name).write_bytes(raw)
            self.done[name] = name
        return name


class Pack:
    def __init__(self, textures, exact=False):
        self.exact = exact
        self.textures = textures
        self.table = {}
        self.payload = bytearray()

    def primitive(self, model, pos, normal, colors, uv, faces, material, bounds=None):
        ids, refs = np.unique(faces.ravel(), return_inverse=True)
        pos, uv = pos[ids], uv[ids]
        if self.exact:
            # Difference-code the original IEEE 754 bits. Arithmetic on floats
            # instead of unsigned words could lose low bits on reconstruction.
            self.table.setdefault(model, []).append({
                'byte': len(self.payload), 'points': len(pos), 'indices': len(refs),
                'native': True, 'surface': material})
            for plane in (pos, uv, normal[ids]):
                self.payload.extend(planar_offsets(plane.astype('<f4',copy=False).view('<u4')))
            self.payload.extend(planar_offsets(np.rint(colors[ids]*255).astype('u1')))
            self.payload.extend(bytes(-len(self.payload)%4))
            self.payload.extend(planar_offsets(refs.reshape(-1).astype('<u4')))
            return
        low, span = bounds if bounds is not None else (pos.min(0), np.ptp(pos, axis=0))
        step = np.maximum(span, .0001) / 65535
        offset = uv.min(0)
        scale = np.maximum(np.ptp(uv, axis=0), .0001) / 65535
        self.table.setdefault(model, []).append({
            'byte': len(self.payload), 'points': len(pos), 'indices': len(refs),
            'origin': low.tolist(), 'step': step.tolist(),
            'uv0': offset.tolist(), 'uvStep': scale.tolist(), 'surface': material})
        self.payload.extend(planar_offsets(np.rint((pos-low)/step).astype('<u2')))
        self.payload.extend(planar_offsets(np.rint((uv-offset)/scale).astype('<u2')))
        self.payload.extend(planar_offsets(np.rint(np.clip(normal[ids],-1,1)*127).astype('i1')))
        self.payload.extend(planar_offsets(np.rint(np.clip(colors[ids],0,1)*255).astype('u1')))
        self.payload.extend(planar_offsets(refs.reshape(-1).astype('<u4' if len(pos)>65535 else '<u2')))
        if len(self.payload)%4:
            self.payload.extend(bytes(-len(self.payload)%4))

    def add(self, path, names=None, spacing=0, far=False):
        doc, read, raw = read_glb(path)
        meshes = {m['name']:m for m in doc['meshes']}
        for name in (names or meshes):
            for p in meshes[name]['primitives']:
                material = self.textures.material(doc, raw, p['material'], name)
                attrs = p['attributes']
                pos = read(attrs['POSITION'])
                normals = read(attrs['NORMAL'])
                col = read(attrs['COLOR_0'])[:,:3] if 'COLOR_0' in attrs else np.ones_like(pos)
                uv = read(attrs['TEXCOORD_0']) if 'TEXCOORD_0' in attrs else np.zeros((len(pos),2))
                faces = read(p['indices']).reshape(-1,3)
                cell = spacing
                if far:
                    if name != 'FlamePodium' and material['name'] != 'Glass':
                        continue
                    cell = 4 if name != 'FlamePodium' else 6
                elif spacing and material['name'] in ('HeroLeaf','HeroIron','HeroDark','HeroWood'):
                    cell = spacing * .5
                pos, faces = simplify(pos, faces, cell)
                if spacing and not far:
                    pos, faces, normals, col, uv = align_preview(
                        pos, faces, normals, col, uv, material['name'])
                self.primitive(name, pos, normals, col, uv, faces, material)

    def save(self, dest, meta=None):
        header = json.dumps({'models':self.table, 'extra':meta}, separators=(',',':'),
                            allow_nan=False).encode()
        header += b' ' * (-len(header)%4)
        n = sum(part['indices']//3 for m in self.table.values() for part in m)
        with dest.open('wb') as out, gzip.GzipFile(filename='', fileobj=out, mode='wb',
                                                compresslevel=6, mtime=0) as stream:
            stream.write(pack('<I',len(header)))
            stream.write(header)
            stream.write(self.payload)
        print(dest.name, len(self.table), 'models', n, 'triangles', dest.stat().st_size, 'bytes', flush=True)


def sites(content):
    city = json.loads((content/'City/Data/city.json').read_bytes())
    marks = {m['model']:m for m in city['landmarks']}
    layouts = json.loads((HERE/'site_layout.json').read_bytes())
    for layout in layouts:
        anchor = marks[layout['model']]['at']
        azimuth = radians(layout['thetaDegrees'])
        layout['marks'] = {}
        for name in [layout['model'],*SKYLINE]:
            src = marks[name]
            a = src['at']
            x, z = a[0]-anchor[0], anchor[1]-a[1]
            layout['marks'][name] = [
                layout['localX'] + cos(azimuth)*x - sin(azimuth)*z,
                a[2]-anchor[2],
                layout['localZ'] + sin(azimuth)*x + cos(azimuth)*z,
                -radians(src['turn'])-azimuth]
    return layouts


def main(source,dest,content):
    dest.mkdir(parents=True,exist_ok=True)
    textures = Textures(dest)
    layouts = sites(content)
    kit = Pack(textures)
    for folder, names in KIT.items():
        kit.add(source / (folder+'.glb'), names)
    surfaces = {key:textures.city_surface(content/'City/Surfaces'/key) for key in GROUND}
    kit.save(dest/'icheri.bin', {'ground':surfaces, 'layouts':layouts})
    originals = LandmarkTextures(dest)
    for layout, spacing in zip(layouts,[.47,.88,1.10]):
        model=layout['model']
        for suffix,step in [('-lite',spacing),('-medium',spacing*.42),('',0)]:
            if suffix == '-lite' and model == 'DoubleGates':
                continue  # both lower modes keep the vault shell
            packer = Pack(textures) if suffix else Pack(originals, exact=True)
            path = source/'heroes'/(model+'.glb')
            if suffix == '-medium' and model == 'DoubleGates':
                add_gate(packer, *read_glb(path))
            else:
                packer.add(path, [model], step)
            packer.save(dest/(model+suffix+'.bin'))
    skyline=Pack(textures)
    for name in SKYLINE:
        skyline.add(source/'heroes'/(name+'.glb'),[name],far=True)
    skyline.save(dest/'skyline.bin')
    (dest/'CREDITS.txt').write_text(__doc__,encoding='utf8')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('art',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--content', type=Path, default=Path('/workspace/Qala_UE58/Content'))
    args=parser.parse_args()
    main(args.art,args.output,args.content)
