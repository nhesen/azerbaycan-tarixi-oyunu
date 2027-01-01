// Run with Node >=18 and dependencies installed beside this script:
// npm install --no-save @gltf-transform/core@4.2.1 @gltf-transform/functions@4.2.1 meshoptimizer@0.24.0 sharp@0.34.3 three@0.180.0
// node prepare-actors.mjs ../../m1/assets /workspace/qala-web/feth/assets/actors
import sharp from 'sharp';
import { Ray, Triangle, Vector3 } from 'three';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { NodeIO, Logger } from '@gltf-transform/core';
import { compactPrimitive, simplifyPrimitive, prune, weld, joinPrimitives, dedup } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';

const [, , src, dst] = process.argv;
await mkdir(dst, { recursive: true });
await MeshoptSimplifier.ready;
const io = new NodeIO();

// Keep the coat, kilim and enamel independent so the four horses can
// have individual colours while still sharing their textures and geometry.
function tint(doc, p) {
  const color = p.getAttribute('COLOR_0');
  const rgb = p.getMaterial().getBaseColorFactor();
  const data = new Uint8Array(color.getCount() * 3);
  for (let i=0; i<color.getCount(); i++) {
    const c = color.getElement(i, []);
    for (let j=0; j<3; j++) data[3*i+j] = Math.round(Math.min(1, c[j]*rgb[j])*255);
  }
  p.setAttribute('COLOR_0', doc.createAccessor().setBuffer(color.getBuffer())
    .setArray(data).setNormalized(true).setType('VEC3'));
}

function merge(mesh, parts) {
  if (parts.length < 2) return;
  mesh.addPrimitive(joinPrimitives(parts));
  for (const p of parts) mesh.removePrimitive(p);
}

function batchHorse(doc, mesh) {
  const groups = [
    ['Riding tack', .46, .03, /Hoof horn|Burnished seat|Walnut leather|Oiled tack|Ear lining|Muzzle/],
    ['Braided mane', .7, 0, /Chestnut/],
    ['Metalwork', .34, .78, /Forged shoes|Aged brass|Gold leaf/],
    ['Embroidery', .66, .06, /Plaited silk|Cloth selvedge/],
    ['Eyes', .22, .03, /Iris|Cornea|Eye reflection/],
  ];
  for (const [name, rough, metal, pattern] of groups) {
    const parts = mesh.listPrimitives().filter(p => pattern.test(p.getMaterial().getName()));
    const mat = doc.createMaterial(name).setDoubleSided(true)
      .setRoughnessFactor(rough).setMetallicFactor(metal);
    for (const p of parts) {
      tint(doc, p);
      p.setAttribute('TEXCOORD_0', null).setMaterial(mat);
    }
    merge(mesh, parts);
  }
}

// Rest space in metres. Follow the direction of the shoulder blade, the
// forearm, the haunch and the gaskin. Apply the same small correction to
// skin, straps and ornaments, preserving all original joints and weights.
function relief(x,y,z) {
  const radius = Math.abs(x);
  const oval = (a,b,wa,wb) => Math.exp(-((a/wa)**2 + (b/wb)**2));
  const flank = z + .46 - (y-1.22)*.54;
  const haunch = z - .72 - (y-1.10)*.26;
  const fore = z + .50 - (y-.78)*.16;
  const hind = z - .70 + (y-.66)*.60;
  const crest = y-1.56 + (z+.70)*.88;
  const bulge = .027*oval(flank,y-1.18,.11,.32)
    - .019*oval(flank-.15,y-1.20,.045,.24)
    + .016*oval(fore,y-.81,.10,.16)
    + .022*oval(haunch,y-1.07,.18,.27)
    - .020*oval(haunch+.19,y-1.09,.066,.22)
    + .014*oval(hind,y-.73,.10,.17)
    + .014*oval(crest,z+.72,.093,.23)
    - .012*oval(crest+.11,z+.72,.056,.23);
  const split = .041*oval(radius-.17,y-1.19,.132,.24)
    - .039*oval(radius,y-1.20,.06,.22);
  return [Math.tanh(14*x)*bulge,0,split*Math.exp(-(((z-1.025)/.17)**2))];
}

