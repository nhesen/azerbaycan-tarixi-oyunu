"""Compare the offline transit extract with the pinned Baku Drive checkout."""
import base64
import gzip
import hashlib
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
METRO = '6eb8bbeaea5dfb3533bc9416a442ec784e9355e4'


def read(path, blob):
    data = path.read_bytes()
    digest = hashlib.sha1(f'blob {len(data)}\0'.encode() + data).hexdigest()
    if blob != digest:
        raise ValueError(f'Unexpected source version: {path.name}')
    return json.loads(gzip.decompress(data) if path.suffix == '.gz' else data)


def extract(upstream):
    def coords(node):
        # Same quarter-metre rounding as Tools/Atlas.py, south is positive.
        return [round((node['lon']-49.8425)*84931.2522986807*4),
                round((40.37-node['lat'])*111041.75618990547*4)]

    stations = read(upstream/'buildings/metro-list/stations.json', METRO)['stations']
    entrances = [[e['osm_node'], *coords(e), s['name'], e['number']]
                 for s in stations for e in s['entrances'] if e['source'] == 'osm']
    stops = {}
    sources = json.loads((ROOT/'Tools/atlas_inputs.json').read_bytes())
    for name, blob in sorted(sources.items()):
        if not name.startswith('osm-'):
            continue
        for e in read(upstream/'mapdata/source'/name, blob)['elements']:
            tags = e.get('tags', {})
            if e['type'] != 'node' or tags.get('highway') != 'bus_stop':
                continue
            x, y = coords(e)
            if -7200*4 < x < 19800*4 and -11700*4 < y < 5000*4:
                stops.setdefault(e['id'], [e['id'], x, y, tags.get('name:az') or tags.get('name', '')])
    return [entrances, sorted(stops.values())]


def packed(rows):
    data = json.dumps(rows, ensure_ascii=False, separators=(',', ':')).encode()
    return base64.b64encode(gzip.compress(data, mtime=0)).decode()


def embedded():
    page = (ROOT/'Atlas/Baki.html').read_text(encoding='utf8')
    payload = re.search(r"const transitData='([A-Za-z0-9+/=]+)'", page)
    return json.loads(gzip.decompress(base64.b64decode(payload[1], validate=True)))


if __name__ == '__main__':
    rows = embedded()
    assert len(rows[0]) == 110 and len(rows[1]) == 1238
    assert len({row[0] for group in rows for row in group}) == 1348
    assert all(-7199*4 <= x <= 19799*4 and -11699*4 <= y <= 4999*4
               for group in rows for _, x, y, *_ in group)
    if len(sys.argv) == 2:
        original = extract(Path(sys.argv[1]))
        assert original == rows, 'Stop identity, coordinates or labels changed'
        print('Pinned OSM bus and metro extracts match')
    print('110 metro access points, 1238 bus stops in Atlas bounds')
