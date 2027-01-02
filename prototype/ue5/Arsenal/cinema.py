"""Offline QGM/QAN1 viewer for the two Qala inspection rigs. EGL / desktop GL 3.3.
The scene is lit by the same courtyard environment as the Blender lookdev.
Uses actual in-game buffers and clips. No engine, city assets or external services."""
import os,sys,json,struct,time,math
from pathlib import Path as P
import numpy as np
from PIL import Image
import moderngl as gl
from math import sin,cos,pi
ctx=gl.create_standalone_context(backend='egl')
W=int(os.getenv("WIDTH","1280"));H=W*9//16
S=int(os.getenv('SM','2048'))
scene=ctx.simple_framebuffer((W,H),components=3);scene.use()
gCol=ctx.texture((W,H),3)
gDepth=ctx.depth_texture((W,H))
gDepth.compare_func=''
gDepth.filter=(gl.NEAREST,gl.NEAREST)
gDepth.repeat_x=False;gDepth.repeat_y=False
gb=ctx.framebuffer([gCol],gDepth)
shadow=ctx.depth_texture((S,S));shadow.repeat_x=shadow.repeat_y=False;shadow.compare_func='<='
sfb=ctx.framebuffer(depth_attachment=shadow)
folder=P(os.getenv('GAME','game'))
work=folder/'Content/Scene';art=folder/'Tools/SourceArt'
maps=json.loads((art/'materials.json').read_text());atlas={}
def load_maps(mid):
 if mid in atlas:return
 out=[]
 for slot in ('base','normal','orm'):
  with Image.open(art/maps[mid][slot]) as im:
   tex=ctx.texture(im.size,3,im.convert('RGB').tobytes(),alignment=1)
  tex.build_mipmaps();tex.anisotropy=2.
  out.append(tex)
 atlas[mid]=out
def unit(x):
 return x/np.linalg.norm(x)
def v(*args):return np.array(args,dtype='f')
def proj(eye,target,fov,z,span=1):
 forward=unit(target-eye);right=unit(np.cross(forward,v(0,0,1)));up=np.cross(right,forward)
 V=np.eye(4);V[:3,:3]=[right,up,-forward];V[:3,3]=-V[:3,:3]@eye
 if fov:
  M=np.zeros((4,4));M[1,1]=1/math.tan(fov*.5);M[0,0]=M[1,1]*H/W;M[2,2]=-(10+z)/(10-z);M[2,3]=-20*z/(10-z);M[3,2]=-1.
 else:M=np.diag([1/span,1/span,-.5,1]);M[2,3]=-1.4
 return (M@V).astype('f')