const unit = a => {
  const length = Math.hypot(...a) || 1;
  return a.map(v=>v/length);
};
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

function sculpt(p) {
  const pos = p.getAttribute('POSITION'), normal = p.getAttribute('NORMAL');
  const tangent = p.getAttribute('TANGENT');
  const cache = new Map();
  for (let i=0; i<pos.getCount(); i++) {
    const v = pos.getElement(i,[]);
    const key = v.join(',');
    let shape = cache.get(key);
    if (!shape) {
      const d = relief(...v);
      // Transform normals by the inverse transpose of the deformation.
      const axes = v.map((_,j) => {
        const plus = [...v];
        plus[j] += .0001;
        return relief(...plus).map((a,k) => (a-d[k])*10000 + (k===j ? 1 : 0));
      });
      const [a,b,c] = axes;
      shape = {pos:v.map((x,j)=>x+d[j]), axes, cofactor:[cross(b,c), cross(c,a), cross(a,b)]};
      cache.set(key,shape);
    }
    const transform = (basis,t) => unit([0,1,2].map(k => basis[0][k]*t[0]+basis[1][k]*t[1]+basis[2][k]*t[2]));
    pos.setElement(i,shape.pos);
    normal.setElement(i,transform(shape.cofactor,normal.getElement(i,[])));
    if (tangent) {
      const t = tangent.getElement(i,[]);
      tangent.setElement(i,[...transform(shape.axes,t), t[3]]);
    }
  }
}

// Add soft variations of the bay coat in object space (no seams across UV
// islands), retaining the original white star, black points and muzzle.
function groom(p) {
  const pos = p.getAttribute('POSITION'), paint = p.getAttribute('COLOR_0');
  for (let i=0; i<pos.getCount(); i++) {
    const [x,y,z] = pos.getElement(i,[]);
    const rgb = paint.getElement(i,[]);
    const dapple = Math.sin(35*y + Math.cos(42*x-13*z))*Math.sin(42*z - 9*y + 2*Math.cos(17*y+7*x));
    const grain = .06*Math.sin(88*x+91*y)*Math.sin(55*x-69*z);
    const spot = Math.exp(-(((y-1.19)/.32)**2 + ((z-.80)/.31)**2));
    const lum = (1+grain+dapple*(.07+.14*spot))*(.68+.15*Math.cos(4*y+1.5*z));
    const blaze = Math.exp(-((x/.042)**2 + ((y-1.75)/.135)**2 + ((z+1.26)/.08)**2));
    const sock = x>0 && z>.38 ? Math.min(1,Math.max(0,(.262-y+.014*Math.sin(55*x+33*z))/.053)) : 0;
    const white = Math.max(sock*.76,blaze*.88);
    const adjusted = rgb.map((c,k) => c*lum + white*[.57,.49,.39][k]);
    paint.setElement(i, adjusted.map(v => Math.min(1,v)));
  }
  p.getMaterial().setRoughnessFactor(.59).setNormalScale(1.08);
}

