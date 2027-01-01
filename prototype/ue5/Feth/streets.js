// Side lanes adapted from Baku Drive's OldCity and Roofs kits by orzazade
// and contributors (CC BY 4.0). The street plans and planting are original.
import * as T from 'three';

const FLOOR = .145;
const BAY = 2.6;
const STOREY = 3.35;
const HALF_PI = Math.PI / 2;

// Every string is one floor, one letter per opening, starting on the left.
// An inset arch is an actual passage between houses, not a painted doorway.
const parts = {
  d:'Carved', s:'Studded', a:'Arch', p:'Plain', b:'Bars', n:'Niche', t:'Tea',
  c:'Carpets', g:'Gifts', h:'Shutters', f:'Shebeke', e:'Bench', v:'Veranda',
  w:'Walnut', u:'Blue', i:'Iron', o:'Stone',
};
const lots = {
  tea:    ['atp','hvh'],
  rugs:   ['cg','ww'],
  bench:  ['esb','pup'],
  porch:  ['adas','avva','pppp'],
  narrow: ['sd','ii','hh'],
  inn:    ['bnnb','iiii'],
  gate:   ['-'],
  house:  ['snb','php'],
  glass:  ['ada','fwf'],
  bakery: ['eta','iwi'],
  arcade: ['nadn','haah'],
  rooms:  ['sb','wh','pp'],
  kiosk:  ['cga'],
  garden: ['nes','ahh'],
  tower:  ['ad','vv','ff'],
  hall:   ['aada','wffw','aaaa'],
};
const streets = [
  [
    'house tea gate rugs bench arcade narrow bakery glass',
    'narrow arcade tea gate inn rooms garden rugs glass',
  ],
  [
    'tea rooms inn bench gate kiosk porch narrow house',
    'garden narrow tea porch gate rooms bakery arcade bench',
  ],
  [
    'garden glass tower gate hall inn house arcade',
    'rooms hall glass garden arcade gate tower bench kiosk',
  ],
];
function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function painted(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'),size);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

// Eroded limestone for exposed returns, paving, and the upper terraces.
function masonry(low) {
  const random = seeded(3301);
  const map = painted(low ? 256 : 512, (c, size) => {
    c.scale(size/512,size/512);
    c.fillStyle = '#756658';
    c.fillRect(0,0,512,512);
    for (let y=0; y<14; y++) {
      let left = (y%2)*32;
      for (let i=1; i<=7; i++) {
        const right = i*512/7+(y%2)*32+(i<7 ? random()*26-13 : 0);
        const base = 75 + random()*16;
        for (const x of [left,left-512]) {
          c.fillStyle = 'hsl(34,22%,'+base+'%)';
          c.beginPath();
          c.roundRect(x+.5, y*512/14+.4, right-left-1, 512/14-1, 1+random()*2);
          c.fill();
          c.fillStyle = '#fff8dc84';
          c.fillRect(x+2,y*512/14+2,right-left-4,1.3);
        }
        left=right;
      }
    }
    for (let i=0; i<3500; i++) {
      c.fillStyle = random()<.48 ? '#6c49301c' : '#fff2cf1a';
      c.beginPath();
      c.ellipse(random()*512,random()*512,.7+random()**4*12,.6+random()**5*7,0,0,2*Math.PI);
      c.fill();
    }
    const pixels=c.getImageData(0,0,size,size);
    const data=pixels.data;
    for (let i=0;i<data.length;i+=4) {
      const grain=(random()+random()-1)*26;
      data[i]+=grain;
      data[i+1]+=grain;
      data[i+2]+=grain;
    }
    c.putImageData(pixels,0,0);
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = low ? 1 : 4;
  return map;
}

// One branching twig silhouette is reused at different angles on a 3D crown.
// Opaque leaf interiors write depth and cast cut-out shadows on the cobbles.
function leaves() {
  const random = seeded(730);
  return painted(256,(c,s) => {
    c.lineCap = 'round';
    function shoot(x,y,a,length,level) {
      const dx = Math.cos(a)*length, dy=Math.sin(a)*length;
      c.strokeStyle='#99856a';
      c.lineWidth=level+.9;
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(x+dx,y+dy);
      c.stroke();
      for (let i=0; i<5; i++) {
        const side = i%2===0 ? 1 : -1;
        const t=.23+i*.19;
        const turn=a+side*(.3+random()*.85);
        if (level>0 && i>0) {
          shoot(x+dx*t,y+dy*t,turn,length*(.48+random()*.28),level-1);
        } else if (level===0) {
          const r=7+random()*10;
          c.save();
          c.translate(x+dx*t,y+dy*t);
          c.rotate(turn);
          c.fillStyle = 'hsl('+(51+random()*30)+', 31%, '+(37+random()*38)+'%)';
          c.beginPath();
          c.moveTo(0,0);
          c.quadraticCurveTo(r*.42,-r*.69,r,0);
          c.quadraticCurveTo(r*.5,r*.5,0,0);
          c.fill();
          c.restore();
        }
      }
    }
    for (const a of [-2.1,-1.57,-1.05]) shoot(s/2,s-1,a,93,3);
  });
}

// Folded rug over the railing of the carpet shop. Small diamonds and
// eight-pointed medallions repeat on the woven border.
function tapestry() {
  const tex=painted(256,(c,s)=>{
    const red='#922b22', navy='#1b374a', ivory='#efc988', teal='#2f7674';
    c.fillStyle=red;
    c.fillRect(0,0,s,s);
    for (const [d,color,width] of [[4,ivory,3],[13,navy,13],[22,ivory,4],[29,navy,3]]) {
      c.strokeStyle=color;
      c.lineWidth=width;
      c.strokeRect(d,d,s-d*2,s-d*2);
    }
    function star(x,y,r,color) {
      c.save();
      c.translate(x,y);
      c.fillStyle=color;
      c.fillRect(-r,-r,r*2,r*2);
      c.rotate(Math.PI/4);
      c.fillRect(-r,-r,r*2,r*2);
      c.restore();
    }
    for (let x=12;x<=244;x+=16) {
      for (const d of [13,243]) {
        star(x,d,3,ivory);
        star(d,x,3,ivory);
      }
    }
    for (const y of [77,179]) {
      for (const [r,color] of [[38,ivory],[35,navy],[24,teal],[17,ivory],[10,red],[5,navy]]) {
        star(128,y,r,color);
      }
      for (const x of [57,199]) {
        star(x,y,13,navy);
        star(x,y,8,ivory);
        star(x,y,4,teal);
      }
    }
    for (let x=48;x<=209;x+=32) star(x,128,6,ivory);
    c.fillStyle='#4018004a';
    for (let y=0;y<s;y+=3) c.fillRect(0,y,s,1);
  });
  const cloth=new T.PlaneGeometry(1,1,18,8);
  const p=cloth.attributes.position;
  for (let i=0;i<p.count;i++) {
    const u=p.getX(i), v=p.getY(i);
    p.setZ(i,.012*Math.sin(u*32) + .05*v*v);
    p.setY(i,v + .07*u*u);
  }
  cloth.computeVertexNormals();
  return [cloth,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide})];
}

function branch(low) {
  const random=seeded(89);
  const wood=painted(128,(c,s)=>{
    c.fillStyle='#d7c8b2';
    c.fillRect(0,0,s,s);
    for (let i=0;i<240;i++) {
      c.strokeStyle=random()>.4?'#432e2448':'#fff9df38';
      const x=random()*s, y=random()*s;
      c.beginPath();
      c.moveTo(x,y);
      c.bezierCurveTo(x+random()*8,y-5,x-random()*5,y-6,x+1,y-random()*28);
      c.stroke();
    }
  });
  const trunk=new T.CylinderGeometry(.5,1,1,low?6:9,low?3:9);
  const p=trunk.attributes.position;
  for (let i=0;i<p.count;i++) {
    const y=p.getY(i);
    const bow=Math.sin((y+.5)*Math.PI);
    const flare=y<-.49 ? 1.34 : 1;
    p.setX(i,p.getX(i)*flare+bow*(.49+Math.cos(y*10)*.23));
    p.setZ(i,p.getZ(i)*flare-.21*bow);
  }
  trunk.computeVertexNormals();
  return [trunk,new T.MeshLambertMaterial({map:wood})];
}

function createLibrary(models, low) {
  const library = new Map();
  const cube = new T.BoxGeometry();
  const stone = masonry(low);
  const shade = painted(64,(c,s)=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#231810bb');
    g.addColorStop(.45,'#23161070');
    g.addColorStop(1,'#25181100');
    c.fillStyle=g;
    c.fillRect(0,0,s,s);
  });
  const matte = new T.MeshLambertMaterial();
  const blocks = new T.MeshLambertMaterial({map:stone});
  const face = new T.PlaneGeometry();
  library.set('weave',tapestry());
  library.set('bud',[new T.IcosahedronGeometry(1),matte]);
  library.set('trim',[cube,matte]);
  const worn=painted(128,(c,s)=>{
    const random=seeded(39);
    c.fillStyle='#eeeae7';
    c.fillRect(0,0,s,s);
    for (let i=0; i<15600; i++) {
      c.fillStyle=random()<.42 ? '#67412733' : '#fffefd6d';
      c.fillRect(random()*s,random()*s,1.6,.94);
    }
  });
  library.set('back',[cube,new T.MeshLambertMaterial({map:worn})]);
  library.set('twig',branch(low));
  library.set('crown',[face,new T.MeshLambertMaterial({
    map:leaves(), side:T.DoubleSide, alphaTest:.47,
  })]);
  library.set('shade',[face,new T.MeshBasicMaterial({
    map:shade, transparent:true, depthWrite:false,
  })]);
  // Sidewalk UVs and return UVs have different aspect ratios.
  const pavement = new T.PlaneGeometry(1,1);
  const uv = pavement.attributes.uv;
  for (let i=0; i<uv.count; i++) uv.setX(i,uv.getX(i)*16);
  library.set('path',[pavement,blocks]);
  const returns = cube.clone();
  const wallsUV = returns.attributes.uv;
  for (let i=0; i<wallsUV.count; i++) wallsUV.setXY(i,wallsUV.getX(i)*2,wallsUV.getY(i)*2);
  library.set('walls',[returns,blocks]);

  // Bake ambient shading under each balcony, window sill and roofline.
  // Clone only the colour buffer. The shared Baku Drive meshes stay intact.
  function model(name) {
    if (library.has(name)) return library.get(name);
    const g = models[name];
    if (!g) throw new Error('Missing street kit mesh '+name);
    let geometry=g;
    if (name.startsWith('OldCity') && g.attributes.color) {
      const p=g.attributes.position;
      const color=g.attributes.color.clone();
      geometry=new T.BufferGeometry();
      for (const [key,attr] of Object.entries(g.attributes)) geometry.setAttribute(key,attr);
      geometry.setIndex(g.index);
      geometry.setAttribute('color',color);
      for (let i=0; i<p.count; i++) {
        const y = p.getY(i), z=p.getZ(i);
        const contact = .32*Math.exp(-Math.max(y,0)*2.2);
        const overhang = .47*Math.exp(-Math.max(3.33-y,0)*2.85);
        const recess = .21*T.MathUtils.clamp(-z*4,0,1);
        const factor = 1-contact-overhang-recess;
        color.setXYZ(i,color.getX(i)*factor,color.getY(i)*factor,color.getZ(i)*factor);
      }
    }
    const record=[geometry,g.userData.surface || matte];
    library.set(name,record);
    return record;
  }
  return model;
}