a=P('studio.bin').read_bytes();size=struct.unpack_from('<II',a)
env=ctx.texture(size,4,a[8:],dtype='f2');env.repeat_y=False;env.build_mipmaps()
vs='''#version 330
uniform mat4 joints[64];
uniform mat4 camera;
uniform mat4 sun;
in vec3 pos;
in vec3 normal;
in vec4 tangent;
in vec2 uv;
in vec4 tint;
in uvec4 bone;
in vec4 weight;
out vec3 N,T,P,C;
out vec2 tc;
out float faceSign;
out vec4 projected;
void main(){
 mat4 m=joints[bone.x]*weight.x+joints[bone.y]*weight.y+joints[bone.z]*weight.z+joints[bone.w]*weight.w;vec4 p=m*vec4(pos,1.);
 gl_Position=camera*p;
 projected=sun*p;
 N=mat3(m)*normal;T=mat3(m)*tangent.xyz;
 faceSign=tangent.w;P=p.xyz;C=tint.rgb;tc=uv;
}'''
common='''
uniform sampler2D studio;
vec3 env(vec3 d,float lod){
 vec2 u=vec2(atan(-d.y,d.x)*.159154943+.59,asin(clamp(d.z,-1.,1.))*.31830989+.5);
 return textureLod(studio,u,lod).rgb;
}
vec3 grade(vec3 c){
 c=clamp(c,0.,6.); c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
 return pow(c,vec3(.46))*.973+.013;
}
'''
back=ctx.program(vertex_shader='''#version 330
out vec2 st;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);st=p;gl_Position=vec4(2.*p-1.,.9999,1.);}''',
fragment_shader='''#version 330
in vec2 st;out vec4 col;uniform mat4 inverseCamera;uniform vec3 eye;
'''+common+'''
void main(){
 vec4 d=inverseCamera*vec4(2.*st-1.,.99,1.);
 vec3 r=normalize(d.xyz/d.w-eye);
 vec3 c=env(r,4.75)*vec3(.56,.535,.49);
 vec3 sky=mix(vec3(.119,.121,.139),vec3(.295,.332,.355),st.y);
 vec3 backdrop=(sky+grade(c)*vec3(.215,.212,.197))*(.98-.53*length(st-.5));
 col=vec4(backdrop,1.);
}''')
quad=ctx.vertex_array(back,[])
depth=ctx.program(vertex_shader=vs,fragment_shader='''#version 330
void main(){}''')
prog=ctx.program(vertex_shader=vs,fragment_shader='''#version 330
in vec3 N,T,P,C;
in float faceSign;
in vec2 tc;
in vec4 projected;
uniform vec3 eye,light;
uniform sampler2DShadow shadow;
uniform sampler2D albedo, normals, orm;
uniform int kind;
out vec4 outColor;
'''+common+'''
float sat(float a){return clamp(a,0.,1.);}
float square(float a){return a*a;}
float vis(float nl){
 vec3 p=projected.xyz*.5+.5; p.z-=.000041+.00013*(1.-nl);
 float w=1./float(textureSize(shadow,0).x);float tot=0.;
 for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)tot+=texture(shadow,p+vec3(vec2(a,b)*w*.87,0.));
 return tot/9.;
}
vec3 fres(vec3 f0,float c){return f0+(1.-f0)*pow(1.-c,5.);}
void main(){
 vec3 n=normalize(N);vec3 t=normalize(T-n*dot(T,n));vec3 bit=normalize(cross(n,t))*sign(faceSign);
 vec3 nmap=texture(normals,tc).xyz*2.-1.;
 n=normalize(t*nmap.x+bit*nmap.y+n*nmap.z);
 vec3 base=pow(texture(albedo,tc).rgb,vec3(2.2))*C;
 vec3 m=texture(orm,tc).rgb;
 float ao=m.r,rough=clamp(m.g,.16,.96),metal=m.b;
 vec3 v=normalize(eye-P);vec3 h=normalize(v+light);vec3 r=reflect(-v,n);
 float nv=max(.025,dot(n,v)),nl=sat(dot(n,light)),nh=sat(dot(n,h)),hv=sat(dot(h,v));
 vec3 white=vec3(1.);
 float a=rough*rough;float a2=a*a;float k=square(1.+rough)*.125;
 vec3 f0=mix(vec3(.04),base,metal);
 float D=a2/(3.14159*square(nh*nh*(a2-1.)+1.));
 float G=1./(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k));
 vec3 Fr=fres(f0,hv);
 vec3 diff=base*(1.-metal)*(1.-Fr);
 vec3 lit=(diff*.31831+D*G*Fr)*nl*vec3(2.05,1.91,1.73)*vis(nl);
 vec3 hemi=mix(vec3(.32,.245,.176),vec3(.635,.766,.903),n.z*.5+.5);
 vec3 reflected=env(r,1.85+5.6*rough);
 vec3 room=vec3(.22,.262,.322)*(.42+r.z*.20);
 // Broad strip bounce from the gallery windows, broken by a dark sill.
 float gate=smoothstep(-.5,.3,r.x);
 float soft=exp(-square((r.z-.55)/(.17+a*.64)))*(.31+.69*gate);
 float rim=exp(-square((r.z-.26)/(.08+a*.62)))*sat(-r.x);
 vec3 indirect=(room+.53*reflected+soft*vec3(.78,.905,1.08)+rim*vec3(.94,.73,.48))*(f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.))*(1.-.58*a);
 float cloth=kind==69?.16:kind==70?.135:kind==68?.036:0.;
 vec3 velour=cloth*pow(1.-nv,3.)*sqrt(base);
 vec3 combined=(hemi*diff+indirect*mix(.65,1.,metal)+velour)*ao+lit*(.63+.37*ao);
 outColor=vec4(grade(combined*1.26),1.);
}''')
for program in [back,prog]:program['studio']=4
prog['albedo']=0;prog['normals']=1;prog['orm']=2;prog['shadow']=3
post=ctx.program(vertex_shader='''#version 330
out vec2 st;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);st=p;gl_Position=vec4(2.*p-1.,.9999,1.);}''',fragment_shader='''#version 330
in vec2 st;out vec4 col;
uniform sampler2D frame, ds;
uniform float lens;
float depth(vec2 uv){return .008/(1.-.9992*texture(ds,uv).r);}
void main(){
 vec3 rgb=texture(frame,st).rgb;
 float z=depth(st);
 if(z>3.){col=vec4(rgb,1.);return;}
 vec2 px=1./vec2(textureSize(ds,0));float stepSize=lens/max(.1,z);
 float total=0.;float k=0.;
 vec2 dir=vec2(1.,0.);
 // Matched opposing probes suppress a flat surface's horizon.
 for(int i=0;i<10;i++){
    float radius=.0018+.015*pow((float(i)+.25)*.1,1.65);
    vec2 uv=dir*px*stepSize*radius;
    vec2 delta=vec2(z-depth(st+uv),z-depth(st-uv));
    vec2 hit=delta/sqrt(delta*delta+radius*radius);
    hit*=1.-smoothstep(.017,.06,abs(delta));
    total+=max(0.,hit.x+hit.y-.06);k+=1.;
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 float shade=clamp(1.-total*(.665/k),.39,1.);
 col=vec4(rgb*shade,1.);
}''')
post['frame']=5;post['ds']=6
qpost=ctx.vertex_array(post,[])
def mset(pr,k,array):pr[k].write(np.ascontiguousarray(array.swapaxes(-1,-2),dtype='f').tobytes())
def init(k):
 instances=[];data=(work/(k+'.qgm')).read_bytes()
 n=struct.unpack_from('<I',data,4)[0];p=16
 for _ in range(n):
  mid,tag,count,ni=struct.unpack_from('<4I',data,p);p+=16
  load_maps(mid)
  buf=np.frombuffer(data,'u1',count*60,p).reshape(count,60).copy();p+=count*60
  z=buf.view('<f4');z[:,:3]*=v(.01,-.01,.01);z[:,4]*=-1;z[:,7]*=-1
  vb=ctx.buffer(buf.tobytes());ib=ctx.buffer(data[p:p+ni*4]);p+=ni*4
  a=ctx.vertex_array(depth,[(vb,'3f 40x 4u1 4f1','pos','bone','weight')],ib)
  b=ctx.vertex_array(prog,[(vb,'3f 3f 4f 2f 4f1 4u1 4f1','pos','normal','tangent','uv','tint','bone','weight')],ib)
  instances.append((mid,a,b))
 tracks={}
 data=(work/(k+'.anim')).read_bytes();j,count=struct.unpack_from('<II',data,4);p=12
 assert 11<=j<=64
 for _ in range(count):
  label,d,n=struct.unpack_from('<32sfI',data,p);p+=40
  mat=np.tile(np.eye(4),(n,j,1,1));mat[:,:,:3,:]=np.frombuffer(data,'<f4',n*j*12,p).reshape(n,j,3,4);p+=n*j*48
  C=np.diag([.01,-.01,.01,1])
  tracks[label.decode().split('\0')[0]]=C@mat@np.linalg.inv(C)
 return instances,tracks