// Fit a leather breeching band, piping and brass rosettes to the croup.
// Sample the finished body surface in polar coordinates, interpolating its
// skinning weights so the trim follows the hindquarters through every gait.
function saddlery(doc, mesh, body) {
  const pos = body.getAttribute('POSITION'), buf = pos.getBuffer();
  const normal = body.getAttribute('NORMAL');
  const weights = body.getAttribute('WEIGHTS_0'), joints = body.getAttribute('JOINTS_0');
  const points = Array.from({length:pos.getCount()}, (_,i) => new Vector3(...pos.getElement(i,[])));
  const ids = body.getIndices().getArray(), faces = [];
  for (let i=0; i<ids.length; i+=3) {
    const vertices = Array.from(ids.subarray(i,i+3));
    if (vertices.some(v => points[v].z>.31 && points[v].y>.93)) faces.push(vertices);
  }
  const ray = new Ray(new Vector3(0,1.116,.6));
  const hit = new Vector3(), bary = new Vector3();
  const locations = [], normals = [], bones = [], influences = [], colours = [], indices = [];
  function sample(a,e,lift,colour) {
    ray.direction.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));
    for (const [i,j,k] of faces) {
      const u = points[i], v = points[j], w = points[k];
      if (!ray.intersectTriangle(u,v,w,false,hit)) continue;
      Triangle.getBarycoord(hit,u,v,w,bary);
      const blend = new Map(), n = new Vector3();
      for (const [index,t] of [[i,bary.x],[j,bary.y],[k,bary.z]]) {
        n.addScaledVector(new Vector3(...normal.getElement(index,[])),t);
        const js = joints.getElement(index,[]), ws = weights.getElement(index,[]);
        for (let l=0; l<4; l++) if (ws[l]) blend.set(js[l],(blend.get(js[l])||0) + ws[l]*t);
      }
      n.normalize();
      hit.addScaledVector(n,lift);
      locations.push(hit.x,hit.y,hit.z);
      normals.push(n.x,n.y,n.z);
      colours.push(...colour);
      const top = [...blend].sort((a,b)=>b[1]-a[1]).slice(0,4);
      const total = top.reduce((sum,entry)=>sum+entry[1],0);
      for (let j=0; j<4; j++) {
        bones.push(top[j]?.[0] || 0);
        influences.push((top[j]?.[1] || 0) / total);
      }
      return locations.length/3-1;
    }
    throw new Error('Croup band outside the horse');
  }
  const leather = [18,6,3], brass = [200,107,24], gold = [251,171,58], inset = [4,6,8];
  const belt = a => .036+.23*(1-Math.cos(a));
  function ribbon(angle, elev, steps, width) {
    const colours = [leather,leather,brass,leather,leather,brass,leather,leather];
    for (let i=0; i<=steps; i++) {
      const t = i/steps;
      const direction = Math.atan2(elev(t+.001)-elev(t),angle(t+.001)-angle(t));
      for (let j=0; j<colours.length; j++) {
        const offset = (2*j/(colours.length-1)-1)*width;
        const v = sample(angle(t)-Math.sin(direction)*offset, elev(t)+Math.cos(direction)*offset,
          j===0 || j===7 ? .003 : .009,colours[j]);
        const h = v-colours.length;
        if (i && j) indices.push(h-1,v-1,v,h-1,v,h);
      }
    }
  }
  function rosette(a,e,r,sides) {
    const centre = sample(a,e,.019,gold);
    const bands = [[.21,brass],[.29,inset],[.42,inset],[.52,gold],[.77,brass],[.89,gold],[1,brass]];
    for (let k=0; k<bands.length; k++) {
      const [scale,colour] = bands[k];
      for (let i=0; i<sides; i++) {
        const t = Math.PI*2*i/sides;
        const d = r*scale*(sides===16 && i%2 && k===6 ? .78 : 1);
        const u = sample(a+d*Math.cos(t),e+d*Math.sin(t),.018-.006*scale,colour);
        // Sloped facets catch the sun independently of the leather beneath.
        const slope = .48*Math.sin(scale*10);
        const n = new Vector3().fromArray(normals,3*u);
        n.x += slope*Math.cos(t)*Math.cos(a);
        n.z -= slope*Math.cos(t)*Math.sin(a);
        n.y += slope*Math.sin(t);
        n.normalize().toArray(normals,3*u);
        const v = i===sides-1 ? u-sides+1 : u+1;
        if (k===0) indices.push(centre,u,v);
        else indices.push(u-sides,u,v,v,v-sides,u-sides);
      }
    }
  }
  ribbon(t => (t-.5)*3.56,t => belt((t-.5)*3.56),72,.07);
  for (const side of [-1,1]) {
    ribbon(t => side*(.64+.87*t),t => belt(.64)+.88*t,30,.046);
    for (const a of [.34,.64,.96,1.15,1.38,1.58]) {
      const large = a===.64 || a===1.38;
      rosette(side*a,belt(a),large ? .108 : .032,large ? 16 : 6);
    }
  }
  const attr = (type,array) => doc.createAccessor().setBuffer(buf).setType(type).setArray(array);
  const band = doc.createPrimitive().setMaterial(doc.createMaterial('Breeching')
    .setRoughnessFactor(.42).setMetallicFactor(.39).setDoubleSided(true));
  band.setIndices(attr('SCALAR',new Uint16Array(indices)));
  band.setAttribute('POSITION',attr('VEC3',new Float32Array(locations)));
  band.setAttribute('NORMAL',attr('VEC3',new Float32Array(normals)));
  band.setAttribute('COLOR_0',attr('VEC3',new Uint8Array(colours)).setNormalized(true));
  band.setAttribute('JOINTS_0',attr('VEC4',new Uint8Array(bones)));
  band.setAttribute('WEIGHTS_0',attr('VEC4',new Float32Array(influences)));
  mesh.addPrimitive(band);
}