function buildRow(models, model, low, site, side) {
  const sign = side===0 ? -1 : 1;
  const row = new T.Group();
  row.name=sign<0 ? 'Qərb küçəsi' : 'Şərq küçəsi';
  // Local z faces the playfield. Everything except shade stays behind z=0.
  row.position.set(6+sign*14,0,-2);
  row.rotation.y=-sign*HALF_PI;
  const seed=1681+site*901+side*438;
  let random=seeded(seed);
  const plan = streets[site][side].split(' ');
  const batches = new Map();
  const sections = [];
  let active;
  function section(x,half,tree=false) {
    active={x,half,tree,hidden:false,instances:[]};
    sections.push(active);
  }
  function add(name,x,y,z,w=1,h=w,d=w,tint=0xffffff,angles=null) {
    const matrix = new T.Matrix4();
    if (angles) matrix.makeRotationFromEuler(new T.Euler(...angles));
    matrix.scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
    if (!batches.has(name)) batches.set(name,[]);
    batches.get(name).push([matrix,new T.Color(tint),active]);
  }
  function shade(x,z,w,d) {
    add('shade',x,FLOOR+.006,z,w,d,1,0xffffff,[-HALF_PI,0,0]);
  }
  function canopy(x,y,z,width,height,count,tint,slender=false) {
    for (let i=0;i<count;i++) {
      const angle=i*2.39996;
      const l=.16+.22*random();
      const scale=1-l*.91;
      const hue=new T.Color(tint).multiplyScalar(.75+random()*.56);
      const lean=slender ? -.38-random()*.18 : -.45-random()*.92;
      add('crown',x+Math.cos(angle)*l*width,y+height*(random()-.5)*.48,
        z+Math.sin(angle)*l*width,width*scale,height*(.68+random()*.22),1,
        hue,[lean,angle,(random()-.5)*(slender ? .48 : 2.14),'YXZ']);
    }
  }
  function tree(x,z,broad) {
    section(x,1.6,true);
    const tall=broad ? 2.81+random()*.4 : 4.1+random()*.6;
    add('back',x,FLOOR+.05,z,.92,.1,.92,0xbaaba0);
    add('trim',x,FLOOR+.11,z,.8,.025,.8,0x463526);
    add('twig',x,FLOOR+tall*.5,z,.155,tall,.155,0x886548);
    if (broad) {
      for (let i=-1; i<=1; i++) {
        add('twig',x+i*.36,FLOOR+tall-.45,z,.077,1.53,.07,0x856243,[0,0,-.64*i]);
        canopy(x+i*.73,FLOOR+tall+.5,z,1.89,1.94,low?9:19,0xabb978);
      }
      canopy(x,FLOOR+tall+1.31,z,2.11,1.65,low?7:15,0xc7d07d);
    } else {
      for (let i=0;i<9;i++) {
        const width=1.48-.11*i;
        canopy(x,1.27+i*.54,z,width,1.83,low?5:10,i<3?0x729a75:0x9cae77,true);
      }
    }
    shade(x,z,3.1,2.6);
  }
  function flowers(x,y,z) {
    add('trim',x,y,z,.97,.19,.24,0x8a4937);
    add('trim',x,y+.097,z,1.01,.045,.27,0xb86543);
    for (const d of [-.31,.04,.31]) {
      canopy(x+d,y+.2,z+.09,.36,.44,4,0x87a747);
      for (let i=0;i<4;i++) {
        const color=i===0 ? 0xe98d78 : 0xd32037;
        add('bud',x+d+.13*random(),y+.31+random()*.055,z+.11+random()*.1,.043,.036,.037,color);
      }
    }
  }

  add('path',0,FLOOR,-3.1,63,6.2,1,0xd4c5ab,[-HALF_PI,0,0]);
  add('trim',0,FLOOR*.45,-2.5,63,FLOOR,4.9,0x867965);
  for (let i=-31;i<31;i++) {
    const tone=random()>.5 ? 0xbda68d : 0xcab6a2;
    if (i%7===1) {
      add('trim',i+.5,FLOOR+.008,-.45,.4,.025,.37,0x302921);
      for (let k=0; k<7;k++) add('trim',i+.35+.05*k,FLOOR+.023,-.45,.022,.018,.38,0x635648);
    }
    add('back',i+.5,FLOOR*.55,-.12,.985,FLOOR*1.12,.23,tone);
  }
  const total = plan.reduce((n,k)=>n+(k==='gate'?3.8:lots[k][0].length*BAY),0);
  const ratio = 62.4/total;
  let cursor=-31.2;
  const palette = [0xfff7ec,0xe4d4c3,0xf9dcb3,0xfffef4,0xf3eddd,0xd6c4b8];

  for (const [i,type] of plan.entries()) {
    const floors=lots[type];
    const cols=floors[0].length;
    const bay=BAY*ratio;
    const width = type==='gate' ? 3.8*ratio : bay*cols;
    const x = cursor+width/2;
    cursor+=width;
    section(x,width/2);
    random=seeded(seed+829*(i+2));
    const tone=palette[Math.floor(random()*palette.length)];
    const depth=6.2+random()*1.4;
    const z=-2.3-random()*1.35;
    const level=STOREY*(.94+random()*.11);
    const top=FLOOR+level*floors.length;
    const flat=(i+side+site)%3===0 || type==='hall';
    // A staggered second row closes the alleys below the atlas skyline.
    const rearH = 6+random()*4;
    add('walls',x,rearH*.5,-14.1,width+.03,rearH,5.3,tone);
    if (!low) {
      add('TinRoofGrey',x,rearH,-14.1,(width+.42)/10,.58,.76,0xd1c9bb);
      if (i%3===0) add('Chimney',x,rearH+.7,-14,.7);
    }
    if (type==='gate') {
      add('StoneArch',x,FLOOR,-3,ratio,1.1,.9,tone);
      add('walls',x,FLOOR+5.62,-3.15,width,2,1.45,tone);
      add('OldCityShebeke',x,FLOOR+4.62,-2.16,ratio*1.45,.65,.65,tone);
      add('trim',x,FLOOR+6.8,-3,width+.24,.17,2.22,0x94775a);
      add('OldCityStudded',x,FLOOR,-5.97,ratio*1.46,1.25,1,0x867160);
      for (const edge of [-1,1]) add('walls',x+edge*1.73*ratio,FLOOR+1.96,-4.83,.43,4.1,2.76,0x887769);
      add('trim',x,FLOOR+4.18,-4.83,width,.43,2.76,0x73614b);
      add('back',x,FLOOR+4.47,-2.22,width+.09,.16,.57,0xc4af92);
      if (!low) {
        add('OldCityLantern',x,FLOOR+2.79,-4.3,.59);
        shade(x,-4.3,width*1.35,6.7);
      }
      shade(x,-3.2,width*1.6,5.1);
      continue;
    }
    // Real depth on recessed doorways and exposed masonry returns.
    // The recessed shops extend .4 m into the front. Fill exposed
    // party walls while leaving the interior display glass unobstructed.
    add('walls',x,top*.5,z-depth*.5-.43,width-.035,top,depth,tone);
    for (const edge of [-1,1]) {
      add('walls',x+edge*(width*.5-.06),top*.5,z-.34,.105,top,.51,tone);
    }
    shade(x,z,width*1.7,2.3);
    for (let floor=0;floor<floors.length;floor++) {
      const y=FLOOR+level*floor;
      const pattern=floors[floor];
      for (let j=0; j<cols; j++) {
        const u=x+bay*(j-(cols-1)/2);
        const key=pattern[j];
        const name='OldCity'+parts[key];
        const gap= floor===0 ? 3.4 : 3.3;
        const tint=floor===0 ? new T.Color(tone).multiplyScalar(.93) : tone;
        add(name,u,y,z,ratio,(level+.016)/gap,1,tint);
        if (type==='rugs' && key==='w' && j===0) {
          add('weave',u,y+.63,z+1.28,1.14,1.48,1);
        }
        if (!low) {
          if ('ds'.includes(key)) {
            add('OldCityLantern',u+bay*.41,y+2.04,z+.1,.78);
            shade(u,z+.31,2.18,1.2);
          } else if (key==='c') {
            add('CarpetRack',u+.72,y,z+1.04,.72,.87,.84,0xffffff,[0,sign*.62,0]);
            shade(u+.68,z+.91,2.28,.91);
          } else if (key==='g' && models.Pots) {
            add('Pots',u-.79,y,z+.58,.75);
            shade(u-.79,z+.67,1.3,.75);
          } else if (key==='n' && models.Fountain) {
            add('Fountain',u,y,z+.49,.95);
            shade(u,z+.51,1.9,1.05);
          }
          if (key==='v' || key==='i') flowers(u,y+1.05,z+1.19);
          if (key==='p' && random()<.35) flowers(u,y+.69,z+.26);
          if (floor===floors.length-1 && flat) {
            add('OldCitySpouts',u,top-.29,z+.18,ratio,.75,.8,tone);
          }
        }
      }
      if (!low) {
        add('shade',x,y+level-.43,z+.185,width*.99,.85,1);
      }
      const lip = floor===0 ? .18 : .12;
      add('back',x,y+.005,z+.064,width+.03,lip,.32,floor?0xd5c6b6:0xac9781);
      if (!low) {
        for (const edge of [-1,1]) {
          add('OldCityQuoins',x+edge*(width/2-.19),y,z+.02,.7,level/3.3,.9,tone);
        }
      }
    }
    // Relief under the eaves and pitched corrugated roofs from Baku Drive.
    add('trim',x,top-.11,z+.1,width+.035,.15,.47,0x75604e);
    add('back',x,top+.035,z-depth*.5,width+.27,.18,depth+.75,0xe3d2b6);
    if (flat) {
      if (!low) {
        add('StairHut',x+.18,top+.12,z-4.1,.82);
        if (i%2) add('WashingRoof',x,top+.1,z-2,.86);
        for (let k=0;k<cols;k++) {
          const u=x+bay*(k-(cols-1)/2);
          add('Parapet',u,top+.12,z-.16,bay/3,1,1,tone);
        }
      } else add('back',x,top+.31,z-.1,width,.41,.19,tone);
    } else {
      add(i%2 ? 'TinRoof' : 'TinRoofGrey',x,top+.12,z-depth/2,
        (width+.42)/10,.68+random()*.3,(depth+.89)/8,0xe3d5c5);
      if (!low) add('Chimney',x-width*.22,top+.64,z-depth*.56,.63);
    }
    if (!low && i%2===0) {
      const u=x+width/2-.45;
      add('OldCityVine',u,FLOOR+.1,z+.28,.86,1.33,1,0xbbd188);
      for (let k=0; k<4;k++) {
        canopy(u-.09*k,2.18+k*.39,z+.28,.54,.94,6,0xa6b36a);
      }
    }
    if (i%2===1 && type!=='rugs') {
      tree(x+width*.5-.29,-1.55,(i+site)%4===1);
    }
  }
  for (const [name, instances] of batches) {
    const [geometry, surface]=model(name);
    const mesh = new T.InstancedMesh(geometry,surface,instances.length);
    for (const [i,[matrix,tint,owner]] of instances.entries()) {
      owner?.instances.push([mesh,i,matrix]);
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,tint);
    }
    mesh.computeBoundingSphere();
    mesh.name=name;
    mesh.castShadow = low ? ['back','walls','TinRoof','TinRoofGrey','crown'].includes(name)
      : !['shade','path'].includes(name);
    mesh.receiveShadow = name!=='shade';
    row.add(mesh);
  }
  // A camera outside the boundary cuts through only the affected house or
  // tree. Preserve both sidewalks, the other facades and the gameplay walls.
  const parked=new T.Matrix4().makeTranslation(0,-4096,0);
  function update(camera, focus) {
    const p=camera.position;
    const clearance=(row.position.x-p.x)*sign;
    const along=(p.z+2)*sign;
    const target=focus ? (focus.z+2)*sign : along;
    const margin=1.6+Math.max(0,-clearance-1)*.68;
    for (const s of sections) {
      const hidden = p.y<14 && (s.tree
        ? clearance<1.12 && Math.abs(s.x-along)<4
        : clearance<-.68 && s.x+s.half>Math.min(along,target)-margin &&
                            s.x-s.half<Math.max(along,target)+margin);
      if (s.hidden===hidden) continue;
      s.hidden=hidden;
      for (const [mesh,index,matrix] of s.instances) {
        mesh.setMatrixAt(index,hidden ? parked : matrix);
        mesh.instanceMatrix.needsUpdate=true;
      }
    }
  }
  return {row,update};
}

export function createStreets(scene, models, lowDetail = false, siteIndex = 0) {
  const model = createLibrary(models,lowDetail);
  let active=-1, rows=[];
  function setSite(index) {
    if (index===active) return;
    const next=[0,1].map(side=>buildRow(models,model,lowDetail,index,side));
    for (const {row} of rows) {
      scene.remove(row);
      for (const mesh of row.children) mesh.dispose();
    }
    active=index;
    rows=next;
    scene.add(...rows.map(v=>v.row));
  }
  function update(camera, focus) {
    for (const district of rows) district.update(camera,focus);
  }
  setSite(siteIndex);
  return {setSite,update};
}