def ss(t):
 t=max(0,min(1,t));return t*t*(3-2*t)
def draw(model,clip,frame,side=0,travel=0.):
 parts,tracks=model
 tr=tracks[clip];frame=min(len(tr)-1,frame);base=int(frame);mix=frame-base
 mats=tr[base]*(1-mix)+tr[min(len(tr)-1,base+1)]*mix
 mats=np.pad(mats,((0,64-mats.shape[0]),(0,0),(0,0)))
 u=ss((frame-3)/26)*ss((94-frame)/24) if clip=='reload' else 0.
 day=unit(v(.43,-.69,.88) if side==1 else v(.26,.54,.93))
 target=v(.13,0,.02)
 sun=proj(target+day*2.8,target,0,.01,.76)
 if side==0:
  eye=v(-.253,.203,.196)*(1-u)+v(-.13,.466,.164)*u
  aim=v(.14,.028,.057)*(1-u)+v(.106,.01,-.009)*u
  fov=.596+.137*u
 elif side==1:
  eye=v(-.114,-.582,.166)*(1-u)+v(-.194,-.568,.091)*u
  aim=v(.100,0,.002)*(1-u)+v(.118,0,-.028)*u;fov=.615+.047*u
 elif side==2:
  eye=v(.414,-.41,.174);aim=v(.115,0,.01-.055*u);fov=.592+.233*u
 elif side==7:
  eye=v(-.292,-.322,.19)*(1-u)+v(-.225,-.515,.139)*u
  aim=v(.117,-.004,.038)*(1-u)+v(.13,0,-.007)*u
  fov=.576+.032*u
 elif side==12:
  mixcam=ss((frame-32)/19)
  eye=v(.372-.28*mixcam,-.318+.053*mixcam,.077-.042*mixcam)
  aim=v(.265*(1-mixcam),-.004+.002*mixcam,.025-.034*mixcam)
  fov=.49+.106*mixcam
 elif side==8:
  eye=v(.372,-.318,.077);aim=v(.265,-.004,.025);fov=.475
 elif side==9:
  eye=v(.092,-.265,.035);aim=v(.0,-.002,-.009);fov=.587
 elif side==10:
  eye=v(.309,-.475,.16);aim=v(.127,0,.014);fov=.477
 elif side==11:
  eye=v(.065,.347,.24);aim=v(.21,.002,.058);fov=.405
 elif side==3:
  eye=v(.300,-.26,.09);aim=v(.155,0,.033);fov=.45
 elif side==4:
  eye=v(-.116,-.304,.083);aim=v(.016,-.014,-.026);fov=.464
 elif side==5:
  eye=v(.395,-.312,.131);aim=v(.267,-.002,.03);fov=.501
 else:
  eye=v(-.155,.365,.127);aim=v(.066,0,.031);fov=.39
 if side in [4,5]:
  eye+=v(-.046,.013,.012)*travel
  aim+=v(.022,.0,.009)*travel
  fov+=.026
 view=proj(eye,aim,fov,.008)
 ctx.enable(gl.DEPTH_TEST)
 sfb.use();sfb.clear(depth=1.)
 mset(depth,'joints',mats);mset(depth,'camera',sun)
 for mid,a,b in parts:a.render()
 gb.use();gb.clear(.11,.11,.11,1.,depth=1.)
 env.use(4);shadow.use(3)
 back['eye']=tuple(eye);mset(back,'inverseCamera',np.linalg.inv(view))
 ctx.disable(gl.DEPTH_TEST);quad.render(vertices=3)
 ctx.enable(gl.DEPTH_TEST)
 mset(prog,'camera',view);mset(prog,'joints',mats);mset(prog,'sun',sun)
 prog['eye']=tuple(eye);prog['light']=tuple(day)
 for mid,a,b in parts:
  prog['kind']=mid
  for i,t in enumerate(atlas[mid]):t.use(i)
  b.render()
 scene.use();ctx.disable(gl.DEPTH_TEST);gCol.use(5);gDepth.use(6)
 post['lens']=float(.5*H/math.tan(.5*fov));qpost.render(vertices=3)
 assert ctx.error=='GL_NO_ERROR'
 return scene.read(components=3,alignment=1)
if __name__=='__main__':
 print(ctx.info['GL_RENDERER'],W,H,flush=True)
 out=P(os.getenv('OUT','samples'));out.mkdir(exist_ok=True)
 for k in os.getenv('M','akm,rpk').split(','):
  model=init(k)
  for mode in map(int,os.getenv('SIDE','0,1,2,3,4,5').split(',')):
   for f in map(int,os.getenv('F','0').split(',')):
    t=time.time()
    pix=draw(model,os.getenv('TAKE','reload'),f,mode)
    Image.frombytes('RGB',(W,H),pix).transpose(Image.Transpose.FLIP_TOP_BOTTOM).save(out/(k+str(mode)+'_'+str(f)+'.png'),compress_level=2)
    print(k,mode,f,time.time()-t,flush=True)

