"""Compact ODbL point/row layer for the QBM1 viewer. Coordinates in quarter metres."""
import gzip
import hashlib
import json
from pathlib import Path
import sys

ROOT=Path(__file__).resolve().parents[1]

def build(folder):
    nodes,trees,rows={},{},{}
    for name,want in json.loads((ROOT/'Tools/atlas_inputs.json').read_text()).items():
        if not name.startswith('osm-'):
            continue
        raw=(folder/name).read_bytes()
        if hashlib.sha1(b'blob %d\0'%len(raw)+raw).hexdigest()!=want:
            raise ValueError('Changed input '+name)
        for e in json.loads(gzip.decompress(raw))['elements']:
            nature=e.get('tags',{}).get('natural')
            if e['type']=='node':
                xy=round((e['lon']-49.8425)*84931.2522986807*4),round((40.37-e['lat'])*111041.75618990547*4)
                nodes.setdefault(e['id'],xy)
                if nature=='tree':
                    trees[e['id']]=xy
            elif e['type']=='way' and nature=='tree_row':
                rows[e['id']]=e['nodes']
    pts=[trees[k] for k in sorted(trees)]
    lines=[[nodes[n] for n in rows[k] if n in nodes] for k in sorted(rows)]
    data=json.dumps([pts,[line for line in lines if len(line)>1]],separators=(',',':'))
    (ROOT/'Atlas/Trees.js').write_text('const bakuTrees='+data+'\n',encoding='ascii')
    print(len(pts),'mapped trees,',len(lines),'rows')

if __name__=='__main__':
    build(Path(sys.argv[1]))
