"""High-detail area around the three survey sites. Build after prepare_world.py.

Baku Drive v1 by orzazade and contributors (CC BY 4.0), open City tiles,
BakuCrowd instance placement, GLB meshes and texture coordinates. Cropped to
the site's centre, 24 m collar, gate avenue, tower square and palace grounds. Full-size
architecture with compressed buffers, small bevel and foliage reduction.
"""
import argparse
from hashlib import sha256
import json
import mmap
import subprocess
from pathlib import Path

import numpy as np

from prepare_district import (District, LAYOUT, KIT, INSET, WALLS, axes, border, turn, copies,
                              attribute, decompress, pavement)
from prepare_world import Pack, Textures, read_glb, simplify, align_preview


class SurveyTextures(Textures):
    def encode(self, raw, role, limit):
        # Share large scans already in the landmark pack. Survey-only
        # materials use smaller mip levels because the camera flies overhead.
        key = sha256(raw + str((role, limit)).encode()).hexdigest()[:24]
        name = f'{role}-{key}.webp'
        if (self.dest / name).exists():
            return name
        return super().encode(raw, role, min(limit, 512 if role == 'color' else 256))


# World-space projected surface sizes from the source city material library.
SCANS = {
    'cobbles': ('square_cobblestone', 2), 'pavesetts': ('square_cobblestone', 2),
    'pavegranite': ('concrete_pavement_02', 1.8), 'paveslab': ('concrete_pavement', 1.8),
    'pavebrick': ('concrete_pavers_02', 2), 'grass': ('leafy_grass', 2),
    'roads': ('asphalt_01', 2.08), 'ground': ('asphalt_04', 4.04),
}


def walls(folder, output):
    # v1 stores these 2048² TSF_BGRA8 sheets as independent 32-row strips.
    # The first row is literal, subsequent bytes are differences modulo 256.
    for kit in sorted(set(WALLS.values())):
        raw = decompress(folder/'Surfaces'/'Walls'/kit/'Color.uasset')
        rows = np.frombuffer(raw, 'u1').reshape(64,32,2048,4)
        bgra = rows.cumsum(axis=1, dtype='u1')
        if not np.all(bgra[...,3]==255):
            raise ValueError('Unexpected wall image format: '+kit)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pixel_format','bgra',
                        '-video_size','2048x2048','-i','pipe:0','-vf','scale=1024:1024:flags=lanczos',
                        '-frames:v','1','-compression_level','4','-quality','92',
                        str(output/f'color-wall-{kit}.webp')],input=bgra.tobytes(),check=True)


def terrain(city, folder, districts, pack):
    scans = {}
    for directory in sorted((folder/'Tiles').glob('*_*_*')):
        _, ix, iy = directory.name.split('_')
        tile = city['tile']
        center = [city['west']+(int(ix)+.5)*tile, -city['south']-(int(iy)+.5)*tile]
        nearby = [(i,d) for i,d in enumerate(districts)
                  if np.max(abs(d.origin[[0,2]]-center)) < tile/2 + d.survey_radius + 70]
        if not nearby:
            continue
        for path in sorted(directory.glob('*.uasset')):
            kind = path.stem.split('_')[0]
            if kind == 'unseen':
                continue
            data = decompress(path)
            ids = attribute(data, 'VertexIndex', 1).ravel()
            pos = attribute(data, 'Position ', 3)[ids][:,[0,2,1]] * .01
            normal = attribute(data, 'Normal', 3)[:,[0,2,1]]
            rgb = attribute(data, 'Color', 4)[:,:3].copy()
            uv = attribute(data, 'TextureCoordinate', 2)
            faces = attribute(data, 'VertexInstanceIndex', 1).reshape(-1,3)
            material = {'name':kind, 'metal':0, 'rough':.9}
            pavement(kind, rgb)
            if kind in WALLS:
                uv = uv*[1,-1]
                material['color'] = f'color-wall-{WALLS[kind]}.webp'
            for index, district in nearby:
                points = (pos-district.origin) @ district.rot
                centres = points[faces].mean(1)
                selected = district.in_survey(centres)
                local = district.without_proxies(kind,pos,faces[selected])
                if not len(local):
                    continue
                if kind in SCANS:
                    scan, size = SCANS[kind]
                    if scan not in scans:
                        scans[scan] = pack.textures.city_surface(folder/'Surfaces'/scan)
                    material.update(scans[scan])
                    # Preserve absolute UV phase across UE tile seams.
                    uv = pos[:,[0,2]] / size
                    rgb[:] = [1, 1, 1]
                    if kind == 'grass':
                        rgb[:] = [.34,.72,.29]
                    if kind == 'ground':
                        rgb[:] = [.8,.76,.72]
                    if kind in ('cobbles','pavesetts'):
                        material['base'] = [1.03,1.19,1.42]
                # Give the extension its own quantisation bounds. This keeps
                # the gate floor vertices and combat height queries unchanged.
                core = border(points[local].mean(1)) < INSET
                for prefix, subset in (('',local[core]), ('street/',local[~core])):
                    if len(subset):
                        name = f'@{index}/{prefix}{kind}'
                        pack.primitive(name, points, normal @ district.rot, rgb, uv, subset, material)


