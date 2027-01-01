"""Prepare the old city campaign map in metres east/north, with no dependencies.

python3 prepare_map.py /workspace/Qala_UE58/Content/City/Data/city.json /workspace/qala-web/feth/assets/map.json

Cropped and simplified from Baku Drive by orzazade and Atlas/Data.js.
© OpenStreetMap contributors, Overture Maps Foundation, Microsoft Global ML
Building Footprints. ODbL 1.0. Heights partly from 3D-GloBFP, Che et al. 2024
(CC BY 4.0, doi:10.5281/zenodo.11391077). See ../Atlas/ODbL.md.
"""
import argparse
import base64
import gzip
import json
from pathlib import Path
import re

WEST, SOUTH, EAST, NORTH = -1550, -1080, 350, 450
LANDMARKS = ('DoubleGates', 'MaidenTower', 'ShirvanshahPalace')
EDGES = ((0, WEST, 1), (0, EAST, -1), (1, SOUTH, 1), (1, NORTH, -1))


def number(value):
    value = round(value, 1)
    return int(value) if value == int(value) else value


def xy(point):
    return [number(point[0]), number(point[1])]


def flatten(points):
    return [v for p in points for v in p]


def atlas_shapes(path):
    # Inverse of Tools/Atlas.py. Read only literal QBM1 data, never run JS.
    encoded = re.fullmatch(rb"const data='([A-Za-z0-9+/=]+)';?", path.read_bytes().strip())
    if not encoded:
        raise ValueError('Unexpected Atlas/Data.js format')
    raw = gzip.decompress(base64.b64decode(encoded[1], validate=True))
    if raw[:4] != b'QBM1':
        raise ValueError('Expected QBM1')
    stream = iter(raw[4:])

    def varint():
        value = 0
        for shift in range(0, 32, 7):
            byte = next(stream)
            value |= (byte & 127) << shift
            if byte < 128:
                return value
        raise ValueError('Invalid QBM1 integer')

    def delta():
        n = varint()
        return (n >> 1) ^ -(n & 1)

    for layer in range(10):
        for _ in range(varint()):
            size, height = varint(), varint()
            if layer not in (0, 8, 9):
                for _ in range(size * 2):
                    varint()
                continue
            x = y = 0
            points = []
            for _ in range(size):
                x += delta()
                y += delta()
                # QBM1 encodes quarter metres south. City JSON uses metres north.
                points.append((x / 4, -y / 4))
            yield layer, height, points


def outside(points):
    return any(all((p[axis] - edge) * sign < 0 for p in points) for axis, edge, sign in EDGES)


def cut(a, b, axis, boundary):
    t = (boundary - a[axis]) / (b[axis] - a[axis])
    other = a[1-axis] + t * (b[1-axis] - a[1-axis])
    return (boundary, other) if axis == 0 else (other, boundary)


def ring(points):
    # Clip each closed polygon against all four map boundaries. This also
    # preserves the bay when its offshore vertices lie far beyond the crop.
    for axis, edge, sign in EDGES:
        if not points:
            return []
        previous, clipped = points[-1], []
        inside = (previous[axis] - edge) * sign >= 0
        for p in points:
            keep = (p[axis] - edge) * sign >= 0
            if keep != inside:
                clipped.append(cut(previous, p, axis, edge))
            if keep:
                clipped.append(p)
            previous, inside = p, keep
        points = clipped
    result = []
    for p in points:
        q = xy(p)
        if not result or q != result[-1]:
            result.append(q)
    if result and result[0] == result[-1]:
        result.pop()
    if len(result) < 3:
        return []
    area2 = sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(result, result[1:] + result[:1]))
    return flatten(result) if abs(area2) >= 2 else []


def roads(streets):
    # Clip open segments separately so a street exiting and re-entering the map
    # is not connected by a fictitious road along the boundary.
    for street in streets:
        line = street['line']
        if outside(line):
            continue
        width = number(street['width'])
        path = []
        for a, b in zip(line, line[1:]):
            for axis, edge, sign in EDGES:
                left = (a[axis] - edge) * sign < 0
                right = (b[axis] - edge) * sign < 0
                if left and right:
                    break
                if left:
                    a = cut(a, b, axis, edge)
                elif right:
                    b = cut(a, b, axis, edge)
            else:
                a, b = xy(a), xy(b)
                if a == b:
                    continue
                if path and path[-1] != a:
                    yield [width, *flatten(path)]
                    path = []
                if not path:
                    path.append(a)
                path.append(b)
        if path:
            yield [width, *flatten(path)]


def prepare(city_path, atlas):
    city = json.loads(city_path.read_bytes())
    sites = {p['model']: xy(p['at']) for p in city['landmarks'] if p['model'] in LANDMARKS}
    walls = [xy(p['at']) for p in city['landmarks'] if p['model'].startswith('CityWall')
             and WEST <= p['at'][0] <= EAST and SOUTH <= p['at'][1] <= NORTH]
    streets = list(roads(city['streets']))
    roofs, water = [], []
    for layer, height, points in atlas_shapes(atlas):
        # Reject the majority of building footprints before clipping.
        if outside(points):
            continue
        polygon = ring(points)
        if polygon:
            if layer == 0:
                water.append(polygon)
            else:
                roofs.append([height, *polygon])
    return dict(sites=[sites[name] for name in LANDMARKS], streets=streets,
                roofs=roofs, walls=walls, water=water)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('city', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--atlas', type=Path,
                        default=Path(__file__).resolve().parents[1] / 'Atlas' / 'Data.js')
    args = parser.parse_args()
    data = prepare(args.city, args.atlas)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(data, separators=(',', ':'), allow_nan=False) + '\n', 'utf-8')
    print({key: len(value) for key, value in data.items()}, args.output.stat().st_size, 'bytes')
