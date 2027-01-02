"""Qala Qapisi | sculpted exterior game props. Render art only, no internal mechanisms.
Run: blender -b -t 2 -P late.py   (optional -- preview)
"""
import bpy,bmesh,os,sys,math,json,random
from pathlib import Path
from math import sin,cos,pi,sqrt,atan2
from mathutils import Vector
here=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
# Artist's local grid. All silhouettes are stylised visual approximations.
unit=.001
def rgba(h):
    raw=bytes.fromhex(h)
    return tuple((v/255/12.92 if v<=10 else ((v/255+.055)/1.055)**2.4) for v in raw)+(1.0,)
M={}
def material(name,h,metal=.0,rough=.45,alt=None,wood=False,scale=135.):
    m=bpy.data.materials.new('QQ_'+name)
    M[name]=m
    m.diffuse_color=rgba(h);m.metallic=metal;m.roughness=rough
    m.use_nodes=True
    tree=m.node_tree; ns=tree.nodes; l=tree.links.new
    p=ns.get('Principled BSDF')
    p.inputs['Base Color'].default_value=rgba(h)
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    if not alt:return
    def node(tp,x,y):
        a=ns.new('ShaderNode'+tp);a.location=(x,y);return a
    t=node('TexCoord',-1130,180)
    a=node('VectorMath',-930,160);a.operation='MULTIPLY'
    a.inputs[1].default_value=(.175,1.2,1.95) if wood else (1,1,1)
    l(t.outputs['Object'],a.inputs[0])
    n=node('TexNoise',-720,200)
    for k,v in [('Scale',scale),('Detail',5.7),('Roughness',.59),('Distortion',.83 if wood else .15)]:n.inputs[k].default_value=v
    l(a.outputs['Vector'],n.inputs[0])
    ramp=node('ValToRGB',-395,275)
    A,B=ramp.color_ramp.elements;A.position=.22;B.position=.79;A.color=rgba(alt);B.color=rgba(h)
    if wood:
        for pos,f in [(.36,.37),(.425,.25),(.57,.88),(.69,.61)]:
            ramp.color_ramp.elements.new(pos).color=tuple(q*f+w*(1-f) for q,w in zip(rgba(h),rgba(alt)))
        p.inputs['Coat Weight'].default_value=.24
        p.inputs['Coat Roughness'].default_value=.29
    l(n.outputs['Fac'],ramp.inputs[0]);l(ramp.outputs[0],p.inputs['Base Color'])
    r=node('MapRange',-350,0);r.inputs[3].default_value=rough-.13;r.inputs[4].default_value=rough+.17
    l(n.outputs[0],r.inputs[0]);l(r.outputs[0],p.inputs['Roughness'])
    micro=node('TexNoise',-720,-205);micro.inputs['Scale'].default_value=1270;micro.inputs['Detail'].default_value=2.5
    l(a.outputs['Vector'],micro.inputs[0])
    b=node('Bump',-380,-315);b.inputs['Strength'].default_value=.15 if wood else .085;b.inputs['Distance'].default_value=.00014
    l(micro.outputs[0],b.inputs['Height']);l(b.outputs[0],p.inputs['Normal'])
    # Two independent patina scales and abrasion of the bevel.
    # Shift each finish so different parts don't share the same scuff map.
    ofs=node('VectorMath',-1410,-470);ofs.operation='ADD'
    ofs.inputs[1].default_value=(len(M)*.307,len(M)*.067,1.1*len(M))
    l(t.outputs['Object'],ofs.inputs[0])
    wear=node('TexNoise',-1120,-480)
    for key,val in [('Scale',24.),('Roughness',.67),('Detail',6.2),('Distortion',.36)]:wear.inputs[key].default_value=val
    l(ofs.outputs[0],wear.inputs[0])
    curv=node('NewGeometry',-1390,-855)
    convex=node('MapRange',-1030,-785)
    convex.inputs[1].default_value=.503;convex.inputs[2].default_value=.62
    convex.inputs[4].default_value=.53 if metal>.45 else .24
    l(curv.outputs['Pointiness'],convex.inputs[0])
    masks=node('MapRange',-805,-585);masks.inputs[1].default_value=.32;masks.inputs[2].default_value=.65
    l(wear.outputs[0],masks.inputs[0])
    mask=node('Math',-586,-606);mask.operation='MULTIPLY'
    l(masks.outputs[0],mask.inputs[0]);l(convex.outputs[0],mask.inputs[1])
    worn=node('MixRGB',-140,240)
    worn.label='Patina'
    worn.inputs[2].default_value=rgba('A0A2A0' if metal>.45 else ('DA9C59' if wood else '986E52' if name in ('Bakelite','RedMag') else '6D6871'))
    l(mask.outputs[0],worn.inputs[0]);l(ramp.outputs[0],worn.inputs[1]);l(worn.outputs[0],p.inputs['Base Color'])
    dull=node('MapRange',-570,-970);dull.inputs[3].default_value=-.17;dull.inputs[4].default_value=.18
    l(masks.outputs[0],dull.inputs[0])
    sheen=node('Math',-134,-682);sheen.operation='ADD'
    l(r.outputs[0],sheen.inputs[0]);l(dull.outputs[0],sheen.inputs[1]);l(sheen.outputs[0],p.inputs['Roughness'])
    if wood:
        pores=node('Bump',-150,-395);pores.inputs['Strength'].default_value=.21;pores.inputs['Distance'].default_value=.00025
        l(n.outputs[0],pores.inputs['Height']);l(b.outputs[0],pores.inputs['Normal']);l(pores.outputs[0],p.inputs['Normal'])
        p.inputs['Coat Weight'].default_value=.30
    elif metal>.48:
        if 'Anisotropic IOR Level' in p.inputs:p.inputs['Anisotropic IOR Level'].default_value=.13
material('Gunmetal','3C4650',.84,.385,'1A1E26',scale=62)
material('Edge','6C7882',.86,.30,'434D56',scale=47)
material('Bolt','A4ACB0',.94,.26,'677078',scale=96)
material('Charcoal','2B313A',.64,.46,'12161B',scale=115)
material('Shade','111317',.12,.68)
material('Rubber','222126',.04,.74,'121315',scale=710)
material('Amber','9C4922',.015,.39,'42160D',True,41)
material('Ply','AC5A2D',.04,.38,'511810',True,38)
material('Walnut','713824',.01,.36,'371615',True,53)
material('Bakelite','622821',.06,.415,'291510',scale=130)
material('RedMag','9E4925',.065,.37,'481911',scale=126)
material('Plum','503842',.045,.525,'281E27',scale=240)
material('PlumEdge','694A50',.045,.41,'34232B',scale=280)
material('Glass','1C6069',.71,.128)
material('Ivory','D2BA8B',.04,.58)
material('Stamp','9D8658',.32,.45)
g='Gunmetal';d='Charcoal';e='Edge';b='Bolt';n='Shade';r='Rubber';wi='Walnut';w='Amber';p='Plum';pe='PlumEdge'
material('Scuff','747675',.77,.42,'4C5154',scale=220)
material('WornLeather','916548',.08,.57,'543925',scale=160)
material('Pewter','AFA187',.69,.44,'666153',scale=240)
def begin():
    global vv,ff,mm,slots,ss
    vv=[];ff=[];mm=[];slots=[];ss=[]
def geom(mat,verts,faces,bev=0,seg=2,smooth=False):
    if mat not in slots:slots.append(mat)
    idx=slots.index(mat)
    off=len(vv)
    if bev>0:
        bm=bmesh.new()
        pts=[bm.verts.new(tuple(v)) for v in verts]
        for face in faces:bm.faces.new([pts[k] for k in face])
        bm.normal_update()
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        edges=[i for i in bm.edges if i.is_manifold and i.calc_face_angle(0)>.6]
        if bev>=.72:seg=max(3,seg)
        if edges:bmesh.ops.bevel(bm,geom=edges,offset=bev,segments=seg,affect='EDGES',profile=.5,clamp_overlap=True)
        bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0005)
        bmesh.ops.dissolve_degenerate(bm,edges=list(bm.edges),dist=.0005)
        bm.verts.index_update()
        verts=[tuple(v.co) for v in bm.verts]
        faces=[tuple(z.index for z in f.verts) for f in bm.faces]
        bm.free()
    vv.extend(tuple(k*unit for k in pos) for pos in verts)
    ff.extend(tuple(off+j for j in f) for f in faces);mm.extend([idx]*len(faces));ss.extend([smooth]*len(faces))
def bridge(mat,rings,bev=0,seg=2,smooth=False):
    verts=sum(rings,[]);s=len(rings[0]);l=(len(rings)-1)*s
    faces=[tuple(reversed(range(s))),tuple(range(l,l+s))]
    for k in range(0,l,s):
        for i in range(s):
            a=k+i;c=k+(i+1)%s;faces.append((a,c,c+s,a+s))
    geom(mat,verts,faces,bev,seg,smooth)
def shape(mat,profile,width,y=0,bev=.7):
    bridge(mat,[[(x,h,z) for x,z in profile] for h in (y-width/2,y+width/2)],bev)
def box(mat,x1,x2,z1,z2,width,y=0,bev=.7):
    shape(mat,[(x1,z1),(x2,z1),(x2,z2),(x1,z2)],width,y,bev)
def rod(mat,A,B,rad,rad2=None,N=12,bev=0):
    a=Vector(A);c=Vector(B);q=(c-a).normalized()
    u=q.cross(Vector((0,0,1)) if abs(q.z)<.93 else Vector((0,1,0))).normalized()
    v=q.cross(u)
    R=[u*cos(2*pi*i/N)+v*sin(2*pi*i/N) for i in range(N)]
    bridge(mat,[[tuple(p+k*factor) for k in R] for p,factor in [(a,rad),(c,rad if rad2 is None else rad2)]],bev,smooth=True)
def xrod(mat,xa,xb,z,rad,y=0,rad2=None,N=16,bev=0):rod(mat,(xa,y,z),(xb,y,z),rad,rad2,N,bev)
def yrod(mat,x,z,rad,width,y=0,N=16,bev=0):rod(mat,(x,y-width/2,z),(x,y+width/2,z),rad,None,N,bev)
def zrod(mat,x,za,zb,rad,y=0,N=16,bev=0):rod(mat,(x,y,za),(x,y,zb),rad,None,N,bev)
def lathe(mat,profile,z=0,y=0,N=20):
    bridge(mat,[[(x,y+rad*cos(i*2*pi/N),z+rad*sin(i*2*pi/N)) for i in range(N)] for x,rad in profile],smooth=True)
def plank(mat,stations,N=16,k=.55):
    # Chamfered organic cross-sections, rounded along the stock.
    def signpow(a): return math.copysign(abs(a)**k,a)
    bridge(mat,[[(x,dy*signpow(cos(j*2*pi/N)),(a+c)/2+(c-a)/2*signpow(sin(j*2*pi/N))) for j in range(N)] for x,a,c,dy in stations],smooth=True)
