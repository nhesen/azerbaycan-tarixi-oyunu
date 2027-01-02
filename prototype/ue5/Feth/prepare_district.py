"""Bake the three playable neighbourhoods from Baku Drive's v1 developer packs.

Requires Python, NumPy, ffmpeg and pyooz==0.0.8 (build-time decoder only).
python3 -B prepare_district.py --content /workspace/Qala_UE58/Content \
    --art /workspace/baku-drive/art --output /workspace/scratch/improveDistrict

Baku Drive by orzazade and contributors, CC BY 4.0. ODbL map sources in
../Atlas/ODbL.md and ../UE_Baki/CREDITS.md. Only open City and art assets
are used. Cropped, reoriented, simplified and relit for the browser.
"""
import argparse
import gzip
import json
import math
import mmap
from pathlib import Path
import struct
import zlib

import numpy as np
import ooz

from prepare_map import atlas_shapes
import prepare_skyline as skyline
from prepare_world import read_glb, simplify

LAYOUT = Path(__file__).with_name('site_layout.json')
KIT = {
    'trees/Trees': '', 'street/Street': '', 'astra/Promenade': '',
    'oldcity/OldCity': '', 'oldcity/Wall': '', 'seafront/Shore': '',
    'parts/openings/Openings': 'Own', 'parts/stone/Stone': 'Own',
    'parts/balconies/Balconies': 'Own', 'roofs/Roofs': 'Roof',
    'shops/Shops': 'Shop', 'spans/StreetLife': 'Life',
    'spans/Fountains': 'Fount', 'spans/RoadWalls': 'Side',
    'spans/Statues': 'Stat',
}
# Stylised averages for material masks that encode traffic/wear/vegetation,
# not albedo. Other surfaces use the original per-vertex linear colours.
PALETTE = {
    'roads': [.080,.079,.075], 'cobbles': [.171,.164,.141],
    'ground': [.26,.215,.143], 'water': [.055,.245,.295],
    'skinglass': [.07,.16,.21], 'wallglass': [.14,.22,.255],
}
# Author-supplied four-storey façade tiles. The Bays kit uses Stalin's
# wall sheet in the original material library, too.
WALLS = {'wall'+key.lower():key for key in ('Yard','OldCity','Soviet5','Soviet9','Tower','Stalin')}
WALLS['wallbays'] = 'Stalin'
RADIUS = 232
DETAIL, BATTLE, SURVEY, OUTER, FOLIAGE = 1, 2, 4, 8, 16
# Shared cut with prepare_survey.py, measured from the playable square.
INSET = 24
# The exit through Qoşa Qala opens onto this street. Use the same boundary
# for the two detail layers, without extending the court or moving any actors.
GATE_STREET = (-30, 40, -105, -57)  # local metres, x bounds then z bounds


def decompress(path):
    """Read the source mesh description in the pinned v1 static mesh packages."""
    package = path.read_bytes()
    start = package.index(bytes.fromhex('b7756362'))
    header = memoryview(package)[start:]
    crc, method, _, _, exponent, count, size, stored = struct.unpack_from('>I4BIQQ', header, 4)
    pos = 64 + count * 4
    if (method != 3 or exponent != 18 or not 0 < size < 128 * 1024**2 or
            count != math.ceil(size / 2**exponent) or stored > len(header) or
            zlib.crc32(header[8:pos]) != crc):
        raise ValueError(f'Unexpected developer asset header in {path}')
    lengths = struct.unpack_from(f'>{count}I', header, 64)
    if pos + sum(lengths) != stored:
        raise ValueError(f'Bad block lengths in {path}')
    raw = bytearray()
    for length in lengths:
        block = bytes(header[pos:pos+length])
        expected = min(1 << exponent, size - len(raw))
        raw.extend(block if length == expected else ooz.decompress(block, expected))
        pos += length
    if len(raw) != size:
        raise ValueError(f'Incomplete mesh in {path}')
    return raw


def attribute(data, label, width):
    tag = label.encode() + b'\0'
    start = data.index(tag) + len(tag)
    kind, dim, count, channels, _, stride, length = struct.unpack_from('<7I', data, start)
    if channels != 1 or length != count * dim or stride != width * 4:
        raise ValueError(f'Unexpected layout for {label}')
    dtype = '<u4' if kind == 4 else '<f4'
    return np.frombuffer(data, dtype, length * width, offset=start+28).reshape(-1, width)