async function detail(doc, id) {
  const root = doc.getRoot();
  // Original packed maps combine occlusion, roughness, metal in RGB. Keep
  // full chroma resolution for data textures and the tiny trim lookup tables.
  for (const texture of root.listTextures()) {
    if (texture.getSize()[0] <= 128) continue;
    const data = /normal|orm/i.test(texture.getName());
    const bytes = await sharp(texture.getImage()).removeAlpha()
      .jpeg({quality:data ? 95 : 91, chromaSubsampling:'4:4:4'}).toBuffer();
    texture.setImage(bytes).setMimeType('image/jpeg');
  }
  for (const mesh of root.listMeshes()) {
    for (const p of mesh.listPrimitives()) {
      if (!p.getMaterial().getNormalTexture()) p.setAttribute('TANGENT',null);
      if (id === 'horse') {
        sculpt(p);
        if (p.getMaterial().getName().startsWith('Copper bay')) groom(p);
      }
      const src = p.getAttribute('WEIGHTS_0');
      if (src.getComponentType() !== 5126) continue;
      // Preserve the exact sum of the four weights after quantization.
      const weights = new Uint8Array(src.getCount()*4);
      for (let i=0; i<src.getCount(); i++) {
        const w=src.getElement(i,[]);
        let sum=0, largest=0;
        for (let j=0; j<4; j++) {
          if (w[j]>w[largest]) largest=j;
          weights[4*i+j]=Math.round(w[j]*255);
          sum+=weights[4*i+j];
        }
        weights[4*i+largest]+=255-sum;
      }
      p.setAttribute('WEIGHTS_0',doc.createAccessor().setBuffer(src.getBuffer())
        .setType('VEC4').setArray(weights).setNormalized(true));
    }
    if (id==='horse') {
      batchHorse(doc,mesh);
      saddlery(doc,mesh,mesh.listPrimitives().find(p=>p.getMaterial().getName().startsWith('Copper bay')));
    }
  }
}

// The shield and sword are always drawn together. Keep the riding
// mantle separate so it can be removed when the fighter is on foot.
function batchParts(root, into, from) {
  const parts = root.listNodes();
  const target = parts.find(n => n.getName() === 'Part_' + into);
  const extra = parts.find(n => n.getName() === 'Part_' + from);
  if (!target || !extra || target.getSkin() !== extra.getSkin() ||
      target.getWorldMatrix().some((x,i) => x !== extra.getWorldMatrix()[i])) {
    throw new Error('Incompatible parts: ' + into + ', ' + from);
  }
  const mesh = target.getMesh();
  for (const p of extra.getMesh().listPrimitives()) {
    const base = mesh.listPrimitives().find(q => q.getMaterial() === p.getMaterial());
    mesh.addPrimitive(joinPrimitives([base,p])).removePrimitive(base);
  }
  extra.dispose();
}