def strip(mat,path,wid,y=0,width=1.5,bevel=.2):
    for (x1,z1),(x2,z2) in zip(path,path[1:]):
        l=math.hypot(x2-x1,z2-z1);dx=(z2-z1)/l*wid*.5;dz=(x1-x2)/l*wid*.5
        shape(mat,[(x1-dx,z1-dz),(x1+dx,z1+dz),(x2+dx,z2+dz),(x2-dx,z2-dz)],width,y,bevel)
def pin(x,z,y,rad=3,mat=e,screw=False):
    yrod(d,x,z,rad+.37,y*2+.5,N=12)
    yrod(mat,x,z,rad,y*2+2,N=12,bev=min(.51,rad*.15))
    if screw:
        for j in (-1,1):
            strip(n,[(x-.66*rad,z-.35*rad),(x+.66*rad,z+.35*rad)],.85,j*(y+1),.45,0)
def ring(mat,x,z,rx,rz,y,th,N=14):
    for i in range(N):
        a=i*2*pi/N;c=(i+1)*2*pi/N
        rod(mat,(x+rx*cos(a),y,z+rz*sin(a)),(x+rx*cos(c),y,z+rz*sin(c)),th,N=7)
def both(mat,profile,offset,depth,bevel=.5):
    for j in (-1,1):shape(mat,profile,depth,j*offset,bevel)
def stash():
    return vv,ff,mm,slots,ss
def restore(data):
    global vv,ff,mm,slots,ss
    vv,ff,mm,slots,ss=data
def magstart():
    global bodydata
    bodydata=stash()
    begin()
def magend():
    global magdata
    magdata=stash()
    restore(bodydata)
def finish(name,title,era,slot='rifle'):
    root=combine(name,title,era,slot)
    restore(magdata)
    child=combine(name+'_MAG',title+' · daraq',era,slot,root)
    return root
def combine(name,title,era,slot,parent=None):
    me=bpy.data.meshes.new(name)
    dx={'marksman':.018,'sidearm':.012}.get(slot,0.)
    me.from_pydata([(x+dx,y,z) for x,y,z in vv],[],ff);me.update()
    for m in slots:me.materials.append(M[m])
    me.polygons.foreach_set('material_index',mm)
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.normal_update()
    for edge in bm.edges:
        edge.smooth=edge.calc_face_angle(0)<.82
    for face in bm.faces:face.smooth=True
    bad=[e for e in bm.edges if not e.is_manifold]
    print('BAD EDGES/FACES',name,len(bad),sum(f.calc_area()==0 for f in bm.faces))
    bm.to_mesh(me);bm.free();me.validate();me.update()
    # Triplanar-style UV coordinates for tileable surface materials in game exports.
    # Overlap is deliberate and this channel is not a lightmap.
    uv=me.uv_layers.new(name='UV_Tile')
    coords=[]
    for face in me.polygons:
        N=face.normal;axis=max(range(3),key=lambda j:abs(N[j]))
        i,j=[(1,2),(0,2),(0,1)][axis]
        sign=1 if N[axis]*(1 if axis!=1 else -1)>0 else -1
        for a in face.vertices:
            q=me.vertices[a].co
            coords.extend((.5+sign*q[i]*3.8,.5+q[j]*3.8))
    uv.data.foreach_set('uv',coords)
    ob=bpy.data.objects.new(name,me)
    if parent is not None:
        col=parent.users_collection[0];ob.parent=parent
        ob['role']='MAG'
    else:
        col=bpy.data.collections.new(name);scene.collection.children.link(col)
        ob['role']='BODY'
    col.objects.link(ob)
    ob['az_name']=title;ob['era']=era;ob['slot']=slot
    ob['kind']='Nonfunctional art mesh'
    bpy.context.view_layer.objects.active=ob
    ob.select_set(True)
    mod=ob.modifiers.new('Surface','WEIGHTED_NORMAL');mod.keep_sharp=True;mod.weight=32
    bpy.ops.object.modifier_apply(modifier=mod.name)
    ob.select_set(False)
    print('PROP',name,'polys',len(me.polygons),'verts',len(me.vertices),'dims',list(ob.dimensions),flush=True)
    return ob

def relief(x,z,y,h,ma='Pewter'):
    # Original eight-point stamped motif repeated across the collection.
    yrod(d,x,z,h,.88,y-math.copysign(.22,y),N=20,bev=.14)
    pts=[]
    for i in range(16):
        a=pi*i/8;sz=h*(.42 if i%2 else .83)
        pts.append((x+cos(a)*sz,z+sin(a)*sz))
    shape(ma,pts,.2,y+math.copysign(.25,y),.066)
    yrod(g,x,z,h*.29,.16,y+math.copysign(.34,y),N=8)
def scuffs(start,end,z,y,num,seed,ma='Scuff',length=1,spread=1):
    # Short tapered streaks touching the shell, with uneven spacing.
    from mathutils.bvhtree import BVHTree
    rng=random.Random(seed)
    sign=1 if y>0 else -1
    bvh=BVHTree.FromPolygons(vv,ff)
    def surface(X,Z):
        point,normal,_,_=bvh.ray_cast((X*unit,(y+sign*2.75)*unit,Z*unit),(0,-sign,0),.005)
        if point is not None and normal is not None and abs(normal.y)>.5:return point.y/unit
        return None
    for _ in range(num):
        x=rng.uniform(start,end);Z=z+spread*rng.uniform(-1,1)
        t=rng.uniform(.11,.46);a=length*rng.uniform(.8,6)
        dz=rng.uniform(-1.,.47)*length
        pts=[(x,Z),(x+a*.33,Z+t+dz*.33),(x+a,Z+dz),(x+.45*a,Z-t*.43+dz*.45)]
        proj=[surface(*v) for v in pts]
        if None in proj or max(proj)-min(proj)>.42:continue
        bridge(ma,[[(i,k+sign*offset,j) for (i,j),k in zip(pts,proj)] for offset in (-.11,.048)])
def stitching(x,z,y,count):
    for i in range(count):
        strip('WornLeather',[(x+4.6*i,z),(x+4.6*i+2.7,z+.3)],.63,y-math.copysign(.64,y),1.91,.0)
def akstock(v):
    modern=v=='74'
    rpk=v=='rpk'
    skin=p if modern else w
    cap=r if modern else d
    if rpk:
        coords=[(-358,-37,70,19),(-354,-39,72,21),(-309,-34,75,21),(-291,-30,76,20),(-278,-21,77,20),(-267,-4,78,20),(-248,5,79,20),(-231,8,80,20),(-190,9,83,19),(-154,11,85,19),(-148,14,85,19),(-136,30,84,18),(-123,37,83,17),(-101,42,71,15),(-89,42,71,15),(-60,38,80,16),(-53,39,81,16)]
    else:
        coords=[(-338,-29,73,17),(-334,-31,75,19),(-322,-30,76,20),(-243,-8,81,20),(-154,15,87,18),(-134,23,86,18),(-120,32,80,17),(-110,38,72,16),(-95,41,70,15),(-81,40,73,15),(-58,38,81,16),(-52,38,81,15)]
    # Smoothly blend the shoulder mass into the narrow wrist.
    refined=[coords[0]]
    for i in range(len(coords)-1):
        a,u,v,c=[coords[min(max(0,k),len(coords)-1)] for k in (i-1,i,i+1,i+2)]
        for t in (.25,.5,.75,1):
            def curve(a,u,v,c):
                if u==v:return u
                tu=(v-u)*.8 if (u-a)*(v-u)>0 else 0
                tv=(v-u)*.8 if (c-v)*(v-u)>0 else 0
                return (1-3*t*t+2*t**3)*u+(3*t*t-2*t**3)*v+tu*t*(1-t)**2-tv*t*t*(1-t)
            refined.append((u[0]+(v[0]-u[0])*t,*[curve(a[k],u[k],v[k],c[k]) for k in (1,2,3)]))
    plank(skin,refined,24,.69)
    plank(g,[(-62,39,78,15.31),(-60.6,38,79,16.42),(-57,38,80,16.9),(-53,38,81,16.9)],22,.54)
    end=coords[0][0];top=coords[0][2];bt=coords[0][1]
    plank(cap,[(end-9,bt+3,top-3,17),(end-7,bt,top,20),(end,bt-1,top+1,20),(end+2,bt-1,top+1,19)])
    plank(e,[(end-1,bt-1,top+1,20.1),(end,bt-1,top+1,20.1)])
    for z in range(bt+6,top-3,6):box(r,end-10,end-7,z,z+2.6,26,bev=.86)
    for z in [bt+19,top-19]:
        xrod(g,end-10.42,end-7.2,z,5.82,bev=.57)
        xrod(e,end-10.72,end-10,z,3.85,bev=.16)
        box(d,end-10.94,end-10.34,z-.62,z+.62,6,bev=.17)
    if modern:
        for j in (-1,1):
            shape('Charcoal',[(-320,37),(-318,44),(-309,49),(-177,56),(-159,52),(-169,48),(-310,35)],2.5,j*19,.6)
            strip(pe,[(-314,35),(-231,42),(-181,46)],2,j*19.7,1.5)
    else:
        for j in (-1,1):
            strip(wi,[(end+4,top-11),(end+75,top-6),(end+144,top-2)],1.3,j*15,4.65)
        for x,z in [(-111,51),(-141,58)]:pin(x,z,18.4,2.3,wi)
    # Sling eye plate.
    box(d,end+38,end+69,16,34,4,-20.5,1.7)
    for i in (end+44,end+63):yrod(e,i,28,2,2.75,-22.4,10,.5)
    box(g,end+46,end+61,11,23,6,-23,1)
    ring(e,end+53,12,12,7,-24,1.7,12)
    shape(g,[(-105,69),(-91,71),(-63,78),(-44,78),(-43,84),(-64,84),(-92,76)],14,bev=1)
    zrod(d,-81,74,77,3)
    # Binding and a small die-struck ornamental cartouche.
    for j in (-1,1):
        for a in [1,4,7]:
            box(g,end-8,end-6,bt+11+a*2,bt+12+a*2,4.35,18.21*j,.35)
        for a in (end+44,end+63):
            if j<0:strip(d,[(a-1.3,27),(a+1.25,29)],.52,-23.8,.24,0)
    if modern:
        scuffs(-283,-220,32,-20.02,10,851,'PlumEdge',.94,1)
        relief(-248,24,-19.92,6,'PlumEdge')
    else:
        scuffs(-307,-242,34,-20.07,11,961 if rpk else 932,'WornLeather',1.36,3.)
        relief(-246,40,-20.05,5.9,'Walnut')
    if rpk:
        # Fabric identification strip with folded edge.
        plank('WornLeather',[(-329,-38,74,21.5),(-328,-39,75,22.2),(-314,-37,76,22.2),(-313,-36,75,21.9)],20,.56)
        for a in (-326,-317):
            for z in range(-5,46,6):
                strip(wi,[(a,z),(a+.13,z+2.4)],.84,-21.84,1.29,.1)