def mesh(path, wall_uv=False):
    data = decompress(path)
    # Source vertices split into instances at material and smoothing seams.
    points = attribute(data, 'Position ', 3)
    ids = attribute(data, 'VertexIndex', 1).ravel()
    pos = points[ids][:, [0, 2, 1]] * .01
    normals = attribute(data, 'Normal', 3)[:, [0, 2, 1]]
    rgb = attribute(data, 'Color', 4)[:, :3].copy()
    faces = attribute(data, 'VertexInstanceIndex', 1).reshape(-1, 3)
    if wall_uv:
        return pos, normals, rgb, faces, attribute(data, 'TextureCoordinate', 2)
    return pos, normals, rgb, faces


def copies(city, package):
    """Read citygen's placements after the transformation in BakuCrowd.cpp.

    In v1 UE saved BakuCrowd_<number> batches in lexicographic order.
    Cross-check the counts, matrix layout and three custom floats per copy
    against city.json before interpreting a batch. Never scan the bulk arrays.
    """
    offset = 0
    for i in sorted(range(len(city['copies'])), key=str):
        entry = city['copies'][i]
        n = entry['count']
        tag = struct.pack('<III', 1, 128, n)
        start = package.find(tag, offset, offset + (3_000_000 if not offset else 16000))
        data = start + len(tag)
        colors = data + n * 128
        if start < 0 or struct.unpack_from('<II', package, colors) != (4, 3*n):
            raise ValueError(f"Unexpected Baku Drive layout at {entry['part']}")
        matrices = np.ndarray((n, 4, 4), '<f8', package, data)
        rgb = np.ndarray((n, 3), '<f4', package, colors + 8)
        offset = colors + 8 + 12 * n
        if not np.all(matrices[:, 3, 3] == 1):
            raise ValueError('Invalid instance transform')
        yield entry['part'], matrices, rgb


def turn(degrees):
    # Row vectors. Positive site rotation in the X/Z plane is negative Three yaw.
    c, s = math.cos(math.radians(degrees)), math.sin(math.radians(degrees))
    return np.array([[c,0,s], [0,1,0], [-s,0,c]])


def axes(at):
    x, y, z = at
    return np.array([x, z, -y])


def border(p):
    return np.maximum(np.abs(p[..., 0]-6), np.abs(p[..., 2]+1)) - 32


def pavement(kind, rgb):
    if kind in PALETTE:
        rgb[:] = PALETTE[kind]
    elif kind == 'grass':
        rgb[:] = np.array([.21,.175,.065]) + rgb[:, :1] * [-.098,-.011,-.025]
    elif kind.startswith('wall'):
        rgb *= [.40,.33,.26]
    elif kind.startswith('pave'):
        rgb[:] = np.clip(rgb * 1.45, .066, .55)
    elif kind.startswith('skin') or kind == 'houses':
        rgb *= [1.08,1.15,1.32]


def wall(name):
    return name.startswith('CityWall')


def building(name):
    return name.startswith('Lane') or wall(name)