// One Lambert draw call per distant body part. Keep the original silk or
// kilim in the top of a small atlas. Each shield gets a flat projection
// of its own embossed metalwork. Solid colours sample the plain white patch.
async function shieldPrint(mesh) {
  const size = 224;
  const pixels = Buffer.alloc(3*size*size,38);
  const depth = new Float32Array(size*size);
  for (const p of mesh.listPrimitives()) {
    const tex = p.getMaterial().getBaseColorTexture();
    const {data,info} = await sharp(tex.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});
    const index = p.getIndices().getArray(), pos = p.getAttribute('POSITION');
    const vertices = Array.from({length:pos.getCount()},(_,i) => {
      const [x,y,z] = pos.getElement(i,[]);
      const [u,v] = p.getAttribute('TEXCOORD_0').getElement(i,[]);
      const [nx,ny,nz] = p.getAttribute('NORMAL').getElement(i,[]);
      const px = Math.floor((u-Math.floor(u))*info.width), py = Math.floor((v-Math.floor(v))*info.height);
      const light = .81-.29*nx+.50*ny+.19*nz;
      const rgb = [0,1,2].map(k=>light*data[(py*info.width+px)*info.channels+k]);
      return {p:new Vector3((x+.32)*size/.64,(.74-y)*size/.64,0),z,rgb};
    });
    const v = new Vector3(), bary = new Vector3();
    for (let i=0; i<index.length; i+=3) {
      const a=vertices[index[i]], b=vertices[index[i+1]], c=vertices[index[i+2]];
      const xmax = Math.max(a.p.x,b.p.x,c.p.x), ymax = Math.max(a.p.y,b.p.y,c.p.y);
      for (let y=Math.ceil(Math.min(a.p.y,b.p.y,c.p.y)); y<=ymax; y++) {
        for (let x=Math.ceil(Math.min(a.p.x,b.p.x,c.p.x)); x<=xmax; x++) {
          if(!Triangle.getBarycoord(v.set(x,y,0),a.p,b.p,c.p,bary)) continue;
          if (bary.x<0 || bary.y<0 || bary.z<0) continue;
          const z=a.z*bary.x+b.z*bary.y+c.z*bary.z;
          const id=y*size+x;
          if (z<=depth[id]) continue;
          depth[id]=z;
          for(let k=0;k<3;k++) pixels[id*3+k]=Math.min(255,(a.rgb[k]*bary.x+b.rgb[k]*bary.y+c.rgb[k]*bary.z)*1.2);
        }
      }
    }
  }
  return {input:pixels,left:0,top:288,raw:{width:size,height:size,channels:3}};
}

async function atlas(doc) {
  const root = doc.getRoot(), shield = root.listMeshes().find(m=>m.getName()==='Shield');
  const textile = root.listTextures().find(t=>/^(atlas_color|crimson_color|Kilim)$/.test(t.getName()));
  const tile = await sharp(textile.getImage()).resize(shield?64:512,shield?64:384).png().toBuffer();
  const patches = [];
  if (shield) {
    for(let x=0;x<512;x+=64)for(let y=0;y<320;y+=64)patches.push({input:tile,left:x,top:y});
    patches.push(await shieldPrint(shield));
  } else patches.push({input:tile,left:0,top:0});
  const jpeg = await sharp({create:{width:512,height:512,channels:3,background:'white'}})
    .composite(patches).jpeg({quality:91,chromaSubsampling:'4:4:4'}).toBuffer();
  const texture = doc.createTexture('Embroidered trim').setImage(jpeg).setMimeType('image/jpeg');
  return doc.createMaterial('Trim').setBaseColorTexture(texture).setMetallicFactor(0).setDoubleSided(true);
}