def grip(pistol=False,modern=False):
    skin=p if modern else 'Bakelite'
    def power(x):return math.copysign(abs(x)**.67,x)
    bridge(skin,[[(ctr+rx*power(cos(i*pi/14)),ry*power(sin(i*pi/14)),h) for i in range(28)] for h,ctr,rx,ry in [(39,7,21,13),(30,8,20,14.6),(25,8,18.3,14.42),(19,6,17.95,14.17),(12,3,17.38,13.99),(-7,-3,17.83,14.44),(-22,-7,17.74,14.59),(-31,-9,17.46,14.39),(-39,-10.3,17.86,14.19),(-43,-10,18.27,14.21),(-47,-10,17.8,13.92),(-49,-10,15.88,11.5)]])
    for j in (-1,1):
        shape(skin,[(-8,22),(-23,-32),(-20,-39),(-1,-38),(17,21)],2.44,13.12*j,.81)
    shape(d,[(-29,-45),(-28,-49),(3,-49),(8,-45)],26,bev=1.25)
    shape(d,[(-16,37),(-10,29),(29,27),(30,40)],30,bev=1.2)
    for j in (-1,1):
        shape('PlumEdge' if modern else wi,[(-8,22),(-23,-32),(-20,-39),(-1,-38),(17,21)],1.3,13.7*j,.48)
        # Alternating lozenges gently raised above the molded side.
        for a in range(26):
            z=-34+a*1.99
            for col in range(5):
                x=-18.17+col*3.83+a*.56+(1.88 if a%2 else 0)
                if abs(x-2)<4.4 and abs(z-12)<4.1:continue
                dia=[(-1.84,0),(0,1.93),(1.84,0),(0,-1.93)]
                bridge(skin,[[(x+dx*amp+.25*dz*amp,j*y,z+dz*amp) for dx,dz in dia] for y,amp in [(14.15,1),(14.96,.48)]])
        strip(skin,[(-22,-34),(-8,18)],.89,14.41*j,.76,.24)
        strip(skin,[(-1.4,-34),(15.71,18)],.89,14.41*j,.76,.24)
    pin(2,12,14.5,2.85,d,True)
def trig(x,z):
    # Sculpted hand guard and simple silhouette. No internal components.
    path=[(0,2),(.43,-6),(.97,-11),(2,-16),(3.2,-19),(5,-21),(7,-22.5),(11,-23.6),(16,-24),(33,-24),(37,-23.5),(40,-22),(42,-19.5),(44,-15.5),(45.7,-10),(47,1)]
    rings=[]
    for i,(X,Z) in enumerate(path):
        ux,uz=path[max(i-1,0)];vx,vz=path[min(i+1,len(path)-1)]
        ax,az=(vz-uz),-(vx-ux);l=math.hypot(ax,az)
        rings.append([(x+X+ax*sz/l,sy,z+Z+az*sz/l) for sy,sz in [(-7,-1.39),(7,-1.39),(7.2,1.39),(-7.2,1.39)]])
    bridge(g,rings,.72)
    shape(d,[(x+10,z+1),(x+11,z-4),(x+11.3,z-8),(x+12.6,z-11.6),(x+15,z-14.2),(x+18,z-16.1),(x+21,z-17.33),(x+23,z-17.61),(x+24,z-16.59),(x+20,z-13.89),(x+18,z-11),(x+17,z-8),(x+17.9,z-6),(x+21,z-2),(x+25,z+2)],8,bev=.72)
    for j in (-1,1):
        shape(g,[(x+43,z+2),(x+61,z+2),(x+57,z-7),(x+54,z-12),(x+46,z-11)],2.4,j*9.17,.81)
    dome(x+49,z-7,10.11,2.26)
    shape(g,[(x+40,z+3),(x+47,z-13),(x+56,z-13),(x+54,z+4)],19,bev=1.6)
    pin(x+49,z-7,10,2.2,e)
    shape(e,[(x+51,z-11),(x+57,z-10),(x+54,z-16),(x+48,z-19),(x+46,z-16)],11,bev=.45)
def akmag(modern=False):
    cx=400;ctrz=25;ma=.535 if modern else .663
    mat='RedMag' if modern else g
    accent='Bakelite' if modern else e
    def patch(m,lo,hi,a1,a2,wide,y=0,N=13,bev=.4):
        def pt(rad,theta):return cx-rad*cos(theta),ctrz-rad*sin(theta)
        path=([pt(lo,a1+(a2-a1)*t/N) for t in range(N+1)]+[pt(hi,a1+(a2-a1)*t/N) for t in range(N,-1,-1)])
        shape(m,path,wide,y,bev)
    patch(mat,233,308,-.08,ma,28,bev=1.65)
    # Rounded closed display cap and rolled edges.
    patch(d,231,310,-.068,.016,29.76,N=2,bev=1.87)
    patch(g,232,309,-.081,-.045,29,N=2,bev=1.28)
    patch(d,236,306,-.086,-.076,26,N=1,bev=.68)
    patch(n,238,302,-.089,-.081,21,N=1,bev=.65)
    patch(g,240,298,-.091,-.087,15.8,N=1,bev=.41)
    for j in [-1,1]:
        patch(g,236,306,-.012,.002,1.7,y=j*14.8,N=1,bev=.73)
        patch(g,237,247,-.069,-.011,2.1,y=j*14.31,N=2,bev=.75)
        patch(g,291,305,-.061,-.007,1.64,y=j*14.79,N=2,bev=.72)
        for i in range(3):dome(113+12*i,32,14.71,1.83,d,j)
    stamp('QA-1',114,26,-14.91,3.19)
    patch(d if modern else e,231,310,ma-.024,ma+.008,33,N=2,bev=.6)
    patch(d,231,310,ma-.003,ma+.013,33,N=2,bev=.55)
    patch(accent,304,309,.025,ma-.021,31.5,bev=1.41)
    if modern:
        patch(accent,234,238,.034,ma-.048,29,N=9,bev=.45)
        patch(mat,242,299,.065,ma-.048,29.5,N=9,bev=.65)
        for i in range(3):patch(accent,246,280,.094+i*.015,.102+i*.015,30,N=1)
        pin(126,-18,14,3.1,wi)
        relief(147,-61,-14.83,5.6,'Bakelite')
        scuffs(119,147,-76,-14.78,12,814,'WornLeather',.83,6)
        for j in (-1,1):
            for i in range(4):strip(wi,[(119+i*3.7,-33),(120+i*3.7,-38)],.86,j*14.7,.58,.16)
    else:
        def pressed(m,lo,hi,a1,a2,side,h=2.25):
            cross=(lo+hi)*.5
            # Flat central spine, rounded end lobes and a slightly pinched draw at the shoulder.
            radial=(hi-lo) < 12
            length=(a2-a1)*cross if radial else hi-lo
            width=(hi-lo)*.5 if radial else (a2-a1)*cross*.5
            N=12 if radial else 6
            rs=[]
            def q(xw,ts,yy):
                rad=(cross+xw) if radial else lo+ts
                theta=(a1+ts/cross) if radial else (a1+a2)*.5+xw/cross
                return (cx-rad*cos(theta),side*yy,ctrz-rad*sin(theta))
            section=[(-1,-.21),(-.975,.153),(-.837,.387),(-.684,.79),(-.470,.957),(-.28,1),(.295,1),(.49,.959),(.66,.815),(.825,.412),(.972,.137),(1,-.21)]
            def patchrow(t,k):
                return [q(b*width*k,t,13.916+(height*h+.11)*k) for b,height in section]
            for t,k in [(0,.119),(.74,.585),(1.52,.805),(2.48,.959)]:
                rs.append(patchrow(t,k))
            for i in range(N+1):rs.append(patchrow(4+(length-8)*i/N,1.))
            for t,k in [(2.48,.959),(1.52,.805),(.74,.585),(0,.119)]:
                rs.append(patchrow(length-t,k))
            bridge(m,rs,smooth=True)
        for sign in [-1,1]:
            for j in range(4):
                pressed(g,242+j*.65,302-j*.32,.052+.033*j,.0745+.033*j,sign,2.1)
            for j,r0 in enumerate((238.6,253.7,269,284.44,298.57)):
                pressed(g,r0-.5,r0+6.91,.194-.0019*abs(270-r0)/10,ma-.045-.0013*j,sign,2.41)
        patch(g,238,303,ma-.046,ma-.033,30,N=2,bev=1.05)
        patch(d,232,237,.015,ma-.018,30)
        patch(d,231,310,ma-.028,ma-.022,33.38,N=2,bev=.91)
        patch(g,232,309,ma-.022,ma-.011,34.22,N=2,bev=1.36)
        patch('Scuff',255,281,ma-.023,ma-.018,1.03,-16.83,N=1,bev=.26)
        patch(g,248,294,ma-.002,ma+.014,16.86,N=1,bev=1.1)
        # Rolled spine with rounded ends extending down the curved magazine.
        rr=[]
        profile=[(-6,-.86),(-5.6,.05),(-4.5,.41),(-3.9,.82),(-3.6,1.65),(-3.22,2.13),(-2.72,2.46),(-2.26,2.54),(.22,2.54),(.73,2.46),(1.16,2.18),(1.44,1.69),(1.74,.99),(2.24,.63),(4.25,.11),(5.08,-1.16)]
        for i in range(36):
            a=.012+i*(ma-.044)/35
            taper=.52 if i in (0,35) else (.85 if i in (1,34) else 1)
            rr.append([(cx-(308+b*taper)*cos(a),yy,ctrz-(308+b*taper)*sin(a)) for yy,b in profile])
        bridge(g,rr,bev=.22,smooth=True)
        for i,ab in enumerate([.088,.185,.277,.402,.516,.59]):
            def pt(r):return (cx-r*cos(ab),-1.14,ctrz-r*sin(ab))
            rod(d,pt(309.74),pt(310.71),1.18,N=14,bev=.21)
            rod(g if i%3 else e,pt(310.57),pt(310.78),.91,N=10,bev=.071)
        for i,ab in enumerate([.056,.174,.325,.521]):
            patch('Scuff',310.39,310.58,ab,ab+[.014,.026,.008,.032][i],.51,-1.85,N=4,bev=.053)
        # Slightly battered trailing edge.
        for i in [0,1,2,3,5,6,9,10]:
            low=.039+.0603*i
            patch(g,307.1,308.9,low,low+.007,32.23,N=2,bev=.7)

        for i in (0,2,4):
            rad=[239,254,270,286,299][i]
            patch('Scuff',rad+2.07,rad+2.81,.239+.015*i,.262+.019*i,.49,y=-16.41,N=3,bev=.1)
        for j in (-1,1):
            for i in (0,2):scuffs(114,147,12-9*i,16.016*j,7,485+i+int(j),length=.67,spread=.94)