class District:
    def __init__(self, layout, city):
        self.theta = layout['thetaDegrees']
        self.name = layout['model']
        self.anchor = axes(next(l['at'] for l in city['landmarks'] if l['model'] == self.name))
        self.rot = turn(layout['thetaDegrees'])
        self.offset = np.array([layout['localX'], 0, layout['localZ']])
        # Same sun orientation as daylight.js, transformed with the district.
        az, alt = math.radians(-43-layout['thetaDegrees']), math.radians(33)
        self.sun = np.array([math.cos(alt)*math.sin(az), math.sin(alt), math.cos(alt)*math.cos(az)])
        self.origin = self.anchor - self.offset @ self.rot.T
        self.chunks = []
        self.facades = {}
        self.placements = {}
        self.summary = {'tiles': 0, 'copies': 0, 'landmarks': 0}

    @property
    def survey_radius(self):
        # Broad phase for tile and instance selection before rotating.
        return {'DoubleGates':115,'MaidenTower':110,'ShirvanshahPalace':140}[self.name]

    def in_survey(self, points):
        inside = border(points) < INSET
        x, z = points[...,0], points[...,2]
        if self.name != 'DoubleGates':
            # The anchor of the tower and the palace gardens lies beyond
            # the tactical inset. Keep their original approaches and trees.
            radius = 52 if self.name == 'MaidenTower' else 40
            return inside | ((x-self.offset[0])**2 + (z-self.offset[2])**2 < radius**2)
        left, right, far, near = GATE_STREET
        return inside | ((left <= x) & (x <= right) & (far <= z) & (z <= near))

    def layer(self, points):
        # Only the innermost city blocks are replaced by the tactical board.
        return np.where(border(points)<INSET, BATTLE, np.where(self.in_survey(points), OUTER, 0))

    def without_proxies(self, kind, pos, faces):
        if self.name != 'ShirvanshahPalace' or kind != 'houses':
            return faces
        # Two v1 map extrusions overlap the palace, covering the same chambers
        # as the dressed stone. Match the duplicate roof plane and footprint
        # relative to the source mark, independent of tile or triangle order.
        local = pos[faces]-self.anchor
        duplicate = ((np.abs(local[:,:,1].max(1)+.03)<.001) &
                     (local[:,:,0].max(1)<-11) & (local[:,:,0].min(1)>-40) &
                     (local[:,:,2].min(1)>-6) & (local[:,:,2].max(1)<23))
        return faces[~duplicate]

    def add(self, points, normals, tint, faces, detail=False, sheet=None):
        if not len(faces):
            return
        # Pre-light distant geometry, keeping its original normals and leaving
        # real-time shadows and PBR work to the fighters and hero landmarks.
        sun = np.maximum(0, normals @ self.sun)
        light = ((.54 + .18 * normals[:,1])[:,None] * [.96,1,1.08] +
                 sun[:,None] * [1.05,.91,.77])
        shade = np.sqrt(np.clip(tint * light, 0, 1))
        flags = np.broadcast_to(np.uint8(detail), len(faces))
        if sheet:
            # Unlike the skyline projections these have native UE texture
            # coordinates. Floor numbers increase upwards on the geometry.
            name, uv = sheet
            for flag in np.unique(flags):
                ids = faces[flags==flag]
                self.facades.setdefault((name,int(flag)),[]).append(
                    (points[ids], shade[ids], uv[ids]*[1,-1]))
        else:
            self.chunks.append((points[faces], shade[faces], flags))

    def terrain(self, kind, geometry):
        p, normals, rgb, faces = geometry[:4]
        sheet = (WALLS[kind],geometry[4]) if kind in WALLS else None
        faces = self.without_proxies(kind,p,faces)
        pos = (p - self.origin) @ self.rot
        tri = pos[faces]
        centers = tri.mean(axis=1)
        distance = np.hypot(centers[:,0], centers[:,2])
        building_surface = kind.startswith(('skin', 'wall')) or kind in ('houses', 'roofs')
        clearance = border(tri)
        keep = ((distance < RADIUS) & (clearance.max(axis=1) > -2))
        if building_surface:
            clip = (clearance.min(axis=1) <= 1) | (border(centers) <= 1)
            # Long faces crossing the court can be kept in survey mode.
            restore = (distance < RADIUS) & clip & ~self.in_survey(centers)
            self.add(pos, normals @ self.rot, rgb, faces[restore], SURVEY, sheet)
            keep &= ~clip
        if not keep.any():
            return
        self.summary['tiles'] += 1
        # Regrade only the seam into the flat 6v6 tactical court.
        if not building_surface:
            mix = np.clip((border(pos)-1)/11, 0, 1)
            mix = mix*mix*(3-2*mix)
            pos[:,1] = mix * pos[:,1] - .09*(1-mix)
        # The distant path uses vertex colours. Fade the projected scan's
        # average albedo into that layer where the avenue recedes from view.
        if self.name == 'DoubleGates' and (kind.startswith('pave') or kind == 'cobbles'):
            left, right, far, near = GATE_STREET
            side = np.maximum(left-pos[:,0],pos[:,0]-right)
            edge = np.maximum.reduce([side, far-pos[:,2], pos[:,2]-near])
            fade = np.clip(1-edge/28, 0, 1)[:,None]
            albedo = [.085,.087,.074] if kind in ('cobbles','pavesetts') else [.141,.117,.099]
            rgb = rgb*(1-fade) + albedo*fade
        mode = self.layer(centers[keep])
        if kind in ('kerbs', 'letters', 'lines'):
            mode |= DETAIL
        self.add(pos, normals @ self.rot, rgb, faces[keep], mode, sheet)

    def record(self, name, matrix, loc, tint, landmark=False, foliage=None):
        d = math.hypot(loc[0], loc[2])
        if d > (RADIUS if landmark or building(name) else 96):
            if foliage is not None and d < RADIUS:
                self.distant_tree(foliage, matrix, loc, tint)
            return
        if border(loc) < (1 if landmark or building(name) else 4):
            return
        self.placements.setdefault(name, []).append((matrix,loc,tint,landmark))

    def distant_tree(self, plant, matrix, loc, tint):
        # Original survey trees already cover this inset, including the
        # separate gardens around the tower and palace.
        if self.in_survey(loc):
            return
        xyz, normals, colors, faces = plant
        points = xyz @ matrix + loc
        # Leave both light probe volumes untouched, including the shift
        # for the siege at the actual gate. Allow 1 cm for quantisation.
        lo, hi = points.min(0), points.max(0)
        shifts = [(0,0), (1.35,39.33)] if self.name == 'DoubleGates' else [(0,0)]
        for dx, dz in shifts:
            if (lo[0]+dx<72.01 and hi[0]+dx>-72.01 and
                    lo[2]+dz<84.01 and hi[2]+dz>-84.01):
                return
        norm = normals @ np.linalg.inv(matrix).T
        norm /= np.maximum(np.linalg.norm(norm,axis=1)[:,None],1e-7)
        self.add(points,norm,colors*tint,faces,FOLIAGE)
        self.summary['foliage'] = self.summary.get('foliage',0)+1

    def decorate(self, name, chunks):
        for matrix, loc, tint, landmark in self.placements[name]:
            self.summary['landmarks' if landmark else 'copies'] += 1
            layer = int(self.layer(loc))
            for xyz, normal, color, faces, detail in chunks:
                pos = xyz @ matrix + loc
                if border(pos).min() < .25:
                    faces = faces[border(pos[faces]).min(axis=1) > .25]
                norm = normal @ np.linalg.inv(matrix).T
                norm /= np.maximum(np.linalg.norm(norm, axis=1)[:,None], 1e-7)
                self.add(pos, norm, color * tint, faces, detail | layer)

    def save(self, path):
        # Spatial bins let Three reject whole blocks outside the camera frustum.
        pos, colors, detail = (np.concatenate(parts) for parts in zip(*self.chunks))
        write_geometry(path, self.name, self.summary, pos, colors, detail, 48, 100, self.facades)