async function paint(doc, prim, flat, zone) {
  const mat = prim.getMaterial(), name = mat.getName(), pos = prim.getAttribute('POSITION');
  const img = mat.getBaseColorTexture();
  const uv = prim.getAttribute('TEXCOORD_0') || doc.createAccessor().setBuffer(pos.getBuffer())
    .setType('VEC2').setArray(new Float32Array(pos.getCount()*2));
  const fabric = name.startsWith('01'), kilim = name==='Woven saddlecloth';
  const shield = zone==='Shield';
  if (fabric || kilim || shield) {
    const white = new Uint8Array(3*uv.getCount()).fill(255);
    prim.setAttribute('COLOR_0',doc.createAccessor().setBuffer(pos.getBuffer())
      .setArray(white).setNormalized(true).setType('VEC3'));
  } else if (img) {
    const {data,info} = await sharp(img.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});
    const {width,height,channels} = info;
    const color = new Uint8Array(3*uv.getCount());
    for (let i=0; i<uv.getCount(); i++) {
      const [u,v] = uv.getElement(i, []);
      const px = Math.floor((u-Math.floor(u))*width), py = Math.floor((v-Math.floor(v))*height);
      for (let j=0; j<3; j++) {
        const value = data[(py*width+px)*channels+j]/255;
        const linear = value<=.04045 ? value/12.92 : ((value+.055)/1.055)**2.4;
        color[3*i+j] = Math.round(255*linear);
      }
    }
    prim.setAttribute('COLOR_0', doc.createAccessor().setBuffer(uv.getBuffer())
      .setArray(color).setNormalized(true).setType('VEC3'));
  } else tint(doc, prim);
  prim.setAttribute('TEXCOORD_0',uv);
  for (let i=0; i<uv.getCount(); i++) {
    const [u,v] = uv.getElement(i,[]);
    const [x,y,z] = pos.getElement(i,[]);
    if (fabric) {
      uv.setElement(i,[u/8,(v+3)/8]);
    } else if (kilim) {
      uv.setElement(i,[u,.75*v]);
    } else if (shield) {
      uv.setElement(i,[(.5+350*(x+.32))/512,(288.5+350*(.74-y))/512]);
    } else {
      uv.setElement(i,[.75,.88]);
      // Separate the layers of simplified armour. A few millimetres of
      // extra clearance keep the shirt under the plates and straps over them.
      if (zone==='Body') {
        if(name.startsWith('04')) pos.setElement(i,[x*.86, y, z<-.114 ? z : z-.014]);
        if(name.startsWith('03') && y>.23 && y<.63 && Math.abs(x)<.32 && z>-.25)
          pos.setElement(i,[x*1.035,y, z<0 ? z-.010 : z+.017]);
        if(name.startsWith('05') && y>.24 && y<.6 && Math.abs(x)<.20 && z>-.25)
          pos.setElement(i,[x*1.04,y,z<0 ? z-.022 : z+.028]);
        if(name.startsWith('02') && y>.67 && z>-.10)
          pos.setElement(i,[x*1.04,y,z+.012]);
      }
    }
  }
  prim.setMaterial(flat);
}

// Drop whole decorative components (studs, stitching) smaller than the given
// span in metres. Link coincident positions across UV seams for this test
// without welding skin weights or normals on the actual render mesh.
function omitTrim(p, span) {
  const pos = p.getAttribute('POSITION'), indices = p.getIndices().getArray();
  const parents = Array.from({length:pos.getCount()}, (_,i) => i);
  const root = i => i === parents[i] ? i : (parents[i] = root(parents[i]));
  const link = (i,j) => { parents[root(i)] = root(j); };
  const points = new Map();
  for (let i=0; i<pos.getCount(); i++) {
    const key = pos.getElement(i,[]).map(c => Math.round(c*100000)).join(',');
    if (points.has(key)) link(i,points.get(key));
    else points.set(key,i);
  }
  for (let i=0; i<indices.length; i+=3) {
    link(indices[i],indices[i+1]);
    link(indices[i],indices[i+2]);
  }
  const parts = new Map();
  for (const index of indices) {
    const id = root(index);
    if (!parts.has(id)) parts.set(id, {ids:[], min:Array(3).fill(Infinity), max:Array(3).fill(-Infinity)});
    const part = parts.get(id);
    part.ids.push(index);
    const v = pos.getElement(index,[]);
    for (let j=0; j<3; j++) {
      part.min[j] = Math.min(part.min[j],v[j]);
      part.max[j] = Math.max(part.max[j],v[j]);
    }
  }
  const keep = [...parts.values()].filter(part => part.max.some((x,j) => x-part.min[j]>=span));
  p.getIndices().setArray(new Uint32Array(keep.flatMap(part => part.ids)));
  compactPrimitive(p);
}