def drum():
    # A single solid, nonfunctional visual surface. The circular panels face backwards.
    shape(d,[(93,40),(94,-15),(158,-15),(167,40)],35,bev=2.3)
    for j in (-1,1):
        shape(g,[(95,34),(95,12),(105,0),(158,1),(164,32)],2.6,j*17.55,1.04)
        shape(d,[(104,35),(106,16),(113,9),(154,10),(159,34)],1.24,j*18.75,.58)
        strip(g,[(107,24),(154,24)],2.2,j*19,.96,.34)
        for x in (101,158): dome(x,18,18.42,1.84,g,j)
    z=-65
    lathe(g,[(93.5,13),(94.6,59),(95.9,70),(96.5,72.5),(97.55,74.4),(99,75.4),(100.7,76.5),(103.7,76.7),(106,75.92),(109,75.8),(114,75.74),(152,75.5),(157,75.93),(160,76),(163,75.36),(165.25,74.05),(166.6,72),(167,70),(167.14,47),(167.08,40),(166.22,37.5),(165.7,34),(165.5,32),(165.5,17)],z,N=80)
    for X in (112,146):
        lathe(g,[(X-4.12,75.2),(X-2.95,75.75),(X-2.36,76.5),(X-1.62,77.58),(X-.9,77.95),(X+.87,77.95),(X+1.6,77.58),(X+2.43,76.53),(X+3.16,75.85),(X+4.24,75.12)],z,N=76)
    lathe(d,[(106,75.3),(106.21,76.3),(106.84,76.65),(108.49,76.2),(109,75.67)],z,N=80)
    lathe(g,[(93.2,34),(93.08,40),(93.41,42),(94,43.11),(94.74,44.34),(95.23,46.19)],z,N=72)
    lathe(g,[(91.12,25),(91.08,29),(91.37,29.86),(92.3,31.4),(92.86,32.55),(93.8,36.76),(95,36.8)],z,N=66)
    lathe(d,[(89.1,7),(89.9,11),(90.7,12),(91.6,15.4)],z,N=44)
    lathe(e,[(87.41,5.5),(87.56,6),(88.18,6.45),(89.63,6.7)],z,N=20)
    lathe(d,[(86.84,2.17),(87,2.96),(87.64,3.33)],z,N=18)
    lathe(d,[(163.4,25.46),(165.66,26),(167,24.73),(168.31,23.45),(168.68,22.83),(168.87,20.67)],z,N=72)
    lathe(g,[(167,9.78),(169.95,9.78),(170.42,9.51),(171.02,8.26),(171.24,7.4)],z,N=24)
    # Two distinct radiused stampings catch grazing light.
    for xx,rr in [(95,66),(167,62)]:
        direction=1 if xx>100 else -1
        lathe(g,[(xx+direction*h,rr+r0) for h,r0 in [(-1.34,3.2),(.32,3.01),(.86,2.42),(1.2,1.68),(1.38,.74),(1.38,-.84),(1.01,-1.65),(.42,-2.11),(-1.32,-3.22)]],z,N=84)
    # Asymmetric ornamental tabs and weathered seals
    for index in range(4):
        a=(.61+index*pi*.5)
        def pt(x,r,k):return (x,cos(a)*r-sin(a)*k,z+sin(a)*r+cos(a)*k)
        B=[(88.9,45),(88.8,48),(89.4,50.2),(93.5,54.2),(93.79,69),(94.46,73),(96.2,75),(100.7,77),(103,77.2),(104,74.6),(100.7,74.2),(97.45,71.73),(96.31,68.71),(96.,52.4),(92.73,48.8),(92.2,45.3)]
        bridge(g,[[pt(x,r,k)for x,r in B]for k in (-6.41,6.41)],bev=.78)
        rod(d,pt(88.33,48,0),pt(95.77,48,0),2.46,N=16,bev=.26)
        rod(e,pt(88.09,48,0),pt(88.76,48,0),1.66,N=14,bev=.21)
        rod(g,pt(93.03,57,0),pt(95.58,57,0),2.71,N=14,bev=.63)
    for a in [2.16,4.81]:
        for i in range(4):
            c=a+.046*i
            rod('Scuff',(101.86,76.48*cos(c),z+76.48*sin(c)),(103.51,76.52*cos(c),z+76.52*sin(c)),.34 if i!=1 else .19,N=7)
    stamp('71',122,-64,75.65,4.12,'Scuff')
    stamp('Q',123,-65,-75.65,4.72,'Scuff')

def rearsight(a,z):
    def cheek(m,pts,w,y=0,b=.69):shape(m,[(a+x,z+u) for x,u in pts],w,y,b)
    cheek(g,[(-5,-13),(-5,-4),(-2,4),(2,8),(9,12),(32,15),(40,21),(49,22),(55,20),(62,9),(62,-2),(57,-5),(37,-5),(29,-16)],29,0,1.25)
    for j in (-1,1):
        cheek(d,[(4,5),(7,8),(32,11.5),(36,15),(48,15),(52,10),(57,7),(52,3),(16,1)],1.41,14.37*j,.49)
        cheek(g,[(6,6),(13,8),(36,10),(42,14),(49,13),(54,7),(50,5),(14,2.6)],1.78,14.7*j,.62)
        cheek(g,[(-3,2),(0,9),(7,14),(14,14.5),(18,12),(17,4),(11,-3)],3.9,13.3*j,1.08)
        cheek(g,[(32,10),(43,21),(48,22),(53,22),(55,20),(58,14),(58,5),(55,1),(49,0)],3.6,13.8*j,1.12)
        strip('Scuff',[(a+18,z+2),(a+38,z+2.6),(a+48,z+4)],.51,15.47*j,.44,.17)
    dome(a+9,z+8,15,3.4,e)
    dome(a+49,z+14.5,15.52,3.15,g)
    cheek(d,[(-20,16),(-19,20),(47,19.2),(57,18),(58,13),(20,14)],14,0,.76)
    cheek(g,[(-23,19),(-19,17),(43,17),(56,18.5),(55,22.3),(-23,22.3)],17,0,.52)
    # Raised notched silhouette and worn top millmarks.
    box(g,a-26,a-17,z+17,z+24,21,bev=.95)
    for j in (-1,1):
        cheek(g,[(-26,21),(-26,30.3),(-23,30.68),(-18.3,28),(-15,23),(-16,20)],7.88,j*6.39,.74)
        box('Scuff',a-25,a-22,z+30.35,z+30.76,6.3,6.48*j,.15)
        for i in range(12):
            x=a+3.7+i*3.98
            box('Pewter',x,x+.43,z+22.24,z+22.416,3.1 if i%2 else 5,j*4.9,.04)
        strip(e,[(a-17,z+20.5),(a+34,z+20.5)],.55,8.42*j,.36,.17)
    box(d,a-10.5,a+2,z+11.9,z+24.39,22,bev=1.16)
    for j in (-1,1):
        box(g,a-10.2,a+1.42,z+12.6,z+23.8,6.4,11.2*j,1.34)
        for i in range(6):box(e,a-9.6+i*1.8,a-8.92+i*1.8,z+14.1,z+22.44,1.11,14.24*j,.3)
    for i in range(4):box(e,a-9+i*2.69,a-8+i*2.69,z+24.04,z+24.78,18,bev=.24)
    for i in range(3):
        x=a-23.4+i*2.04
        for j in (-1,1):box(g,x,x+.74,z+21.12,z+26.3,1.1,j*10.1,.25)
def foresight(x,z,modern=False):
    lathe(g,[(x-14.4,11.48),(x-13.8,12.44),(x-9,12.65),(x-8,12.91),(x+6,12.91),(x+8,12.53),(x+13,12.46),(x+14,11.7)],z,N=26)
    shape(g,[(x-9,z-2),(x-6,z-16),(x+6,z-16),(x+10,z-6)],18,bev=1.6)
    # Cast outer silhouette with open arched ears.
    shape(g,[(x-15,z+4),(x+13,z+5),(x+7,z+23),(x+8,z+31),(x-7,z+29),(x-8,z+21)],14,bev=1.1)
    both(d,[(x-10,z+10),(x+9,z+10),(x+4.4,z+24),(x-5,z+23)],7.2,1.13,.44)
    both(g,[(x-8,z+10),(x+7,z+10),(x+3.5,z+21),(x-3,z+21)],7.47,1.05,.45)
    yrod(g,x,z+29,6.11,24,bev=.9,N=24)
    yrod(e,x,z+29,4.29,24.6,N=18,bev=.31)
    yrod(d,x,z+29,3.35,24.91,N=18)
    for j in (-1,1):
        rail=[]
        for y,h,wide,t in [(8.2,28,8,1.84),(9.1,32,7.5,1.72),(10.2,35,6.7,1.63),(10.4,38,6.42,1.53),(9.5,41,6.4,1.5),(7.9,44,6.12,1.4),(5.66,46,5.72,1.18)]:
            rail.append([(x-1.4+wide*xx,j*(y+yy*t),z+h) for xx,yy in [(-1,-1),(1,-1),(1,1),(-1,1)]])
        bridge(g,rail,bev=.51)
    zrod(d,x,z+29,z+35,2.92,bev=.31)
    rod(g,(x,0,z+33),(x,0,z+41),1.69,1.19,12,.24)
    dome(x-4,z+1,12.8,1.86)
    dome(x+5,z+1,12.8,1.79)
    if modern:box(g,x-10,x+12,z-25,z-12,12,bev=1.75)
def dome(x,z,y,rad=3.,mat=g,side=0):
    # Raised domed caps with a weathered pocket edge.
    for j in ([side] if side else [-1,1]):
        yrod(d,x,z,rad*1.21,.74,j*y,16,bev=.24)
        bridge(mat,[[(x+rad*t*cos(i*pi/9),j*(y+u*rad),z+rad*t*sin(i*pi/9)) for i in range(18)] for t,u in [(1.04,0),(1.01,.175),(.92,.26),(.65,.36),(.27,.437)]])
