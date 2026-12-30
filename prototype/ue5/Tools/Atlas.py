"""Local metropolitan plan from ODbL inputs, independent of UE packages. See Atlas/ODbL.md."""
from pathlib import Path
import hashlib,gzip,json,math,re,sys,base64

root=Path(__file__).resolve().parents[1]
out=root/'Atlas'
KX,KY=84931.2522986807,111041.75618990547
def xy(lon,lat):
    return (round((lon-49.8425)*KX*4),round((40.37-lat)*KY*4))
def num(x,default):
    m=re.match(r'\d+(?:\.\d+)?',str(x or ''))
    return float(m.group()) if m else default

def build(folder):
    sources=json.loads((root/'Tools/atlas_inputs.json').read_text('utf8'))
    nodes,ways={},{}
    def read(p):
        raw=(folder/p).read_bytes()
        if hashlib.sha1(b'blob '+str(len(raw)).encode()+bytes([0])+raw).hexdigest()!=sources[p]:
            raise ValueError('Wrong geography input: '+p)
        return json.loads(gzip.decompress(raw))
    for path in sorted(sources):
        if path.startswith('osm-'):
            for item in read(path)['elements']:
                if item['type']=='node':nodes.setdefault(item['id'],xy(item['lon'],item['lat']))
                if item['type']=='way':ways.setdefault(item['id'],item)
    # Absolute anchor in quarter metres, then signed coordinate differences.
    shapes=[[] for _ in range(10)]
    names={}
    def push(category,coords,h=0,name=''):
        pts=[]
        for q in coords:
            if not pts or pts[-1]!=q:pts.append(q)
        if category in (0,1,2,8,9) and len(pts)>1 and pts[0]==pts[-1]:pts.pop()
        if len(pts)<(2 if 3<=category<=7 else 3):return
        x,y=pts[len(pts)//2]
        if not(-7200*4<x<19800*4 and -11700*4<y<5000*4):return
        if name and 3<=category<=7 and len(name)<=90:
            a,b=pts[max(0,len(pts)//2-1)],pts[min(len(pts)-1,len(pts)//2+1)]
            yaw=math.atan2(b[1]-a[1],b[0]-a[0])
            if name not in names or len(pts)>names[name][2]:names[name]=[x,y,len(pts),round((yaw+math.pi/2)%math.pi-math.pi/2,3),category]
        shapes[category].append((min(t[1] for t in pts),pts,h))
    coast=[]
    for way in ways.values():
        t=way.get('tags',{})
        pts=[nodes[n] for n in way['nodes'] if n in nodes]
        if len(pts)<2:continue
        road=t.get('highway','').split('_link')[0]
        if t.get('natural')=='coastline':
            if pts[0]!=pts[-1]:coast.append(pts)
            else:push(1,pts)
        elif t.get('building') and t['building']!='no' and pts[0]==pts[-1]:
            h=num(t.get('height'),3.15*num(t.get('building:levels'),2))
            push(9,pts,h)
        elif (t.get('leisure') in ('park','garden','pitch','stadium','playground') or t.get('natural') in ('wood','grassland','scrub') or t.get('landuse') in ('grass','forest','village_green','cemetery','meadow')) and pts[0]==pts[-1]:push(2,pts)
        elif t.get('natural')=='water' and pts[0]==pts[-1]:push(0,pts)
        elif road and road not in ('construction','proposed','raceway') and t.get('tunnel')!='yes':
            n=7 if road in ('motorway','trunk','primary') else 6 if road in ('secondary','tertiary') else 5 if road in ('residential','unclassified','living_street') else 4 if road in ('service','track') else 3
            push(n,pts,name=t.get('name:az',t.get('name','')))
        elif t.get('aeroway') in ('runway','taxiway'):push(6,pts)
    # The three connected OSM arcs bound the bay. Close them south of the extract.
    chain=coast.pop(0)
    while coast:
        for r in coast:
            if r[0]==chain[-1]:chain+=r[1:];break
            if r[-1]==chain[0]:chain=r[:-1]+chain;break
        else:raise ValueError('unjoined coastline')
        coast.remove(r)
    push(0,chain+[(chain[-1][0],25000),(chain[0][0],25000)])
    for path in sorted(sources):
        if path.startswith('houses-'):
            for h in read(path)['more']:push(8,[xy(*pt) for pt in h['ring']],num(h.get('sat'),6.3))
    buf=bytearray(b'QBM1')
    def put(n):
        while n>=128:buf.append(128|(n&127));n>>=7
        buf.append(n)
    for group in shapes:
        group.sort(key=lambda e:e[0])
        put(len(group))
        for _,pts,h in group:
            put(len(pts));put(max(0,min(500,round(h))))
            x,y=0,0
            for xx,yy in pts:
                for v in (xx-x,yy-y):put((v<<1)^(v>>31))
                x,y=xx,yy
    stats={'buildings':len(shapes[8])+len(shapes[9]),'osm':len(shapes[9]),'additional':len(shapes[8]),'roads':sum(map(len,shapes[3:8])),'names':len(names),'green':len(shapes[2])}
    tail={'streets':[[k,v[0]/4,v[1]/4,v[3],v[4]] for k,v in sorted(names.items())],'stats':stats}
    buf.extend(json.dumps(tail,ensure_ascii=False,separators=(',',':')).encode('utf8'))
    raw=gzip.compress(buf,compresslevel=8,mtime=0)
    data=base64.b64encode(raw).decode('ascii')
    print(stats,'gzip:',len(raw))
    (out/'Data.js').write_bytes(("const data='"+data+"'\n").encode('ascii'))
    return data

def standalone(target):
    html=(out/'Baki.html').read_text(encoding='utf8')
    for name in ('Data.js','Relief.js','Trees.js','Landmarks.js','Passages.js','City3D.js'):
        code=(out/name).read_text(encoding='utf8')
        if '</script' in code.lower():raise ValueError('Unexpected script closing tag: '+name)
        html=html.replace(f'<script src="{name}"></script>', '<script>'+code+'</script>')
    html=html.replace("script-src 'self' 'unsafe-inline'", "script-src 'unsafe-inline'")
    target.write_bytes(html.encode('utf8'))
if __name__=='__main__':
    if sys.argv[1]!='--local':build(Path(sys.argv[1]))
    if len(sys.argv)==3:standalone(Path(sys.argv[2]))
