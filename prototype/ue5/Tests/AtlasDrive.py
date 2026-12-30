"""Offline parity check. Pass the pinned Baku Drive checkout as the only argument.
Rebuild QBM1 and relief in a temporary directory, without touching Atlas or UE.
"""
import base64
import gzip
from pathlib import Path
import re
import sys
from tempfile import TemporaryDirectory
from unittest.mock import patch

from AtlasCoverage import STRIPS
from AtlasMetro import POSTS
from AtlasTransitSource import ROOT, embedded, extract, read


def layer(path):
    # Compare the grid parameters and raw records, independent of gzip headers.
    head, encoded, tail = path.read_text(encoding='ascii').split("'")
    return head, gzip.decompress(base64.b64decode(encoded, validate=True)), tail


def check(upstream):
    sys.path.insert(0, str(ROOT / 'Tools'))
    import Atlas
    import Relief

    assert extract(upstream) == embedded(), 'Transit point or label drift'
    signs = read(upstream / 'mapdata/metro-signs.json', '70179493d1ec373d57e5a4532289b4903570586a')
    assert [tuple(m['to']) for m in signs['moves']] == POSTS, 'Adjusted metro sign drift'
    source = upstream / 'mapdata/source'
    with TemporaryDirectory() as tmp, patch.object(Atlas, 'out', Path(tmp)):
        Atlas.build(source)  # Also checks the ten pinned input blobs.
        Relief.build(source, Path(tmp) / 'Relief.js')
        for name in ('Data.js', 'Relief.js'):
            assert layer(ROOT / 'Atlas' / name) == layer(Path(tmp) / name), name

    # Compare addresses, not just the number of occupied cells in each row.
    rust = (upstream / 'tools/citygen/src/region.rs').read_text(encoding='utf8')
    extensions = []
    for name in ('XOCASAN', 'AIRPORT'):
        table = re.search(rf'pub const {name}:.*?=\s*\[(.*?)\];', rust, re.S)[1]
        extensions.extend(tuple(map(int, row)) for row in re.findall(
            r'\((\d+),\s*(-?\d+),\s*(-?\d+)\)', table))
    assert sorted(extensions) == sorted(STRIPS), 'Region changed'
    print('QBM1, SRTM, metro signs, entrances, bus stops and region strips match the source.')


if __name__ == '__main__':
    check(Path(sys.argv[1]))
