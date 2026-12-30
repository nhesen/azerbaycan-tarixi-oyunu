"""Check subdivision before coordinate rounding against pinned Baku Drive OSM."""
import json
from math import ceil, dist
import os
from pathlib import Path
import sys

from AtlasBrowser import sync_playwright
from AtlasTransitSource import ROOT, read


def source(upstream):
    nodes, rows = {}, {}
    for name, sha in json.loads((ROOT/'Tools/atlas_inputs.json').read_bytes()).items():
        if not name.startswith('osm-'):
            continue
        for e in read(upstream/'mapdata/source'/name, sha)['elements']:
            if e['type'] == 'node' and ('tags' in e or e['id'] not in nodes):
                nodes[e['id']] = ((e['lon']-49.8425)*84931.2522986807,
                                  (40.37-e['lat'])*111041.75618990547)
            if e['type'] == 'way' and e.get('tags', {}).get('natural') == 'tree_row':
                rows[e['id']] = e['nodes']
    for key in sorted(rows):
        line = [nodes[n] for n in rows[key] if n in nodes]
        for a, b in zip(line, line[1:]):
            yield [round(v*4) for v in (*a, *b)], ceil(dist(a, b)/6)


def check(upstream):
    lines = json.loads((ROOT/'Atlas/Trees.js').read_text().split('=', 1)[1])[1]
    segments = [[*a, *b] for line in lines for a, b in zip(line, line[1:])]
    expected = dict((tuple(s), n) for s, n in source(upstream))
    assert list(expected) == list(map(tuple, segments))
    overrides = {','.join(map(str, s)): n for s, n in expected.items()
                 if ceil(dist(s[:2], s[2:])/24) != n}
    code = (ROOT/'Atlas/City3D.js').read_text(encoding='utf8')
    start = 'const rowIntervals='
    actual = json.loads(code.split(start, 1)[1].splitlines()[0]) if start in code else {}
    assert actual == overrides, (actual, overrides)
    assert 'const n=rowCount(a,b,c,d)' in code
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('QALA_CHROMIUM'))
        try:
            page = browser.new_page(offline=True)
            fn = code[code.index(start):code.index('\n}', code.index('function rowCount('))+2]
            counts = page.evaluate('segments=>{const {hypot}=Math;'+fn+
                                   '\nreturn segments.map(s=>rowCount(...s))}', segments)
            assert counts == list(expected.values())
        finally:
            browser.close()
    print(len(segments), 'segments checked,', len(overrides), 'rounding corrections.')


if __name__ == '__main__':
    check(Path(sys.argv[1]))
