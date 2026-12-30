"""Extract only explicit, straight OSM building passages for the local atlas."""
import gzip
import hashlib
import json
from pathlib import Path
import sys
from Atlas import root, xy


def eligible(way):
    tags = way.get('tags', {})
    return (tags.get('tunnel') == 'building_passage'
            and tags.get('highway') in ('footway', 'pedestrian', 'residential', 'service')
            and tags.get('access') in (None, 'yes', 'permissive', 'public')
            and tags.get('foot') in (None, 'yes', 'permissive', 'designated')
            and tags.get('layer', '0') == '0'
            and len(way['nodes']) == 2)


def build(folder):
    nodes, ways = {}, {}
    sources = json.loads((root / 'Tools/atlas_inputs.json').read_text('utf8'))
    for name, want in sorted(sources.items()):
        if not name.startswith('osm-'):
            continue
        raw = (folder / name).read_bytes()
        if hashlib.sha1(b'blob %d\0' % len(raw) + raw).hexdigest() != want:
            raise ValueError('Wrong geography input: ' + name)
        for item in json.loads(gzip.decompress(raw))['elements']:
            if item['type'] == 'node':
                nodes.setdefault(item['id'], xy(item['lon'], item['lat']))
            elif item['type'] == 'way':
                ways.setdefault(item['id'], item)
    rows = []
    for oid, way in sorted(ways.items()):
        if not eligible(way) or not all(n in nodes for n in way['nodes']):
            continue
        tags = way['tags']
        label = tags.get('name:az') or tags.get('name', '')
        ends = [value / 4 for n in way['nodes'] for value in nodes[n]]
        rows.append([oid, *ends, tags['highway'], label])
    data = json.dumps(rows, ensure_ascii=False, separators=(',', ':'))
    (root / 'Atlas/Passages.js').write_text('const bakuPassages=' + data + '\n', encoding='utf8')
    print(len(rows), 'candidate passages before footprint checks')


if __name__ == '__main__':
    build(Path(sys.argv[1]))
