"""Baku Drive skyline detail using the original CC BY 4.0 landmark GLBs.

Material colours and silhouettes are baked for distance. Placements, building
names and the azimuth use the same city.json coordinates as the near district.
"""
import subprocess

import numpy as np

from prepare_world import read_glb

# Approximate cell size in each source model's local metres. Slender antennae
# and latticework need smaller cells than curtain walls at the same distance.
STEPS = {
    'DenizMall':5.7, 'CrescentHotel':7.4, 'ParachuteTower':.6, 'TvTower':2.85,
    'FlagPole':8., 'CrescentTower':6.9, 'CrescentMall':7., 'HiltonBaku':4.4,
    'ParkBulvar':5., 'YachtClub':2.3, 'BayPier':4., 'CarpetMuseum':4.,
    'MughamCentre':2.5, 'MirvariCafe':1., 'GovernmentHouse':4.3,
    'TazaPirMosque':2.3, 'CityHall':2.8, 'FourSeasons':3.4,
    'Ismailiyya':2.1, 'CrystalHall':8.9, 'DalgaPlaza':3.6, 'PortBakuMall':12.5,
    'PortBakuTower1':7.3, 'PortBakuTower2':7., 'AbsheronHotel':6.,
    'HappinessPalace':2.3, 'Philharmonic':2.6, 'IsrPlaza':2.5, 'PresidentOffice':4.5,
    'SportsHall':3., 'LittleVenice':3.6, 'NizamiMuseum':2.7, 'EconomicUniversity':3.65,
}


# Keep rooftop spires, isolated masts and minarets connected to the skyline.
# Above these local elevations use a smaller cell within the same mesh.
PEAKS = {
    'ParachuteTower':(69,.12), 'YachtClub':(16.5,.26), 'CityHall':(32,.48),
    'FourSeasons':(43,.42), 'HappinessPalace':(33,.32), 'Philharmonic':(20,.85),
    'IsrPlaza':(72.5,.26), 'PresidentOffice':(56.2,.26), 'EconomicUniversity':(26,.43),
}


def flag_colour(doc, raw, material, uv):
    # Preserve the cloth's colours, including the crescent and star.
    index = material['pbrMetallicRoughness']['baseColorTexture']['index']
    image = doc['images'][doc['textures'][index]['source']]
    view = doc['bufferViews'][image['bufferView']]
    start = view.get('byteOffset',0)
    pixels = subprocess.check_output(
        ['ffmpeg','-v','error','-threads','1','-i','pipe:0','-filter_threads','1',
         '-vf','scale=128:64','-f','rawvideo','-pix_fmt','rgb24','-threads','1','pipe:1'],
        input=raw[start:start+view['byteLength']])
    flags = np.frombuffer(pixels,'u1').reshape(64,128,3)
    x,y = np.rint(np.clip(uv,0,1)*[127,63]).astype(int).T
    return (flags[y,x].astype('f')/255)**2.2


def cluster(pos, faces, color, step, threshold, peak):
    """Weld one material, choosing the largest source face per cell triple."""
    p = pos[faces]
    a,b,c = p.transpose(1,0,2)
    area = np.linalg.norm(np.cross(b-a,c-a),axis=1)
    if peak:
        threshold = np.where(p[:,:,1].max(axis=1)>peak[0], .001, threshold)
    keep = area > threshold
    faces,area = faces[keep],area[keep]
    if not len(faces):
        return None
    ids = faces.ravel()
    grid = np.rint(pos[ids]/step).astype('i8') + 32768
    if peak:
        upper = pos[ids,1] > peak[0]
        grid[upper] = np.rint(pos[ids[upper]]/peak[1]).astype('i8') + 32768
        # Reserve a distinct range of Y keys for the finer grid.
        grid[upper,1] += 16384
    keys = (grid[:,0]<<32) + (grid[:,1]<<16) + grid[:,2]
    _,cells = np.unique(keys,return_inverse=True)
    # Give the broad facade planes more weight than their mouldings.
    weights = np.repeat(np.sqrt(area),3)
    total = np.bincount(cells,weights=weights)
    points = np.stack([np.bincount(cells,weights=values*weights)/total
                       for values in pos[ids].T],axis=1)
    vertices = cells.reshape(-1,3)
    a,b,c = np.sort(vertices,axis=1).T
    valid = (a!=b)&(b!=c)
    key = (a<<42)+(b<<21)+c
    indices = np.flatnonzero(valid)
    order = indices[np.lexsort((-area[valid],key[valid]))]
    if not len(order):
        return None
    chosen = order[np.r_[True,np.diff(key[order])!=0]]
    return points[vertices[chosen]],color[faces[chosen]].mean(axis=1)