// Targets in the original GLBs' primitive order. Optimise the horse's body,
// bridle, hooves and hair separately so thin moving limbs survive reduction.
const budgets = {
  Body:[820,340,890,375,170,218],
  'Bow.001':[16,172,186],
  Mantle:[176,56],
  Shield:[60,112,96],
  Stirrups:[30,0],
  Sword:[48,56],
  Volume:[1570,72,0,88,80,52,40,0,0,355,330,90,66,48,292,0,0,167,0,0,225,36,0],
};
async function lowDetail(doc) {
  const flat = await atlas(doc);
  const trim = {simplify: (indices, positions, stride, count, error) =>
    MeshoptSimplifier.simplify(indices,positions,stride,count,error,['Prune'])};
  for (const mesh of doc.getRoot().listMeshes()) {
    const zone = mesh.getName();
    const parts = mesh.listPrimitives();
    if (budgets[zone]?.length !== parts.length) throw new Error('Unknown primitive layout: ' + zone);
    for (const [i,p] of parts.entries()) {
      const name = p.getMaterial().getName();
      const triangles = budgets[zone][i];
      if (!triangles) { mesh.removePrimitive(p); continue; }
      if (name.startsWith('19') && zone==='Shield') omitTrim(p,.09);
      if (name.startsWith('19') && zone==='Body') omitTrim(p,.355);
      if (name.startsWith('05') && zone==='Body') omitTrim(p,.04);
      const ratio = Math.min(1,3*triangles/p.getIndices().getCount());
      const fragile = /^(01|02|03|05)/.test(name) || zone==='Bow.001' ||
        (zone==='Volume' && !['Aged brass','Enamel'].includes(name));
      let error = fragile ? .022 : .048;
      if (name.startsWith('03')) error = .020;
      if (name.startsWith('05') || name==='Enamel') error = .019;
      if (zone==='Bow.001') error = .009;
      if (name==='Walnut leather' || name==='Oiled tack') error = .0038;
      simplifyPrimitive(p, {simplifier:fragile ? MeshoptSimplifier : trim, ratio, error});
      if (!p.getIndices().getCount()) { mesh.removePrimitive(p); continue; }
      if (zone==='Volume') sculpt(p);
      if (name.startsWith('Copper bay')) groom(p);
      await paint(doc,p,flat,zone);
    }
    merge(mesh, mesh.listPrimitives());
  }
}

for (const id of ['rider', 'enemy', 'horse']) for (const low of [false,true]) {
  const doc = await io.read(join(src, id + '.glb'));
  doc.setLogger(new Logger(Logger.Verbosity.WARN));
  const root = doc.getRoot();
  for (const n of root.listNodes()) if (n.getMesh()) n.setName('Part_' + n.getName());
  for (const a of root.listAnimations()) if (['jump','mount','ride_bow'].includes(a.getName())) a.dispose();
  if (low) {
    for (const m of root.listMaterials()) {
      m.setMetallicRoughnessTexture(null).setNormalTexture(null).setOcclusionTexture(null);
    }
    for (const mesh of root.listMeshes()) {
      for (const p of mesh.listPrimitives()) p.setAttribute('TANGENT', null);
    }
    await doc.transform(prune(), weld());
    await lowDetail(doc);
  } else {
    await detail(doc,id);
    await doc.transform(prune(),weld());
  }
  if (id !== 'horse') {
    batchParts(root, 'Shield', 'Sword');
  }
  if (low) await doc.transform(prune(), weld());
  await doc.transform(dedup(), prune());
  const name = low ? id + '-low' : id;
  await io.write(join(dst, name + '.glb'), doc);
  console.log(name, root.listMeshes().flatMap(m => m.listPrimitives())
    .reduce((sum,p) => sum + p.getIndices().getCount()/3,0), 'triangles');
}