def write_geometry(path, name, stats, pos, colors, flags, tile, scale, facades=None, **meta):
    centers = pos.mean(axis=1)
    if not np.isfinite(pos).all() or np.abs(pos).max()*scale >= 32767:
        raise ValueError('Invalid district coordinates')
    # Five flag bits cover the three site masks and two horizon detail levels.
    keys = (np.floor(centers[:,0]/tile).astype(int)*8192 +
            np.floor(centers[:,2]/tile).astype(int)*32 + flags)
    order = np.argsort(keys, kind='stable')
    cuts = np.flatnonzero(np.diff(keys[order])) + 1
    payload = bytearray()
    blocks = []
    for which in np.split(order, cuts):
        vertices = np.rint(pos[which]*scale).astype('<i2').reshape(-1,3)
        shades = np.rint(colors[which]*255).astype('u1').reshape(-1,3)
        blocks.append([len(payload), len(vertices), int(flags[which[0]])])
        payload.extend(vertices.tobytes())
        payload.extend(shades.tobytes())
        if len(payload)%2:
            payload.append(0)
    wall_count = 0
    for (sheet,flag), chunks in sorted((facades or {}).items()):
        xyz, rgb, uv = (np.concatenate(parts) for parts in zip(*chunks))
        if not np.isfinite(xyz).all() or np.abs(xyz).max()*scale >= 32767:
            raise ValueError('Invalid façade coordinates')
        if not np.isfinite(uv).all() or np.abs(uv).max()*2048 >= 32767:
            raise ValueError('Façade UVs exceed the fixed-point range')
        # Small per-site batches, one draw per sheet and visibility mask.
        blocks.append([len(payload), 3*len(xyz), flag, sheet])
        payload.extend(np.rint(xyz*scale).astype('<i2').tobytes())
        payload.extend(np.rint(rgb*255).astype('u1').tobytes())
        if len(payload)%2:
            payload.append(0)
        payload.extend(np.rint(uv*2048).astype('<i2').tobytes())
        wall_count += len(xyz)
    if wall_count:
        stats['facades'] = wall_count
    stats['triangles'] = len(pos) + wall_count
    header = json.dumps(dict(model=name, blocks=blocks, stats=stats, scale=scale, **meta),
                        separators=(',',':')).encode()
    header += b' ' * (len(header)%2)
    path.write_bytes(gzip.compress(struct.pack('<I',len(header)) + header + payload,
                                   compresslevel=5, mtime=0))
    print(name, stats, path.stat().st_size, 'bytes', flush=True)


