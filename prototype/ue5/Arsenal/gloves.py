# Qala, 1995. Original leather gloves. Centred on the contact patch of the hand.
import bpy,bmesh
from mathutils import Vector as V,Matrix as M
from math import *
def create(depth,span,thumbheight,drum,small,right_off=(0,0,0),scale=1):
 vert=[];fs=[];mat=[];ids=[];materials=[];bones=['Root','Weapon','Old','New','Palm.L','Grip.R'];hinges=[]
 def m(name,col,r=.59,met=0):
  b=bpy.data.materials.new(name);b.use_nodes=True
  p=b.node_tree.nodes.get('Principled BSDF')
  p.inputs[0].default_value=b.diffuse_color=(*col,1.)
  p.inputs['Roughness'].default_value=b.roughness=r;p.inputs['Metallic'].default_value=b.metallic=met
  materials.append(b);return len(materials)-1
 hide=m('Oxide leather',(.048,.032,.021),.535)
 seam=m('Threaded piping',(.119,.078,.049),.68)
 pad=m('Black suede',(.007,.009,.010),.615)
 knit=m('Cavalry weave',(.047,.054,.033),.79)
 web=m('Braided cord',(.103,.103,.062),.71)
 strap=m('Oiled band',(.017,.015,.013),.44)
 edge=m('Pewter',(.19,.179,.148),.38,.72)
 stitch=m('Waxed thread',(.218,.168,.099),.7)

 # All local dimensions below in mm. The left gloved palm is reflected to the +Y side.
 def ring(points):
  j=len(vert)
  for p in points:
   p=V(p)
   if side==4:p=V((p.x,-p.y,p.z))
   else:p=p*scale+V(right_off)
   vert.append(p*.001);ids.append(joint)
  return list(range(j,len(vert)))
 def face(l,c):fs.append(l);mat.append(c)
 def shell(rs,c,closed=False):
  jj=[ring(r)for r in rs];n=len(jj[0])
  def col(i,j):return c(i,j) if callable(c) else c
  if not closed:face(jj[0][::-1],col(0,0));face(jj[-1],col(len(rs)-2,0))
  for i in range(len(rs)-1+closed):
   a=jj[i];b=jj[(i+1)%len(rs)]
   for j in range(n):
    k=(j+1)%n;face((a[j],a[k],b[k],b[j]),col(i,j))
 def ang(n):return [tau*i/n for i in range(n)]
 def line(path,r,c,n=6,closed=False):
  path=list(map(V,path));rs=[];base=V((0,0,1))
  for i,p in enumerate(path):
   t=(path[(i+1)%len(path)]-path[i-1] if closed else path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
   if abs(t.dot(base))>.958:base=V((0,1,0)) if abs(t.y)<.9 else V((1,0,0))
   u=t.cross(base).normalized();base=u.cross(t).normalized()
   rad=r[i] if isinstance(r,list) else r
   rs.append([p+rad*(u*cos(a)+base*sin(a)) for a in ang(n)])
  shell(rs,c,closed)
 def sew(path,c=stitch,th=.38,space=4.4):
  for p,q in zip(path,path[1:]):
   v,w=V(p),V(q);n=max(1,round((w-v).length/space))
   for j in range(n):line([v.lerp(w,(j+.08)/n),v.lerp(w,(j+.69)/n)],th,c,3)
 def sgr(v,p=.68):return copysign(abs(v)**p,v)
 def ip(points,t):
  i=max(0,min(len(points)-2,int(t)));f=t-i
  a,b,c,d=[V(points[max(0,min(j,len(points)-1))]) for j in [i-1,i,i+1,i+2]]
  return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*b-a-3*c+d)))
 def interp(rows,x):
  for a,b in zip(rows,rows[1:]):
   if x<=b[0]:
    f=(x-a[0])/(b[0]-a[0]);return [i+(j-i)*f for i,j in zip(a,b)]
  return rows[-1]
 enhanced=depth in (21.5,22)
 for side in [4,5]:
  joint=side;d=depth if side==4 else 16;s=span if side==4 else 21;h=thumbheight if side==4 else 0
  y=-d-11-(2.5 if enhanced else 0)
  palm=[(-72,-7,-12,19,18),(-61,-6,-10,24,28),(-51,-5,-8,22,31),(-42,-4,-6,21,36),(-30,-2,-3,18,40),(-21,-1,-1,16,42),(-13,-.2,0,15.5,42),(-6,0,1,15,42),(2,0,2,14,41),(8,.5,3,13,40),(13,1,4,10,37),(17,2,5,6,31)]
  # Dorsal interosseous forms are continuous with the knuckle ridge.
  def skin(x,f,extra=0):
   _,dy,dz,ry,rz=interp(palm,x);f=min(.999,max(-.999,f))
   fold=1.3*exp(-((x+3)/18)**2)*cos(f*12.4+.19*x/12)
   r=ry*max(.001,1-abs(f)**2.82)**(1/2.82)
   return V((x,y+dy-r-fold-extra,h+dz+rz*f))
  def section(x):
   pts=[skin(x,f)for f in [-.997,-.92,-.78,-.693,-.58,-.467,-.335,-.22,-.115,.02,.14,.23,.35,.449,.565,.697,.827,.943,.997]]
   _,dy,dz,ry,rz=interp(palm,x)
   pts.extend([V((x,y+dy+ry*sgr(cos(a)),h+dz+rz*sgr(sin(a))))for a in [1.49,1.14,.8,.42,0,-.42,-.8,-1.14,-1.49]])
   return pts
  shell([section(x[0]) for x in palm],lambda i,j:hide if j<18 else pad if i>5 else strap)
  # A single contoured back yoke with welt and narrow running stitch.
  rows=[(-55,-.47,.50,.65),(-47,-.73,.654,1.4),(-34,-.787,.687,1.82),(-24,-.797,.735,2.22),(-17,-.71,.705,2.04),(-12,-.537,.556,1.4),(-10,-.42,.42,.72)]
  def yoke(x,f):
   _,a,b,w=interp(rows,x)
   return skin(x,a+(b-a)*f,w*(.73+.35*sin(pi*f)))
  shell([[yoke(x,i/10) for i in range(11)]+[skin(x,b,-3),skin(x,.5*(a+b),-4),skin(x,a,-3)] for x,a,b,w in rows],strap)
  border=[yoke(x,0)for x,*_ in rows]+[yoke(-10,i/6)for i in range(1,6)]+[yoke(x,1)for x,*_ in rows[::-1]]+[yoke(-55,i/6)for i in range(5,0,-1)]
  line(border,.76,pad,5,True)
  for k in [.062,.938]:sew([yoke(x,k) for x,*_ in rows[1:-1]],seam,.49,4.1)
  sew([yoke(-12,i/9)for i in range(1,9)],seam,.47)
  # Two shallow stitched ridges on the back and the soft gathers beneath.
  for j in [-1,0,1]:
   xs=[-48,-41,-31,-24,-19,-16]
   line([yoke(x,.48+j*(.178+i*.018))for i,x in enumerate(xs)],[.42,.82,1.12,1.38,.95,.44],hide,6)
   line([yoke(x,.50+j*(.178+i*.018))for i,x in enumerate(xs)],.46,pad,4)
  # A shaped digit with contact-side flat, dorsal roll, knuckle gathers, tip and two welts.
  def finger(ctrl,rad,thumb=False):
   samples=[(0,.75),(.28,.981),(.58,.98),(.79,.945),(.96,1.03),(1.11,.962),(1.23,.996),(1.39,.942),(1.58,.934),(1.81,.953),(1.945,.921),(2.05,.90),(2.16,.935),(2.39,.881),(2.67,.84),(2.87,.872),(3,.819),(3.13,.845),(3.39,.832),(3.68,.804),(3.88,.744),(4,.665),(4.085,.509),(4.153,.257)]
   if thumb:samples=[(t,sz*(1+.67*max(0,1.-t/1.79)))for t,sz in samples]
   last=V(ctrl[-1]);endvec=(last-V(ctrl[-2])).normalized()
   frames=[]
   def point(t):return ip(ctrl,t) if t<=4 else last+(t-4)*38*endvec
   for t,size in samples:
    p=point(t);axis=(point(t+.018)-point(t-.018)).normalized()
    out=V((axis.y,-axis.x,0)).normalized()
    if thumb:out.negate()
    top=out.cross(axis).normalized()
    if thumb:top.negate()
    roll=.05*sin(t*1.8)+(.21*t if thumb else -.027*t)
    a=out*cos(roll)+top*sin(roll);b=top*cos(roll)-out*sin(roll)
    frames.append((p,a,b,size*rad,t))
   def surf(i,u,lift=0):
    p,a,b,r,t=frames[i];v=sgr(cos(u),.706);w=sgr(sin(u),.734)
    # Broad bevel toward the fingertip and planar underside.
    dep=(1.01+.026*sin(u*3.18+t))*r if v>0 else .838*r
    if t>3:dep*=1-.082*(t-3)
    return p+a*((dep+lift)*v)+b*((.928*r+lift)*w)
   def panel(i,j):
    if i>=17:return strap if j in (2,9) else hide if j in (0,1,10,11) else pad
    if j in (4,5,6,7):
     return strap if i in (5,6,11,12,16) else pad
    if j in (3,8):return strap
    if j in (0,1,10,11) and i in (8,9,12,13):return strap
    return hide
   shell([[surf(i,u)for u in ang(12)]for i in range(len(frames))],panel)
   # Broad reinforcement following the metacarpal, turned over at the sides.
   if not thumb:
    back=[]
    for k,w,raise_ in [(0,.39,.4),(1,.85,2.67),(2,.936,1.86),(3,.84,.99),(4,.58,.66),(5,.40,.3)]:
     back.append([surf(k,a*w,raise_*(1.75-.69*abs(a))) for a in [-1,-.53,0,.53,1]]+[surf(k,w,-1.8),surf(k,0,-2.),surf(k,-w,-1.8)])
    shell(back,lambda i,j:strap if j<4 else pad)
    for sg in [-1,1]:
     sew([surf(k,w*sg,rr)for k,w,rr in [(1,.68,3.53),(2,.71,2.36),(3,.70,1.24),(4,.46,.89)]],seam,.401,6)
   # Tapered scuff panel follows the finger around the last joint.
   patch=[]
   for i,u in [(16,.32),(17,.57),(18,.82),(19,.98),(20,1.06),(21,.96),(22,.78),(23,.66)]:
    patch.append([surf(i,a*u,.54) for a in [-1,-.5,0,.5,1]]+[surf(i,u,-1.6),surf(i,0,-2.4),surf(i,-u,-1.6)])
   shell(patch,strap)
   for sg in [-1,1]:
    line([surf(k,sg*1.12,.17) for k in [1,2,4,5,7,9,11,13,15,17,19,21]],.56,pad,3)
    sew([surf(k,sg*.88,.32) for k in [1,3,5,7,9,12,14,16]],stitch,.405,6.6)
   # Flex wrinkles stitched into the leather, not separated knuckle pieces.
   for k in [4,6,12,16]:
    line([surf(k,a,.16)for a in [-1.08,-.54,0,.54,1.08]],[.19,.48,.60,.51,.17],strap if k%3 else hide,3)
   sew([surf(18,a,.62)for a in [-.72,-.35,0,.35,.72]],stitch,.423)
  for j in range(4):
   z=h+[30.1,9.6,-10.5,-28.55][j]
   radius=[10.48,10.67,10.04,8.92][j]
   x=s+radius+[0,1,-1,-4][j]
   a0=V(([-4.,-3.,-4.9,-8.1][j],y-2.4,z))
   az=[1.2,-.35,-1.6,-2.26][j]
   a1=V((x-8.9,-d-7.9,z+az));a2=V((x-.56,d*.46,z+az*1.45))
   a3=V((x-8,d+6,z+az*.79));a4=V((x-[19,24,21,15][j],d+8.8,z+az*.67))
   if side==4 and drum:
    x=[43,44,40,36][j];a1=V((25-j*.5,y-.8,z-1))
    a2=V((x+6,y+2.5,z-6));a3=V((x+19,y+9,z-12));a4=V((x+23,y+19,z-16.9))
   if side==5 and j>=1:
    a1=V((x-6,-d-6,z+az));a2=V((x,7,z+az+.85))
    a3=V((x-11,d+8,z+az+.85));a4=V((x-[39,42,39,33][j],d+7.1,z+az-1.4))
   if side==5 and j==0:
    a1=V((29,y+.25,z+3.2));a2=V((54,y+1.03,z+7.96));a3=V((71,y+2.54,z+9.2));a4=V((81,y+3.5,z+7.2))
   if enhanced and side==5:
    if j==0:
     a1=V((27,y-.22,z+4.42));a2=V((52,y+.5,z+7));a3=V((69,y+1.01,z+8.2));a4=V((80,y+2.7,z+7.8))
    else:
     a2.x-=1.22;a4.y+=2.6
     for pt in (a1,a2,a3,a4):pt.z-=[0,12.5,10.5,8.2][j]
     a2.z-=2.4
   if side==4:
    joint=len(bones);bones.append('Finger_%d.L'%j);hinges.append((joint,a0*.001,-.49-j*.092))
   finger([a0,a1,a2,a3,a4],radius)
   joint=side
  bb=[(-38,y-1,h+9),(-s-10,-d-4,h+24),(-s-10,2,h+34),(-s+1,d+6,h+38),(-s+19,d+9,h+36)]
  if side==5:bb=[(-42,y-4,h+8),(-s-18,-d-2,h+20),(-s-12,4,h+27),(-s,d+8,h+31),(-s+22,d+10,h+31.3)]
  if side==4 and drum:bb=[(-36,y-2,h+11),(-43,y+3,h+27),(-46,y+11,h+42),(-39,y+14,h+52),(-27,y+12,h+54)]
  if side==4:
   if enhanced:bb=[(-36,y-2,h+10),(-s-12,-d-4,h+20),(-s-11,0,h+30),(-s-5,d+4,h+35),(-s+7,d+8,h+34)]
   joint=len(bones);bones.append('Thumb.L');hinges.append((joint,V(bb[0])*.001,.45))
  finger(bb,12.71,True)
  joint=side


  # The sleeve is cut wider above the forearm. Longitudinal gathers twist
  # over a broken series of short, oblique compression folds.
  origin=V((-50,y-4,h-11))
  if side==4:axis=V((-.53,-.396,-.79)).normalized()
  elif abs(right_off[0])>10:axis=V((-.83,-.39,-.66)).normalized()
  else:axis=V((-1,-.53,-.38)).normalized()
  u=axis.cross(V((0,1,0))).normalized();v=axis.cross(u).normalized()
  def wrist(t,a,r,aspect=.82):
   return origin+axis*t+u*(cos(a)*r)+v*(sin(a)*r*aspect)
  def cuff(data,col,n=18,aspect=.82):
   shell([[wrist(t,a,r,aspect)for a in ang(n)]for t,r in data],col)
  cuff([(-24,22),(-15,29),(-7,33),(2,34),(15,33),(29,31),(48,32),(62,36)],hide)
  cuff([(-6,31),(-3,34.2),(3,35.4),(9,33.6),(17,34),(29,33.1),(45,33.8),(48,34)],strap)
  cuff([(7,32),(8,35),(10,36.3),(12,36.67),(26,35.6),(28,35.25),(30,32)],pad)
  for t,r in [(10.93,36.81),(26.26,35.8)]:cuff([(t-.7,r-.7),(t,r+.28),(t+.75,r-.45)],seam,16)
  # Rolled strap, stitched flap and closable gunmetal buckle.
  def local(t,b,w):
   a=pi/2+b/35
   return wrist(t,a,36.44+.049*(16.-t)+w)
  clip=[(6,-3),(6,5),(8,7),(29,7),(31,5),(31,-3),(29,-5),(8,-5)]
  line([local(t,b,4.48)for t,b in clip],1.35,edge,6,True)
  patch=[]
  for b,w in [(-28,6.3),(-25,8.41),(-15,8.5),(-8,8.5),(-3,8.5),(2,8.4),(6,8.45),(12,8.41),(20,8),(23,6.3),(25,3.95)]:
   lift=1.61+1.1*cos(b/13)+1.21*exp(-((b+4)/4)**2)
   patch.append([local(18.4+x*w,b,lift+z)for x,z in [(-1,-1),(-.95,.5),(-.84,1.19),(0,1.36),(.88,1.09),(1,.27),(1,-1),(0,-3)]])
  shell(patch,strap)
  for t in (12,25):
   sew([local(t,b,3.8+1.1*cos(b/13)) for b in [-22,-15,-8,0,8,14,20]],seam,.42,4.6)
  for sg in (-1,1):
   sew([local(18.4+m*sg,b,3.32+1.4*cos(b/13))for m,b in [(-5.5,9),(0,14),(5.5,19)]],seam,.35,3.7)
  # Brass tongue is captured within the buckle.
  line([local(18.3,-5.3,4.27),local(18.3,.09,5.68),local(18.3,6.89,5.15)],1.24,edge,6)
  for b in (-16,-23):
   line([local(18.36,b,2.05),local(18.36,b,3.86)],1.34,pad,8)
  # Irregularly puckered canvas overshirt with a turned-back placket.
  shift=.78 if side==4 else 2.16
  def fold(t,a):
   phase=shift+.0108*t
   stride=sin(2*a+phase+1.7)*.61+sin(3*a-1.55*phase)*.36
   off=min(20.,max(0,(t-40)*.21))*(stride+.45*cos(a-phase*.15))
   return off
  def wrinkles(t,a):
   p=shift+.012*t
   linen=sin(6*a-.65*p)+.77*sin(9*a+.62*p)-.29*cos(13*a+1.77*p)
   shape=1.2*sin(2*a-.15*p)+1.2*cos(4*a-.35*p)
   c=2.03 if t<88 else 1.13 if t>198 else 1.89
   # Pinch creases run out before they reach the inner arm.
   return c*linen+shape + 3.1*cos(2*a+.053*t+shift) + 1.08*sin(8*a-.042*t)
  def coat(t,a,r,factor=1.):
   dy=wrinkles(t,a)
   base=origin+axis*(t+fold(t,a))
   base+=v*(max(0,(t-90))*.095)+u*max(0,(t-162))*.041
   return base+u*(cos(a)*(r+factor*dy))+v*(sin(a)*(.922*r+factor*dy))
  def band(rows,col,n=20,fac=.52):
   shell([[coat(t,a,r,fac)for a in ang(n)]for t,r in rows],col)
  band([(28,28),(32,34),(35,37),(42,38),(55,38),(66,39),(69,37.6)],knit)
  band([(32,35),(34,39),(37,41),(42,41.4),(53,41.9),(56,42),(58,40.8),(59,38.2)],knit)
  for t,r in [(37.8,41.2),(54.1,41.8)]:
   band([(t-.94,r-.4),(t,r+.59),(t+.8,r-.39)],web,20)
  # Compact cuff tab above the strap.
  def flap(b,t,w=0):return coat(t,pi/2+b/40.,42.6+w,.53)
  shell([[flap(b,t,q)for t,q in [(36,-2),(36,1.54),(39,2),(53,2),(56,1.43),(56,-2)]]for b in [-41,-27,-11,4,16,23]],knit)
  for t in (39.5,53.):sew([flap(b,t,2.1) for b in [-37,-24,-12,1,12,20]],web,.51,5)
  line([flap(10,46,1.15),flap(10,46,2.6),flap(10,46,3.83),flap(10,46,4.43)],[5.23,6.17,6.,4.77],strap,13)
  for a in [-1,1]:
   line([flap(10+a,45,4.8),flap(10+a,47.4,4.8)],.54,web,5)
  fabric=[(48,34),(56,38),(60,40),(64,43),(70,47),(78,46),(84,41),(90,43),(94,49),(101,51),(109,50),(117,46),(122,48),(130,52),(145,52),(157,49),(164,51),(177,54),(195,55),(215,52),(227,54),(259,59),(292,58),(322,63),(348,61),(390,65),(445,67),(517,69)]
  band(fabric,knit,26,1.)
  for alpha in (1.01,3.78):
   def edgepath(a,t,r):return coat(t,a+shift*.082+sin(.012*t+shift)*.074,r)
   stripe=[]
   for t,r in fabric[2:]:
    stripe.append([edgepath(alpha+ang,t,r+h_)for ang,h_ in [(-.082,-2),(-.077,1.06),(-.03,1.82),(.053,1.48),(.075,.71),(.062,-2)]])
   shell(stripe,knit)
   line([edgepath(alpha+.041,t,r+1.55)for t,r in fabric[3:]],.68,web,4)
 me=bpy.data.meshes.new('Qala • Əlcək')
 me.from_pydata(vert,[],fs)
 for mtl in materials:me.materials.append(mtl)
 me.polygons.foreach_set('material_index',mat)
 bm=bmesh.new();bm.from_mesh(me)
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
 assert not any(not e.is_manifold for e in bm.edges)
 bm.to_mesh(me);bm.free()
 for f in me.polygons:f.use_smooth=True
 me.update()
 assert len(ids)==len(me.vertices)
 return me,ids,bones,[(i,V((q.x,-q.y,q.z)),-a)for i,q,a in hinges]

