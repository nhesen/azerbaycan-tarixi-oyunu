// Original schematic architecture in the Atlas metre grid (east, south, up).
// Plans: © OpenStreetMap contributors, ODbL 1.0, see Atlas/ODbL.md.
// Survey footprints 299418016, 1311487140, 1311487144, 1311487146, 1311487151,
// 299450764–765, 152190848, 357033239 and 615735310. Ornament and roofs are illustrative.
// Tower dimensions: https://www.icherisheher.gov.az/en/activity/historical-reference
// Palace: https://icherisheher.gov.az/en/monuments/show/sirvansahlar-sarayi-kompleksi
// Stadium: https://azerbaijan.travel/baku-olympic-stadium
// Test centroids only. Keep original polygons for walking collisions.
function bakuLandmarkFootprint(x,y) {
  const near=(a,b,r)=> (x-a)**2+(y-b)**2<=r*r
  if (x < -865 && y > 550)
    return near(-949.08,634.95,2)||near(-922.84,654.65,2)||near(-919.38,652.75,2)
  if (x > -420 || x < -828 || y < 382 || y > 463) return false
  return near(-447,428,4) || near(-768,424,3) || near(-783,394,4.5) ||
    near(-806,436,2) || near(-820,422,2) || near(-761.7,458.1,1)
}
// Courtyard details use the same coordinates for their mesh and collision.
// Ordinary structures are still blocked by their original OSM polygons.
const bakuPalacePlan={
  gate:{first:-781.15,back:-777,mid:415.66,half:1.74,run:.38,rise:.17,count:7},
  walls:[
    [-811.5,443.5,-824.9,443.25,2.68],
    [-824.9,443.25,-828.55,437.07,2.68],
    [-800.74,442.09,-788.8,442.48,2.5],
    [-788.8,442.48,-780.6,466.08,2.53],
    [-780.6,466.08,-757.59,461.64,2.53],
    [-757.59,461.64,-735.05,449.47,2.39],
    [-735.05,449.47,-734.75,442,2.39],
    [-734.7,436,-734.28,430.62,2.39],
    [-734.28,430.62,-752.98,405.12,2.39]
  ],
  trees:[
    ...Array.from({length:4},(_,i)=>[-793.6,406.5+4.38*i,6.7+1.1*(i%2),1.12]),
    ...Array.from({length:3},(_,i)=>[-788.5+4.88*i,406.75,4.9+i,.89])
  ]
}
function bakuPalaceStep(x,y){
  const {first,back,mid,half,run,rise,count}=bakuPalacePlan.gate
  if(x<first||x>back||Math.abs(y-mid)>half)return 0
  return Math.min(count,1+Math.floor((x-first)/run))*rise
}
const maidenGate={angle:.297+7*Math.PI/12,first:8.42,run:.41,count:4,width:2.64,depth:.44}
// Use the actual ten facets of the spur at grade. The original OSM
// footprint is still checked independently by City3D.blocked.
function maidenArm(z,r){
  const x=-448.95,y=427.84,a=.297,c=Math.cos(a),s=Math.sin(a)
  const q=(u,v)=>[x+u*c-v*s,y+u*s+v*c,z]
  const len=18.86-.035*z,k=1.58-.017*z+r
  const nose=Array.from({length:11},(_,i)=>{
    const t=(i-5)*Math.PI/10
    return q(len-k+k*Math.cos(t),k*Math.sin(t))
  })
  return [q(6.1,-3.35-r),...nose,q(6.1,3.35+r)]
}
const maidenBase=maidenArm(0,0)
function maidenSpurBlocked(x,y){
  let inside=false
  for(let i=0,j=maidenBase.length-1;i<maidenBase.length;j=i++){
    const [a,b]=maidenBase[j],[c,d]=maidenBase[i]
    const u=c-a,v=d-b
    const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)))
    if((x-a-t*u)**2+(y-b-t*v)**2<.33**2)return true
    if((b>y)!=(d>y)&&x<a+u*(y-b)/v)inside=!inside
  }
  return inside
}
function bakuLandmarkBlocked(x,y) {
  // The stadium is tagged leisure=stadium rather than building.
  // Follow the base of the stands. The pitch is accessible via a pin.
  if(x>0){
    const dx=x-6542.34,dy=y+6660.5
    if(Math.abs(dx)>142 || Math.abs(dy)>142) return false
    return dx*dx+dy*dy<141.6**2 &&
      ((.961*dx-.276*dy)/61.6)**2 + ((.276*dx+.961*dy)/88.6)**2>1
  }
  if(x>-460 && x<-430 && y>418 && y<439){
    const dx=x+448.95,dy=y-427.84
    // Round shaft, flank of the spur and four entry steps.
    const {angle,first,run,count,width,depth}=maidenGate
    const c=Math.cos(angle),s=Math.sin(angle)
    const forward=dx*c+dy*s,across=dy*c-dx*s
    const nearest=Math.max(first-depth/2,Math.min(first+(count-1)*run+depth/2,forward))
    const margin=Math.max(0,Math.abs(across)-width/2)
    return dx*dx+dy*dy<8.52**2 ||
      maidenSpurBlocked(x,y) ||
      (forward-nearest)**2+margin*margin<.33**2
  }
  if(x < -865 && y > 550){
    if(x < -970 || x > -876 || y < 602 || y > 703)return false
    const dx=x+928,dy=y-650
    const u=dx*.889746+dy*.456449,v=-dx*.456449+dy*.889746
    return (u+14.03)**2+(v-6.12)**2<15.63**2 ||
      (u+39)**2+(v+19.56)**2<6.16**2 ||
      (u>=-14 && u<=41.69 && v>=-24.5 && v<=33.02) ||
      (u>=-38.4 && u<=-12.8 && v>=-27.53 && v<=-16.62) ||
      (u>=-19.18 && u<=-7.82 && (Math.abs(v+15)<=6.08||Math.abs(v-27.12)<=6.08))
  }
  if(x < -831 || x > -732 || y < 380 || y > 468)return false
  for(const [a,b,c,d] of bakuPalacePlan.walls) {
    const u=c-a,v=d-b
    const t=Math.min(1,Math.max(0,((x-a)*u+(y-b)*v)/(u*u+v*v)))
    if((x-a-t*u)**2+(y-b-t*v)**2<.79**2)return true
  }
  if((x+785)**2+(y-415.28)**2<2.78**2)return true
  for(const [a,b,,r] of bakuPalacePlan.trees)if((x-a)**2+(y-b)**2<(r*.84+.12)**2)return true
  const {first,mid,half}=bakuPalacePlan.gate
  const lateral=Math.abs(y-mid)
  // Side curbs stop lateral entry onto a high tread. Leave a clear exit downhill.
  if(x>=first-.33&&x<-776.99&&lateral>=half-.33&&lateral<half+.61)return true
  // The square roof of the residence and rectangle of the mosque overhang
  // small recesses in the plan, the west entrance extends beyond the wall.
  return (x>=-779.24 && x<-776 && lateral<=4.13 && lateral>=half-.33) ||
    (x>=-777.63 && x<-776 && lateral<half) ||
    (x>=-811.6 && x< -800.55 && y>=429.56 && y<=442.87) ||
    (x+801.76)**2+(y-430.75)**2<2.04**2 ||
    (x>=-777.3 && x<=-752.7 && y>=404.7 && y<=427.2) ||
    (x+782.12)**2+(y-396.69)**2<6.93**2
}
function bakuLandmarks(tri,visible=()=>true) {
  const {sin,cos,PI}=Math, tau=2*PI
  const stone=0xc9af8b, edge=0xe3cda8, bronze=0x9a7541, shade=0x90745a, glass=0x443e37
  const quad=(a,b,c,d,m)=>{tri(a,b,c,m);tri(a,c,d,m)}
  const point=(x,y,z,r,a)=>[x+r*cos(a),y+r*sin(a),z]
  const shift=(p,z)=>[p[0],p[1],z]
  const centre=(p,q)=>p.map((v,i)=>(v+q[i])*.5)
  function strip(a,b,m) {
    for(let i=0;i<a.length;++i) {
      const j=(i+1)%a.length
      quad(a[i],a[j],b[j],b[i],typeof m==='function'?m(i):m)
    }
  }
  function fan(p,c,m) {
    for(let i=0;i<p.length;++i) tri(p[i],p[(i+1)%p.length],c,m)
  }
  function circle(x,y,z,r,n,ang=0) {
    return Array.from({length:n},(_,i)=>point(x,y,z,r,ang+i*tau/n))
  }
  // [z, radius, material of band arriving here]. Finish with radius 0 for a cap.
  function profile(x,y,n,a,rows) {
    let prev
    for(const [z,r,m] of rows) {
      if(!r){fan(prev,[x,y,z],m);return}
      const next=circle(x,y,z,r,n,a)
      if(prev)strip(prev,next,m)
      prev=next
    }
  }
  // Box centred on the local horizontal axes, supporting rotated buildings.
  function box(x,y,w,d,z,h,m,roof=m,a=0) {
    const u=cos(a),v=sin(a)
    const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      [x+i*w*u/2-j*d*v/2,y+i*w*v/2+j*d*u/2,z])
    const q=p.map(r=>shift(r,z+h))
    strip(p,q,m)
    quad(...q,roof)
  }
  // Flat lancet arch, inset by overlapping a smaller silhouette.
  function lancet(x,y,z,w,h,a,m) {
    const u=cos(a)*w/2,v=sin(a)*w/2
    function p(i,j){return [x+i*u,y+i*v,z+j*h]}
    const l=p(-1,.66),r=p(1,.66),a1=p(-.81,.84),a2=p(.81,.84)
    quad(p(-1,0),p(1,0),r,l,m)
    quad(l,r,a2,a1,m)
    tri(a1,a2,p(0,1),m)
  }
  // Qız qalası: a narrowing shaft, rounded projecting spur and alternating courses.
  function maiden() {
    const x=-448.95,y=427.84,n=24,h=28,a=.297
    const shaft=(z,r)=>circle(x,y,z,r,n,a+PI/n)
    const arm=maidenArm
    // South and south-east slits: https://unesco.preslib.az/en/page/LJvq2RpiFE
    // The heights and splayed reveals are illustrative. Align each opening
    // to a pair of courses, so the sill and lintel seal the actual wall cut.
    const step=14.72/29,course=i=>12+i*step
    const slots=[
      // Panel number, low and high courses, offset along face, half-width.
      [1,26,29,.34,.18],[1,19,22,.34,.18],
      [1,15,16,.14,.095],[1,10,11,.17,.095],[1,5,6,.20,.095],
      [3,13,16,.22,.17],[3,6,9,.22,.17],[3,0,3,.22,.17]
    ]
    let prev=shaft(0,8.25),spur=arm(0,0)
    function layer(z,r,offset,col) {
      const next=shaft(z,r),fin=arm(z,offset)
      for(let i=0;i<n;i++){
        const j=(i+1)%n,p=prev[i],q=prev[j],u=next[i],v=next[j]
        const m=typeof col==='function'?col(i):col
        const slot=slots.find(([panel,lo,hi])=>panel===i&&p[2]>=course(lo)&&z<=course(hi))
        if(!slot){quad(p,q,v,u,m);continue}
        const [,lo,hi,along,w]=slot
        const angle=a+j*tau/n,c=cos(angle),s=sin(angle)
        function reveal(l,r,sign,d){
          const [X,Y,Z]=centre(l,r)
          const t=along+sign*(w+.13*d)
          return [X-s*t-c*d,Y+c*t-s*d,Z]
        }
        const left=reveal(p,q,-1,0),right=reveal(p,q,1,0)
        const upL=reveal(u,v,-1,0),upR=reveal(u,v,1,0)
        const backL=reveal(p,q,-1,.89),backR=reveal(p,q,1,.89)
        const endL=reveal(u,v,-1,.89),endR=reveal(u,v,1,.89)
        quad(p,left,upL,u,m)
        quad(right,q,v,upR,m)
        quad(left,backL,endL,upL,0x6a5842)
        quad(backR,right,upR,endR,0x574533)
        quad(backL,backR,endR,endL,0x1d1813)
        if(p[2]===course(lo))quad(left,right,backR,backL,0x948168)
        if(z===course(hi))quad(upL,endL,endR,upR,0x433526)
      }
      strip(spur,fin,col)
      prev=next;spur=fin
    }
    for(let k=1;k<=15;++k) layer(.8*k,8.25-.034*k,0,
      i=>[0xb49673,0xb99c79,0xb09472,0xb89b77,0xb69977][(i*7+k*11+i*k)%5])
    // Dark bevel over a broad sunlit course; stone ringwork ends below the parapet.
    for(let i=0;i<29;++i) {
      const r=7.75-i*.013
      layer(12+step*(i+.34),r-.125,-.12,0x82684f)
      layer(12+step*(i+1),r,.045,i%2?0xc2a37d:0xbfa17a)
    }
    layer(26.92,7.51,.11,0xe1caa6)
    layer(27.72,7.48,.09,0xb39773)
    layer(27.8,7.58,.18,shade)
    layer(h,7.58,.18,edge)
    fan(spur,point(x,y,h,12,a),0xc4ac89)
    const inner=shaft(h,6.93),base=shaft(27.08,6.93)
    strip(prev,inner,edge);strip(inner,base,shade);fan(base,[x,y,27.08],0xbda582)
    const {angle:door,first,run,count,width,depth}=maidenGate
    for(const [d,w,H,c] of [[8.26,2.4,3.85,shade],[8.29,1.68,3.21,0x44372a]]) {
      const [X,Y]=point(x,y,0,d,door)
      lancet(X,Y,.02,w,H,door+PI/2,c)
    }
    // Original dressed stone arch and recessed timber leaf. Keep every
    // threshold detail within the collision envelope of the four steps.
    const front=(s,d,z)=>[x+d*cos(door)-s*sin(door),y+d*sin(door)+s*cos(door),z]
    const ashlar=[0xb69872,0xd4b58e,0xc4a784,0xdbbb93]
    for(const sign of [-1,1]){
      for(let i=0;i<6;i++){
        const [X,Y]=front(sign*1.02,8.28,0)
        box(X,Y,.36,.28,.58+i*.296,.28,ashlar[i%4],edge,door+PI/2)
      }
      for(let i=0;i<7;i++){
        const jamb=(k,t)=>{
          const v=k*PI/14
          return front(sign*(.82+.42*t)*cos(v),8.43,2.35+(.92+.43*t)*sin(v))
        }
        quad(jamb(i,0),jamb(i+.96,0),jamb(i+.96,1),jamb(i,1),ashlar[i%4])
      }
      for(let i=0;i<5;i++){
        const s=sign*(.084+i*.163),[X,Y]=front(s,8.32,0)
        const top=2.31+.89*Math.sqrt(1-(s/.82)**2)
        box(X,Y,.148,.05,.61,top-.61,i%2?0x59402e:0x684a31,shade,door+PI/2)
      }
      for(const h of [1.,1.67,2.31]){
        const [X,Y]=front(sign*.42,8.365,0)
        box(X,Y,.73,.04,h,.07,0x302d25,bronze,door+PI/2)
      }
    }
    for(let i=0;i<count;++i) {
      const [X,Y]=point(x,y,0,first+i*run,door)
      box(X,Y,width,depth,0,.61-.15*i,shade,0xcab390,door+PI/2)
    }
  }
  function palace() {
    const dome=(x,y,z,r,h,n=12)=>{
      profile(x,y,n,PI/n,[[z,r],[z+h*.14,r,shade],[z+h*.2,r*1.035,edge],
        [z+h*.55,r*.93,0xc7b294],[z+h*.84,r*.6,0xd4bd9c],[z+h,0,0xdec7a6]])
    }
    const wing=(x,y,w,d,h,a=0)=>{
      box(x,y,w,d,0,h,stone,stone,a)
      box(x,y,w+.28,d+.28,h,.22,shade,shade,a)
      box(x,y,w+.52,d+.52,h+.22,.26,edge,0xc4ad8e,a)
    }
    // Interlocking wings follow the eastward steps of the residence.
    wing(-765,415.95,24,21.9,12.45)
    wing(-751.43,421.72,3.4,8.42,9.45)
    wing(-765.62,429.44,22.75,5.27,10.13)
    wing(-768.35,435.15,17.42,5.9,8.56)
    wing(-770.91,440.05,12.18,4.04,7.65)
    wing(-783.18,430.61,12.5,7.82,8.04)
    // West portal. Jambs and vault enclose a walkable recess, with a closed
    // door on the original west wall. Heights and stone detailing are artistic.
    const {first,back,mid,half,run,rise,count}=bakuPalacePlan.gate
    const front=-778.69,ledge=rise*count
    const border=0xdcc5a0,umber=0x76583c,slab=0xc3af91
    for(let i=0;i<count;i++){
      const start=first+i*run,stop=i===count-1?back:start+run
      box((start+stop)/2,mid,stop-start,half*2,0,(i+1)*rise,0x9a8264,slab)
    }
    for(const s of [-1,1]){
      const y=mid+s*(half+.14)
      for(let i=0;i<count;i++){
        const start=first+i*run,stop=i===count-1?front:start+run
        box((start+stop)/2,y,stop-start,.28,0,(i+1)*rise+.28,stone,border)
      }
      box((front-777)/2,mid+s*(3.8+half)/2,-777-front,3.8-half,0,13.5,stone)
      box(front-.04,mid+s*3.27,.13,.15,0,12.71,shade)
      box(front-.07,mid+s*3.16,.16,.1,0,12.63,border)
      box(front-.04,mid+s*2.22,.13,.12,ledge,10.57,shade)
      box(front-.12,mid+s*2.34,.19,.09,ledge,10.65,edge)
      box(front-.1,mid+s*(half+.1),.22,.2,ledge,7.62,border)
      box(front-.11,mid+s*2.77,.26,2.06,0,.61,shade,edge)
    }
    box(front-.05,mid,.15,6.64,12.63,.13,shade)
    box(front-.05,mid,.15,4.56,11.73,.12,shade)
    box(-777.83,mid,2.13,8.04,13.5,.35,edge)
    // Pointed vault, carved voussoirs and deep soffit.
    const arch=(x,s,i,r)=>{
      const a=i*PI/20
      return [x,mid+s*r*cos(a),8.81+r*(1.04*sin(a)+.42*(1-cos(a)))]
    }
    for(const s of [-1,1])for(let i=0;i<10;i++){
      const A=arch(front,s,i,half),B=arch(front,s,i+1,half)
      quad(A,B,arch(-777,s,i+1,half),arch(-777,s,i,half),i%2?slab:stone)
      quad(A,B,shift(B,13.5),shift(A,13.5),stone)
      quad(arch(front-.06,s,i,half),arch(front-.06,s,i+1,half),
        arch(front-.06,s,i+1,half+.25),arch(front-.06,s,i,half+.25),i%2?border:edge)
    }
    // Walnut double doors with metal studs, a recessed lintel and a grille.
    box(-777.04,mid,.09,2.64,ledge,4.34,edge)
    box(-777.11,mid,.1,2.25,ledge,4.06,shade)
    box(-777.18,mid,.08,1.95,ledge,3.72,0x36261b)
    for(const s of [-1,1]){
      const y=mid+s*.471
      for(let i=-2;i<=2;i++)
        box(-777.23,y+i*.18,.04,.17,ledge,3.66,i%2?0x654328:0x714c31)
      for(const z of [1.51,2.3,3.87,4.58]){
        box(-777.26,y,.04,.88,z,.081,0x32261d)
        for(const u of [-.32,0,.32])box(-777.29,y+u,.04,.046,z+.017,.046,bronze)
      }
      box(-777.29,mid+s*.185,.07,.096,2.65,.31,bronze)
    }
    function grille(y,z,w,h){
      box(-777.05,y,.12,w+.26,z-.13,h+.26,edge)
      box(-777.13,y,.07,w,z,h,0x393125)
      for(let i=1;i<7;i++)box(-777.18,y-w/2+w*i/7,.04,.04,z,h,umber)
      for(let i=1;i<13;i++)box(-777.18,y,.04,w,z+h*i/13,.043,slab)
    }
    grille(mid,6.49,.8,1.58)
    for(const y of [407.04,409.76,421.57,424.52]){
      for(const z of [1.05,6.62])grille(y,z,1.03,2.56)
      box(-777.18,y,.38,1.65,6.21,.23,edge)
    }
    for(let j=0;j<6;++j)for(const z of [2.2,7.7])
      lancet(-752.9,407.18+j*3.49,z,1.42,3.23,PI/2,glass)
    for(let j=0;j<6;++j)for(const z of [2,7.8])lancet(-775+j*3.98,404.9,z,1.48,3.15,0,glass)
    for(let j=0;j<4;++j)lancet(-775.3+j*2.92,442.16,2,1.36,3.08,0,glass)
    for(const y of [411.27,421.37])dome(-765.5,y,12.93,4.18,2.95,8)
    dome(-765,431.9,10.6,3.2,2.35,8)
    // Windows along the stepped south elevation.
    for(const [X,Y,count,H] of [[-787.9,434.59,4,2],[-758.14,432.19,2,3],[-751.4,425.99,1,4.7]]) {
      for(let i=0;i<count;++i)lancet(X+i*2.72,Y,H,1.23,3.24,0,glass)
    }
    for (let j=0;j<3;++j) {
      lancet(-789.52,428.31+j*2.22,2.24,1.12,3.21,PI/2,glass)
      lancet(-787.1+j*3.86,426.66,2.38,1.41,3.19,0,glass)
    }
    // Palace courtyard fountain at OSM 299450759 and cypresses in the green strip.
    // Low octagonal basin and four planted corners inside the existing footprint.
    profile(-785,415.28,8,PI/8,[[0,2.14],[.28,2.14,shade],[.32,2.2,edge],
      [.42,2.2,stone],[.42,1.91,border],[.33,1.91,shade],[.33,0,0x518f88]])
    for(let i=0;i<4;i++){
      const q=PI/4+i*PI/2
      for(let j=-3;j<=3;j++){
        const [x,y]=point(-785,415.28,0,2.31,q+j*.112)
        const h=.39+.13*sin(i*3.55+j*7)
        profile(x,y,6,q,[[0,.16],[h*.74,.23,0x40542c],[h,0,0x789044]])
        if(j%2===0)profile(x,y,5,0,[[h-.08,.062],[h+.032,0,0xb74633]])
      }
    }
    // Separate local seed keeps cypresses stable when the street grid is rebuilt.
    // The trunk widens into buttresses, then leans gently towards the crown.
    const cypress=(x,y,h,r)=>{
      let seed=Math.round(x*100)*2147483^Math.round(y*100)*16807
      const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      const az=tau*rnd(),lean=r*(.06+.12*rnd()),wood=0x694a38
      const bottom=1.18+.32*rnd(),girth=r*(.86+.1*rnd())
      const at=(z,w,q)=>point(x+lean*cos(az)*(z/h)**2,y+lean*sin(az)*(z/h)**2,z,w,q)
      const radius=t=>girth*(1-.77*t*t)*Math.min(1,.59+3*t)
      const ring=(z,w,flare)=>Array.from({length:12},(_,i)=>
        at(z,w*(1+(i%2?-.25:1)*flare),az+i*tau/12+.05*sin(i*6.9)))
      let prev=ring(0,.18,.8)
      for(const [z,w,f] of [[.14,.16,.55],[.48,.143,.19],[bottom,.122,.11],[h*.92,.026,.06]]){
        const next=ring(z,w,f)
        strip(prev,next,wood)
        prev=next
      }
      // The deep interior is opaque. Outer foliage consists of rising sprays
      // attached to individual boughs. Their UVs run from stem to tip.
      const core=level=>{
        const t=level/10,z=bottom+.33+(h-bottom-.33)*t
        return Array.from({length:10},(_,j)=>at(z+.09*rnd(),radius(t)*(level===0?.19:.34+.17*rnd()),az+j*tau/10+level*.14))
      }
      prev=core(0)
      fan(prev,at(bottom+.1,0,az),0x263c26)
      for(let i=1;i<10;i++){
        const next=core(i)
        strip(prev,next,0x365133)
        prev=next
      }
      fan(prev,at(h,0,az),0x476635)
      const colors=[0x3b592f,0x3e6033,0x4b6b35,0x34522e,0x3c582c]
      const lower=[[0,0],[1,0],[1,1]],upper=[[0,0],[1,1],[0,1]]
      for(let i=0;i<64;i++){
        const t=(i+.85*rnd())/64,q=az+2.39996*i+.48*rnd()
        const z=bottom+(h-bottom)*.9*t,w=radius(t)*(.82+.17*rnd())
        const rise=.29+.23*rnd(),base=at(z-rise,0,q),fork=at(z+.08,w*.62,q)
        // Crossed tapered limbs remain visible through gaps from below.
        for(const angle of [q+PI/2,q]){
          const p=(v,f)=>point(v[0],v[1],v[2],f,angle)
          quad(p(base,-.029),p(base,.029),p(fork,.011),p(fork,-.011),wood)
        }
        // A dense, tapered tuft at each fork links the trunk to the
        // cutout sprays. Its solid interior casts shade without turning
        // the rectangular leaf cards into solid planes in the depth map.
        const lift=(.47+.09*sin(3*q))*(1-.32*t)
        const tip=at(Math.min(h,z+lift),w*(.88+.04*cos(2*q)),q+.05*sin(i))
        const wing=s=>at(z+.13+lift*.17,w*.75,q+s*(.17+.05*cos(i)))
        const left=wing(-1),right=wing(1)
        const green=colors[i%colors.length]
        tri(fork,left,tip,green)
        tri(fork,tip,right,green)
        tri(left,right,tip,green)
        tri(fork,right,left,green)
        for(let k=0;k<8;k++){
          const side=(k-3.5)*.106+.09*rnd(),spread=q+side
          const tipZ=Math.min(h,z+(.52+.51*rnd())*(1-.35*t)+.16*cos(side*6))
          const end=at(tipZ,w*(.77+.24*rnd()),spread)
          const start=at(z+.05+.16*rnd(),w*(.49+.23*rnd()),q+.54*side)
          const angle=spread+PI/2+(rnd()-.5)*1.94,half=(.14+.103*rnd())*(1-.48*t*t)
          const edge=(p,f)=>point(p[0],p[1],p[2],half*f,angle)
          const a=edge(start,-.77),b=edge(start,.77),c=edge(end,1),d=edge(end,-1)
          const color=colors[Math.floor(rnd()*colors.length)]
          tri(a,b,c,color,false,true,lower)
          tri(a,c,d,color,false,true,upper)
        }
      }
    }
    for(const spec of bakuPalacePlan.trees)cypress(...spec)
    // Divanxana's U arcade and octagonal pavilion.
    for(const [x,y,w,d,k] of [[-783.5,383.88,25.1,3.05,0],[-794.54,395.08,3.1,19.45,1],[-772.55,395.08,3.1,19.45,-1]]){
      box(x,y,w,d,0,4.84,0xc2a784)
      box(x,y,w+.33,d+.33,4.84,.26,edge,0xceba9f)
      for(let i=-2;i<=2;++i) {
        const X=x+(k?k*1.59:i*4.17),Y=y+(k?i*3.72:1.59)
        lancet(X,Y,.12,3.05,4.23,k?PI/2:0,0x715b46)
      }
    }
    const px=-782.12,py=396.69
    profile(px,py,8,PI/8,[[0,6.5],[.85,6.5,shade],[1.09,6.67,edge],[1.09,0,stone]])
    profile(px,py,8,PI/8,[[1.09,4],[7.4,4,0xb39a78],[7.4,0,stone]])
    profile(px,py,8,PI/8,[[6.26,6.52],[6.88,6.52,stone],[7.12,6.76,edge],[7.38,6.76,shade],[7.38,0,stone]])
    const corners=circle(px,py,1.09,6,8,PI/8)
    for(let i=0;i<8;++i){
      const [x,y]=corners[i]
      profile(x,y,6,0,[[1.09,.54],[1.56,.54,shade],[1.76,.37,edge],[5.51,.37,stone],[6.26,.72,edge]])
      const [X,Y]=point(px,py,0,3.74,i*PI/4)
      lancet(X,Y,1.09,1.75,3.8,i*PI/4+PI/2,glass)
      const a=corners[i],b=corners[(i+1)%8],c=centre(a,b)
      for(const p of [a,b]) {
        const d=centre(p,c)
        quad(shift(p,4.82),shift(d,5.61),shift(d,6.35),shift(p,6.35),stone)
        tri(shift(d,5.61),shift(c,6.35),shift(d,6.35),stone)
      }
    }
    dome(px,py,7.38,4.25,4.04,8)
    wing(-820.63,421.97,13.61,10.12,7.7,-.195)
    dome(-820.76,422,8.18,4.44,3.47,12)
    wing(-806.1,436.22,10.45,12.7,8.1)
    dome(-806.48,437.9,8.58,4.02,3.78)
    dome(-808.7,432.03,8.58,1.76,1.81,8)
    for(let j=0;j<3;++j) {
      lancet(-811.4,432+j*3.67,2.8,1.11,2.74,PI/2,glass)
      lancet(-800.79,431.56+j*3.99,2.3,1.19,2.88,PI/2,glass)
      lancet(-809.24+j*3.1,442.67,2.55,1.39,3.15,0,glass)
      const t=-4.1+4.1*j
      lancet(-820.63+t*cos(-.195)-5.11*sin(-.195),421.97+t*sin(-.195)+5.11*cos(-.195),2.22,1.57,3.42,-.195,glass)
    }
    // Retain the pedestrian openings between segments of city wall 299450006.
    const wall=(x,y,X,Y,H)=>{
      const d=Math.hypot(X-x,Y-y),a=Math.atan2(Y-y,X-x)
      box((x+X)/2,(Y+y)/2,d+.25,.86,0,H,0xb59c78,shade,a)
      box((x+X)/2,(Y+y)/2,d+.28,1.05,H,.19,edge,edge,a)
      for(let j=1;j<d;j+=2.32)box(x+j*cos(a),y+j*sin(a),1.07,.81,H+.19,.59,stone,edge,a)
    }
    for(const spec of bakuPalacePlan.walls)wall(...spec)
    // Minaret with a projecting balcony and pointed cap.
    profile(-801.76,430.75,12,0,[[0,1.76],[14.7,1.55,stone],[14.98,1.63,shade],
      [15.54,1.78,edge],[15.91,2.15,shade],[16.23,2.39,edge],[16.44,2.39,shade],
      [16.44,1.19,stone],[20.82,1.17,stone],[21.05,1.28,edge],[22.76,0,0x93846d]])
    for(let i=0;i<12;++i){
      const [x,y]=point(-801.76,430.75,0,2.26,i*PI/6)
      box(x,y,.13,.13,16.44,.92,bronze)
    }
    profile(-801.76,430.75,12,0,[[17.27,2.3],[17.39,2.3,bronze]])
    profile(-761.69,458.14,8,0,[[0,2.39],[6.94,2.39,stone],[7.21,2.62,edge],
      [7.47,2.62,shade],[11.4,0,0xb89f80]])
  }
  function stadium() {
    const x=6542.34,y=-6660.5,a=-.279,n=64
    const local=(u,v,z)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z]
    const oval=(w,d,z,phase=0)=>Array.from({length:n},(_,i)=>{
      const t=tau*i/n+phase
      return local(w*cos(t),d*sin(t),typeof z==='function'?z(t):z)
    })
    // Keep the street-level glazing and its pedestrian boundary independent
    // of the flared upper shell.
    const bottom=oval(141,141,0)
    let prev=oval(141,141,8)
    strip(bottom,prev,i=>i%4?0x64757d:0x263b43)
    // Closed glazed bays sit on the chord of each panel. Keep every
    // ground-level support inside the existing pedestrian exclusion circle.
    const chord=141*cos(PI/n)
    for(let i=0;i<n;i++){
      const angle=tau*(i+.5)/n
      const at=(r,u,z)=>local(r*cos(angle)-u*sin(angle),r*sin(angle)+u*cos(angle),z)
      const slab=(r,u,w,d,z,h,col)=>{
        const [X,Y]=at(r,u,z)
        box(X,Y,d,w,z,h,col,col,a+angle)
      }
      const gate=i%4===0
      const face=(u,v,z,h,m,glazed=true)=>{
        const r=chord+.045
        const A=at(r,u,z),B=at(r,v,z),C=at(r,v,h),D=at(r,u,h)
        tri(A,B,C,m,false,glazed,[[0,0],[1,0],[1,1]])
        tri(A,C,D,m,false,glazed,[[0,0],[1,1],[0,1]])
      }
      for(let j=-4;j<4;j++){
        const u=j*1.6
        const left=u+.06,right=u+1.54
        if(gate){
          // The safety stripe replaces glass rather than sharing its depth.
          face(left,right,.12,1.22,0x274553)
          face(left,right,1.22,1.37,0xeac178,false)
          face(left,right,1.37,3.05,0x274553)
        }else face(left,right,.12,3.05,0x415d6a)
        face(left,right,3.23,5.9,j%2?0x698b98:0x597987)
      }
      for(const side of [-1,1])slab(chord,side*6.57,.54,.54,0,7.98,0xcbd4d3)
      slab(chord+.1,0,13,.28,3.04,.21,0xb1bfc2)
      if(gate){
        slab(chord+1.57,0,13.75,3.6,4.08,.42,0x354954)
        quad(at(chord-.23,-6.875,4.08),at(chord-.23,6.875,4.08),
             at(chord+3.37,6.875,4.08),at(chord+3.37,-6.875,4.08),0x354954)
        slab(chord+3.42,0,13.75,.1,4.10,.38,0xffc65c)
        for(const side of [-1,1]){
          const u=side*6.62
          quad(at(chord,u,6.25),at(chord,u,6.45),at(chord+3.2,u,4.52),at(chord+3.2,u,4.44),0xf1efe5)
        }
      }
    }
    // Baku Drive 6a50df41, buildings/olympic-stadium/shape.py, metres.
    // The Atlas mesh groups pairs of membrane rows into five coarse bands.
    const ring=(r,z,phase=0)=>oval(r,r,z,phase)
    const skin=z=>145.47+(150.6-145.47)*(z-13.95)/(51.5-13.95)
    const foot=ring(145.47,13.95)
    strip(prev,foot,i=>i%4?0x405462:0x758991)
    prev=foot
    for(let k=1;k<=5;++k){
      const phase=k*PI/n
      const z=13.95+(51.5-13.95)*k/5
      const h=k===5?z:z-.38
      const next=ring(skin(h),h,phase)
      for(let i=0;i<n;++i){
        const j=(i+1)%n,b=prev[i],c=prev[j],d=next[j],e=next[i]
        const p=centre(centre(b,c),centre(d,e)),q=a+phase+tau*(i+.25)/n
        p[0]+=1.23*cos(q);p[1]+=1.23*sin(q)
        tri(b,c,p,0xb1c6ce,true);tri(c,d,p,0xc8d8dc,true)
        tri(d,e,p,0xe0e8e7,true);tri(e,b,p,0xd1dee0,true)
      }
      prev=next
      if(k<5){
        prev=ring(skin(z),z,phase)
        strip(next,prev,0x596c76)
      }
    }
    // Circular opening over the oval bowl. Keep all rib ends on one azimuth.
    const phase=5*PI/n
    const outer=ring(143.4,51.75,phase),inner=ring(102.6,60.2,phase)
    const lip=ring(98.5,60.4,phase)
    strip(prev,outer,0xb8c7ce)
    strip(outer,inner,i=>i%2?0xd9e2e5:0xe3eaeb)
    strip(inner,lip,0xf4f5ef)
    strip(lip,ring(98.5,57.4,phase),0x788b96)
    // Bowl, an athletics track, infield grass and pitch.
    let rim=ring(130,49,phase)
    strip(prev,rim,0x99a9ae)
    // Reindex the same circle to meet the unrotated rows within half a bay.
    rim=ring(130,49,PI/n)
    for(const [w,d,z,m] of [[130,130,46,0x67727b],[108,118,28,0x87afbd],
      [100,112,28,0xb5c0c3],[100,112,24,0x324956],[80,100,10,0x508c9f],
      [77,97,10,0x93a7af],[62,89,1,0x6097ae],[62,89,.15,0x60767d]]){
      const next=oval(w,d,z)
      strip(rim,next,m);rim=next
    }
    const grass=oval(52,82,.15)
    strip(rim,grass,0xad6758)
    fan(grass,[x,y,.15],0x609562)
    function field(u,v,w,h,z,m) {
      quad(local(u-w/2,v-h/2,z),local(u+w/2,v-h/2,z),
        local(u+w/2,v+h/2,z),local(u-w/2,v+h/2,z),m)
    }
    // Grass apron around the white playing lines (OSM way 615735310).
    quad(local(-35.17,-54.50,.175),local(38.68,-54.49,.175),
         local(38.96,56.78,.175),local(-34.89,56.77,.175),0x487548)
    for(let i=0;i<14;++i)field(2.14,-48.75+7.5*i,68,7.5,.2,i%2?0x649e64:0x72aa6c)
    const chalk=0xe6efde
    for(const s of [-1,1]){
      field(2.14+s*34,0,.46,105,.24,chalk)
      field(2.14,s*52.5,68,.46,.24,chalk)
      field(2.14,s*36,40.32,.46,.24,chalk)
      for(const side of [-1,1])field(2.14+side*20.16,s*44.25,.46,16.5,.24,chalk)
    }
    field(2.14,0,68,.46,.24,chalk)
    const spot=local(2.14,0,.26)
    profile(spot[0],spot[1],24,a,[[.26,9],[.26,9.41,chalk]])
  }
  // Philharmonic. The main auditorium faces west; the two belvederes stand
  // above the flanking wings. Architecture above the OSM plan is an interpretation.
  function philharmonic() {
    // Original interpretation of the ochre rotunda, garden gallery and paired towers.
    // Dimensions above the mapped plan, including the ornament, are illustrative.
    const a=.474,C=cos(a),S=sin(a)
    const amber=0xedb85b,cream=0xfff2d9,trim=0xc79553,pale=0xffdd98
    const slate=0x76684f,pane=0x263f47,wood=0x583323,gold=0xe6b565
    const at=(u,v,z=0)=>[-928+C*u-S*v,650+S*u+C*v,z]
    function block(u,v,w,d,z,h,m,roof=m) {
      const [x,y]=at(u,v)
      box(x,y,w,d,z,h,m,roof,a)
    }
    function hall(u,v,w,d,h){
      block(u,v,w+.21,d+.21,0,1.42,0xb4946d)
      block(u,v,w,d,1.42,h-1.42,amber)
      block(u,v,w+.3,d+.3,5.48,.42,pale)
      block(u,v,w+.67,d+.67,h,.46,trim)
      block(u,v,w+1.19,d+1.19,h+.46,.47,cream,slate)
    }
    // Tangent plane with q pointing out. Keep the sill, jambs and fanlight
    // in front of the wall even where a bay straddles two drum segments.
    function bay([x,y],q,z,w,h,detail=true){
      const e=cos(q),f=sin(q),r=w*.5,spring=z+h-r
      const p=(s,t,d=0)=>[x-s*f+d*e,y+s*e+d*f,t]
      function panel(l,b,u,t,d,m){quad(p(l,b,d),p(u,b,d),p(u,t,d),p(l,t,d),m)}
      panel(-r,z,r,spring,0,pane)
      const n=detail?12:6
      const arc=(j,size,d)=>p(size*cos(j*PI/n),spring+size*sin(j*PI/n),d)
      for(let j=0;j<n;j++){
        tri(p(0,spring),arc(j,r,0),arc(j+1,r,0),pane)
        quad(arc(j,r,.04),arc(j,r+.17,.04),arc(j+1,r+.17,.04),arc(j+1,r,.04),cream)
        if(detail&&j>0&&j%3===0)
          tri(p(0,spring,.025),arc(j-.13,r,.025),arc(j+.13,r,.025),gold)
      }
      for(const s of [-1,1]){
        panel(s*r,z,s*(r+.17),spring,.04,cream)
        panel(s*r*.33-.045,z,s*r*.33+.045,spring,.03,wood)
        if(detail){
          panel(s*r,z,s*(r-.11),spring,.03,wood)
          panel(s*r,z,s*(r-.11),z+.42,.04,trim)
        }
      }
      panel(-r,spring-.1,r,spring,.03,wood)
      panel(-r,z+(spring-z)*.54,r,z+(spring-z)*.54+.08,.04,wood)
      if(detail){
        panel(-r,z,r,z+.31,.03,wood)
        panel(-.14,z+h-.09,.14,z+h+.23,.08,cream)
        box(x,y,w+.58,.32,z-.16,.16,cream,cream,q+PI/2)
      }
    }
    // Rear hall and side wings.
    hall(13.8,4.25,54.7,56.46,11.85)
    hall(7,6.15,34.4,27.1,16.7)
    for(const side of [-1,1])for(let i=0;i<5;++i)
      bay(at(2+i*4.8,6.15+side*13.61),a+side*PI/2,13.21,2.15,3.02,false)
    for(let i=0;i<6;++i)bay(at(24.28,-5.15+4.54*i),a,13.21,2.15,3.02,false)
    for(let i=0;i<11;++i){
      const u=-10.5+i*4.86
      for(const s of [-1,1]){
        if(i===0&&s===1)continue // south tower projects beyond the hall
        const v=4.25+s*28.3
        bay(at(u,v),a+s*PI/2,6.19,3.24,5.2,false)
        bay(at(u,v),a+s*PI/2,1.62,2.68,3.58,false)
        block(u+2.23,v,.57,.53,1.45,10.44,cream)
      }
      bay(at(41.22,-20.65+4.96*i),a,2.03,3.28,8.26,false)
    }
    hall(-25.62,-22.07,24.6,9.8,6.34)
    for(let i=0;i<6;++i){
      const u=-35.64+4.04*i
      if(i>0&&i<5)bay(at(u,-17.11),a+PI/2,1.46,3.18,3.76)
      bay(at(u,-27.05),a-PI/2,1.46,3.18,3.76,false)
    }
    const [x,y]=at(-39,-19.56)
    profile(x,y,24,a,[[0,5.55],[1.41,5.55,trim],[1.52,5.8,cream],
      [6.21,5.8,amber],[6.57,6.04,trim],[7.16,6.05,cream],[7.32,6.22,bronze],
      [8.88,2.27,slate],[9.2,.54,bronze],[10.26,0,gold]])
    for(let i=0;i<12;++i){
      const q=a+tau*i/12
      bay(point(x,y,0,5.84,q),q,1.72,1.62,3.8)
      const [m,n]=point(x,y,0,5.73,q+PI/12)
      box(m,n,.45,.46,1.52,4.69,cream,cream,q+PI/12)
    }
    const [cx,cy]=at(-14.03,6.12)
    profile(cx,cy,36,a,[[0,15.12],[1.53,15.12,trim],[1.86,15.35,cream],
      [1.86,15.20,cream],[5.53,15.20,amber],[5.91,15.61,trim],[6.37,15.61,cream],
      [6.37,13.1,stone],[14.65,13.1,amber],[14.65,15.54,shade],[15.24,15.54,trim],
      [15.81,15.9,cream],[16.35,14.45,amber],[16.35,0,slate]])
    for(let i=-4;i<=4;++i){
      const v=a+PI+i*PI/9
      const [X,Y]=point(cx,cy,0,14.42,v)
      profile(X,Y,12,v,[[6.37,.67],[6.93,.67,cream],[7.18,.46,pale],[7.32,.55,cream],
        [7.47,.46,cream],[13.65,.42,cream],[13.78,.53,pale],[14.14,.65,cream],[14.65,.8,cream]])
      // The last two axes run directly into the side towers.
      if(Math.abs(i)<4)bay(point(cx,cy,0,15.26,v),v,2.06,2.47,3.13)
      if(i===4)break
      const q=v+PI/18
      bay(point(cx,cy,0,13.18,q),q,6.66,2.96,7.04)
      const [u,w]=point(cx,cy,0,14.76,q)
      box(u,w,.33,5.25,7.37,.19,cream,cream,q)
      for(let j=-4;j<=4;j++){
        const [m,n]=point(u,w,0,j*.5,q+PI/2)
        profile(m,n,5,q,[[6.37,.15],[6.63,.1,cream],[6.95,.16,cream],[7.37,.09,cream]])
      }
      for(let k=-2;k<=2;k++){
        const t=q+k*PI/90
        const [m,n]=point(cx,cy,0,15.55,t)
        box(m,n,.38,.5,15.04,.29,cream,cream,t)
      }
    }
    // Shallow metal roof with raised curved seams.
    const [dx,dy]=at(-7.3,6.12)
    const dome=[[19.79,12.14],[21.96,10.8,0x90744c],[23.8,7.68,0xb19161],
      [24.92,3.22,0xb69a64],[25.15,1.08,0xd6b87d]]
    profile(dx,dy,36,a,[[16.35,11.63],[18.91,11.63,pale],[19.32,12.14,trim],
      [19.79,12.14,cream],...dome.slice(1),[26.35,1.08,bronze],[26.68,1.33,cream],[28.15,0,gold]])
    for(let i=0;i<18;++i){
      const q=a+tau*i/18
      bay(point(dx,dy,0,11.71,q),q,17.72,1.08,.97,false)
      const rib=([z,r],s)=>point(dx,dy,z+.06,r+.04,q+s*.086/r)
      for(let j=1;j<dome.length;j++){
        const b=dome[j-1],c=dome[j]
        quad(rib(b,-1),rib(b,1),rib(c,1),rib(c,-1),gold)
      }
    }
    for(const v of [-15,27.12]){
      const u=-13.5
      const [X,Y]=at(u,v)
      hall(u,v,10.43,11.16,16.82)
      for(const z of [2,6.6,11.86])for(const offset of [-2.36,2.36])
        bay(at(u-5.32,v+offset),a+PI,z,2.71,z<4?3.17:4.36)
      for(const offset of [-4.63,0,4.63])block(u-5.23,v+offset,.48,.63,1.42,15.4,cream)
      block(u-5.31,v,.5,11.23,11.29,.27,cream)
      // The hall cornice hides the side walls up to 12.78 m.
      for(const offset of [-2.04,2.04])
        bay(at(u+offset,v+(v>0?5.65:-5.65)),a+(v>0?PI/2:-PI/2),13.06,2.64,3.18)
      block(u,v,6.65,6.65,17.75,3.71,amber)
      block(u,v,7.14,7.14,21.46,.43,cream)
      // Open belvedere: corner piers and four semicircular cut-outs.
      for(let i=0;i<4;i++){
        const q=a+i*PI/2
        const [m,n]=point(X,Y,0,3.34,q)
        bay([m,n],q,18.23,1.79,2.56,false)
        const [px,py]=point(X,Y,0,3.92,q+PI/4)
        box(px,py,1.16,1.16,21.89,4.45,cream,cream,a)
        const p=(s,h)=>[m-s*sin(q),n+s*cos(q),h]
        for(let j=0;j<14;j++){
          const t=j*PI/14,b=t+PI/14
          const arc=(v,r)=>p(r*cos(v),23.78+r*sin(v))
          quad(arc(t,2.22),arc(b,2.22),p(2.22*cos(b),26.34),p(2.22*cos(t),26.34),cream)
          quad(arc(t,2.06),arc(b,2.06),arc(b,2.22),arc(t,2.22),pale)
        }
      }
      block(u,v,7.27,7.27,26.34,.44,trim)
      block(u,v,7.7,7.7,26.78,.39,cream)
      profile(X,Y,4,a+PI/4,[[27.17,5.5],[28.56,3.64,slate],[29.28,1.54,bronze],[29.28,0,slate]])
      profile(X,Y,10,a,[[29.28,.73],[30.18,.34,bronze],[30.74,.49,gold],[32.2,0,gold]])
    }
  }
  // Conservative radii about the City3D markers, in metres.
  if(visible(0,20))maiden()
  if(visible(3,60))philharmonic()
  if(visible(1,60))palace()
  if(visible(2,155))stadium()
}
