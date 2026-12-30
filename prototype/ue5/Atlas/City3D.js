// Original WebGL 2 viewer for the local QBM1 database. Metres, +x east, +y south, +z up.
const baku3D=(()=>{
'use strict'
const {sin,cos,hypot,max,min,abs,floor,PI,atan2}=Math
const clamp=(v,a,b)=>max(a,min(b,v)), sq=x=>x*x, mix=(a,b,t)=>a+(b-a)*t
const marker=[[-448,428,17],[-783,422,47],[6542.34,-6660.5,155],[-928,650,51]]
const west=[-509.875,-88.5]
const streetView=[[-418,459,15.7],[-798,417.6,5.95],[-518,-79,1.52],[-982,619,13.8],[6660,-6500,23]]
const cv=$('cityView'), pane=$('city3d'), zone=$('district'), info=$('cityMsg')
let foliage,foliageFirst=0
let elevation,gl,scene,sky,shadow,vao,vbo,depth,lightTarget,surface,localRoads,roadCentre,count=0
let on=false,loading=false,unavailable=false,walk=false,origin,frameId,keys=new Set(),finger,prev,serial=0
const shifts=new Set()
let destination=null,savedView=null,lastWalk=null,focus=[0,0],rise=0,yaw=0,pitch=0,distance=0,position=[],triangles=0,seed=1
const embedded=window.parent!==window
const range=1080, shadowSize=embedded?1024:2048
async function unpack(){
 const src=Uint8Array.from(atob(relief.data),s=>s.charCodeAt(0))
 const buffer=await new Response(new Blob([src]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const {w,h}=relief
 if(buffer.byteLength!==2*w*h)throw Error('Relyef zədələnib')
 const view=new DataView(buffer), arr=new Float32Array(w*h)
 for(let i=0,s=0;i<arr.length;i++){
   s=(i%w?s:0)+view.getInt16(i*2,true)
   if(s < -1000 || s>10000)throw Error('Relyef səhvi')
   arr[i]=s*.1
 }
 elevation=arr
 shoreline()
 levels=new Float32Array(256*256)
 levelKeys=new Uint32Array(256*256)
}
function rawHeight(x,y){
 const r=relief,u=clamp((x-r.x)/r.step,0,r.w-1.001),v=clamp((y-r.y)/r.step,0,r.h-1.001)
 const a=floor(u),b=floor(v),i=a+b*r.w,j=i+r.w,t=elevation
 return mix(mix(t[i],t[i+1],u-a),mix(t[j],t[j+1],u-a),v-b)
}
// Level the immediate foundations, feather to the SRTM relief over 35 m.
function foundation(x,y){
 const h=rawHeight(x,y)
 // A level plaza on the 15 m grid, blended into the surrounding SRTM samples.
 const gap=hypot(max(0,abs(x+465)-60),max(0,abs(y+112.5)-52.5))
 if(gap<35){
   const t=gap/35
   return mix(rawHeight(-466,-111),h,t*t*(3-2*t))
 }
 for(const [a,b,r] of marker){
   if(abs(a-x)>r+35||abs(b-y)>r+35)continue
   const t=clamp((hypot(a-x,b-y)-r)/35,0,1)
   return mix(rawHeight(a,b),h,t*t*(3-2*t))
 }
 return h
}
// Keep the Caspian level across tile rebuilds. The longest open bay is closed
// at the southern edge of the extract by Tools/Atlas.py. Do not flatten lakes.
const step=15
let bay,seaLevel
function shoreline(){
 const shape=shapes.find(f=>f.t===0 && f.d===6250 && f.c-f.a>10000)
 if(!shape)throw Error('Sahil konturu tapılmadı')
 const p=shape.p
 seaLevel=rawHeight(1061,1333)
 const left=floor(shape.a/step)-2,top=floor(shape.b/step)-2
 const width=Math.ceil(shape.c/step)-left+3,height=Math.ceil(shape.d/step)-top+3
 const mask=new Uint8Array(width*height)
 // Mark each grid node under water, including cells cut by coast segments.
 for(let j=1;j<height-1;j++){
    const y=(top+j)*step,edges=[]
    for(let a=0,b=p.length-2;a<p.length;b=a,a+=2){
      if((p[a+1]>y)===(p[b+1]>y))continue
      const x=p[b]+(y-p[b+1])*(p[a]-p[b])/(p[a+1]-p[b+1])
      edges.push(x/step-left)
    }
    edges.sort((a,b)=>a-b)
    for(let i=0;i<edges.length;i+=2)mask.fill(1,j*width+floor(edges[i]),j*width+Math.ceil(edges[i+1])+1)
 }
 for(let a=0,b=p.length-2;a<p.length;b=a,a+=2){
   const n=max(1,Math.ceil(hypot(p[b]-p[a],p[b+1]-p[a+1])/3))
   for(let k=0;k<=n;k++){
     const i=floor(mix(p[b],p[a],k/n)/step)-left,j=floor(mix(p[b+1],p[a+1],k/n)/step)-top
     const q=i+j*width
     mask[q]=mask[q+1]=mask[q+width]=mask[q+width+1]=1
   }
 }
 bay={mask,left,top,width,height}
}
// Anchor the mesh to world coordinates. Camera height and foundations are
// evaluated on the very same two triangles, even when the window slides.
// The visible terrain spans 145 cells per axis. Wrap its cache, not the
// terrain itself. Keep the complete node key to reject distant aliases.
let levels,levelKeys
function nodeHeight(i,j){
 const idx=((j&255)<<8)|(i&255)
 // Clamped node ranges below fit in two 12-bit fields. Zero means empty.
 const key=((j+1024)<<12)|(i+1024)
 if(levelKeys[idx]===key)return levels[idx]
 const u=i-bay.left,v=j-bay.top
 const wet=u>=0&&v>=0&&u<bay.width&&v<bay.height&&bay.mask[v*bay.width+u]
 levels[idx]=wet?seaLevel:foundation(i*step,j*step)
 levelKeys[idx]=key
 return levels[idx]
}
function land(x,y){
 const m=clamp(x/step,-556,1500),n=clamp(y/step,-867,440)
 const i=floor(m),j=floor(n),u=m-i,v=n-j
 const b=nodeHeight(i+1,j),c=nodeHeight(i,j+1)
 if(u+v<1)return (1-u-v)*nodeHeight(i,j)+b*u+c*v
 return (u+v-1)*nodeHeight(i+1,j+1)+b*(1-v)+c*(1-u)
}
// land() is affine in each terrain triangle. Both extrema along a wall
// occur at an endpoint or at a grid edge (including the diagonal).
function wallLow(x,y,u,v,low,span){
 const dx=u-x,dy=v-y
 for(let axis=0;axis<3;axis++){
   const a=axis===0?x:axis===1?y:x+y
   const b=axis===0?u:axis===1?v:u+v
   for(let s=(floor(min(a,b)/step)+1)*step;s<max(a,b);s+=step){
     const t=(s-a)/(b-a)
     const z=land(x+t*dx,y+t*dy)
     low=min(low,z)
     if(span)span.peak=max(span.peak,z)
   }
 }
 return low
}
function around(x,y,r){
 const found=new Set()
 for(let i=floor((x-r)/tile);i<=floor((x+r)/tile);i++)
   for(let j=floor((y-r)/tile);j<=floor((y+r)/tile);j++){
     for(const f of grid.get(key(i,j))||[])
       if(f.a<=x+r&&f.c>=x-r&&f.b<=y+r&&f.d>=y-r)found.add(f)
   }
 return found
}
function near(x,y,a,b,c,d){
 const u=c-a,v=d-b,t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v||1),0,1)
 return [a+t*u,b+t*v]
}
function contains(p,x,y,margin){
 let odd=false
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const a=p[j],b=p[j+1],c=p[i],d=p[i+1]
    if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)odd=!odd
    if(margin&&x>=min(a,c)-margin&&x<=max(a,c)+margin&&y>=min(b,d)-margin&&y<=max(b,d)+margin){
        const q=near(x,y,a,b,c,d)
        if(sq(x-q[0])+sq(y-q[1])<margin*margin)return true
    }
 }
 return odd
}
// Quarter-metre rounding crosses a 6 m boundary on four OSM segments.
// Keys are the quantized endpoints. Verify with Tests/AtlasTreeSource.py.
const rowIntervals={"3411,-2070,3433,-2080":1,"2950,-1458,3061,-1503":6,"339,-221,471,-279":6,"76836,-38574,76783,-38654":5}
function rowCount(a,b,c,d){
 return rowIntervals[[a,b,c,d]]??Math.ceil(hypot(a-c,b-d)/24)
}
const trunks=new Map()
function treeAt(x,y){
 for(let i=floor((x-.45)/3);i<=floor((x+.45)/3);i++)
   for(let j=floor((y-.45)/3);j<=floor((y+.45)/3);j++){
     const cell=trunks.get(i*10000+j)
     if(cell)for(const p of cell)if(sq(p[0]-x)+sq(p[1]-y)<.45**2)return true
   }
 return false
}
const wallClearance=.33,arrivalRadius=.5
// An OSM pin can sit just inside the facade and still be reachable.
// Warn only if one solid polygon, expanded by the player clearance,
// covers the entire arrival circle. Passage openings remain walkable.
function indoorMetro(point){
 if(!point||transit.get(point).stop)return false
 const [,x,y]=point
 function enclosed(p){
   if(!contains(p,x,y,0))return false
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
     const [a,b]=near(x,y,p[j],p[j+1],p[i],p[i+1])
     if(hypot(x-a,y-b)+wallClearance<arrivalRadius)return false
   }
   return true
 }
 for(const f of around(x,y,0))
   if(f.t>=8&&(f.gate?f.gate.sides.some(enclosed):enclosed(f.p)))return true
 return false
}
function blocked(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y)||x < -7200||x>19800||y < -11700||y>5000||bakuLandmarkBlocked(x,y)||treeAt(x,y))return true
 for(const sign of metroSigns)
   if(abs(sign[1]-x)<.4&&sq(sign[1]-x)+sq(sign[2]-y)<.4**2)return true
 let sea=false,island=false
 for(const f of around(x,y,.35)){
    if(f.t>=8&&(f.gate?f.gate.sides.some(p=>contains(p,x,y,wallClearance)):contains(f.p,x,y,wallClearance)))return true
    if(pool(f)){if(contains(f.p,x,y,.33))return true}
    else if(f.t==0&&contains(f.p,x,y,0))sea=true
    if(f.t==1&&contains(f.p,x,y,0))island=true
 }
 return sea&&!island
}
// For a named street the index stores an actual sampled centre and tangent.
// Aim along the street from the mapped verge, never from a nearby cross street.
// Excluding tagged ways alone still allows a crossing service road to
// spawn the player on the asphalt. Check the approach, not free walking.
function entryBlocked(x,y){
 if(blocked(x,y))return true
 if(x<15000||y>-9000)return false
 for(const {airfield,p} of around(x,y,31)){
   if(!airfield)continue
   const margin=(airfield===true?taxiwayWidth:airfield)/2+.33
   for(let i=2;i<p.length;i+=2){
     const [u,v]=near(x,y,p[i-2],p[i-1],p[i],p[i+1])
     if(sq(x-u)+sq(y-v)<=margin*margin)return true
   }
 }
 return false
}
function verge(x,y){
 if(chosen.length!==5||x!==chosen[1]||y!==chosen[2])return
 const a=chosen[3],offset=chosen[4]===3?0:roadWidths[chosen[4]-3]*.5+.5
 const dx=cos(a),dy=sin(a)
 let best,reach=0
 for(const side of offset?[-1,1]:[0]){
   const u=x-side*offset*dy,v=y+side*offset*dx
   if(entryBlocked(u,v))continue
   for(const dir of [1,-1]){
     let m=.125
     for(;m<=24;m+=.125){
       const i=u+m*dx*dir,j=v+m*dy*dir
       if(entryBlocked(i,j))break
     }
     if(m>5&&gateEntries.includes(chosen)&&dir===1)return [u,v,0,atan2(dx,-dy)]
     if(m>5&&m>reach){
       best=[u,v,offset,atan2(dx*dir,-dy*dir)]
       reach=m
     }
   }
 }
 return best
}
function clearApproach(x,y,angle,length=5){
 const dx=sin(angle),dy=-cos(angle)
 for(let m=.125;m<=length;m+=.125)if(entryBlocked(x+dx*m,y+dy*m))return false
 return true
}
function street(x,y,view,aim=[x,y],metro=false){
 const edge=!view&&verge(x,y)
 if(edge)return edge
 // Nearest passable road centre, including an approach rather than the pitch at the stadium.
 const points=[]
 for(const f of around(x,y,400)){
   if(f.t<3||f.t>6||f.airfield)continue
   const p=f.p
   for(let i=2;i<p.length;i+=2){
     if(p[i]===p[i-2]&&p[i+1]===p[i-1])continue
     let [a,b]=near(view?view[0]:x,view?view[1]:y,p[i-2],p[i-1],p[i],p[i+1])
     // The camera may project beyond the search circle on a long segment.
     // Retry from the site itself before discarding the entire road.
     if(view&&hypot(x-a,y-b)>=400)[a,b]=near(x,y,p[i-2],p[i-1],p[i],p[i+1])
     const d=hypot(x-a,y-b)
     const score=view?hypot(view[0]-a,view[1]-b):d
     if(d<400)points.push([a,b,score+(f.t===6?6:0),atan2(p[i]-p[i-2],p[i-1]-p[i+1])])
   }
 }
 points.sort((a,b)=>a[2]-b[2])
 // Check forward clearance before using a landmark entrance. Avoid facing a wall.
 const clear=p=>{
    if(entryBlocked(p[0],p[1]))return false
    const theta=view?atan2(aim[0]-p[0],p[1]-aim[1]):p[3]
    // A segment can end at a wall or continue around a tight corner.
    // Keep the original approach to a landmark. Otherwise try both headings.
    if(clearApproach(p[0],p[1],theta))return true
    if(!view&&clearApproach(p[0],p[1],theta+PI)){
      p[3]=theta+PI
      return true
    }
    return false
 }
 // At a metro entrance prefer a nearby street with a clear line to the
 // arrival radius. Keep the ordinary safe street if no such approach exists.
 if(metro){
   const tried=new Set()
   for(const p of points){
     if(p[2]>46)break // distance plus at most 6 m of road penalty
     const dx=x-p[0],dy=y-p[1],d=hypot(dx,dy)
     if(d>40||d<arrivalRadius)continue
     const key=p[0]+','+p[1]
     if(tried.has(key))continue
     tried.add(key)
     const angle=atan2(dx,-dy)
     if(!entryBlocked(p[0],p[1])&&clearApproach(p[0],p[1],angle,max(5,d-arrivalRadius))){
       p[3]=angle
       return p
     }
   }
 }
 // Never settle for a nominally empty but trapped entrance.
 return points.find(clear)
}
function roof(p,emit){
 // Ear clipping for simple footprints. Suppress degenerate faces, never fan over a courtyard.
 const edge=(i,j,k)=>(p[j]-p[i])*(p[k+1]-p[i+1])-(p[k]-p[i])*(p[j+1]-p[i+1])
 let a=[],area=0
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){area+=p[j]*p[i+1]-p[i]*p[j+1];a.push(i)}
 if(area<0)a.reverse()
 let skipped=0,i=0
 while(a.length>2&&skipped<a.length){
   i%=a.length
   const l=a[(i+a.length-1)%a.length],m=a[i],r=a[(i+1)%a.length],w=edge(l,m,r)
   if(w<0 || w>0 && a.some(k=> k!==l&&k!==m&&k!==r&&edge(l,m,k)>=0&&edge(m,r,k)>=0&&edge(r,l,k)>=0)){
     skipped++;i++;continue
   }
   if(w>0)emit(l,m,r)
   a.splice(i,1);skipped=0
 }
}
const vertex=`#version 300 es
layout(location=0) in vec3 wp;
layout(location=1) in vec3 rgb;
layout(location=2) in vec3 detail;
uniform vec3 eye,rightDir,up,front;
uniform vec2 scale;
out vec3 world,base,attr;
void main(){
  vec3 p=wp-eye;
  float z=dot(front,p);
  gl_Position=vec4(dot(p,rightDir)*scale.x,dot(p,up)*scale.y,z*1.0001-.36,z);
  world=wp;base=rgb;attr=detail;
}`
const sunSpace=`
const vec3 sun=vec3(-.71394,.50719,.48273);
vec3 light(vec3 p){
 vec3 a=normalize(vec3(sun.y,-sun.x,0.));
 return vec3(dot(a,p),dot(cross(sun,a),p),-dot(p,sun))/vec3(350.,350.,820.);
}`
const sv=`#version 300 es
layout(location=0) in vec3 wp;
`+sunSpace+`
void main(){gl_Position=vec4(light(wp),1.);}`
const common=`
float hash(vec2 a){
 vec3 p=fract(vec3(a.xyx)*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
vec3 atmosphere(vec3 d){
 float lit=pow(max(0.,dot(d,sun)),6.);
 vec3 haze=mix(vec3(.82,.838,.83),vec3(.99,.845,.675),lit*.86);
 vec3 air=mix(haze,vec3(.25,.52,.73),pow(max(0.,d.z),.55));
 return air+vec3(1.,.83,.53)*pow(max(0.,dot(d,sun)),120.)*.45;
}`
const skyline=`#version 300 es
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(uv,1.,1.);}`
const clouds=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform vec3 front,rightDir,up;
uniform vec2 scale;
`+sunSpace+common+`
void main(){
 vec3 d=normalize(front+rightDir*uv.x/scale.x+up*uv.y/scale.y);
 vec2 p=d.xy/max(.03,d.z)*vec2(1.8,3.);
 float n=noise(p)*.65+noise(p*2.2)*.25+noise(p*5.)*.1;
 color=vec4(mix(atmosphere(d),vec3(1.,.968,.89),smoothstep(.54,.81,n)*smoothstep(.025,.35,d.z)*.70),1.);
}`

// The cutout shader runs only over the fine outer leaves, keeping early depth
// rejection on the large opaque pass. Local UVs follow each individual bough.
const frond=`#version 300 es
precision highp float;
in vec3 world,base,attr;
out vec4 color;
uniform vec3 eye;
uniform vec2 originXY;
uniform float originZ;
`+sunSpace+common+`
void main(){
 vec3 ray=world-eye;
 vec3 p=world+vec3(originXY,originZ);
 vec2 uv=attr.xy;
 vec3 N=normalize(cross(dFdx(world),dFdy(world)));
 // Broadleaf sprays use the same UV layout as cypress, with a distinct tag.
 if(attr.z>4.375){

   float v=uv.y;
   float x=2.*uv.x-1.-(.14+base.r*.21)*v*(1.-v);
   float u=abs(x);
   // Shear pairs of pointed ovals up along a tapering stem.
   float k=(v-.25*u)*4.85+.36*step(0.,x);
   float slot=floor(k);
   float seed=hash(vec2(slot+.5*sign(x),base.g*131.));
   float t=u/(1.-.093*slot)*(.99+.19*seed);
   float rib=fract(k)-.5;
   float blade=slot>=0.&&slot<4.?1.85*t*(1.-t):-1.;
   float tip=(v-.74)*3.85;
   float bud=.98*tip*(1.-tip)-u;
   float margin=max(max(blade-abs(rib),bud),.037*(1.-v)-u);
   if(margin<0.)discard;
   float sunlight=abs(dot(N,sun));
   float vein=bud>0.?x:rib;
   float fold=.88+.14*smoothstep(-.12,.12,vein)+.09*(1.-smoothstep(.0,.04,abs(vein)));
   float shade=.56+.28*sunlight+.39*v+.36*(seed-.5);
   vec3 tint=mix(vec3(.65,.78,.87),vec3(1.16,1.09,.75),seed);
   vec3 leaf=base*tint*(fold*shade);
   leaf+=vec3(.13,.119,.023)*v*max(0.,dot(normalize(ray),sun));
   color=vec4(mix(leaf,atmosphere(normalize(ray)),smoothstep(100.,540.,length(ray))),1.);
   return;
 }
 // A spray has a woody stem, alternating secondary branchlets, and a frayed edge.
 float center=.5+.06*sin(uv.y*7.+base.g*126.);
 float u=abs(uv.x-center)*2.,v=uv.y;
 float t=v-.38*u+.063*sin(uv.x*11.+base.g*176.);
 float k=t*21.+step(center,uv.x)*.48;
 float n=hash(vec2(floor(k),base.g*127.));
 float twig=abs(fract(k)-.5);
 float grain=noise(uv*vec2(24.,61.)+base.r*151.);
 float taper=(1.-.55*v)*smoothstep(-.16,.18,v)*(1.-smoothstep(.71,1.,v));
 float width=taper*(.68+.47*n)+.27*(grain-.5);
 float lod=smoothstep(12.,50.,length(ray));
 float ribs=mix(1.-.46*smoothstep(.2,.49,twig),.90,lod);
 if(u>max(width*ribs,.055*(1.-v))||v<.39*u-.035)discard;
 float back=pow(max(0.,dot(normalize(ray),sun)),3.);
 float tuft=noise(p.xy*3.2+vec2(.74,-1.2)*p.z);
 float light=.54+.44*v+.18*abs(dot(N,sun))+.42*(tuft-.5);
 vec3 green=mix(base*vec3(.49,.68,.65),base*vec3(1.13,1.14,1.04),v);
 green*=light*(.83+.27*grain+.16*(.5-twig));
 green+=vec3(.17,.147,.048)*((.28+back)*v*v+max(0.,grain-.66));
 color=vec4(mix(green,atmosphere(normalize(ray)),smoothstep(100.,540.,length(ray))),1.);
}`
const fragment=`#version 300 es
precision highp float;
in vec3 world,base,attr;
out vec4 color;
uniform sampler2D ground,streetTile;
uniform vec2 streetCentre;
uniform float seconds;
const vec2 basin=vec2(${west.join(",")});
uniform highp sampler2DShadow depthMap;
uniform vec3 eye;
uniform vec2 originXY;
uniform float originZ;
`+sunSpace+common+`
float occlusion(vec3 p,float n){
 vec3 coord=light(p)*.5+.5;
 float fade=max(abs(coord.x-.5),abs(coord.y-.5));
 if(fade>.5)return 1.;
 coord.z-=.00031+(.00084*(1.-n));
 vec2 s=vec2(.49)/vec2(textureSize(depthMap,0));
 float v=texture(depthMap,coord+vec3(s,0.))+texture(depthMap,coord-vec3(s,0.))
     +texture(depthMap,coord+vec3(s.x,-s.y,0.))+texture(depthMap,coord+vec3(-s.x,s.y,0.));
 return mix(v*.25,1.,smoothstep(.43,.50,fade));
}
void main(){
 vec3 delta=world-eye,d=normalize(delta),N=normalize(cross(dFdx(world),dFdy(world)));
 if(dot(N,d)>0.)N=-N;
 vec2 coord=world.xy+originXY;
 // Keep material coordinates fixed when the mesh is rebased in height.
 float heightM=world.z+originZ;
 float r=length(delta),df=length(world.xy),lit=clamp(dot(N,sun),.0,1.);
 float sunlight=occlusion(world,lit);
 float details=1.-smoothstep(80.,350.,r);
 vec3 m=base;
 float kind=attr.z,spec=0.,paving=0.;
 if(kind<.5){
    vec3 ink=texture(ground,world.xy/2160.+.5).rgb;
    vec2 local=coord-streetCentre;
    float edge=max(abs(local.x),abs(local.y));
    vec3 sharp=texture(streetTile,local/256.+.5).rgb;
    ink=mix(sharp,ink,smoothstep(96.,127.,edge));
    if(ink.b>ink.r+.13){
      float waves=noise(coord*vec2(.23,1.9))+.4*noise(coord*vec2(.43,3.8));
      vec3 water=mix(vec3(.086,.392,.46),vec3(.23,.51,.595),waves*.84);
      m=mix(water,atmosphere(d),pow(1.-abs(d.z),5.)*.63);
      spec=pow(max(0.,dot(reflect(d,N),sun)),12.)*smoothstep(.6,1.25,waves)*.6;
    } else {
      // Grass also has a red-blue difference, but green dominates there.
      // Stone and sidewalks have a warmer red midtone than yellow road paint.
      paving=smoothstep(.042,.101,ink.r-ink.b)*smoothstep(-.006,.003,ink.r-ink.g-.5*(ink.g-ink.b));
      vec2 court=coord-vec2(-785.,415.28);
      if(abs(court.x)<8. && abs(court.y)<9.6 && r<66.){
        // Flagstones around the courtyard pool. Keep the planting strip to the west.
        vec2 uv=court*vec2(1.14,1.73);
        uv.x+=.5*mod(floor(uv.y),2.);
        vec2 cell=abs(fract(uv)-.5);
        vec2 w=clamp(.56*fwidth(uv),vec2(.004),vec2(.2));
        vec2 line=(1.-smoothstep(.009-w,.009+w,.5-cell))*min(vec2(1.),.009/w);
        float border=max(abs(court.x),abs(court.y));
        float stone=.88+.12*hash(floor(uv))+.04*noise(court*8.);
        if(abs(border-2.74)<.15)stone*=.64;
        stone*=1.-.34*max(line.x,line.y);
        stone*=.91+.12*noise(court*1.5)+.06*noise(court*28.);
        float blend=1.-smoothstep(42.,66.,r);
        blend*=1.-smoothstep(.92,1.,max(abs(court.x)/8.,abs(court.y)/9.6));
        ink=mix(ink,vec3(.83,.77,.67)*stone,blend);
        paving*=1.-blend;
      }
      // Local contact detail is smaller than one texel of the city shadow map.
      // Read the trunk centres from the same plan that controls collisions.
      if(abs(court.x)<12. && abs(court.y)<12. && r<70.){
        float root=100.;
        ${bakuPalacePlan.trees.map(([x,y])=>
          'root=min(root,distance(coord,vec2('+x.toFixed(3)+','+y.toFixed(3)+')));').join('\n        ')}
        float soil=noise(court*6.)*.58+noise(court*27.)*.42;
        float garden=1.-smoothstep(.65,.78,root+(soil-.5)*.18);
        float contact=.53+.47*smoothstep(.12,1.1,root);
        float stairs=max(abs(court.y-.38)-2.02,3.85-court.x);
        float portal=max(abs(court.y-.38)-3.8,5.99-court.x);
        float facade=min(stairs,min(portal,8.-court.x));
        contact*=.68+.32*smoothstep(0.,1.26,facade);
        vec3 mulch=mix(vec3(.19,.15,.115),vec3(.42,.40,.24),soil);
        ink=mix(ink,mulch,garden);
        ink*=mix(1.,contact*(.61+.39*smoothstep(2.09,2.82,length(court))),
                  (1.-smoothstep(10.,12.,abs(court.y)))*(1.-smoothstep(43.,70.,r)));
        paving*=1.-garden;
      }
      // Ground the tower and its tapering, round-ended spur in the same
      // metre axes as maiden(). Fine ambient shadows survive shadow-map bias.
      vec2 tq=coord-vec2(-448.95,427.84);
      if(dot(tq,tq)<900. && r<95.){
        vec2 axis=vec2(.95622,.29265);
        float u=dot(tq,axis),v=abs(dot(tq,vec2(-axis.y,axis.x)));
        float spur=u<17.28?max(6.1-u,v-(4.316-.1583*u)):length(vec2(u-17.28,v))-1.58;
        float dist=min(length(tq)-8.21,spur);
        float chips=noise(tq*5.6);
        float plaza=(1.-smoothstep(2.4,4.8,dist+.52*chips))*(1.-smoothstep(67.,95.,r));
        vec2 tile=tq*vec2(1.08,1.67);
        tile.x+=.5*mod(floor(tile.y),2.);
        vec2 lip=(.5-abs(fract(tile)-.5))/vec2(1.08,1.67);
        float seam=1.-smoothstep(.002,.013+.002*r,min(lip.x,lip.y));
        vec3 flags=vec3(.72,.665,.565)*(.80+.1*chips+.14*hash(floor(tile))+.11*noise(tq*.82));
        flags*=1.-.34*seam*(1.-smoothstep(6.,42.,r));
        ink=mix(ink,flags,plaza);
        ink*=1.-plaza*(.49*(1.-smoothstep(.0,1.51,dist))+.12*(1.-smoothstep(.1,3.8,dist)));
        paving*=1.-plaza;
      }
      vec2 rel=coord-basin;
      float radial=length(rel);
      if(radial<9.4&&r<40.){
        // The street texture is only four pixels per metre. Resolve the stone
        // inlay analytically at eye level without increasing the texture size.
        float angle=atan(rel.y,rel.x)*5.09295818;
        float section=floor(angle+.5);
        vec2 q=abs(vec2(radial-7.65,(angle-section)*1.502));
        float star=min(max(q.x,q.y),.707107*(q.x+q.y));
        float band=abs(radial-7.65);
        vec3 tile=vec3(.87,.79,.67);
        if(band<.73)tile=vec3(.26,.33,.31);
        if(band<.6){
          tile=vec3(.71,.51,.32);
          if(star<.44)tile=vec3(.23,.32,.30);
          if(star<.37)tile=vec3(.94,.82,.63);
          if(star<.26)tile=vec3(.25,.38,.37);
          if(star<.13)tile=vec3(.77,.52,.28);
        }
        if(radial>9.14||radial<5.81)tile=vec3(.39,.29,.24);
        float slab=floor(radial*2.5);
        float joint=min(fract(radial*2.5),fract(angle*2.+mod(slab,2.)*.5));
        if(band>.73)tile*=.85+.15*smoothstep(.01,.055,joint);
        float blend=1.-smoothstep(19.,38.,r);
        ink=mix(ink,tile,blend);paving*=1.-blend;
      }
      if(ink.g>ink.r+.035 && ink.g>ink.b+.06 && r<76.){
        float meadow=.54*noise(coord*.59)+.46*noise(coord*3.4);
        float grass=noise(coord*vec2(37.,21.));
        float fibre=(grass-.5)*(1.-smoothstep(8.,32.,r));
        ink*=mix(vec3(.68,.78,.77),vec3(1.06,1.,.88),meadow)+.26*fibre;
      }
      m=ink*(.85+.16*noise(coord*.067)+.072*noise(coord*1.7));
      m+=details*.028*(hash(floor(coord*17.))-.5);
    }
 } else if(kind<1.5){
    vec2 uv=attr.xy;
    vec2 cell=fract(uv);
    float row=floor(uv.y),style=fract(kind*8.);
    float shade=hash(floor(uv)+floor(vec2(91.,137.)*style));
    // Negative UV rows are exposed foundation, never another storey.
    vec2 pane=abs(cell-vec2(.5,.53));
    if(row<0.)pane.x=1.;
    float fw=max(.006,min(.28,fwidth(uv.x)+fwidth(uv.y)));
    // Arched windows on some limestone facades, with inset transoms.
    float arc=step(.53,style)*max(0.,length(vec2(pane.x,max(cell.y-.635,0.)*1.35))-.216);
    float glass=1.-smoothstep(.0,fw,max(max(pane.x-.216,pane.y-.283),arc));
    float trim=1.-smoothstep(0.,fw,max(pane.x-.273,pane.y-.33));
    float sill=step(.827,cell.y)*step(cell.y,.87)*step(pane.x,.29);
    m*=.88+.12*smoothstep(-.1,.55,uv.y);
    m*=1.-.09*(1.-smoothstep(0.,.05,cell.y));
    float hood=step(.79,cell.y)*step(cell.y,.84)*step(pane.x,.29);
    if(row>=0.)m*=1.-details*(.23*hood+.25*step(.91,cell.y)+.12*step(cell.y,.09));
    m=mix(m,base*1.12,max(sill,trim)*.9);
    vec3 win=mix(vec3(.108,.151,.175),vec3(.34,.404,.44),shade)+.042*cell.y;
    if(shade>.92)win=vec3(.61,.49,.35);
    float mullion=(1.-smoothstep(.009,.009+fw,pane.x))*details;
    mullion=max(mullion,(1.-smoothstep(.009,.009+fw,abs(cell.y-.644)))*details);
    vec3 reflected=atmosphere(reflect(d,N));
    win=mix(win,reflected,.24*pow(1.-abs(dot(d,N)),2.));
    win*=1.-.36*details*smoothstep(.1,.23,pane.x);
    m=mix(m,mix(win,m,mullion*.58),glass*min(1.,1.3-fw));
    if(details>0.){
      vec2 b=vec2(uv.x*4.,uv.y*10.);b.x+=mod(floor(b.y),2.)*.5;
      float joint=min(fract(b.x),fract(b.y));
      float grain=.053*(noise(coord*.7+heightM*4.)-.5);
      float seam=1.-smoothstep(.014,.064,joint);
      m+=((hash(floor(b))-.5)*.091+grain-.115*seam)*(1.-glass)*details*(1.-smoothstep(.02,.12,fw));
      m*=1.-.17*(1.-smoothstep(.03,.35,uv.y));
      if(row==0. && kind<1.125 && mod(floor(uv.x)+floor(style*5.),5.)==0.){
        float door=1.-smoothstep(.0,fw,max(pane.x-.265,cell.y-.79));
        vec3 wood=mix(vec3(.18,.116,.075),vec3(.37,.24,.13),noise(uv*vec2(95.,6.)));
        wood*=.64+.36*step(.055,fract(cell.x*4.))*step(.065,fract(cell.y*4.));
        m=mix(m,wood,door*details);
      }
    }
 } else if(kind<2.5){
    m*=.88+.135*noise(coord*.18)+.06*noise(coord*2.4);
 } else if(kind<2.8){
    // The third vertex of each facet is the raised centre of a cushion.
    float w=max(.001,fwidth(attr.y));
    float seam=1.-smoothstep(.006,.012+w,attr.y);
    float rim=1.-clamp(abs(dot(d,N)),0.,1.);
    m=mix(m,atmosphere(reflect(d,N)),.13+.29*rim*rim);
    m*=1.-.41*seam*(1.-smoothstep(.12,.48,w));
    spec=.18*pow(max(0.,dot(reflect(d,N),sun)),18.);
 } else if(kind<2.875){
    // Reflect the sky and darken the edges where the glass meets the frame.
    vec3 ray=reflect(d,N);
    float rim=1.-clamp(abs(dot(d,N)),0.,1.);
    float skyMix=smoothstep(-.06,.16,ray.z);
    m=mix(m,atmosphere(ray),.08+.26*skyMix+.32*rim*rim);
    vec2 edge=min(attr.xy,1.-attr.xy);
    float aa=max(.001,max(fwidth(attr.x),fwidth(attr.y)));
    m*=1.-.28*(1.-smoothstep(0.,.045+aa,min(edge.x,edge.y)))*(1.-smoothstep(.05,.35,aa));
    spec=.38*pow(max(0.,dot(ray,sun)),42.);
 } else if(kind<2.95){
    // Stadium bowl and track have no masonry joints.
    m*=.98+.02*noise(coord*.65);
 } else if(kind<3.05){
    // Dressed limestone. Anchor courses to local height across tile rebuilds.
    if(m.r>.55){
      vec2 face=abs(N.z)>.82?coord:vec2(abs(N.x)>.7?coord.y:coord.x,attr.x);
      float stain=.54*noise(face*.52)+.46*noise(face*2.1);
      float grain=noise(face*23.);
      vec2 b=face*vec2(1.49,2.82)+.035*(grain-.5);
      b.x+=hash(vec2(floor(b.y),18.));
      vec2 uv=fract(b);
      float joint=min(min(uv.x,1.-uv.x)*1.86,min(uv.y,1.-uv.y));
      float tone=.69+.22*hash(floor(b))+.33*stain+.09*(grain-.5);
      float fine=1.-smoothstep(21.,70.,r);
      float ridge=(1.-smoothstep(.012,.072+.001*r,1.-uv.y));
      tone+=fine*(.082*ridge-.14*(1.-smoothstep(.008,.038+.001*r,joint)));
      tone*=.95+.055*noise(face*vec2(.8,3.7))+.026*noise(face*48.);
      tone*=.78+.22*smoothstep(.0,3.2,attr.x+stain);
      m*=mix(1.,tone,details);
    }
 } else if(kind<3.125){
    // Philharmonic stucco and glazing. Keep the reflection in world space.
    if(m.r<.33 && m.b>m.r){
       vec3 ray=reflect(d,N);
       m=mix(m,atmosphere(ray),.12+.32*pow(1.-abs(dot(d,N)),3.));
       spec=.5*pow(max(dot(ray,sun),0.),44.);
    } else {
       vec2 uv=vec2(dot(coord,vec2(.91,.57)),heightM);
       m*=1.+details*(.065*(noise(uv*3.)-.5)+.034*(noise(uv*19.)-.5));
    }
 } else if(kind<3.5){
    // Tower masonry stays attached to the landmark when the tile origin changes.
    // Cylindrical courses on the shaft, planar ones along the projecting spur.
    vec2 q=coord-vec2(-448.95,427.84);
    vec2 axis=vec2(.95622,.29265);
    float along=dot(q,axis),side=dot(q,vec2(-axis.y,axis.x));
    float h=attr.x;
    float u=atan(side,along)*7.9;
    if(along>6.4&&abs(side)<3.55)u=abs(dot(N.xy,axis))>.65?side:along;
    // Coarser foundation blocks; exactly two rows per stepped band.
    float v=h<12.?h*2.5:30.+(h-12.)*(58./14.72);
    if(abs(N.z)>.92){u=q.x;v=q.y*2.;}
    vec2 grain=vec2(u,h);
    float wear=noise(grain*vec2(.55,.27))*.6+noise(grain*1.6)*.4;
    float fleck=noise(grain*11.);
    vec2 uv=vec2(u,v)+.028*(fleck-.5)+.074*(noise(grain*3.7)-.5);
    float row=floor(uv.y);
    uv.x=uv.x*((h<12.?1.11:1.44)+.49*hash(vec2(7.,row)))+hash(vec2(12.,row));
    vec2 cell=fract(uv);
    float block=hash(floor(uv));
    float seam=min(min(cell.x,1.-cell.x)*1.7,min(cell.y,1.-cell.y));
    float aa=clamp(.0012*r,.013,.14);
    float joint=1.-smoothstep(.019,.033+aa,seam);
    float rim=smoothstep(.82-aa,.943,cell.y)*(1.-joint);
    float lower=1.-smoothstep(.01,.13+aa,cell.y);
    float pitting=noise(grain*vec2(22.,32.));
    float fade=1.-smoothstep(42.,125.,r);
    float rock=.71+.17*block+.36*wear+.11*(fleck-.5);
    float relief=.136*rim-.079*lower-.126*joint+.088*(pitting-.5);
    // Vary run-off with the wall position, keeping the wash off deep reveals.
    float wet=noise(vec2(u*1.76,h*.24))*.56+noise(vec2(u*.61,h*.19))*.44;
    float runoff=smoothstep(.48,.84,wet)*(.04+.20*smoothstep(9.,18.,h));
    rock*=1.-runoff;
    m*=mix(.94,rock+relief,fade);
    m*=.58+.42*smoothstep(.08,4.5,h+wear);
    if(base.r<.45 && h>11.)m*=.64;
    m*=mix(vec3(.84,.87,.89),vec3(1.01,.996,.98),smoothstep(.22,.66,wear));
 } else if(kind<4.5){
    vec2 leafUV=coord+heightM*vec2(.78,-.54);
    vec2 across=vec2(coord.x-coord.y,heightM+.25*(coord.x+coord.y));
    if(m.g<m.r && r<32.){
      vec2 fibre=vec2(coord.x+coord.y*.73,heightM);
      float bark=noise(fibre*vec2(43.,2.4))*.58+noise(fibre*vec2(104.,16.))*.42;
      m*=vec3(.9,.96,1.)*(.51+.65*bark);
    }
    float crown=m.g>m.r?mix(.68,1.15,smoothstep(.22,.94,attr.x)):1.;
    float leaves=noise(leafUV*2.)*.46+noise(leafUV*9.)*.54;
    if(m.g>m.r && r<68.){
      // Layer near-leaf detail without alpha discard in the shared opaque pass.
      float spray=noise(across*10.)*.42+noise(across*25.)*.32+noise(leafUV*18.)*.26;
      float cluster=leaves*.58+spray*.42;
      m*=mix(.65,1.1,smoothstep(.35,.59,cluster));
      m*=.76+.38*spray;
      m+=vec3(.12,.11,.018)*smoothstep(.55,.72,cluster);
    }
    m*=crown*(.96+details*.34*(leaves-.5));lit=.50*lit+.17;
 } else if(kind<5.5){
    float ripple=noise(coord*vec2(3.,11.)+vec2(seconds,.8*seconds));
    float eddy=noise(coord*vec2(8.,4.)-vec2(.4*seconds,seconds));
    vec3 normal=normalize(vec3(.45*(eddy-.5),.54*(ripple-.5),1.));
    vec3 ray=reflect(d,normal);
    m=mix(m*(.77+.52*ripple),atmosphere(ray),.17+.64*pow(1.-abs(dot(normal,d)),4.));
    float ring=length(coord-basin);
    if(ring<4.8){
      float wave=abs(ring-2.31)+.05*(eddy-.5);
      float foam=1.-smoothstep(.09,.37,wave);
      m+=foam*(.19+.22*ripple)+.058*cos(wave*38.-seconds*6.)*exp(-wave);
    }
    spec=pow(max(dot(ray,sun),0.),55.)+.32*smoothstep(.7,.91,ripple*eddy);
 } else {
    float drops=noise(vec2((attr.x-seconds)*34.,coord.x+coord.y));
    m=mix(vec3(.31,.62,.72),vec3(1.,1.,.96),drops);
    lit=.73;spec=.36*smoothstep(.55,.9,drops);
 }
 vec3 warm=vec3(1.,.91,.765),ambient=vec3(.52,.578,.665)+.09*max(N.z,0.);
 vec3 lightColor=ambient+warm*sunlight*(.167+.635*lit);
 vec3 c=m*lightColor+spec*sunlight;
 // Keep the white metro glyph legible in shadow, still subject to distance fog.
 if(abs(kind-2.25)<.001&&attr.x>.5)c=max(c,base*.72);
 vec2 pixelSpan=fwidth(coord);
 if(paving>0.){
   vec2 p=coord*vec2(.93,1.9);
   p.x+=step(.5,fract(p.y*.5))*.5;
   // Measure from either side of the joint in metres, not fractions of a slab.
   vec2 gap=(.5-abs(fract(p)-.5))/vec2(.93,1.9);
   // Broaden subpixel joints at grazing angles while reducing their contrast.
   vec2 aa=max(vec2(.0055),pixelSpan*.5);
   vec2 joint=(1.-smoothstep(.0095-aa,.0095+aa,gap))*min(vec2(1.),.0095/aa);
   c*=1.-paving*.18*max(joint.x,joint.y)*(1.-smoothstep(8.,47.,r));
 }
 float mist=max(smoothstep(780.,1070.,df),1.-exp(-r*(.00063+(1.-max(N.z,0.))*.000155)));
 c=mix(c,atmosphere(d),mist);
 color=vec4(c,1.);
}`
// Keep positions and material parameters in float precision. RGB comes
// from integer palette entries, so normalized bytes preserve every colour.
const words=7,stride=words*4
function gpuCheck(){
 // Check allocations, never poll the driver on ordinary walk frames.
 const error=gl.getError()
 if(error!==gl.NO_ERROR)throw Error('WebGL '+error)
}
function program(a,b){
 const p=gl.createProgram()
 if(!p)throw Error("WebGL program")
 for(const [tag,src] of [[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){
   const obj=gl.createShader(tag)
   if(!obj){gl.deleteProgram(p);throw Error("WebGL shader")}
   gl.shaderSource(obj,src);gl.compileShader(obj)
   if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS)){
     const error=gl.getShaderInfoLog(obj)
     gl.deleteShader(obj);gl.deleteProgram(p);throw Error(error)
   }
   gl.attachShader(p,obj);gl.deleteShader(obj)
 }
 gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
   const error=gl.getProgramInfoLog(p)
   gl.deleteProgram(p);throw Error(error)
 }
 const u={}
 for(const name of ['eye','front','up','rightDir','scale','originXY','originZ','depthMap','ground','streetTile','streetCentre','seconds'])u[name]=gl.getUniformLocation(p,name)
 return {p,u}
}
function texture(unit){
 const t=gl.createTexture()
 if(!t)throw Error("WebGL texture")
 gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t)
 for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
 for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR)
 return t
}
function init(){
 gl=cv.getContext('webgl2',{antialias:!embedded,alpha:false})
 if(!gl)throw Error('3D görünüş üçün WebGL 2 tələb olunur.')
 scene=program(vertex,fragment);sky=program(skyline,clouds)
 foliage=program(vertex,frond)
 shadow=program(sv,'#version 300 es\nprecision highp float;void main(){}')
 vao=gl.createVertexArray();vbo=gl.createBuffer()
 if(!vao||!vbo)throw Error("WebGL buffer")
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
 for(let i=0;i<3;i++)gl.enableVertexAttribArray(i)
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,stride,0)
 gl.vertexAttribPointer(1,3,gl.UNSIGNED_BYTE,true,stride,12)
 gl.vertexAttribPointer(2,3,gl.FLOAT,false,stride,16)
 surface=texture(0);localRoads=texture(2);depth=texture(1)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
 lightTarget=gl.createFramebuffer()
 if(!lightTarget)throw Error("WebGL framebuffer")
 gl.bindFramebuffer(gl.FRAMEBUFFER,lightTarget)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0)
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Kölgə xəritəsi açılmadı.')
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST)
 gpuCheck()
}
function roads(bins,x,y,local=false){
 // Limit the texture budget on embedded maps.
 const c=document.createElement('canvas'),size=min(local?1024:embedded?1536:3072,gl.getParameter(gl.MAX_TEXTURE_SIZE))
 c.width=c.height=size
 const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true}),k=size/(local?256:2*range)
 ctx.fillStyle='#c5b79d';ctx.fillRect(0,0,size,size)
 ctx.setTransform(k,0,0,k,size*.5-x*k,size*.5-y*k);ctx.lineCap='round';ctx.lineJoin='round'
 function layer(t,col,width=0){
   ctx.beginPath()
   for(const {p} of bins[t]){
     ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])
     if(!width)ctx.closePath()
   }
   if(width){ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()}
   else{ctx.fillStyle=col;ctx.fill('evenodd')}
 }
 layer(0,'#236881');layer(1,'#cebb95');layer(2,'#7e965e')
 // Concentric bands and radial joints use the same metre coordinates on
 // both road textures. Draw before the roads so mapped paths stay visible.
 const [cx,cy]=marker[2]
 if(max(abs(x-cx),abs(y-cy))<(local?128:range)+194){
   ctx.save()
   ctx.translate(cx,cy)
   ctx.lineCap='butt'
   const band=(r,w,col)=>{
     ctx.beginPath();ctx.arc(0,0,r,0,2*PI);ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()
   }
   band(166,52,'#d2c7b3')
   for(const r of [147,159,173,189]){
     band(r,2.5,'#9c9282');band(r,.8,'#eee3cc')
   }
   ctx.rotate(-.279+PI/64)
   for(let i=0;i<64;i++){
     ctx.fillStyle=i%4?'#b7ac97':'#867762'
     ctx.fillRect(141,-.45,49,.9)
     ctx.rotate(PI/32)
   }
   ctx.restore()
 }
 for(let i=3;i<=7;i++)layer(i,'#d4c9b5',roadWidths[i-3]+2)
 if(local)for(let i=4;i<=7;i++)layer(i,'#958a76',roadWidths[i-3]+.38)
 for(let i=3;i<=7;i++)layer(i,i===3?'#baab93':'#787571',roadWidths[i-3])
 ctx.setLineDash([3.8,4.2]);layer(6,'#c1b89f',.21);layer(7,'#ddd2b7',.24)
 paintRunways(ctx,bins[6])
 if(bins[0].some(pool))squarePaving(ctx)
 // Paint root contact onto the rolling road texture, after tree placement.
 // The untouched wide tile still controls where the park can grow.
 if(local)for(const cell of trunks.values())for(const [a,b] of cell){
   if(max(abs(a-x),abs(b-y))>130)continue
   const shade=ctx.createRadialGradient(a,b,.09,a,b,1.56)
   shade.addColorStop(0,'rgba(39,30,22,.84)')
   shade.addColorStop(.32,'rgba(46,40,23,.42)')
   shade.addColorStop(1,'rgba(42,38,26,0)')
   ctx.fillStyle=shade;ctx.fillRect(a-1.6,b-1.6,3.2,3.2)
 }
 gl.activeTexture(local?gl.TEXTURE2:gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,local?localRoads:surface)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gpuCheck()
 if(local)return
 return (a,b)=>ctx.getImageData(clamp(floor((a-x)*k+size*.5),0,size-1),clamp(floor((b-y)*k+size*.5),0,size-1),1,1).data
}
const stone=[0xcab597,0xd7b995,0xd9c8ae,0xc3b7a1,0xc6ac8c,0xc7bcad,0xd9c6a4,0xc8b8a3]
const tops=[0x8d7970,0x947362,0x9c8d80,0x999692,0xaba39b,0x966854,0xae8a79,0x997768]
// The arch follows each pair of actual wall segments, including slight bends.
// Arch profile and ashlar colours are illustrative. Walls use the collision polygons.
function arcade(f,base,top,col,point){
 const {sides,openings}=f.gate
 const vertex=(q,z,c)=>point(q[0],q[1],z,c,0,0,3)
 const panel=(a,b,c,d,k)=>{
   for(const [q,z] of [a,b,c,b,d,c])vertex(q,z,k)
 }
 let header=base
 for(const g of openings){
   g.floor=max(land(g.x,g.y),land(g.a,g.b),...g.cuts.flat().map(q=>land(...q)))
   header=max(header,g.floor+3.85)
 }
 header=min(header,top-.22)
 for(const p of sides)for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   const a=[p[j],p[j+1]],b=[p[i],p[i+1]]
   const lo=min(header-.2,land(...a)+.46),hi=min(header-.2,land(...b)+.46)
   const sill=min(base,wallLow(...a,...b,min(land(...a),land(...b)))-.1)
   panel([a,sill],[b,sill],[a,lo],[b,hi],0x99846b)
   panel([a,lo],[b,hi],[a,header],[b,header],col)
 }
 for(const {x,y,a,b,cuts,u,v,floor:z} of openings){
   const spring=min(header-1.38,z+2.4)
   const sections=17
   function arc(end,i,offset=0){
     const angle=PI*(i/sections-.5),s=sin(angle),t=abs(s)
     const q=cuts[end][s<0?0:1],d=end?offset:-offset
     return [ [mix(end?a:x,q[0],t)+u*d,mix(end?b:y,q[1],t)+v*d],spring+cos(angle)*1.06 ]
   }
   for(let i=0;i<sections;i++){
     // Continuous barrel vault with a projecting ring of wedge stones on each front.
     panel(arc(0,i),arc(0,i+1),arc(1,i),arc(1,i+1),0x998773)
     for(const end of [0,1]){
       const A=arc(end,i),B=arc(end,i+1),C=arc(end,i,.12),D=arc(end,i+1,.12)
       const key=i===8,stone=key?0xf0d7ac:i%2?0xc8b08e:0xdbc5a1
       const high=([q,h],k)=>{
         const lift=key ? .32 : .23,angle=PI*(k/sections-.5),w=lift*sin(angle)
         return [[q[0]-w*v,q[1]+w*u],h+lift*cos(angle)]
       }
       panel(A,B,[A[0],header],[B[0],header],col)
       panel(A,B,C,D,0x826d57)
       panel(C,D,high(C,i),high(D,i+1),stone)
       panel(high(A,i),high(B,i+1),high(C,i),high(D,i+1),stone)
       if(key){
         panel(A,C,high(A,i),high(C,i),stone)
         panel(B,D,high(B,i+1),high(D,i+1),stone)
       }
     }
   }
   for(const end of [0,1])for(const i of [0,sections]){
     const [q]=arc(end,i,.12),[r]=arc(end,i)
     const side=i?1:-1
     const outer=([m,n])=>[m-side*v*.24,n+side*u*.24]
     panel([q,base],[outer(q),base],[q,spring],[outer(q),spring],0xd9c09b)
     panel([q,base],[r,base],[q,spring],[r,spring],0x9f896d)
     panel([outer(q),base],[outer(r),base],[outer(q),spring],[outer(r),spring],0xb39d7d)
     // A stepped impost above head height, clear of the walkable width.
     for(const [low,hi,w,tint] of [[-.21,-.12,.035,0xb69d7e],[-.12,0,.075,0xe0caa5]]){
       const front=([m,n],k)=>[m+w*((end?u:-u)-k*v),n+w*((end?v:-v)+k*u)]
       const corners=[r,front(q,-side),front(outer(q),side),outer(r)]
       for(let j=1;j<4;j++){
         const l=corners[j-1],h=corners[j]
         panel([l,spring+low],[h,spring+low],[l,spring+hi],[h,spring+hi],tint)
       }
       for(const z0 of [spring+low,spring+hi]){
         panel([corners[0],z0],[corners[1],z0],[corners[3],z0],[corners[2],z0],tint)
       }
     }
   }
 }
 return header
}
// The seven OSM outlines are fixed. Coping, bowls and sprays are original designs.
const pool=f=>f.t===0&&f.a>=-516&&f.c<=-410&&f.b>=-164&&f.d<=-70
function squarePaving(ctx){
 ctx.save()
 ctx.translate(...west)
 ctx.setLineDash([])
 for(const [r,col] of [[9.4,'#806854'],[9.15,'#deceb4'],[8.35,'#715548'],[8.2,'#b79374'],[7.1,'#634d40'],[6.95,'#ebd8b8'],[5.88,'#8a7360'],[5.63,'#c1aa83']]){
   ctx.beginPath();ctx.arc(0,0,r,0,2*PI);ctx.fillStyle=col;ctx.fill()
 }
 for(let i=0;i<32;i++){
   ctx.rotate(PI/16)
   ctx.beginPath()
   for(let j=0;j<16;j++){
     const r=j%2?.31:.63,t=j*PI/8
     ctx.lineTo(7.65+r*cos(t),r*sin(t))
   }
   ctx.closePath();ctx.fillStyle=i%2?'#f6ddaa':'#405954';ctx.fill()
 }
 ctx.restore()
}
function fountain({p,a,b,c,d},point){
 const z=land(p[0],p[1]),n=p.length/2,main=a< -500
 const emit=(q,k,tag=3,t=0)=>point(q[0],q[1],z+q[2],k,t,0,tag)
 const quad=(A,B,C,D,k)=>{for(const q of [A,B,C,B,C,D])emit(q,k)}
 const rim=Array.from({length:n},(_,i)=>[p[2*i],p[2*i+1]])
 // Offset each side inward and meet on the angle bisector, including the
 // re-entrant corner of the long channel. The outer lip is the collider.
 const sign=Math.sign(rim.reduce((s,[x,y],i)=>{
   const [u,v]=rim[(i+1)%n];return s+x*v-y*u
 },0))
 const normals=rim.map(([x,y],i)=>{
   const [u,v]=rim[(i+1)%n],w=sign/hypot(u-x,v-y)
   return [(y-v)*w,(u-x)*w]
 })
 const edge=rim.map(([x,y],i)=>{
   const [u,v]=normals[i],[s,t]=normals[(i+n-1)%n],m=1+u*s+v*t
   return (r,h)=>[x+(u+s)*r/m,y+(v+t)*r/m,h]
 })
 const bands=[[0,-.1],[0,.13,0x655143],[.06,.18,0xa68864],[.06,.39,0xc5a882],
    [0,.43,0x765642],[0,.51,0xcaa67d],[.04,.55,0xe3cdb0],[.4,.55,0xdac5a6],[.43,.51,0xac9373],[.43,.35,0x547472]]
 for(let i=1;i<bands.length;i++){
   const [r,h,col]=bands[i],[s,t]=bands[i-1]
   edge.forEach((u,j)=>{
     const v=edge[(j+1)%n]
     quad(u(s,t),v(s,t),u(r,h),v(r,h),col)
   })
 }
 const inner=edge.flatMap(u=>u(.43,.4).slice(0,2))
 roof(inner,(i,j,k)=>{for(const h of [i,j,k])emit([inner[h],inner[h+1],.4],0x327e81,5)})
 // Ballistic centreline. Divide the flight into time slices. Two crossing
 // ribbons keep the jet visible from both the pavement and the overhead view.
 function jet(x,y,theta,r0,r1,h,peak,width,end=.4){
   const u=cos(theta),v=sin(theta),steps=main?20:10
   const up=Math.sqrt(2*9.81*(peak-h)),life=up/9.81+Math.sqrt(2*(peak-end)/9.81)
   function spray(i,side,w){
     const t=i*life/steps,r=mix(r0,r1,i/steps)
     emit([x+r*u-side*v,y+r*v+side*u,h+t*(up-4.905*t)+w],0xbfe4e5,6,t)
   }
   for(let i=0;i<steps;i++){
     for(const [s,w] of [[width,0],[0,width]]){
       spray(i,-s,-w);spray(i,s,w);spray(i+1,-s,-w)
       spray(i,s,w);spray(i+1,s,w);spray(i+1,-s,-w)
     }
   }
 }
 if(c-a>40){
   // Midpoints between the opposite banks, including the elbow.
   for(let j=0;j<2;j++){
     const mid=k=>rim[k].map((v,i)=>(v+rim[5-k][i])/2)
     const A=mid(j),B=mid(j+1),angle=atan2(B[1]-A[1],B[0]-A[0])+PI/2
     for(let k=1;k<13;k++){
       const t=k/13
       jet(mix(A[0],B[0],t),mix(A[1],B[1],t),angle,k%2?-1.35:1.35,0,.4,1.45+sin(t*PI),.045)
     }
   }
   return
 }
 const x=(a+c)/2,y=(b+d)/2,r=min(c-a,d-b)*(n===4?.29:.4)
 if(main){
   const bronze=0x42645c,gold=0xc09553
   const profile=[[1.08,.39],[1.08,.59,0x71513d],[.9,.71,gold],[.57,.74,bronze],[.34,1.11,bronze],
     [.34,1.46,gold],[.59,1.65,bronze],[1.4,1.94,bronze],[1.43,2.04,gold],[.22,2.04,0x547c73],
     [.18,2.65,bronze],[.71,2.89,bronze],[.72,2.96,gold],[0,2.96,0x759b92]]
   for(let i=0;i<64;i++){
     const q=(j,k)=>{
       const [radius,h]=profile[k],t=j*PI/32
       const R=radius*(1+.045*cos(8*t))
       return [x+R*cos(t),y+R*sin(t),h]
     }
     for(let k=1;k<profile.length;k++)quad(q(i,k-1),q(i+1,k-1),q(i,k),q(i+1,k),profile[k][2])
   }
   for(let i=0;i<16;i++){
     const t=PI*i/8
     jet(x,y,t,1.36,2.15,2.04,2.06,.049)
     jet(x,y,t+.15,3.98,2.45,.4,i%2?1.34:2.16,.036)
     if(i%2===0)jet(x,y,t,.67,1.12,2.96,3.04,.039,2.04)
     jet(x,y,t,0,i%2?.43:.62,2.96,i%2?3.72:4.22,.026,2.96)
   }
 }else for(let i=0;i<8;i++)jet(x,y,i*PI/4,.06,r,.4,i%2?1.37:2.05,.041)
}
// Original four-sided wayfinding light. Only its plan position is source data.
function metroPost(x,y,point){
 const z=land(x,y)
 function quad(a,b,c,d,col,glyph=0){
   for(const [u,v,h] of [a,b,c,a,c,d])point(x+u,y+v,z+h,col,glyph,0,2.25)
 }
 function box(r,lo,hi,col){
   const ring=h=>[[-r,-r,h],[r,-r,h],[r,r,h],[-r,r,h]]
   const a=ring(lo),b=ring(hi)
   quad(...a,col);quad(...b,col)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     quad(a[i],a[j],b[j],b[i],col)
   }
 }
 box(.16,-.2,.24,0x394349)
 box(.067,.24,2.49,0x49565a)
 box(.48,2.44,2.51,0x293638)
 box(.46,2.51,3.43,0xc61d39)
 box(.48,3.43,3.5,0x293638)
 for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const at=(t,h)=>[u*.465-v*t,v*.465+u*t,2.97+h]
   for(const k of [-1,1]){
     quad(at(.31*k,-.3),at(.16*k,-.3),at(.16*k,.3),at(.31*k,.3),0xfffaf2,1)
     quad(at(.31*k,.3),at(.15*k,.3),at(0,.045),at(0,-.16),0xfffaf2,1)
   }
 }
}
function generate(x,y){
 const bins=Array.from({length:10},()=>[])
 for(const f of around(x,y,range+40))bins[f.t].push(f)
 const sample=roads(bins,x,y)
 const base=land(x,y)
 origin=[x,y,base]
 let arr=new Float32Array(words*300000),rgb=new Uint8Array(arr.buffer),o=0
 function point(a,b,c,col,u,v,tag){
   if(o+words>arr.length){
     // Copy raw bytes. A packed colour can be a NaN if interpreted as a float.
     const more=new Float32Array(Math.ceil(arr.length*1.5))
     const bytes=new Uint8Array(more.buffer)
     bytes.set(rgb);arr=more;rgb=bytes
   }
   arr[o++]=a-x;arr[o++]=b-y;arr[o++]=c-base
   const i=o++*4
   rgb[i]=col>>16;rgb[i+1]=col>>8;rgb[i+2]=col;rgb[i+3]=255
   arr[o++]=u;arr[o++]=v;arr[o++]=tag
 }
 const basic=(a,b,c,k)=>point(a,b,c,k,0,0,0)
 function ground(a,b){basic(a,b,land(a,b),0)}
 const startX=floor(x/step)*step,startY=floor(y/step)*step
 for(let i=-range;i<=range;i+=step)for(let j=-range;j<=range;j+=step){
    let a=startX+i,b=startY+j
    ground(a,b);ground(a+step,b);ground(a,b+step)
    ground(a+step,b);ground(a+step,b+step);ground(a,b+step)
 }
 for(const f of bins[0])if(pool(f))fountain(f,point)
 for(const [,a,b] of metroSigns)if(max(abs(x-a),abs(y-b))<=range)metroPost(a,b,point)
 const pinHeight=marker.map(p=>land(...p)),sprigs=[]
 bakuLandmarks((a,b,c,col,membrane,glazed,uv)=>{
   if(abs(a[0]-x)>range+15||abs(a[1]-y)>range+15)return
   const region=a[0]>0?2:a[0]<-860&&a[1]>550?3:a[0]<-610?1:0
   if(region===1&&glazed&&(col>>8&255)>(col>>16&255)){
     sprigs.push([a,b,c,col,uv])
     return
   }
   const material=region===0?3.25:region===3?3.1:region===2?(membrane?2.75:glazed?2.85:2.9):
     col===0x518f88?5:col===0x694a38?4:(col>>8&255)>(col>>16&255)?4:3
   for(let q of [a,b,c]){
     const foot=pinHeight[region]
     // Keep the flared roots of the courtyard cypresses at grade.
     // The deep skirt used on stone walls would bury their first ring.
     const root=region===1&&col===0x694a38
     const z=q[2]<.01&&region!==2?min(foot,land(q[0],q[1])-(root ? .015 : .8)):foot+q[2]
     if(glazed)point(q[0],q[1],z,col,...uv[q===a?0:q===b?1:2],material)
     else point(q[0],q[1],z,col,material===4?q[2]/7:q[2],membrane&&q===c?1:0,material)
   }
 },(i,radius)=>{
   const [a,b]=marker[i]
   return max(abs(a-x),abs(b-y))<=range+15+radius
 })
 // Reuse wall minima for the facade pass. Keep the surveyed vertex
 // heights separate so ordinary buildings retain their original roof line.
 const span={peak:0,lows:[]}
 for(let type of [8,9])for(const f of bins[type]){
   const p=f.p
   const l=p.length
   let a=0,b=0,zMin=1e6,zMax=-1e6
   span.peak=-Infinity
   let prevZ=land(p[l-2],p[l-1])
   for(let i=0,j=l-2;i<l;j=i,i+=2){
     a+=p[i];b+=p[i+1]
     const z=land(p[i],p[i+1])
     zMin=min(zMin,z);zMax=max(zMax,z)
     span.lows[i/2]=wallLow(p[j],p[j+1],p[i],p[i+1],min(prevZ,z),span)
     prevZ=z
   }
   a*=2/l;b*=2/l
   if(bakuLandmarkFootprint(a,b))continue
   const salt=abs((floor(f.a*4)*4271^floor(f.b*4)*1069)>>>0)
   // The remaining possible peaks are grid vertices inside the footprint.
   // Never raise a roof to match a nearby hill outside a concave building.
   const h=max(2.4,f.height||6)
   let top=max(zMax+1,span.peak+1,(zMin+zMax)*.5+h)
   for(let j=Math.ceil(f.b/step);j*step<=f.d;j++){
     for(let i=Math.ceil(f.a/step);i*step<=f.c;i++){
       const z=land(i*step,j*step)
       if(z+1>top&&contains(p,i*step,j*step,0))top=z+1
     }
   }
   const col=h>40?(salt%2?0xb7b6b0:0x9daaa8):stone[salt%8], cap=tops[(salt>>7)&7]
   const start=f.gate?arcade(f,zMin-1,top,col,point):zMin-1
   // Row zero draws street doors. Upper floors over a passage start at row one.
   const end=f.gate?1+max(1,Math.round((top-start)/3.25)):Math.round(h/3.25)||1
   for(let i=0,j=l-2;i<l;j=i,i+=2){
     const m=p[j],n=p[j+1],u=p[i],v=p[i+1]
     // Preserve roof height and texture scale. The arcade already has
     // separate footings on either side of each pedestrian opening.
     const low=f.gate?start:span.lows[i/2]
     const base=f.gate?start:min(start,low-.1)
     const width=max(1,Math.round(hypot(u-m,v-n)/3.15)),bt=f.gate?1:end-(top-base)/3.25
     // One eighth leaves fract(kind*8) intact but suppresses false doors
     // on walls where the ground falls well below the first floor.
     const style=1+(salt%1024)/8192+(!f.gate&&low<top-end*3.25-.4 ? .125 : 0)
     point(m,n,base,col,0,bt,style);point(u,v,base,col,width,bt,style);point(m,n,top,col,0,end,style)
     point(m,n,top,col,0,end,style);point(u,v,base,col,width,bt,style);point(u,v,top,col,width,end,style)
     // Project the cornice only above street level, leaving the walkable footprint intact.
     const len=hypot(u-m,v-n)
     if(len>2.3&&h<34&&hypot(m-x,n-y)<125){
       const dx=(v-n)*.18/len,dy=(m-u)*.18/len
       const band=(side,z0,z1,k)=>{
         const A=(r,z)=>point(m+dx*r,n+dy*r,z,k,0,0,3)
         const B=(r,z)=>point(u+dx*r,v+dy*r,z,k,0,0,3)
         A(side,z0);B(side,z0);A(side,z1)
         B(side,z0);B(side,z1);A(side,z1)
         A(side,z0);A(0,z0);B(side,z0)
         B(side,z0);A(0,z0);B(0,z0)
         A(side,z1);A(0,z1);B(side,z1)
         B(side,z1);A(0,z1);B(0,z1)
       }
       for(const side of [-1,1]){
         band(side,top-.24,top+.035,0xddc9ab)
         if(f.gate)band(side*.85,start-.19,start+.025,0xd6bea0)
         if(!f.gate&&end>1&&top-(end-1)*3.25>zMax+2.5)band(side*.69,top-(end-1)*3.25-.1,top-(end-1)*3.25+.07,0xdcc6a4)
       }
     }
   }
   const capPoint=i=>point(p[i],p[i+1],top,cap,0,0,2)
   roof(p,(u,v,w)=>{capPoint(u);capPoint(v);capPoint(w)})
 }
 // Deterministic landscaping only within mapped green spaces. Positions are illustrative.
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 let trees=0,sprays=0
 trunks.clear()
 roadCentre=null
 const tree=(a,b,explicit=false)=>{
   const id=floor(a/3)*10000+floor(b/3)
   for(const g of gateways){
     if(abs(a-g.x)>36||abs(b-g.y)>36)continue
     const [m,n]=near(a,b,g.x,g.y,g.a,g.b)
     if(hypot(m-a,n-b)<g.half+.5)return
   }
   // A grid cell limits generated foliage, not distinct OSM point features.
   const cell=trunks.get(id)
   if((cell&&!explicit)||walk&&hypot(a-focus[0],b-focus[1])<.65)return
   if(cell)cell.push([a,b]);else trunks.set(id,[[a,b]])
   const z=land(a,b),h=4+random()*5,r=.24*h,shade=[0x51663b,0x596c36,0x70804c,0x526c52][floor(random()*4)]
   const leaf=(i,f,j,color)=>{
     const angle=i+((id>>>4)%28)*.14
     const vary=f<.2?1:1+.15*sin(angle*13.5+j*7)
     point(a+cos(angle)*f*vary,b+sin(angle)*f*vary,z+h*j,color,j,0,4)
   }
   // Nearby crowns have overlapping lobes; use a local sequence so LOD
   // changes never move the subsequent tree trunks or collision circles.
   const close=hypot(a-x,b-y)<100,n=close?8:5
   for(let i=0;i<n;i++){
     const u=i*2*PI/n,v=u+2*PI/n
     leaf(u,.15,-.03,0x614934);leaf(v,.15,-.03,0x614934);leaf(0,0,.73,0x614934)
     if(close)continue
     leaf(u,r,.56,shade);leaf(v,r,.56,shade);leaf(0,0,.27,shade)
     leaf(u,r,.56,shade);leaf(v,r,.56,shade);leaf(u+.3,r*.63,.86,shade)
     leaf(u+.3,r*.63,.86,shade);leaf(v,r,.56,shade);leaf(v+.3,r*.63,.86,shade)
     leaf(u+.3,r*.63,.86,shade);leaf(v+.3,r*.63,.86,shade);leaf(0,0,1.,shade)
   }
   if(close){
     const spin=(id%997)*.14
     for(let c=0;c<7;c++){
       const angle=spin+c*2.4
       const off=c?r*(.46+.19*sin(angle)):0
       const X=a+cos(angle)*off,Y=b+sin(angle)*off
       const H=c?.59+sin(angle*1.41)*.075:.8
       const R=r*(c?.60+.09*sin(angle*3):.75)
       // Tapered boughs connect the lower crowns to the trunk.
       if(c){
         const dx=.058*sin(angle),dy=-.058*cos(angle)
         const trunk=[a,b,z+h*(.24+.023*c)],tip=[X,Y,z+h*H]
         for(const [u,v] of [[dx,dy],[-dy,dx]]){
           const end=(p,k)=>point(p[0]+u*k,p[1]+v*k,p[2],0x5d4633,.33,0,4)
           end(trunk,1);end(trunk,-1);end(tip,.32)
           end(tip,.32);end(trunk,-1);end(tip,-.32)
         }
       }
       // One two-triangle spray per previous pair of spikes. The golden-angle
       // distribution is local to the lobe and never consumes landscaping RNG.
       if(hypot(a-x,b-y)<55&&sprays<224){
         sprays++
         const lower=[[0,0],[1,0],[1,1]],upper=[[0,0],[1,1],[0,1]]
         for(let k=0;k<48;k++){
           const t=angle+k*2.39996,up=(k+.5)/24-1
           const dx=cos(t),dy=sin(t),radial=Math.sqrt(1-up*up)
           const reach=R*(1.22+.11*sin(k*33.13+c))
           const width=R*(.27+.06*cos(k*5.4+c))
           // Tilt the card around its radial axis to break repeated edge-on views.
           const roll=1.32*sin(t*3.17+spin)
           const v=width*sin(roll),u=width*cos(roll)
           const tx=-dy*u-dx*up*v,ty=dx*u-dy*up*v,tz=radial*v
           const corner=(length,side)=>[
             X+dx*radial*length+side*tx,
             Y+dy*radial*length+side*ty,
             z+h*H+up*length*1.08+side*tz
           ]
           const p=corner(.67*R,-.78),q=corner(.67*R,.78)
           const r1=corner(reach,1),s=corner(reach,-1)
           sprigs.push([p,q,r1,shade,lower,4.4],[p,r1,s,shade,upper,4.4])
         }
       }
       const crown=(k,t)=>{
         const ang=angle+k*PI/3,rad=R*(1+.15*cos(ang*9+t))
         point(X+cos(ang)*rad,Y+sin(ang)*rad,z+h*(H+t*.078),shade,H+t*.16,0,4)
       }
       for(let k=0;k<6;k++){
         crown(k,-1);crown(k+1,-1);point(X,Y,z+h*H-R*1.23,shade,.18,0,4)
         crown(k,1);crown(k+1,1);point(X,Y,z+h*H+R,shade,1,0,4)
         crown(k,-1);crown(k+1,-1);crown(k,1)
         crown(k,1);crown(k+1,-1);crown(k+1,1)
       }
     }
   }
 }
 // OSM tree points and rows first. Replenish mapped parks nearest the camera.
 const mapped=(a,b,explicit=false)=>{
   if(abs(a-x)>range||abs(b-y)>range||blocked(a,b))return
   seed=(Math.round(a*21)^Math.round(b*53))>>>0
   tree(a,b,explicit)
 }
 for(const [a,b] of bakuTrees[0])mapped(a/4,b/4,true)
 for(const line of bakuTrees[1])for(let j=1;j<line.length;j++){
   const [a,b]=line[j-1],[c,d]=line[j]
   // Baku Drive citygen/osm.rs: half-open segments, at most 6 m apart.
   // Trees.js stores quarter metres. A repeated vertex contributes no tree.
   const n=rowCount(a,b,c,d)
   for(let i=0;i<n;i++)mapped(mix(a,c,i/n)/4,mix(b,d,i/n)/4)
 }
 const priority=f=>abs((f.a+f.c)/2-x)+abs((f.b+f.d)/2-y)
 bins[2].sort((a,b)=>priority(a)-priority(b))
 for(const f of bins[2]){
   const w=f.c-f.a,h=f.d-f.b
   if(w*h>150000||w*h<55)continue
   seed=(Math.round(f.a*9)^Math.round(f.b*113))>>>0
   for(let i=0;i<min(400,w*h/89)&&trees<2300;i++){
     const a=f.a+w*random(),b=f.b+h*random()
     if(abs(a-x)>range||abs(b-y)>range||hypot(a-6542,b+6660)<164||!contains(f.p,a,b,0)||blocked(a,b))continue
     // Skip simulated foliage over streets, blue water or paved paths.
     const t=sample(a,b)
     if(t[1]<=t[0]||t[2]>t[1])continue
     tree(a,b);trees++
   }
 }
 foliageFirst=o/words
 for(const [a,b,c,col,uv,kind=4.25] of sprigs){
   const z0=kind===4.25?pinHeight[1]:0
   point(a[0],a[1],z0+a[2],col,...uv[0],kind)
   point(b[0],b[1],z0+b[2],col,...uv[1],kind)
   point(c[0],c[1],z0+c[2],col,...uv[2],kind)
 }
 count=o/words;triangles=count/3
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
 gl.bufferData(gl.ARRAY_BUFFER,rgb.subarray(0,o*4),gl.STATIC_DRAW)
 gpuCheck()
 gl.bindFramebuffer(gl.FRAMEBUFFER,lightTarget);gl.viewport(0,0,shadowSize,shadowSize)
 gl.useProgram(shadow.p);gl.clear(gl.DEPTH_BUFFER_BIT)
 // Fine translucent sprays do not cast solid rectangular shadows.
 gl.drawArrays(gl.TRIANGLES,0,foliageFirst)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
}
// A rolling 256 m inset keeps the curb and lane markings sharp at walking
// height. Reuse the texture; never rebuild the city when just this tile moves.
function streetDetail(x,y){
 if(roadCentre&&max(abs(x-roadCentre[0]),abs(y-roadCentre[1]))<64)return
 roadCentre=[Math.round(x),Math.round(y)]
 const bins=Array.from({length:8},()=>[])
 for(const f of around(...roadCentre,160))if(f.t<8)bins[f.t].push(f)
 roads(bins,...roadCentre,true)
}
let sprayTimer
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function sprayActive(){
 if(!walk||reduced.matches||document.hidden||$('more').open)return false
 const dx=-465-focus[0],dy=-112-focus[1]
 return hypot(dx,dy)<78 && dx*sin(yaw)-dy*cos(yaw)>-61
}
// The arrow gives a bearing, not a route. Project the selected OSM point
// with the same camera basis as the vertex shader, including portrait FOV.
const bearings=['irəlidə','sağ öndə','sağda','sağ arxada','arxada','sol arxada','solda','sol öndə']
// The projected anchor is the bottom centre of a 32 px badge with a 5 px tip.
const panels=['viewBar','viewPin','controls','stick','cityMapLink','cityMsg'].map(id=>$(id))
let panelBounds
const panelObserver=new ResizeObserver(()=>{
 panelBounds=null
 if(on&&walk&&destination)request()
})
for(const panel of panels)panelObserver.observe(panel)
function pinFits(x,y){
 const u=(1+x)*innerWidth/2,v=(1-y)*innerHeight/2
 if(u<16||u+16>innerWidth||v<32||v+5>innerHeight)return false
 if(!panelBounds)panelBounds=panels.map(el=>el.getBoundingClientRect())
 return !panelBounds.some(r=>r.width&&u+16>r.left&&u-16<r.right&&v+5>r.top&&v-32<r.bottom)
}
function guide(eye,flat,s,c,lens,aspect){
   const dx=destination[1]-focus[0],dy=destination[2]-focus[1],d=hypot(dx,dy)
   const angle=atan2(dx,-dy)-yaw
   const bar=$('bearing'),arrow=bar.firstElementChild
   arrow.hidden=d<arrivalRadius
   arrow.style.transform='rotate('+angle+'rad)'
   const label=d<arrivalRadius?'Nöqtədəsən':(d<10?d.toFixed(1).replace('.',','):Math.round(d))+' m · '+bearings[(Math.round(angle*4/PI)%8+8)%8]
   if(bar.lastElementChild.textContent!==label)bar.lastElementChild.textContent=label
   const pin=$('targetPin')
   pin.hidden=true
   if(d<arrivalRadius||d>400)return
   const dz=land(destination[1],destination[2])+1.5-eye[2]
   const forward=dx*flat[0]+dy*flat[1],depth=forward*c+dz*s
   if(depth<=.18)return
   const x=(dx*cos(yaw)+dy*sin(yaw))*lens*aspect/depth
   const y=(dz*c-forward*s)*lens/depth
   if(!pinFits(x,y))return
   pin.style.left=(1+x)*50+'%'
   pin.style.top=(1-y)*50+'%'
   pin.hidden=false
}
function paint(){
 streetDetail(...focus)
 const ratio=min(1.65,devicePixelRatio,(embedded?1440:1650)/innerWidth,(embedded?950:1250)/innerHeight)
 const a=max(1,Math.round(innerWidth*ratio)),b=max(1,Math.round(innerHeight*ratio))
 if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}
 const flat=[sin(yaw),-cos(yaw)],s=sin(pitch),c=cos(pitch)
 // Keep the horizontal walk view at least as wide as on a 0.84 aspect screen.
 const lens=walk?1.68*min(1,a/(b*.84)):1.91
 const eye=walk?[...focus,land(...focus)+bakuPalaceStep(...focus)+1.72]:[focus[0]-flat[0]*c*distance,focus[1]-flat[1]*c*distance,land(...focus)+rise-s*distance]
 position=eye
 gl.viewport(0,0,a,b);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 const camera=({p,u})=>{
   gl.useProgram(p)
   gl.uniform3f(u.front,flat[0]*c,flat[1]*c,s);gl.uniform3f(u.rightDir,cos(yaw),sin(yaw),0)
   gl.uniform3f(u.up,-flat[0]*s,-flat[1]*s,c)
   gl.uniform2f(u.scale,lens*b/a,lens)
 }
 gl.disable(gl.DEPTH_TEST)
 camera(sky);gl.drawArrays(gl.TRIANGLES,0,3)
 gl.enable(gl.DEPTH_TEST);camera(scene)
 gl.uniform3f(scene.u.eye,eye[0]-origin[0],eye[1]-origin[1],eye[2]-origin[2])
 gl.uniform1f(scene.u.seconds,reduced.matches?0:(performance.now()*.001)%2048)
 gl.uniform1i(scene.u.streetTile,2);gl.uniform2f(scene.u.streetCentre,...roadCentre)
 gl.uniform1f(scene.u.originZ,origin[2])
 gl.uniform2f(scene.u.originXY,origin[0],origin[1]);gl.uniform1i(scene.u.ground,0);gl.uniform1i(scene.u.depthMap,1)
 gl.drawArrays(gl.TRIANGLES,0,foliageFirst)
 if(count>foliageFirst){
   camera(foliage)
   gl.uniform3f(foliage.u.eye,eye[0]-origin[0],eye[1]-origin[1],eye[2]-origin[2])
   gl.uniform2f(foliage.u.originXY,origin[0],origin[1])
   gl.uniform1f(foliage.u.originZ,origin[2])
   gl.drawArrays(gl.TRIANGLES,foliageFirst,count-foliageFirst)
   gl.useProgram(scene.p)
 }
 $('elev').textContent=(40.37-focus[1]/111041.75618990547).toFixed(5)+'° N   '+(49.8425+focus[0]/84931.2522986807).toFixed(5)+'° E'
 // Track the point on the ground, even after walking away from a selected pin.
 const notice=$('cityOutside'),inside=driveTiles.contains(...focus)
 if(notice.hidden!==inside){
   notice.hidden=inside
   panelBounds=null
 }
 if(walk&&destination)guide(eye,flat,s,c,lens,b/a)
 $('needle').style.transform='rotate('+(-yaw)+'rad)'
 pane.dataset.ready='yes'
}
function frame(t){
 frameId=0
 try{renderFrame(t)}catch(e){fallback(e)}
}
function renderFrame(t){
 if(!on)return
 let dt=clamp((t-prev)/1000,0,.075);prev=t
 const held=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 if(keys.size||forward||strafe){
   yaw+=held('ArrowRight','ArrowLeft')*dt*1.32
   pitch=clamp(pitch+held('ArrowUp','ArrowDown')*dt,walk?-1.38:-1.52,walk?1.34:-.22)
   const speed=dt*(walk?shifts.size?5:2.6:clamp(.44*distance,18,150))
   const f=held('KeyW','KeyS')+forward,r=held('KeyD','KeyA')+strafe,v=speed/max(1,hypot(f,r))
   const x=cameraX(focus[0]+v*(sin(yaw)*f+cos(yaw)*r))
   const y=cameraY(focus[1]+v*(-cos(yaw)*f+sin(yaw)*r))
   if(!walk){focus[0]=x;focus[1]=y}
   else{
     // Follow the same straight line checked by clearApproach. An X-only
     // intermediate position can be inside a wall on a clear diagonal.
     const steps=max(1,Math.ceil(speed/.125))
     const dx=(x-focus[0])/steps,dy=(y-focus[1])/steps
     for(let i=0;i<steps;i++){
       const u=focus[0]+dx,v=focus[1]+dy
       if(!blocked(u,v)){focus[0]=u;focus[1]=v;continue}
       // Slide along solid walls only when the intended step is blocked.
       if(dx&&!blocked(u,focus[1]))focus[0]=u
       else if(dy&&!blocked(focus[0],v))focus[1]=v
     }
   }
 }
 if(max(abs(focus[0]-origin[0]),abs(focus[1]-origin[1]))>260)generate(...focus)
 paint()
 clearTimeout(sprayTimer)
 if(keys.size||forward||strafe)request()
 else if(sprayActive())
   sprayTimer=setTimeout(request,80)
}
function request(){if(on&&!frameId)frameId=requestAnimationFrame(frame)}
function status(){
 panelBounds=null
 resetInput()
 $('foot').textContent=walk?'Yuxarıdan bax':'Piyada gəz'
 $('cityHint').textContent=walk?'WASD · Hərəkət      Shift · Qaç      Siçan · Baxış':'WASD · Hərəkət      Siçan · Döndər      Təkər · Miqyas'
 const pin=$('targetPin')
 pin.hidden=true
 if(destination){
   const bus=transit.get(destination).stop
   pin.classList.toggle('bus',bus)
   pin.textContent=bus?'A':'M'
 }
 $('bearing').hidden=!(walk&&destination)
 $('cityTitle').hidden=!$('bearing').hidden
 pane.dataset.mode=walk?'walk':'orbit'
 info.textContent=entryNote(destination)||(indoorMetro(destination)?
   'Nöqtə 3D xəritədə bina daxilindədir. Yalnız binaya qədər gedə bilərsən.':'')
}
function walking(){
 if(walk){
   lastWalk={x:focus[0],y:focus[1],yaw,pitch}
   walk=false;rise=3;distance=105;pitch=-.58
 } else if(lastWalk&&focus[0]===lastWalk.x&&focus[1]===lastWalk.y&&!blocked(...focus)){
   // Orbiting in place is a change of camera, not a new road search.
   walk=true;yaw=lastWalk.yaw;pitch=lastWalk.pitch
 } else {
   const i=sites.findIndex(q=>hypot(q[1]-focus[0],q[2]-focus[1])<2)
   const post=metroSigns.find(([,x,y])=>hypot(x-focus[0],y-focus[1])<.5)
   const view=post?[post[1],post[2],2.97]:streetView[i]
   const aim=i===1?[-778,415.66]:i===2?west:i===3?[-943,649]:focus
   // The palace pin opens on foot in the mapped courtyard, not a service road.
   const court=i===1&&(()=>{
     const dx=aim[0]-view[0],dy=aim[1]-view[1],length=hypot(dx,dy)
     for(let d=0;d<=5;d+=.125)
       if(blocked(view[0]+dx*d/length,view[1]+dy*d/length))return false
     return true
   })()
   // UE measures from the geographic pin. Only the sightline uses the facade.
   const anchor=sites[i]
   const metro=!view&&destination&&!transit.get(destination).stop&&
     focus[0]===destination[1]&&focus[1]===destination[2]&&!indoorMetro(destination)
   const p=court?view:street(anchor?anchor[1]:focus[0],anchor?anchor[2]:focus[1],view,aim,metro)
   if(!p){info.textContent='400 m məsafədə uyğun yol tapılmadı. Başqa nöqtə seç.';return}
   const dx=aim[0]-p[0],dy=aim[1]-p[1]
   yaw=view?atan2(dx,-dy):p[3]
   // Keep the safe street heading if turning to a stop would face a wall.
   if(destination&&!view){
     const east=destination[1]-p[0],south=destination[2]-p[1]
     const heading=atan2(east,-south)
     if(hypot(east,south)>=.5&&clearApproach(p[0],p[1],heading))yaw=heading
   }
   pitch=view?clamp(atan2(land(...aim)+view[2]-land(p[0],p[1])-1.72,hypot(dx,dy)),i===2?-.15:.02,.38):.04
   focus=p.slice(0,2);walk=true
 }
 status();request()
}
function locate(p){
 destination=transit.has(p)?p:null
 lastWalk=null
 const i=sites.indexOf(p)
 walk=false;focus=[p[1],p[2]];zone.textContent=p[0]
 Array.from($('site3d').children).forEach((b,n)=>{
   b.classList.toggle('chosen',n===i)
   b.setAttribute('aria-pressed',String(n===i))
 })
 yaw=[.45,.91,.22,1.29,-.53][i]??0
 pitch=[-.46,-.55,-.5,-.46,-.57][i]??-.64
 distance=[78,165,129,130,545][i]??(metroSigns.includes(p)?42:220)
 rise=[11,8,3,11,15][i]??2
 status()
 if(!origin||hypot(focus[0]-origin[0],focus[1]-origin[1])>125)generate(...focus)
 request()
}
function release(){
 lastWalk=null
 if(gl&&!gl.isContextLost()){
   gl.useProgram(null);gl.bindVertexArray(null)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   gl.deleteFramebuffer(lightTarget);gl.deleteVertexArray(vao);gl.deleteBuffer(vbo)
   gl.deleteTexture(depth);gl.deleteTexture(surface);gl.deleteTexture(localRoads)
   for(const item of [scene,shadow,sky,foliage])if(item)gl.deleteProgram(item.p)
   cv.width=cv.height=1
 }
 gl=scene=shadow=sky=foliage=vao=vbo=depth=lightTarget=surface=localRoads=roadCentre=origin=null
 foliageFirst=triangles=count=0;position=[];trunks.clear()
 walk=false
}
// Leave the shared credits dialog usable from both views.
function showCity(active){
 pane.hidden=!active
 for(const el of document.querySelectorAll('#map,.panel,#tools,#status,#searchNote,#measureNote,#credit'))el.inert=active
}
function fallback(error){
 // Async road uploads and district changes run outside enter()'s try block.
 // Release their partial resources as well, keeping 2D navigation responsive.
 if(on&&origin){
   leave()
   // A failed district upload may still have the previous tile origin.
   savedView.centre=focus.slice(0,2)
 }
 else{on=false;showCity(false);pane.dataset.ready='idle';release()}
 $('viewError').textContent='3D görünüş açıla bilmədi. Plan işləyir. WebGL 2 dəstəyini və boş yaddaşı yoxla.'
 console.error(error)
}
function leave(){
 if(!on)return
 // Retain only camera coordinates, never the GPU objects or generated mesh.
 footMarker=walk?[focus[0],focus[1],yaw]:null
 savedView={chosen,destination,x:focus[0],y:focus[1],walk,yaw,pitch,distance,rise,lastWalk,centre:origin.slice(0,2)}
 on=false;serial++;showCity(false);pane.dataset.ready='idle';resetInput()
 clearTimeout(sprayTimer);cancelAnimationFrame(frameId);frameId=0;release()
 if(focus.length){X=focus[0];Y=focus[1]}
 resize();renderList()
 const open=$('show3d')
 const target=$('inside').hidden?$('fold'):open.disabled||unavailable?map:open
 target.focus()
}
async function enter(){
 if(on||loading||unavailable||!streets)return
 loading=true;const rev=++serial
 $('show3d').disabled=true
 try{
   if(!levels)await unpack()
   if(rev!==serial||unavailable)return
   if(!gl||!scene)init()
   if(gl.isContextLost())return
   $('viewError').textContent=''
   on=true;showCity(true);prev=performance.now()
   pane.dataset.ready='loading'
   const resume=savedView
   savedView=null
   if(resume&&resume.chosen===chosen&&resume.x===X&&resume.y===Y){
     destination=resume.destination
     focus=[X,Y];walk=resume.walk;yaw=resume.yaw;pitch=resume.pitch
     distance=resume.distance;rise=resume.rise;lastWalk=resume.lastWalk
     generate(...resume.centre)
     if(walk&&blocked(...focus))locate(chosen)
     else{status();request()}
   }else if(X===chosen[1]&&Y===chosen[2])locate(chosen)
   else locate(['Xəritənin mərkəzi',cameraX(X),cameraY(Y)])
   cv.focus()
 }catch(e){
    fallback(e)
 }finally{loading=false;$('show3d').disabled=unavailable}
}
$('show3d').onclick=enter;$('leave3d').onclick=leave;$('foot').onclick=walking
function go(i){
 try{chosen=sites[i];$('q').value='';locate(chosen);cv.focus()}catch(e){fallback(e)}
}
for(const [i,p] of sites.entries()){
 const b=document.createElement('button');b.textContent=String(i+1);b.title=p[0];b.setAttribute('aria-label',p[0]);b.onclick=()=>go(i)
 $('site3d').append(b)
}
// Keep the movement thumb and camera drag independent, including cancellation.
const stick=$('stick'),thumb=stick.firstElementChild
let moving=null,forward=0,strafe=0
function stopStick(){
 moving=null;forward=strafe=0;thumb.style.transform=''
}
function resetInput(){
 keys.clear();shifts.clear();finger=null;stopStick()
}
function steer(e){
 if(e.pointerId!==moving)return
 const rect=stick.getBoundingClientRect()
 const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
 const length=hypot(x,y),scale=clamp((length-5)/25,0,1)/max(1,length)
 if(!keys.size&&!forward&&!strafe)prev=performance.now()
 strafe=x*scale;forward=-y*scale
 thumb.style.transform='translate('+strafe*28+'px,'+(-forward*28)+'px)'
 request()
}
stick.onpointerdown=e=>{
 if(moving!==null||!on||!walk)return
 moving=e.pointerId;stick.setPointerCapture(moving);steer(e)
}
stick.onpointermove=steer
stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
 if(e.pointerId===moving)stopStick()
}
cv.onpointerdown=e=>{
 if(finger)return
 cv.setPointerCapture(e.pointerId);finger={id:e.pointerId,x:e.clientX,y:e.clientY};cv.focus()
}
cv.onpointermove=e=>{
 if(e.pointerId!==finger?.id)return
 const dx=e.clientX-finger.x,dy=e.clientY-finger.y
 finger.x=e.clientX;finger.y=e.clientY
 yaw+=(walk?1:-1)*dx*.006
 pitch=clamp(pitch-dy*.005,walk?-1.38:-1.52,walk?1.34:-.22);request()
}
cv.onlostpointercapture=cv.onpointercancel=cv.onpointerup=e=>{
 if(e.pointerId===finger?.id)finger=null
}
cv.onwheel=e=>{e.preventDefault();if(!walk){distance=clamp(distance*Math.exp(clamp(e.deltaY,-200,200)*.0025),30,670);request()}}
window.addEventListener('keydown',e=>{
 if(!on||$('more').open||(embedded&&e.code==='F10'))return
 e.stopImmediatePropagation()
 if(e.metaKey||e.ctrlKey||e.altKey||e.key==='Tab')return
 if(e.target.tagName==='BUTTON'&&['Enter',' '].includes(e.key))return
 e.preventDefault()
 if(!e.repeat){
   if(e.code==='Escape'||e.code==='KeyM'){leave();return}
   if(e.code==='KeyF'){walking();return}
   if(/^[1-5]$/.test(e.key)){go(+e.key-1);return}
 }
 // A held modifier changes speed without scheduling idle frames.
 // Ignore repeats after blur, mode switches and dialog resets.
 if(e.repeat)return
 if(e.code==='ShiftLeft'||e.code==='ShiftRight'){shifts.add(e.code);return}
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
   if(!keys.size)prev=performance.now()
   keys.add(e.code);request()
 }
},true)
window.addEventListener('keyup',e=>{keys.delete(e.code);shifts.delete(e.code)})
window.addEventListener('blur',resetInput)
$('more').addEventListener('toggle',()=>{resetInput();request()})
reduced.addEventListener('change',request)
window.addEventListener('resize',()=>{panelBounds=null;resetInput();request()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput();else request()})
cv.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 unavailable=true
 if(on)leave();else release()
 pane.dataset.ready='lost'
 $('show3d').disabled=true
 $('viewError').textContent='3D yaddaşı ayrıldı. Bərpa vaxtı xəritədən istifadə edə bilərsən.'
})
cv.addEventListener('webglcontextrestored',()=>{
 unavailable=false
 pane.dataset.ready='idle'
 $('viewError').textContent=''
 $('show3d').disabled=loading
})
return {enter,leave,blocked,land,street,state:()=>({on,walk,triangles,position,focus:focus.slice(),yaw,pitch,distance,glError:gl?.getError()})}
})()