def stamp(text,x,z,y,h=4.7,mat='Scuff'):
    # Original virtual die stamping. These marks are fictitious.
    strokes={'Q':['123698741','59'],'A':['7139','46'],'L':['179'],'0':['123698741'],'1':['2158','79'],'2':['123654789'],'3':['1236987','46'],'4':['146','39'],'5':['321456987'],'6':['3214789654'],'7':['12358'],'8':['123698741','46'],'9':['6541236987'],'V':['14863'],'P':['74123654'],'K':['17','3459'],'R':['74123654','59'],'T':['123','28'],'-':['46']}
    sign=-1 if y>0 else 1
    for count,letter in enumerate(text):
        a=x+count*(h*.81)*sign
        for block in strokes.get(letter,[]):
            pts=[]
            for node in block:
                k=int(node)-1
                pts.append((a+sign*(k%3)*.28*h,z+(1-k//3)*.49*h))
            strip(mat,pts,h*.076,y,.154,0)
def dustcover(hero=False):
    # Hand-shaped pressed shell, tapering toward the rear.
    outline=[(-1,.0),(-1,.39),(-.994,.55),(-.948,.67),(-.838,.79),(-.685,.88),(-.482,.95),(-.237,.992),(0,1),(.237,.992),(.482,.95),(.685,.88),(.838,.79),(.948,.67),(.994,.55),(1,.39),(1,.0)]
    if hero:
        # Twice the silhouette sampling in the foreground curved shoulders.
        def chaikin(a):
            return [a[0]]+[(x+f*(u-x),y+f*(v-y)) for (x,y),(u,v) in zip(a,a[1:]) for f in [.25,.75]]+[a[-1]]
        outline=chaikin(outline)
    def shell(cols,mat):
        bridge(mat,[[(xx,yy*q,bottom+(zz-bottom)*t) for q,t in outline] for xx,yy,zz,bottom in cols],bev=.42)
    shell([(-57,12,81,75),(-54,13.5,86,75),(-49,15.4,92,75),(-41,16,98.4,75),(-33,16,103.2,75),(-25,16,105,76),(-15,16,105.6,76),(64,16,105.2,76),(77,16,103.9,76),(139,16,103.8,76),(154,15.9,103.3,76),(161,15.5,101,76),(164,15.5,97,76)],g)
    for xx in (0,47,94,143):
        z=105.6 if xx<60 else 103.84
        shell([(xx-3,16,z-.23,78),(xx-2.2,16.27,z+.39,78),(xx-1.41,17.18,z+1.34,78),(xx,17.36,z+1.71,78),(xx+1.41,17.18,z+1.34,78),(xx+2.2,16.27,z+.39,78),(xx+3,16,z-.23,78)],g)
    for j in (-1,1):
        box(d,-53,168,75.3,78.2,3,j*16.16,.94)
        strip(g,[(-52,79.1),(-16,79.6),(68,79.3),(152,79.2)],1.63,j*16.47,1.65,.62)
        shape(g,[(-55,79),(-53,85),(-46,91),(-40,90),(-38,79)],1.74,15.24*j,.55)
        scuffs(-39,62,78.9,17.2*j,8,280+int(j),length=.71,spread=.72)
    if hero:
        # A raised pressed crown section with rolled lips at the end.
        for j in [-1,1]:
            cap=[(-55,81),(-55,86),(-51.4,89.5),(-42,94.3),(-38,95.1),(-35,94.52),(-34,91.2),(-35,87),(-39,83)]
            shape(g,cap,1.2,j*14.79,.5)
            strip(d,[(-54,80.47),(-29,81.62),(-20,81.57),(-4.16,81.11)],.38,16.04*j,.33,.12)
            strip(g,[(3,80.6),(38.21,80.39),(42.9,81.6)],.81,j*16.18,.82,.28)
            strip('Scuff',[(4,80.96),(14,80.94)],.29,j*16.55,.26,.087)
        # Asymmetric worn patch following the rolled side transition.
        scuffs(-42,60,79,17.012,12,126,'Scuff',.33,.51)
    # Sculpted rear crown with rounded dark bezel and ridges.
    plank(d,[(-58,81,92,8.7),(-53,80,95,9.98),(-46,79,95,10.38),(-38,79,93,8.64)],24,.61)
    plank(g,[(-59.8,82,90,7.2),(-58.6,81,91,7.68),(-55,81,91,7.8),(-47,81,93,7.3)],24,.52)
    for j in range(4):box(e,-60.31,-59.49,83.2+j*1.76,84+j*1.76,11.5,bev=.32)
    for xx in (-92,-71):
        z=75.77+(xx+92)*.28
        zrod(d,xx,z-1.5,z+1.31,3.28,N=18,bev=.36)
        zrod(e,xx,z+.58,z+1.62,2.68,N=18,bev=.36)
        strip(n,[(xx-2.4,z+1.62),(xx+2.4,z+1.62)],.43,0,.6,.1)
def receiver(v):
    shape(g,[(-59,38),(-58,68),(-56,73),(-50,78),(-38,81),(160,81),(175,78),(187,72),(194,64),(192,37)],34,bev=1.59)
    dustcover(v!="74")
    # Folded bottom border and stamped reliefs, not flat decals.
    for j in (-1,1):
        shape(g,[(-58,38),(-56.2,41),(187,40),(191,39),(192,37),(-54,36.7)],3.6,j*15.98,1.17)
        strip(e,[(-54,37.77),(135,37.52),(189,37.3)],.56,j*17.53,.71,.22)
        rim=[(90,49),(92,46.5),(98,45.7),(133,45.73),(138,47.8),(139,50.1),(137,52.45),(132,54.66),(95,54.2),(91.4,52.25)]
        shape(d,rim,1.56,j*16.97,.45)
        shape(g,[(113+(x-113)*.931,50+(z-50)*.677) for x,z in rim],1.31,j*17.37,.49)
        strip('Scuff',[(96,47.42),(112,47.24),(130,47.32),(134,47.85)],.41,17.98*j,.24,0)
        for xx,zz in ((-52,59),(70,52),(144,44),(145.5,73)):
            yrod(d,xx,zz,1.62,.46,17.1*j,N=16,bev=.16)
            yrod(g,xx,zz,1.24,.47,17.24*j,N=16,bev=.18)
    for x,z,rad in ((-48,46,3.2),(-43,69,3.44),(-34,48,2.85),(-8,56,3.4),(24,48,2.65),(62,61,2.8),(162,71,3.5),(178,67,3.6),(172,48,3.28),(186,53,2.7)):
        dome(x,z,17.12,rad)
    # Rolled and embossed exterior flank.
    shape(d,[(-11,52),(-16,57),(-15,63),(-10,66),(30,69),(65,72.8),(82,74),(112,73.9),(120,71),(131,63),(129,58),(118,57.7),(102,59),(42,58.5),(0,55)],3.17,-18.34,1.06)
    shape(g,[(-2,58),(25,60),(53,62),(111,61.75),(117,67),(101,72),(70,72),(7,65)],1.75,-20.01,.74)
    strip('Scuff',[(4,63),(46,68),(78,71.59),(104,71.48)],.64,-20.89,.51,.18)
    shape(g,[(99,61),(106,55.5),(112,54),(126,54),(129,59),(123,63)],8.79,-22.07,1.02)
    shape(d,[(109,57),(111,54),(125,54),(127,58),(126,60),(112,60)],2.76,-26.42,.95)
    for a in range(6):strip(g,[(111+a*2.76,55.1),(111.3+a*2.76,59.7)],1.16,-27.89,.96,.42)
    dome(-7,59.1,19.56,7.61,g,-1);yrod(d,-7,59.1,3.4,1.3,-22.7,20,.33)
    yrod(e,-7,59.1,2.53,.91,-23.17,20,.38)
    # Unbroken steel surface between the sculpted reliefs.
    shape(n,[(56,80),(158,80),(160,87),(159,98),(128,97),(123,91),(62,91),(58,88)],4.5,-15.92,1.87)
    shape(e,[(68,81.55),(153,81.55),(157,84),(157,91),(153,95.6),(130,95.4),(127,89.71),(74,89),(69,87)],3.21,-17.24,1.02)
    shape(g,[(75,82.4),(125,82.4),(128,85),(123,86.8),(79,86.8)],1.01,-18.88,.46)
    # Sculpted asymmetric ear.
    bridge(g,[[(xx+rr*cos(i*pi/12),yy,zz+rz*sin(i*pi/12)) for i in range(24)] for xx,yy,zz,rr,rz in [(135,-16,87,10,6),(134,-22,86.5,8,4.6),(136,-28,86,7,4.1),(138,-34,86.4,6.9,4.1),(142,-38,87.6,8.3,4.8),(145,-40,88.8,9.8,5.1),(146,-41.9,89.5,8.7,4.5),(146,-42.5,89.6,6.7,3.4)]])
    for a in range(5):strip(d,[(142+a*2.1,87.5),(141+a*2.1,91.7)],.65,-42.38,.53,.21)
    stamp({'47':'Q-47','74':'Q-74','rpk':'Q-61'}[v],154,59,-17.032,4.07,'Pewter')
    stamp('V',135,67,-17.03,3.8)
    stamp('P',142,58,-17.03,3.6)
    stamp('A',145,49,-17.03,3.6)
    if v!="74":
        # Conforming curved brush trace rather than a decal.
        path=[(76,63),(98,61),(138,50),(151,45),(151.44,44.31),(143,44.53),(123,49),(96,56),(79,58)]
        shape(d,path,.49,-17.031,.14)
        strip('Scuff',[(126,50.55),(138,47.81),(146,45.92)],.43,-17.27,.33,.08)
        strip('Scuff',[(122,49.23),(130,47.52),(131.9,47.26)],.42,-17.24,.27,.085)
        for px,pz in [(140.55,47.93),(127.16,51.3),(147.56,45.7)]:
            yrod(g,px,pz,.78,1.22,-17.04,12,.22)
        for j in [-1,1]:
            # Pressed seam under the sloped fore junction.
            shape(g,[(149,39),(153,43),(152,67),(155,75),(157,76),(158,70),(156,65),(157,41),(155,39)],1.33,17.07*j,.46)
            shape(d,[(169,38.5),(173,39.6),(189,40.35),(189,54),(186,59.4),(187,61.22),(191,60),(191,38.5)],1.18,j*17.36,.44)
            strip(e,[(154.77,46.21),(154.83,55),(154.22,62.14)],.44,17.66*j,.33,.08)
    # Opposite face has its own stamp and lips.
    stamp({'47':'QL-47261','74':'QL-74613','rpk':'QL-61912'}[v],67,67,17.035,4.8,'Scuff')
    stamp('1971' if v=='47' else '1989',60,47,17.04,4.3,'Scuff')
    strip('Scuff',[(76,65),(81,72),(86,65),(76,65)],.41,17.032,.14,0)
    stamp('Q',81.91,67.6,17.034,2.74,'Scuff')
    for i in (3,24,60,143):
        dome(i,53.3,17.21,2.3,g,1)
        yrod(e,i,53.3,1.1,.64,18.19,14,.2)
    if v!='47':
        shape(d,[(-33,48),(-29,64),(-19,68),(12,67),(18,63),(35,63),(38,59),(21,56),(8,47)],3.76,18.14,1.58)
        shape(g,[(-32,58),(-24,63),(3,63),(17,58),(35,58),(35,54),(-22,54)],4.42,20.,1.11)
        for xx in [-22,-4,19]:dome(xx,57.1,22.09,2.28,g,1)
    for j in (-1,1):
        scuffs(-50,178,39.3,17.71*j,29,74+int(j),length=1.32,spread=.78)
        scuffs(-30,165,74.8,17.1*j,17,765+int(j),length=1.13,spread=.54)
    scuffs(-40,50,43,-17.024,13,28,spread=1.2)
    scuffs(81,140,87,-18.628,17,96,'Bolt',.97,1.5)
def akhand(v):
    modern=v=='74';skin=p if modern else ('Ply' if v=='rpk' else w)
    xrod(d,162,461,77,9.8)
    xrod(g,202,385,106,8.7)

    # Single swelling lower palm rest with waist, crest and ridge.
    profile=[(0,0),( .42,.012),(.67,.049),(.86,.132),(.95,.211),(1,.30),(1,.395),(.981,.497),(.94,.563),(.907,.628),(.887,.71),(.879,.829),(.85,.936),(.801,.985),(.65,1.),(0,1.)]
    profile+=[(-a,b) for a,b in profile[-2:0:-1]]
    rings=[]
    stations=[(188,51,79,14),(191,48,84,17),(197,45,86,19.8),(206,43,87,21.3),(219,41.5,86,22.28),(236,40.8,86,22.88),(258,41.25,86,22.8),(278,42.4,86,22.3),(299,44.47,86,21.94),(311,45.9,86,21.18),(324,48,86,20.43),(333,51,85,18.93),(341,54,84,17.11)]
    for x,bottom,top,wide in stations:
        rings.append([(x,y*wide,bottom+(top-bottom)*f) for y,f in profile])
    bridge(skin,rings,.72)
    # Organic side flutes follow the sweep of the wood.
    if not modern:
        for j in [-1,1]:
            outline=[(-.92,-.31),(-.68,-.82),(-.36,-1),(.37,-1),(.66,-.75),(.87,-.26),(1,.29),(1,.64),(.78,1),(-.61,1),(-.85,.63)]
            rings=[]
            for x,wide,z,amp in [(205,20.73,62,.17),(209,21.18,62,.71),(224,21.8,62.2,1),(248,22.1,62.8,1),(275,21.69,63.22,1),(304,20.52,65,.93),(321,19.83,67,.52),(325,19.34,67.4,.1)]:
                rings.append([(x,j*(wide-.63+1.4*u),z+5*amp*t) for u,t in outline])
            bridge(skin,rings,.26)
    if modern:
        plank(skin,[(221,98,114,11.9),(224,90,117,14.6),(231,89,118.4,16.1),(246,89,119,16.81),(297,89,119,16.77),(309,90,118.2,16.17),(315,92,117.9,14.6),(317,96,116,11.8)],24,.78)
    else:
        # Swelling matched contours at each end of the varnished wooden palm rest.
        plank(skin,[(216,100,112,10.45),(218,96,114,12.52),(220,91.8,115.57,14.22),(222.7,90,116.92,15.03),(227,89,117.63,15.41),(230,89.27,117.7,15.87),(239,89.42,117.89,16.27),(249,89.77,118.32,16.44),(265,89.87,118.52,16.39),(290,90.06,118.56,16.32),(300,89.76,118.13,16.06),(308,89.48,117.73,15.9),(313,89.98,116.96,15.59),(316,91,116.39,14.8),(318,92.2,115,13.6),(320,97,112.41,10.6)],38,.66)
        for u0 in (217,314):
            p0=[(u0-5,93.02,117.6,12.86),(u0-4,91.38,118.88,14.27),(u0-1,91.17,119.55,15.4),(u0+2,90.82,119.8,15.88),(u0+3,91.1,119.13,15.83)]
            if u0>260:p0=[(2*u0-x,lo,hi,wide)for x,lo,hi,wide in p0[::-1]]
            plank(g,p0,28,.69)
            for j in [-1,1]:
                strip('Scuff',[(u0-1,103.22),(u0+1,103.77)],.48,15.58*j,.89,.16)
        for j in [-1,1]:
            for left,right in [(229,257),(272,303)]:
                shape(wi,[(left,86),(right,85.44),(right+.9,86.37),(right-.54,86.82),(left,86.4)],2.8,12.2*j,.32)
            scuffs(210,292,54.41,22.19*j,10,134+int(j),'Walnut',1.37,4.)
            scuffs(230,299,101.3,16.01*j,14,721+int(j),'WornLeather',1.03,5.2)

    for a,c in [(213,224),(312,321),(336,343)]:
        lathe(g,[(a,10.8),(a+.92,12.07),(a+1.7,12.3),(c-.82,12.3),(c,11.09)],106,N=24)
    for a,c in [(190,230),(257,271),(299,319)]:
        if modern:shape(skin,[(a-2,81),(c+3,80),(c,87),(c+2,94),(a-2,94),(a,87)],31,bev=2.4)
        else:
            l=[(a-3.35,81),(a-3.89,84.8),(a-2.35,85.86),(a-.74,86.37),(a-.05,87.3),(a+.15,88.25),(a-.54,89.3),(a-2.96,90.54),(a-3.43,93.7)]
            r0=[(c-(x-a),z)for x,z in l]
            shape(skin,l+r0[::-1],31,bev=.64)
            if a>220:
                for j in (-1,1):
                    strip(wi,[(a+1,88.4),(min(a+11,c-1),88.45)],.46,15.49*j,.27,.067)
                    strip('WornLeather',[(a,86.1),(a+3.34,86.32)],.51,15.29*j,.91,.15)

    if not modern:
        # Narrow cast crown at the base of the wood and a rolled edge.
        plank(d,[(191,44.7,87.4,19.52),(193,44.8,87.31,20.09),(194,44.61,87.22,20.7),(196,45.78,86.75,20.33),(197,46.6,86,19.89)],28,.61)
        for j in (-1,1):
            shape(g,[(188,51),(192,51),(193,64),(193,71.5),(191,75),(189,75)],1.34,j*19.54,.52)
            dome(192,65,20.04,1.81,g,j)
    plank(g,[(187,46,86,17.43),(190,44.16,87,18.6),(194,44.89,87,19.8),(196,45.54,86,19.58)],22,.64)
    if modern:
        for x in (267,276,285,294,303,312):
            both(p,[(x,52),(x+4,52),(x+7,73),(x+3,74)],21.7,4,.7)
    scuffs(216,279,60,-21.53,11,45 if modern else 72,'Plum' if modern else 'WornLeather',1.25,2)
    plank(g,[(333,51,84,18.36),(335,50,87,19.15),(343,52,87,19.23),(346,55,87,18.87),(349,59,86,16.21)],28,.46)
    shape(g,[(333,53),(342,50),(348,56),(348,89),(337,93)],32,bev=2)
    pin(340,78,18,3.3)
    box(d,334,350,65,71,41,bev=1)
    if not modern:
        plank(g,[(341.6,51.42,87.1,19.33),(343.78,51.48,87.06,19.68),(344.4,51.76,86.84,19.22),(345.36,52,86.56,18.78)],30,.48)
        plank(d,[(337,51,87.05,19.08),(338.46,50.76,87.5,19.51),(339.12,51,87,19.09)],26,.50)
        for j in (-1,1):
            shape(g,[(337,66.2),(346,66.4),(348.81,68.6),(347,69.7),(337.4,69.77)],1.32,j*20.35,.54)
            strip('Scuff',[(338.71,66.53),(343.64,66.52)],.41,20.77*j,.52,.078)
    ring(e,341,57,6.2,9.5,19,1.5,10)
def buildak(v):
    begin();modern=v=='74';rpk=v=='rpk'
    akstock(v);grip(modern=modern)
    receiver(v);trig(26,37)
    magstart()
    if rpk:drum()
    else:akmag(modern)
    magend()
    akhand(v)
    rearsight(157,93)
    sight=673 if rpk else (511 if modern else 517)
    xrod(g,359,sight+13,77,10.4 if rpk else 7.9)
    xrod(e,345,sight+1,57,2.75,N=10)
    xrod(d,sight-9,sight+13,57,4.0,N=10)
    for xx in (351,369,452):
        xrod(d,xx,xx+2.1,77,10.86 if rpk else 10.1,N=22,bev=.6)
    # Cosmetic angled junction or vertical late block.
    u=6 if modern else 27
    shape(g,[(371,112),(388,112),(388+u,83),(391+u,72),(371+u,71)],17,bev=1.2)
    xrod(g,367,391,106,11.2,bev=1.)
    xrod(g,365+u,398+u,77,12.2,bev=.6)
    box(g,369+u,387+u,52,75,13,bev=1.25)
    xrod(e,367+u,393+u,57,5.9)
    for j in [-1,1]:
        shape(d,[(375,107),(387,106),(386+u,83),(375+u,82)],1.49,j*8.44,.5)
        shape(g,[(377,103),(384,104),(384+u,85),(377+u,84)],2.,j*8.67,.51)
    for x in (351,358,365):
        yrod(g,x,106,2.95,17.64,N=16,bev=.26)
        yrod(n,x,106,1.97,17.89,N=14)
    pin(375+u,76,12,2.3)
    pin(385+u,79,12,1.7)
    for x in [384+u,399+u,457]:
        xrod(e,x,x+2,77,9.3 if not rpk else 11.6)
    foresight(sight,77,modern)
    if modern:
        lathe(g,[(522.69,11.3),(525,12.1),(543,12.1),(544,13),(570,13),(570,12.4),(572,12.4),(572,13),(589,13),(591,11.5)],77)
        for xa,xb in [(548,561),(575,584)]:
            box(n,xa,xb,68.5,85.5,26.6,bev=1.75)
        for j in (-1,1):
            for x in [534,540]:yrod(n,x,80,2.1,2,j*11.7,10,.2)
        xrod(n,590,591.4,77,7.1)
    elif rpk:
        # Folded support silhouette, carved shoulders and thin turned-back feet.
        shape(g,[(340,53),(346,62),(351,65),(355,65),(358,61),(358,56),(356,52),(352,48),(348,40),(342,40)],33,bev=1.19)
        shape(d,[(341,36),(340,41),(344,44),(355,43),(361,41),(362,36),(359,35)],42,bev=1.51)
        lathe(g,[(sight+9,10.87),(sight+11,11.39),(sight+14,12.82),(sight+16.41,12.86),(sight+17.01,12.1),(sight+19,12.06),(sight+19.62,12.77),(sight+27,12.73),(sight+29,12.27),(sight+39,12.01),(sight+40,11.68),(sight+40.44,10.78)],77,N=34)
        lathe(d,[(sight+40.34,10.46),(sight+40.71,9.9),(sight+40.9,7.18)],77,N=32)
        xrod(n,sight+40.86,sight+41.08,77,7.16,N=28)
        lathe(g,[(sight-80,12),(sight-78,15),(sight-76,15.21),(sight-75,16.1),(sight-72,16.8),(sight-55,16.8),(sight-53,15.82),(sight-51,14.61),(sight-51,13.36)],77,N=34)
        for x in [595,620]:xrod(d,x,x+2.84,77,16.16,N=28,bev=.55)
        shape(g,[(594,68),(595,61),(597,56),(601,52),(606,51),(611,52),(615,56),(618,69),(614,73),(599,73)],29,bev=1.57)
        for j in (-1,1):
            points=[(353,37,21,5.72,4.94),(356,37.1,21.6,5.56,5.27),(375,38.17,21.77,5.11,5.08),(473,46.67,19.56,4.16,4.24),(521,50.44,18.56,4.1,4.41),(565,54.48,17.76,4.2,4.83),(581,55.79,17.55,4.26,5.37),(588,56.61,17.32,4.87,6.14),(593,57.26,17.03,5.08,7.35),(597,57.73,17,5.11,8.14),(605,58.4,17,5.34,8.2),(610,58.85,17,5.04,7.7),(613,59.12,17,4.6,6.07),(615,59.3,17,4.01,3.86)]
            profile=[(-1,-.25),(-.88,-.73),(-.65,-.94),(-.35,-1),(.23,-1),(.88,-.93),(1,-.66),(1,.43),(.89,.84),(.61,.973),(-.41,.973),(-.83,.82),(-1,.46)]
            bridge(g,[[(xx,j*(yy+dy*ry),zz+rz*dz) for dy,dz in profile]for xx,zz,yy,ry,rz in points],.46)
            # Longitudinal fold with a dark recessed center and skim of polished metal.
            strip(d,[(495,48.32),(546,52.16),(589,56.71),(600,58.29)],3.29,j*21.26,2.18,.84)
            strip('Scuff',[(514,51.46),(546,54.06),(568,56.34)],.51,j*22.2,.43,.17)
            for x in (381,485):
                t=(x-356)/247
                x0=37+21*t
                rod(d,(x,j*(22.5-t*5),x0),(x+4,j*(22.5-t*5),x0+.37),5.77,None,18,.69)
                rod(g,(x+.89,j*(22.5-t*5),x0+.11),(x+2.95,j*(22.5-t*5),x0+.29),5.94,None,18,.39)
            shape(g,[(338,26),(338,35),(341,40),(350,44),(358,43),(373,39),(376,33),(374,29),(365,32),(359,33),(349,29),(346,25)],9.46,j*21.24,.92)
            shape(d,[(336,24),(338,28),(341,29),(348,28),(350,25),(348,23),(339,23)],21.81,j*23.16,1.22)
            strip('Scuff',[(341,29),(342,34),(344,36),(355,38.21)],.78,j*25.95,.62,.14)
            dome(352,37.37,25.72,2.16,g,j)
            dome(605.6,58.53,22.31,5.11,g,j)
            yrod(d,605.6,58.53,3.14,1.52,24.63*j,18,.33)
            yrod(e,605.6,58.53,2.41,.61,25.21*j,16,.22)
            strip(d,[(604.27,57.11),(606.86,59.87)],.66,25.53*j,.47,.14)
    else:
        lathe(g,[(525,10.07),(531,10.07),(531.64,10.59),(537,10.6),(539,10.89)],77,N=30)
        for a in [531.55,535.02]:xrod(d,a,a+1.1,77,10.87,N=32,bev=.27)
        def sloped(ma,rings):
            bridge(ma,[[(xx-k*rr*cos(t*pi/20-.95),rr*cos(t*pi/20),77+rr*sin(t*pi/20)) for t in range(40)] for xx,k,rr in rings])
        sloped(g,[(536,0,10.57),(538,0,11.12),(550.78,.61,11.23),(551.25,.61,11.16),(551.68,.61,10.75),(551.83,.61,10.22)])
        sloped(e,[(551.46,.61,10.28),(551.96,.61,10.13),(552.04,.61,9.94)])
        sloped(d,[(551.72,.61,9.84),(552.16,.61,9.74),(552.27,.61,7.23)])
        sloped(n,[(552.15,.61,7.36),(552.3,.61,7.05)])
    if modern:return finish('SM_AK74_Plum','AK-74 · gavalı rəngli qundaq','1980-ci illərin sonu–1995')
    if rpk:return finish('SM_RPK_Drum','RPK · yüngül pulemyot','1961–1995','lmg')
    return finish('SM_AKM_Walnut','AKM · ağac qundaq','1959–1995')

def svd():
    begin()
    # Long outlined shoulder piece with empty space through the silhouette.
    shape(w,[(-311,-36),(-282,-33),(-279,18),(-266,32),(-229,37),(-223,39),(-223,64),(-310,65)],35,bev=5)
    shape(w,[(-307,40),(-207,61),(-67,62),(-41,68),(-42,84),(-161,82),(-236,78),(-307,63)],35,bev=6.)
    shape(w,[(-307,-36),(-209,-46),(-42,-49),(-13,-42),(-12,-19),(-34,-17),(-51,-26),(-194,-28),(-282,-7)],29,bev=5.)
    shape(w,[(-99,72),(-81,60),(-60,58),(-42,48),(-34,36),(-50,-33),(-49,-42),(-14,-41),(-8,-12),(13,35),(22,48),(-24,81)],34,bev=5.1)
    plank(w,[(-310,-33,64,19),(-297,-35,64,20),(-285,-31,62,17)])
    shape(d,[(-317,-34),(-309,-36),(-308,67),(-317,67)],39,bev=3.2)
    for z in range(-29,65,6):box(r,-318,-316,z,z+3,30,bev=.5)
    for j in (-1,1):
        for i in range(6):
            x=-38+i*2.1;z=-19+i*7
            strip(wi,[(x-5,z),(x+14,z-4)],2,j*17,.95)
        shape(wi,[(-268,61),(-251,77),(-130,87),(-130,71)],5.2,j*16.7,1.9)
    pin(-52,71,17,3.4,e,True)
    pin(-280,47,17,3.3,e,True)
    for x,z in [(-234,71),(-158,79)]:
        box(d,x-7,x+7,z-13,z+24,44,bev=1.3)
        pin(x,z,22,3.7,e,True)
    plank(wi,[(-262,77,86,14),(-255,72,96,20),(-228,73,99,24),(-176,77,101,24),(-126,81,101,24),(-119,89,96,19)])
    box(d,-276,-258,-26,-16,29,bev=1.4)
    ring(e,-266,-31,8,8,-9,1.65,11)
    # Lower receiver, curved short box in front of the guard.
    shape(g,[(-48,45),(7,37),(78,35),(187,28),(235,42),(229,79),(201,87),(-28,79)],37,bev=2.8)
    shape(d,[(-47,43),(-44,74),(-10,80),(-9,43),(19,37),(15,31),(-4,32)],38,bev=1.3)
    trig(16,37)
    magstart()
    shape(g,[(87,44),(96,-39),(100,-48),(143,-53),(186,-47),(172,43)],31,bev=2.3)
    shape(d,[(97,-43),(186,-47),(188,-53),(132,-57),(99,-53)],32,bev=1)
    both(d,[(96,27),(105,-39),(175,-43),(163,26)],15.85,1.25)
    for j in [-1,1]:
        y=j*17
        for pts in [[(98,25),(106,-36),(175,-39),(163,25),(98,25)],[(99,24),(173,-38)],[(106,-36),(163,24)],[(102,-4),(167,-6)]]:
            strip(g,pts,4.4,y,2.7,.7)
    scuffs(102,174,-49,-16.016,22,583,length=.92,spread=1.4)
    relief(145,18,-16.56,4.1,'Edge')
    magend()
    for x,z in [(31,52),(62,57),(189,45),(195,65),(210,48),(147,62),(5,52)]:
        pin(x,z,19,3.25,e,True)
    for j in [-1,1]:
        box(e,-31,190,67,73,3,j*18.8,1)
        shape(d,[(13,58),(116,56),(124,68),(37,68)],2.8,j*19,.65)
    # Top cover and wood fore furniture, ventilated dark slots.
    plank(d,[(-41,70,78,14),(-28,74,89,19),(-13,75,100,18),(41,73,103,18),(101,74,101,17),(201,76,98,18),(218,76,94,16)],14,.68)
    center=80
    for j in (-1,1):
        shape(g,[(-20,76),(201,75),(173,83),(106,80),(-19,89)],3.2,17.5*j,1.)
    box(n,84,183,84,99,4.3,-15,1.2)
    box(e,89,180,84,93,4.7,-16,1.05)
    yrod(g,103,86,5.5,21,-26,N=14,bev=1)
    box(g,98,118,83,92,11,-36,2.1)
    box(g,202,271,52,100,32,bev=2.5)
    rearsight(202,92)
    xrod(g,236,890,center,9.4,bev=.8)
    xrod(d,245,515,105,8.6)
    plank(w,[(263,51,106,16),(273,46,115,20),(313,43,116,21),(439,47,117,21),(483,54,113,18),(491,56,108,16)],16,.65)
    for j in (-1,1):
        for x in range(288,461,21):
            shape(wi,[(x-4,92),(x-4,101),(x+3,107),(x+10,103),(x+11,94),(x+3,89)],5,j*18.3,2)
            shape(n,[(x-2,94),(x-2,101),(x+3,104),(x+9,101),(x+9,95),(x+3,91)],5.1,j*18.6,1.5)
        shape(wi,[(291,62),(457,62),(466,68),(457,73),(289,73),(280,67)],3,j*20,1.2)
        strip('Ply',[(289,61),(458,61)],1.8,j*20.1,3.6)
    for x,a,c in [(255,48,111),(487,53,114)]:
        box(d,x,x+11,a,c,38,bev=2.7)
        pin(x+5,72,19,2.75)
    shape(g,[(487,112),(525,112),(543,84),(545,72),(531,68),(514,92),(487,94)],20,bev=2.5)
    xrod(g,520,550,80,12.8,bev=1.2)
    xrod(e,505,531,104,11.,bev=.6)
    for x in (509,516,523):xrod(d,x,x+3,104,11.55,bev=.6)
    yrod(d,535,80,3,27)
    ring(e,496,47,9,7,16,1.54,12)
    for x in [548,560,624,766]:
        xrod(e,x,x+3,80,10.1,bev=.35)
    foresight(835,80)
    xrod(g,834,868,80,12,bev=.6)
    lathe(g,[(860,12.8),(873,12.8),(878,11.5),(936,11.5),(937,10)],80)
    xrod(d,875,882,80,12.1,bev=.7)
    for j in (-1,1):
        box(n,887,930,76,84,2,j*11,bev=.75)
        box(n,887,930,86,89,2,j*8.4,bev=.65)
    xrod(n,936,937.6,80,7.25)
    # Offset detailed optic, rubber folds and raised rectangular mount.
    box(g,16,126,66,80,5.3,-21,1.5)
    box(d,24,112,65,72,6.5,-24,1)
    shape(g,[(24,74),(29,98),(4,122),(8,139),(115,139),(115,125),(73,88),(97,75)],8,-24.5,bev=2.2)
    shape(d,[(29,120),(45,101),(56,99),(78,122)],3.1,-28.4,bev=1.2)
    box(e,35,98,76,85,9,-29.6,bev=2)
    pin(39,80,34,5.0,d,True)
    xrod(g,-61,123,147,13,-12,bev=.65)
    xrod(d,42,145,147,15,-12,bev=.75)
    lathe(g,[(101,16),(126,22),(142,22),(145,21.5),(169,22),(173,21)],147,-12)
    for x in (137,149,165):xrod(d,x,x+3,147,22.57,-12,bev=.6)
    xrod(n,173,173.4,147,19,-12)
    xrod('Glass',173.4,173.8,147,16,-12)
    for x in (7,86):
        xrod(g,x-7,x+7,147,17,-12,bev=1)
        box(g,x-7,x+7,122,146,24,-17,bev=1.7)
        yrod(e,x,129,3.8,6,-28,14,.55)
    xrod(d,-65,-28,147,16,-12)
    for x in (-64,-57,-44,-38):xrod(g,x,x+3.6,147,17.8,-12,bev=.6)
    lathe(r,[(-125,20),(-120,22),(-107,16),(-89,15),(-83,17),(-66,17),(-62,15)],147,-12)
    for x in range(-111,-75,6):xrod(r,x,x+3.5,147,17.83,-12,bev=1.5)
    zrod(g,45,148,170,11.6,-12,20,1)
    zrod(d,45,164,175,13.2,-12,20,.75)
    yrod(g,43,148,12,26,-29,20,bev=.5)
    yrod(d,43,148,13.5,11,-44,20,bev=.65)
    for i in range(16):
        a=i*pi/8
        yrod(e,43+12*cos(a),148+12*sin(a),.93,9,-44.1,N=6)
        zrod(e,45+12*cos(a),166,173,.86,-12+12*sin(a),N=6)
    yrod(g,43,148,9,1.2,-49.3,20)
    yrod(e,43,148,3.4,2,-49.8,N=10)
    for j in (-1,1):
        stitching(-218,92,23.95*j,18)
        box(wi,-210,-171,18+63,18+65,4.1,22.37*j,.61)
        scuffs(296,433,66,21.53*j,19,225+int(j),'WornLeather',1.8,2.08)
        for x in (-234,-158):
            strip(e,[(x-5,69),(x+5,69)],1.,21.77*j,1.1,.2)
    scuffs(123,188,71,-20.33,14,251,length=.74,spread=1.05)
    scuffs(94,149,87,-18.37,11,159,'Bolt',.8,.8)
    for i in range(18):
        a=pi*i/9
        rod('Ivory',(43+9.63*cos(a),-49.55,148+9.63*sin(a)),(43+(12 if i%3==0 else 10.86)*cos(a),-49.55,148+(12 if i%3==0 else 10.86)*sin(a)),.21,N=6)
    xrod('Glass',-125.22,-124.48,147,12.8,-12,N=24,bev=.3)
    xrod(d,173.29,173.55,147,17.8,-12,N=24)
    for a in range(7):xrod('Scuff',151+a*1.9,151.56+a*1.9,147,22.14,-12,N=22)
    stamp('QL-63149',107,49,-18.48,4.87,'Scuff')
    stamp('1982',131,49,18.51,4.45,'Scuff')
    for a in range(24):
        cy=cos(a*pi/12)
        sy=sin(a*pi/12)
        xrod(g,17,26,147+sy*13,-0.0+.67,-12+cy*13,N=8)
        xrod(d,132,137,147+sy*21.89,.76,-12+cy*21.89,N=8)
    for j in (-1,1):
        for xx in (5,90,173):
            dome(xx,43 if xx==5 else 45,18.47,2.43,g,j)
    return finish('SM_SVD_Scope','SVD · optik nişangahlı tüfəng','1963–1995','marksman')
def pm():
    begin()
    shape(g,[(-45,25),(-40,47),(104,45),(101,27),(28,25),(17,13),(12,4),(-31,2),(-27,16),(-32,22)],23.2,bev=2.)
    # Swept back curved grip and rounded base.
    shape('Bakelite',[(-31,21),(14,16),(16,12),(7,-26),(7,-51),(10,-56),(-30,-58),(-41,-55),(-42,-49),(-38,-40),(-33,-3)],27.5,bev=3.7)
    magstart()
    # Featureless solid insert for animation. Closed art surface.
    shape(g,[(-33,-55),(-24,8),(-22,10),(-2,10),(0,8),(-4,-55)],15,bev=1.25)
    shape(d,[(-39,-53),(10,-55),(9,-59),(-32,-61),(-39,-59)],28.4,bev=1.1)
    shape(e,[(-37,-57),(10,-57),(9,-59),(-32,-60),(-38,-59)],28.76,bev=.45)
    box(d,-32,6,-61.5,-59.6,25,bev=.5)
    for j in (-1,1):
        for a in range(6):box(d,-28+5*a,-26.5+5*a,-58.5,-55.5,1.01,14*j,.28)
    magend()
    for j in (-1,1):
        shape(wi,[(-30,14),(9,12),(10,8),(3,-22),(3,-46),(-27,-51),(-33,-48),(-30,-13)],2.9,j*13.35,1)
        for u in range(10):
            x=-27+3.1*u
            strip('Bakelite',[(x-2,-43),(x+2,5)],.81,j*14.85,.54,.1)
        for i in range(20):
            z=-44+2.6*i
            strip('Bakelite',[(-29+.055*(z+44),z),(.055*(z+44),z+1.5)],.84,j*14.86,.54,.1)
        yrod('Bakelite',-13,-7,10.9,1.5,j*15,24,bev=.35)
        yrod(wi,-13,-7,9,1.4,j*15.41,22,bev=.23)
        shape('Bakelite',[(-13+sin(i*pi/5)*(4.4 if i%2 else 8),-7+cos(i*pi/5)*(4.4 if i%2 else 8)) for i in range(10)],.81,j*16.1,bev=.18)
    pin(-17,-36,14.9,4.1,d,True)
    ring(d,-41,-47,6,4.3,0,1.5,12)
    # Rounded slide, rear serrations and external details.
    plank(g,[(-40,39,50,9),(-37,37,57,12),(-32,37,61,13),(-17,37,62,13),(82,37,62,13),(104,37,61,13),(113,37,58,12),(116,39,55,10.8)],16,.45)
    shape(d,[(-49,32),(-49,46),(-43,57),(-36,58),(-33,44),(-38,37)],13,bev=1.6)
    yrod(g,-44,49,6.4,14.8,N=14,bev=.8)
    xrod(d,112,117,48,9.2,bev=.55)
    xrod(n,117,117.3,48,6.55)
    box(d,-24,-14,61,66,17,bev=.9)
    box(g,103,111,59.5,66,4.1,bev=.55)
    box('Ivory',103,104,62,65,2.2,bev=.25)
    for j in (-1,1):
        strip(n,[(-37,37),(104,37)],1.2,j*11.2,1.45,.2)
        strip(e,[(-36,39),(108,39)],1.15,j*11.9,1.75,.2)
        for i in range(10):
            x=-25+2.58*i
            strip(d,[(x,40.5),(x+2.4,58)],1.32,j*12.77,1.4,.21)
        strip(e,[(7,56),(96,56),(108,54)],.82,j*12.6,1.05,.2)
        strip(e,[(5,28),(85,28)],1.3,j*11.5,.69,.14)
    box(n,12,48,49,60,4,-11.6,1.8)
    box(e,14,46,50,59.7,4,-12.4,1.8)
    box(d,10,23,44,50,3.4,-13.5,1.)
    pin(-28,49,14,4.6,d)
    shape(g,[(-30,54),(-20,52),(-5,48),(-5,44),(-26,45),(-32,48)],5,-15.3,1.1)
    for i in range(4):strip(e,[(-22+i*4,45.7),(-20+i*4,50-i*.5)],1,-18,.8)
    yrod('Bakelite',-34,42,1.75,2,-13.25,10)
    shape(d,[(-16,27),(-9,32),(25,34),(25,30),(1,30),(-4,25)],4,-13.4,1)
    pin(19,31,14,2.5,e)
    pin(-22,27,12.6,2.2,d)
    strip(g,[(11,5),(24,0),(39,0),(48,5),(51,12),(51,20),(47,26)],3.5,0,12,.38)
    shape(d,[(26,28),(23,20),(24,12),(31,7),(34,7),(29,13),(29,20),(36,27)],9,bev=.85)
    stamp('QL-5194',53,49.56,-13.024,3.46,'Scuff')
    stamp('1972',91,47,12.991,3.51,'Scuff')
    # Matte curved roll and a slender highlight on the slide.
    for j in (-1,1):
        strip(g,[(25,42),(56,42.2),(99,42.38)],1.89,j*12.61,1.02,.42)
        for i in range(10):
            x=-25+2.58*i
            strip('Scuff' ,[(x-.55,41.2),(x+1.95,57.9)],.26,j*13.43,.22,.0)
        scuffs(12,98,39,j*12.78,19,61+int(j),'Scuff',.79,.33)
        scuffs(53,86,52,j*13.018,11,127+int(j),'Scuff',.65,1.64)
        yrod('Stamp',-13,-7,2.04,.33,16.48*j,12,bev=.15)
        yrod(wi,-13,-7,1.43,.32,16.65*j,10,bev=.09)
        strip(d,[(-31,-45),(-26,-48),(1,-43)],1.,j*14.85,.62,.14)
    relief(73,46,-13.12,3.5,'Edge')
    scuffs(21,39,54,-14.44,8,168,'Bolt',.6,1.32)
    box('Ivory',-24.17,-23.68,62.7,64.74,11.6,bev=.2)
    box(d,-24.68,-22.42,61.91,66,5.21,bev=.37)
    return finish('SM_PM_Sidearm','PM · tapança','1951–1995','sidearm')
def gallery(obs):
    for k,ob in enumerate(obs):
        ob.location=(.06 if k==4 else -.08,0,.70-.35*k)
        ob.rotation_euler[0]=.02
        if k==4:ob.scale=(2.,)*3
    world=bpy.data.worlds.new('Gallery World');scene.world=world;world.use_nodes=True
    world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.058,.066,.088,1.)
    world.node_tree.nodes.get('Background').inputs['Strength'].default_value=.7
    def light(name,a,b,en,sz,tint):
        l=bpy.data.lights.new(name,'AREA');l.energy=en;l.shape='DISK';l.size=sz;l.color=tint
        o=bpy.data.objects.new(name,l);scene.collection.objects.link(o);o.location=a
        o.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler()
    light('Main',(-.6,-1.9,1.2),(0,0,0),78,1.65,(1,.9,.81))
    light('Highlight',(1,-.65,.8),(0,0,.1),19,.72,(.82,.9,1.))
    light('Bounce',(.3,-1.2,-.68),(0,0,-.42),14,1.6,(.72,.86,1.))
    cam=bpy.data.cameras.new('Review camera')
    co=bpy.data.objects.new('Review camera',cam);scene.collection.objects.link(co)
    co.location=(1,-5,.48);co.rotation_euler=(Vector((.19,0,0))-co.location).to_track_quat('-Z','Y').to_euler();cam.type='ORTHO';cam.ortho_scale=1.82
    scene.camera=co
    scene.render.engine='CYCLES';scene.cycles.samples=14;scene.cycles.max_bounces=3;scene.cycles.use_denoising=False
    scene.render.resolution_x=1160;scene.render.resolution_y=1450
    scene.render.resolution_percentage=100;scene.render.image_settings.file_format='JPEG';scene.render.filepath=str(here/'gallery.jpg')
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    obs=[buildak('47'),buildak('74'),buildak('rpk'),svd(),pm()]
    scene.cycles.use_denoising=False
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.view_layer.update()
    data={}
    for o in scene.objects:
        data[o.name]={'min':list(o.bound_box[0]),'max':list(o.bound_box[6]),'tris':len(o.data.loop_triangles)}
    (here/'bounds.json').write_text(json.dumps(data,indent=2))
    bpy.ops.wm.save_as_mainfile(filepath=str(here/'late.blend'),compress=True)
    if 'preview' in sys.argv:gallery(obs)