def placements(city, folder, art, districts):
    store = [{} for _ in districts]

    def record(i, name, mat, loc, color):
        if districts[i].in_survey(loc):
            transform = np.vstack((mat,loc)).ravel()
            row = np.r_[transform, color].round(6).tolist()
            if border(loc)>=INSET:
                row.append(1)  # also visible beyond the tactical board
            store[i].setdefault(name, []).append(row)

    with (folder/'Baku.umap').open('rb') as f, mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ) as package:
        for name, matrices, colors in copies(city,package):
            for i,d in enumerate(districts):
                x,_,z = d.origin
                near = np.flatnonzero((matrices[:,3,0]-100*x)**2 +
                                      (matrices[:,3,1]-100*z)**2 < (100*d.survey_radius)**2)
                for j in near:
                    mat = matrices[j,:3,:3][[0,2,1]][:,[0,2,1]] @ d.rot
                    loc = (matrices[j,3,[0,2,1]]*.01-d.origin) @ d.rot
                    record(i,name,mat,loc,colors[j])
    models = {art/(key+'.glb'):prefix for key,prefix in KIT.items()}
    for mark in city['landmarks']:
        name = mark['model']
        if name.startswith('Flame') or name in {d.name for d in districts}:
            continue
        for i,d in enumerate(districts):
            loc = (axes(mark['at'])-d.origin) @ d.rot
            record(i,name,turn(mark['turn'])@d.rot,loc,[1,1,1])
            if name in store[i]:
                hero = art/'heroes'/(name+'.glb')
                models[hero if hero.exists() else art.parent/mark['file']] = ''
    for site in store:
        for name in site:
            if name.startswith('Lane'):
                models[art/'heroes'/(name+'.glb')] = ''
    return store, models


def canopy(pos, faces, name):
    # Leaf fans are independent connected components. Sample whole fans so
    # each retained leaf keeps its silhouette and original UV island.
    left = np.maximum.accumulate(faces.max(1))[:-1]
    right = np.minimum.accumulate(faces.min(1)[::-1])[:-1][::-1]
    cuts = np.r_[0, np.flatnonzero(left < right)+1, len(faces)]
    target = 550 if name.startswith(('Bush','Hedge')) else 2600
    stride = max(1, round(len(faces)/target))
    if stride == 1 or name.startswith('Palm'):
        return pos, faces
    kept = np.arange(0,len(cuts)-1,stride)
    sample = np.concatenate([np.arange(cuts[i], cuts[i+1]) for i in kept])
    result = pos.copy()
    for i in kept:
        ids = np.unique(faces[cuts[i]:cuts[i+1]])
        center = pos[ids].mean(0)
        result[ids] = center+(pos[ids]-center)*min(4.1,stride**.41)
    return result, faces[sample]


def fill(pack, art, store, files):
    wanted = set().union(*(site.keys() for site in store))
    lane, _, shared = read_glb(art/'heroes/LaneKit.glb')
    materials = {m['name']:i for i,m in enumerate(lane['materials'])}
    for path,prefix in files.items():
        doc, read, raw = read_glb(path)
        for model in doc['meshes']:
            name = prefix + model['name']
            if name not in wanted:
                continue
            wanted.remove(name)
            for part in model['primitives']:
                material = doc['materials'][part['material']]['name']
                if name.startswith('Lane'):
                    finish = pack.textures.material(lane,shared,materials[material],name)
                else:
                    finish = pack.textures.material(doc,raw,part['material'],name)
                attrs = part['attributes']
                pos, normal = read(attrs['POSITION']), read(attrs['NORMAL'])
                color = read(attrs['COLOR_0'])[:,:3] if 'COLOR_0' in attrs else np.ones_like(pos)
                uv = read(attrs['TEXCOORD_0']) if 'TEXCOORD_0' in attrs else np.zeros((len(pos),2))
                faces = read(part['indices']).reshape(-1,3)
                if material == 'Leaves':
                    pos,faces = canopy(pos,faces,name)
                elif material == 'Bark':
                    pos, faces = simplify(pos,faces,.09)
                elif name.startswith('CityWall'):
                    pos,faces = simplify(pos,faces,.135)
                    pos,faces,normal,color,uv = align_preview(pos,faces,normal,color,uv,material)
                elif name.startswith('Lane') or name in ('GasimbeyInn','TowerGarages','TowerGarden','KhansHouse','OldBazaar'):
                    # Keep intact wall planes, doors, windows, and roof faces.
                    # Omit fine masonry bevels and subpixel ironwork only.
                    a,b,c = pos[faces].transpose(1,0,2)
                    limit = .006 if material in ('HeroStone','HeroCoat','HeroPlain') else .0008
                    if name == 'OldBazaar' and material not in ('HeroCarpet','HeroWood','HeroIron'):
                        limit = .006
                    keep = np.linalg.norm(np.cross(b-a,c-a),axis=1) > 2*limit
                    if keep.any():
                        faces = faces[keep]
                pack.primitive(name,pos,normal,color,uv,faces,finish)
    if wanted:
        raise ValueError('Unresolved survey models: '+str(sorted(wanted)))


def prepare(content, art, output):
    folder = content/'City'
    city = json.loads((folder/'Data/city.json').read_bytes())
    districts = [District(spec,city) for spec in json.loads(LAYOUT.read_bytes())]
    output.mkdir(parents=True,exist_ok=True)
    pack = Pack(SurveyTextures(output))
    walls(folder,output)
    terrain(city,folder,districts,pack)
    store, files = placements(city,folder,art,districts)
    fill(pack,art,store,files)
    pack.save(output/'survey.bin',store)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ('content','art','output'):
        parser.add_argument('--'+key,type=Path,required=True)
    prepare(**vars(parser.parse_args()))