def reduce_model(art, name):
    doc, read, raw = read_glb(art/'heroes'/(name+'.glb'))
    pieces = []
    for mesh in doc['meshes']:
        for part in mesh['primitives']:
            material = doc['materials'][part['material']]
            role = material['name'].removeprefix('Hero')
            if role in ('Leaf','Lamp','Light','Foam','Jet','Line'):
                continue
            attr = part['attributes']
            pos = read(attr['POSITION'])
            faces = read(part['indices']).reshape(-1,3)
            color = (read(attr['COLOR_0'])[:,:3].astype('f') if 'COLOR_0' in attr
                     else np.ones_like(pos))
            step = STEPS[name]
            if role == 'Flag':
                color = flag_colour(doc,raw,material,read(attr['TEXCOORD_0']))
                step = 2.45
            if name == 'FlagPole' and role in ('Steel','Paint'):
                step = 2.4
            if name == 'FourSeasons':
                # The façade material includes dark recessed backing. Coarse
                # cells merge those layers, so favour the exposed limestone
                # and bring its window panels onto the simplified surface.
                if role == 'Stone':
                    color = .2*color + .8*np.quantile(color,.85,axis=0)
                if role == 'Pane':
                    pos = pos + .65*read(attr['NORMAL'])
                    step = 1.25
            # Match the reflected sky tint on glass in the untextured pass.
            if role in ('Glass','Pane'):
                color *= [.17,.32,.44]
            threshold = min(.1,.003*step*step)
            if role in ('Iron','Wood','Frame','Metal','Steel','Dark','Rock'):
                threshold *= 4
            # Thin vertical lattice and piles can tolerate longer cells
            # vertically, but collapse into lines if welded across their width.
            if name == 'TvTower' and role in ('Steel','Paint'):
                step, threshold = [1.2,2.5,1.2], .012
            if name == 'ParachuteTower' and role == 'Steel':
                step, threshold = [.10,3.,.10], .05
            if name == 'YachtClub' and role == 'Rust':
                step, threshold = [.60,1.,.60], .25
            if name == 'BayPier' and role == 'Concrete':
                # Preserve the thickness of the long deck over the Caspian.
                step = [4.,.8,4.]
            result = cluster(pos,faces,color,step,threshold,PEAKS.get(name))
            if result:
                pieces.append(result)
    return tuple(np.concatenate(p) for p in zip(*pieces))


def ground_supports(points, axis, terrain, sea):
    """Extend foundation bottoms only, preserving the original skyline altitude."""
    bottom = points[:,1] <= points[:,1].min() + 1.2
    x, y, z = points[bottom].T
    i, j = np.searchsorted(axis,x)-1, np.searchsorted(axis,z)-1
    u = (x-axis[i]) / (axis[i+1]-axis[i])
    v = (z-axis[j]) / (axis[j+1]-axis[j])
    # Same diagonal as the terrain triangles in prepare_district.horizon.
    height = (terrain[j,i]*np.maximum(1-u-v,0) + terrain[j+1,i+1]*np.maximum(u+v-1,0) +
              terrain[j+1,i]*np.minimum(v,1-u) + terrain[j,i+1]*np.minimum(u,1-v))
    points[bottom,1] = np.minimum(y, np.maximum(height, sea) - .25)


def interior(outline):
    """Stratify samples inside an ODbL ring using the even-odd fill rule."""
    low = outline.min(axis=0)
    ticks = low + (np.arange(9)[:,None]+.5)/9 * (outline.max(axis=0)-low)
    x,z = np.meshgrid(*ticks.T)
    inside = np.zeros_like(x,dtype=bool)
    for (ax,az),(bx,bz) in zip(outline,np.roll(outline,-1,axis=0)):
        if az != bz:
            inside ^= ((az>z)!=(bz>z)) & (x < ax + (z-az)*(bx-ax)/(bz-az))
    return x[inside], z[inside]


class Landmark:
    def __init__(self, art, name, origin, rotation, sites, axis, terrain, sea):
        triangles, rgb = reduce_model(art,name)
        points = triangles.reshape(-1,3) @ rotation + origin
        ground_supports(points,axis,terrain,sea)
        # Drop fragments flattened by decimetre rounding before lighting and
        # footprint tests. Use exactly the positions written to the stream.
        snapped = np.rint(points*10).reshape(-1,3,3)
        a,b,c = snapped.transpose(1,0,2)
        keep = np.any(np.cross(b-a,c-a),axis=1)
        self.faces = snapped[keep] * .1
        self.colors = rgb[keep]
        self.sites = sites
        self.base = origin[1]
        self.low = self.faces.min(axis=(0,1))[[0,2]]
        self.high = self.faces.max(axis=(0,1))[[0,2]]

    def coverage(self, outline, height):
        """Fraction of footprint covered by elevated, rendered geometry."""
        x,z = interior(outline)
        if not len(x):
            return 0
        # Cast parallel rays through the new model. Exclude paving and steps
        # at its base so a landscaped plaza cannot replace a nearby building.
        minimum = self.base + max(1, .15*height)
        a,b,c = self.faces[self.faces[:,:,1].max(axis=1)>minimum].transpose(1,0,2)
        b,c = b-a, c-a
        det = b[:,0]*c[:,2] - b[:,2]*c[:,0]
        keep = abs(det)>1e-6
        a,b,c,det = a[keep],b[keep],c[keep],det[keep]
        dx,dz = x[:,None]-a[:,0], z[:,None]-a[:,2]
        u = (dx*c[:,2]-dz*c[:,0])/det
        v = (dz*b[:,0]-dx*b[:,2])/det
        y = a[:,1] + u*b[:,1] + v*c[:,1]
        return ((u>=0)&(v>=0)&(u+v<=1)&(y>minimum)).any(axis=1).mean()


def replacement(models, outline, height):
    """Only swap a proxy in views that have its actual replacement."""
    low,high = outline.min(axis=0),outline.max(axis=0)
    sites = 0
    for model in models:
        if np.all(model.low<=high) and np.all(model.high>=low):
            if model.coverage(outline,height) >= .5:
                sites |= model.sites
    return sites
