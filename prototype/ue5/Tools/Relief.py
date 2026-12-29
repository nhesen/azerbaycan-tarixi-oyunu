"""Generate the offline terrain grid in atlas metres from the two pinned SRTM tiles.
Only the re-generation needs numpy, scipy and Pillow. No network access.
"""
import base64
import gzip
import hashlib
from pathlib import Path
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

# Same axis scales and origin as Tools/Atlas.py. Samples order: west to east, then south.
SOURCES = {
    49: '3d592ea1d516961f8baa393fae0416a3005a8722',
    50: 'd19f193136caaad25a5c1945fcdc5e6d55b79850',
}


def build(folder, out):
    tiles = []
    for i, sha in SOURCES.items():
        f = folder / f'srtm-30m-n40e0{i}.tif'
        data = f.read_bytes()
        if hashlib.sha1(b'blob %d\0' % len(data) + data).hexdigest() != sha:
            raise ValueError('Unexpected elevation input: ' + f.name)
        with Image.open(f) as im:
            if im.size != (3601,3601) or im.tag_v2[33922][3:5] != (i,41):
                raise ValueError('Unexpected grid')
            tiles.append(np.asarray(im.crop((2520 if i==49 else 0,1710,3600 if i==49 else 500,2590)),np.float32))
    src = np.hstack(tiles)
    if np.min(src) < -100:
        raise ValueError('SRTM tile contains missing samples')
    # Reduce the effect of buildings in the radar surface, preserving city-scale slopes.
    src = gaussian_filter(src, 1.35)
    y,x = np.mgrid[-13000:6501:25,-8500:21501:25]
    rows = (41-40.37+y/111041.75618990547)*3600-1710
    cols = (49.8425-49+x/84931.2522986807)*3600-2520
    if not (rows.min() >= 0 and cols.min() >=0 and rows.max()<src.shape[0]-1 and cols.max()<src.shape[1]-1):
        raise ValueError('Outside source')
    grid = map_coordinates(src, [rows,cols], order=1)
    # Quantisation in decimetres, horizontal delta encoding.
    raw = np.diff(np.rint(grid*10).astype('<i2'),axis=1,prepend=np.zeros((grid.shape[0],1),dtype='<i2'))
    data=base64.b64encode(gzip.compress(raw.astype('<i2').tobytes(),mtime=0)).decode('ascii')
    out.write_text(f"const relief={{x:-8500,y:-13000,step:25,w:{grid.shape[1]},h:{grid.shape[0]},data:'{data}'}}\n",encoding='ascii')
    print(grid.shape,grid.min(),grid.max(),len(data))


if __name__=='__main__':
    build(Path(sys.argv[1]), Path(__file__).resolve().parents[1]/'Atlas/Relief.js')