def crowns(name, points, color, far=False):
    """Fit closed lobes to the original leaf clusters, avoiding floating cards."""
    samples = points[::max(1, len(points)//5000)]
    # A central crown plus a lobe for each major group of branches.
    lobes = [samples]
    columns, rows = (6, 3) if far else (8, 4)
    count = 4 if far else (3 if len(samples) < 1000 else 6)
    if far and name.startswith(('Bush','Oleander','Hedge')):
        count = 1
    while len(lobes) < count:
        index = max(range(len(lobes)),key=lambda i: np.ptp(lobes[i],axis=0).max())
        cloud = lobes.pop(index)
        order = np.argsort(cloud[:,np.ptp(cloud,axis=0).argmax()])
        lobes.extend(np.array_split(cloud[order],2))
    clusters = [samples,*lobes] if count > 1 else [samples]
    positions, normals, faces = [], [], []
    for i, cloud in enumerate(clusters):
        if len(cloud) < 10:
            continue
        lo, hi = np.percentile(cloud, [2,98], axis=0)
        radius = (hi-lo) * (.48 if i == 0 else .60)
        center = (hi+lo) * .5
        for row in range(rows+1):
            tilt = (row-rows/2)*np.pi/rows
            first = len(positions)
            for col in range(columns):
                a = (col+row*.37)*np.pi/(columns/2)
                normal = np.array([math.cos(a)*math.cos(tilt),math.sin(tilt),math.sin(a)*math.cos(tilt)])
                noise = math.cos(tilt)*math.sin(17*col + row*4 + i)
                if far:
                    # Slight lean avoids aligned tips on the reduced lobes.
                    normal[1] += .17*noise
                    normal[0] += .32*math.cos(2.4*i)*math.sin(tilt)
                    normal[2] += .32*math.sin(2.4*i)*math.sin(tilt)
                    normal /= np.linalg.norm(normal)
                positions.append(center + radius * normal * (1 + .14*noise))
                normals.append(normal)
                if row:
                    u,v = first + col, first + (col+1)%columns
                    if row > 1:
                        faces.append([u-columns, u, v-columns])
                    if row < rows:
                        faces.append([u, v, v-columns])
    normals = np.array(normals)
    # Canopy interiors receive less skylight than the crown.
    base = np.median(color,axis=0)
    flecks = np.sin(363.1*normals[:,0:1] + 84.3*normals[:,2:3])
    if far:
        flecks += .84*np.sin(np.arange(len(flecks))[:,None]*2.72)
    if name == 'Oleander':
        base = np.where(flecks > .55,base,[.105,.168,.045])
    colors = base * (.82+.36*normals[:,1:2]+.25*flecks)
    return np.array(positions), normals, colors, np.array(faces)


def distant_trees(doc, read, _):
    """Compact silhouettes fitted to the v1 crowns and stem diameters."""
    trees = {}
    for mesh in doc['meshes']:
        name = mesh['name']
        parts = {doc['materials'][p['material']]['name']:p['attributes'] for p in mesh['primitives']}
        if name == 'TreePit' or 'Leaves' not in parts:
            continue
        leaf = parts['Leaves']
        color = read(leaf['COLOR_0'])[::23,:3]*[.46,.59,.67]
        pos, normal, tint, faces = crowns(name, read(leaf['POSITION']), color, far=True)
        if name != 'HedgePiece':
            bark = read(parts['Bark']['POSITION'])
            width = np.ptp(bark[bark[:,1]<.04][:,[0,2]],axis=0)
            center = (pos.min(0)+pos.max(0))*.5
            ring = np.array([[1,0,0],[0,0,1],[-1,0,0],[0,0,-1]])
            base = ring*[width[0]/2,0,width[1]/2]
            stem = np.concatenate([base+[0,bark[:,1].min(),0],.6*base+center])
            wood = np.median(read(parts['Bark']['COLOR_0'])[::23,:3],axis=0)*[.29,.19,.12]
            k = np.arange(4) + len(pos)
            j = np.roll(k,-1)
            pos = np.vstack([pos,stem])
            normal = np.vstack([normal, ring, ring])
            tint = np.vstack([tint,np.tile(wood,(8,1))])
            faces = np.vstack([faces,np.c_[k,k+4,j],np.c_[j,k+4,j+4]])
        trees[name] = pos, normal, tint, faces
    return trees


def art_mesh(doc, read, item, landmark, tree):
    name = item['name']
    chunks = []
    for part in item['primitives']:
        attrs = part['attributes']
        pos = read(attrs['POSITION'])
        normal = read(attrs['NORMAL'])
        col = read(attrs['COLOR_0'])[:,:3] if 'COLOR_0' in attrs else np.ones_like(pos)
        faces = read(part['indices']).reshape(-1,3)
        paint = doc['materials'][part['material']]['name']
        if 'Pane' in paint:
            col = np.tile([.072,.108,.135], (len(pos),1))
        elif paint == 'Bark':
            col = col * [.29,.19,.12]
        elif paint == 'Leaves':
            col = col * [.46,.59,.67]
        elif paint.startswith('Hero'):
            col = col * [1,1,1.18]
        elif paint.startswith('Tint'):
            col = col * [.55,.47,.37]
        # In the original lane models the wall, individual blocks, stores
        # and trim are separate layers. Keep the shell and glass in their
        # original planes. Welding irregular stone into neighbouring window
        # frames would break the silhouette, especially on the balconies.
        if name.startswith('Lane'):
            a, b, c = pos[faces].transpose(1,0,2)
            area = .5 * np.linalg.norm(np.cross(b-a,c-a),axis=1)
            limit = .42 if paint in ('HeroStone','HeroPave','HeroCoat') else .075
            faces = faces[area > limit]
        elif name == 'HajinskiHouse':
            # The avenue across the Maiden Tower sightline is unusually exposed.
            # Keep its original window reveals, mullions and cupola intact.
            a, b, c = pos[faces].transpose(1,0,2)
            area = .5 * np.linalg.norm(np.cross(b-a,c-a),axis=1)
            faces = faces[area > .004]
        elif landmark:
            step = .65 if wall(name) else 1.1
            if paint in ('HeroIron','HeroPlain','HeroWood','HeroPane'):
                step = .45
            if name == 'TowerGarden':
                step = .18
            pos, faces = simplify(pos, faces, step)
            # Blend local variations within a material after simplification.
            if paint.startswith('Hero'):
                col = .42*col + .58 * np.median(col,axis=0)
        elif tree:
            if paint == 'Leaves' and name != 'TreePit':
                pos, normal, col, faces = crowns(name, pos, col)
            else:
                step = max(.2, np.ptp(pos,axis=0).max() / 19)
                pos, faces = simplify(pos, faces, step)
        else:
            step = .23 if name.endswith(('Statue','Pool','Fountain')) else .16
            pos, faces = simplify(pos, faces, step)
            a, b, c = pos[faces].transpose(1,0,2)
            area = .5 * np.linalg.norm(np.cross(b-a,c-a),axis=1)
            faces = faces[area > .021]
        if not len(faces):
            continue
        ids, links = np.unique(faces.ravel(),return_inverse=True)
        detail = not (landmark or building(name) or tree)
        chunks.append((pos[ids], normal[ids], col[ids], links.reshape(-1,3), detail))
    return chunks



def horizon(city_dir, city, districts, output, art=None):
    """One shared geographic mesh, rooted near the middle of the Old City.

    The original drive terrain and roads are sampled more densely near the
    action. In medium and high detail, original Baku Drive landmarks replace
    matching ODbL footprints. Flame Towers are loaded separately by world.js.
    """
    center = np.array([-600., 0., 300.])
    sea = city['sea_level']
    offsets = np.r_[np.arange(0,420,12), np.arange(420,1400,28), np.arange(1400,3200,65)]
    axis = np.r_[-offsets[:0:-1], offsets]
    side = len(axis)
    cuts = (axis[1:]+axis[:-1])*.5
    sums = np.zeros(side*side)
    counts = np.zeros_like(sums)
    for path in sorted((city_dir/'Tiles').glob('tile_*/ground_*.uasset')):
        _, col, row = path.stem.split('_')
        x = city['west'] + (float(col)+.5)*city['tile'] - center[0]
        z = -city['south'] - (float(row)+.5)*city['tile'] - center[2]
        if math.hypot(x,z) > 3460:
            continue
        paths = [path]
        if math.hypot(x,z) < 1600:
            skin = city_dir/'Tiles'/f'skin_{col}_{row}'
            paths.extend(sorted(skin.glob('roads_*.uasset')))
            if math.hypot(x,z) < 800:
                paths.extend(sorted(skin.glob('pave*_*.uasset')))
                paths.extend(sorted(skin.glob('cobbles_*.uasset')))
        for surface in paths:
            pos = attribute(decompress(surface), 'Position ', 3)
            u = np.searchsorted(cuts,pos[:,0]*.01-center[0])
            v = np.searchsorted(cuts,pos[:,1]*.01-center[2])
            bins = v * side + u
            counts += np.bincount(bins, minlength=side*side)
            sums += np.bincount(bins, weights=pos[:,2]*.01, minlength=side*side)
    # Interpolate only missing cells under large blocks, piers and monuments.
    grid = np.divide(sums,counts,out=np.full_like(sums,np.nan),where=counts>0).reshape(side,side)
    for _ in range(4):
        around = np.lib.stride_tricks.sliding_window_view(np.pad(grid, 1, constant_values=np.nan), (3,3))
        weight = np.isfinite(around).sum(axis=(2,3))
        patch = np.nansum(around,axis=(2,3)) / np.maximum(weight,1)
        grid = np.where(np.isnan(grid) & (weight>0),patch,grid)
    grid = np.nan_to_num(grid, nan=sea-4)
    xx,zz = np.meshgrid(axis,axis)
    towers = [axes(m['at'])-center for m in city['landmarks'] if m['model'].startswith('Flame')]
    # Keep the hill continuous beneath the separate models, including the podium.
    for x,y,z in towers:
        d = np.hypot(xx-x,zz-z)
        grid += np.clip((82-d)/52,0,1) * np.maximum(0,y-grid)
    # Only the near overlap is lowered. Preserve the exact model footing
    # elevations at the towers beyond the edge of the detailed district.
    dip = np.clip((620 - np.hypot(xx,zz)) / 130,0,1)
    vertices = np.stack([xx,grid-.9*dip,zz],axis=-1).reshape(-1,3)
    a = np.arange(side*side).reshape(side,side)[:-1,:-1].ravel()
    triangles = np.vstack([np.stack([a,a+side,a+1],axis=1),
                           np.stack([a+1,a+side,a+side+1],axis=1)])
    terrain = vertices[triangles]
    p = terrain.mean(axis=1)
    terrain = terrain[(p[:,1]>sea-3) & (np.hypot(p[:,0],p[:,2]) < 3100)]
    site_origins = np.array([d.origin-center for d in districts])
    def mask(x,z,radius):
        result = np.zeros_like(x,dtype='u1')
        for i, (u,_,v) in enumerate(site_origins):
            result |= ((x-u)**2+(z-v)**2 > radius**2).astype('u1') << i
        return result
    # Overlap with the outermost street surface, reduced slightly in height.
    p = terrain.mean(axis=1)
    flags = mask(p[:,0],p[:,2],RADIUS-23)
    native, fallback = 8, 16
    models = []
    if art is not None:
        relief = vertices[:,1].reshape(side,side)
        for mark in city['landmarks']:
            name = mark['model']
            if name not in skyline.STEPS or not (art/'heroes'/(name+'.glb')).is_file():
                continue
            origin = axes(mark['at'])-center
            # Same anchor and radius as District.record. Inside the radius the
            # detailed neighbourhood already places this model.
            sites = int(mask(origin[0],origin[2],RADIUS))
            if sites:
                models.append(skyline.Landmark(art,name,origin,turn(mark['turn']),
                                               sites,axis,relief,sea))
    buildings, paints, modes = [], [], []
    footprints = Path(__file__).resolve().parents[1]/'Atlas'/'Data.js'
    count, replaced = 0, 0
    tower_xz = [t[[0,2]] for t in towers]
    for layer, height, ring in atlas_shapes(footprints):
        if layer not in (8,9) or len(ring) < 3:
            continue
        x = sum(q[0] for q in ring)/len(ring) - center[0]
        z = -sum(q[1] for q in ring)/len(ring) - center[2]
        distance = math.hypot(x,z)
        if distance > 2750 or (distance > 1600 and height < 25) or (distance > 850 and height < 7):
            continue
        if any(math.hypot(x-u,z-v) < 46 for u,v in tower_xz):
            continue
        group = int(mask(x,z,RADIUS+6))
        if not group:
            continue
        outline = np.array(ring) * [1,-1] - center[[0,2]]
        h = grid[np.searchsorted(cuts,outline[:,1]),np.searchsorted(cuts,outline[:,0])]
        ground = np.median(h)
        if ground < sea:
            continue
        count += 1
        n = len(ring)
        roof = np.column_stack([outline[:,0], np.full(n,ground+height), outline[:,1]])
        base = roof.copy()
        base[:,1] = h.min() - 3
        others = np.roll(roof,-1,axis=0)
        lower = np.roll(base,-1,axis=0)
        walls = np.concatenate([np.stack([roof,base,others],axis=1),
                                np.stack([base,lower,others],axis=1)])
        cap = np.stack([roof,others,np.tile(roof.mean(axis=0),(n,1))],axis=1)
        # A proxy gets a low-only copy for the views with an actual
        # replacement. All other views retain their original geometry.
        matched = group & skyline.replacement(models,outline,height)
        layers = [group & ~matched]
        if matched:
            replaced += 1
            layers.append(matched | fallback)
        limestone = [.32,.255,.17] if height < 30 else [.235,.235,.24]
        for layer in layers:
            if layer:
                buildings.extend([walls,cap])
                paints.extend([np.tile(limestone,(2*n,1)), np.tile([.14,.125,.1],(n,1))])
                modes.extend([layer]*(3*n))
    for model in models:
        buildings.append(model.faces)
        paints.append(model.colors)
        modes.extend([model.sites | native]*len(model.faces))
    all_faces = np.concatenate([terrain,*buildings])
    colors = np.concatenate([np.tile([.142,.129,.075],(len(terrain),1)),*paints])
    flags = np.r_[flags,np.array(modes,dtype='u1')]
    a,b,c = all_faces.transpose(1,0,2)
    normal = np.cross(b-a,c-a)
    normal /= np.maximum(1e-7,np.linalg.norm(normal,axis=1))[:,None]
    ndotl = np.abs(normal @ np.array([-.572,.545,.613]))
    lit = np.sqrt(np.clip(colors * (.55 + .72*ndotl[:,None]),0,1))
    colors = np.broadcast_to(lit[:,None,:],all_faces.shape)
    layouts = [[-math.radians(d.theta), *((center-d.origin) @ d.rot)] for d in districts]
    stats = dict(buildings=count, landmarks=len(models), replacedFootprints=replaced,
                 nativeTriangles=sum(len(m.faces) for m in models))
    write_geometry(output/'horizon.bin', 'Bakı', stats, all_faces, colors,
                   flags, 820, 10, layouts=layouts, sea=sea)


def prepare(city_dir, art, output):
    city = json.loads((city_dir/'Data/city.json').read_bytes())
    layout = json.loads(LAYOUT.read_bytes())
    districts = [District(spec,city) for spec in layout]
    # Mesh tiles already use absolute centimetres. Some roofs and buildings
    # extend across a nominal tile boundary, so include a margin.
    for directory in sorted((city_dir/'Tiles').glob('*_*_*')):
        _, ix, iy = directory.name.split('_')
        tile = city['tile']
        center = np.array([city['west']+(int(ix)+.5)*tile, -city['south']-(int(iy)+.5)*tile])
        nearby = [d for d in districts if np.max(abs(d.origin[[0,2]] - center)) < tile/2 + RADIUS + 70]
        if not nearby:
            continue
        for path in sorted(directory.glob('*.uasset')):
            kind = path.stem.split('_')[0]
            if kind == 'unseen':
                continue
            geometry = mesh(path, kind in WALLS)
            pavement(kind,geometry[2])
            for district in nearby:
                district.terrain(kind,geometry)
    print('Terrain ready',flush=True)

    tree_kit = read_glb(art/'trees/Trees.glb')
    foliage = distant_trees(*tree_kit)

    def record_instances(package):
        for name, matrices, rgb in copies(city, package):
            for d in districts:
                x, _, z = d.origin
                near = np.flatnonzero((matrices[:,3,0] - 100*x)**2 +
                                      (matrices[:,3,1] - 100*z)**2 < (100*RADIUS)**2)
                for i in near:
                    # Swap the two vertical axes both before and after the
                    # world transform to keep the model's glTF orientation.
                    mat = matrices[i,:3,:3][[0,2,1]][:,[0,2,1]] @ d.rot
                    loc = (matrices[i,3,[0,2,1]] * .01 - d.origin) @ d.rot
                    d.record(name, mat, loc, rgb[i].copy(), foliage=foliage.get(name))

    with (city_dir/'Baku.umap').open('rb') as f, mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ) as package:
        record_instances(package)
    landmark_files = {}
    for mark in city['landmarks']:
        name = mark['model']
        if name in (spec['model'] for spec in layout) or name.startswith('Flame'):
            continue
        for d in districts:
            loc = (axes(mark['at']) - d.origin) @ d.rot
            d.record(name, turn(mark['turn']) @ d.rot, loc, 1, True)
        # Baku Drive's v1 city importer prefers the detailed heroes directory.
        hero = art/'heroes'/(name+'.glb')
        landmark_files[name] = hero if hero.is_file() else art.parent/mark['file']
    names = set().union(*(d.placements.keys() for d in districts))
    models = {art/(key+'.glb'):prefix for key,prefix in KIT.items()}
    for name in sorted(names):
        if name in landmark_files:
            models[landmark_files[name]] = ''
        elif name.startswith('Lane'):
            models[art/'heroes'/(name+'.glb')] = ''
    for path, prefix in models.items():
        doc, read, _ = tree_kit if path.stem == 'Trees' else read_glb(path)
        for item in doc['meshes']:
            name = prefix + item['name']
            if name not in names:
                continue
            names.remove(name)
            chunks = art_mesh(doc,read,item,name in landmark_files,path.stem == 'Trees')
            for d in districts:
                if name in d.placements:
                    d.decorate(name, chunks)
    print('Excluded kit types:', sorted(names), flush=True)
    output.mkdir(parents=True,exist_ok=True)
    for index, d in enumerate(districts):
        d.save(output/f'{index}.bin')
    horizon(city_dir,city,districts,output,art)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--content',type=Path,required=True)
    parser.add_argument('--art',type=Path,required=True)
    parser.add_argument('--output',type=Path,required=True)
    args = parser.parse_args()
    prepare(args.content/'City', args.art, args.output)
