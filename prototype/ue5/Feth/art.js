// Adapted Baku Drive models by orzazade and contributors, CC BY 4.0.
// Source, modifications and reproducible import in prepare_world.py.
import * as THREE from 'three';

// Coarser vertex clusters for software rendering, in each source mesh's
// local metres. Keep original face UVs, lighting normals and hard edges.
// The gameplay gate, archway clearance and paver lines retain full detail.
const softwareGrid = {
  OldCityCarved:.245, OldCityStudded:.245, OldCityArch:.24, OldCityShutters:.24,
  OldCityShebeke:.24, OldCityPlain:.24, OldCityBars:.24, OldCityBench:.24,
  OldCityTea:.24, OldCityWalnut:.16, OldCityBlue:.16, OldCityIron:.34,
  WallRun:.14, WallTower:.47, CarpetRack:.15, CypressB:.36,
  Caravanserai:.59, WallRunB:.15, WallRunC:.15, WallEnd:.15, OldCityVeranda:.16,
  OldCityNiche:.15,OldCityGas:.12,OldCityVine:.2,OldCityStone:.2,OldCityBracket:.1,
};

function coarsen(g, step) {
  const cells = new Map();
  const pos = g.attributes.position.array;
  const refs = [];
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i+1], z = pos[i+2];
    const key = (Math.round(x/step)*4096 + Math.round(y/step))*4096 + Math.round(z/step);
    let cell = cells.get(key);
    if (!cell) {
      cell = {x:0, y:0, z:0, count:0};
      cells.set(key,cell);
    }
    cell.x += x;
    cell.y += y;
    cell.z += z;
    cell.count++;
    refs.push(cell);
  }
  for (const [i,p] of refs.entries()) {
    g.attributes.position.setXYZ(i, p.x/p.count, p.y/p.count, p.z/p.count);
  }
  const idx = g.index.array;
  let end = 0;
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i], b = idx[i+1], c = idx[i+2];
    if (refs[a] === refs[b] || refs[b] === refs[c] || refs[a] === refs[c]) continue;
    idx[end++] = a;
    idx[end++] = b;
    idx[end++] = c;
  }
  g.setIndex(new THREE.BufferAttribute(idx.slice(0,end),1));
}

// Each vector component is a sequence of differences in its own bit width.
// Typed array stores reproduce the encoder's modular arithmetic exactly.
function readPlane(Type, bytes, start, size, components, origin, step){
  const data=new Type(bytes, start, size*components);
  const unpacked=origin?new Float32Array(data.length):new Type(data.length);
  let previous=0,index=0;
  for(let component=0;component<components;component++){
    for(let j=0;j<size;j++){
      data[index]+=previous;
      previous=data[index++];
      unpacked[j*components+component]=origin?origin[component]+step[component]*previous:previous;
    }
  }
  return unpacked;
}

const maps=new Map();
export function clearTextures(){
  maps.clear();
}
function texture(name){
  if(!maps.has(name)){
    const url=new URL('./assets/world/' + name, import.meta.url);
    const pending=new THREE.TextureLoader().loadAsync(url.href).then(tex=>{
      tex.name=name;
      tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
      tex.flipY=false;
      tex.anisotropy=8;
      if(name.startsWith('color-'))tex.colorSpace=THREE.SRGBColorSpace;
      return tex;
    });
    maps.set(name,pending);
    pending.catch(()=>{if(maps.get(name)===pending)maps.delete(name);});
  }
  return maps.get(name);
}
// Both layers already carry the mean plaster colour in their vertex tints.
// Undo that one factor when applying the original, full-colour window sheets.
export async function facade(material,name){
  material.map=await texture(name);
  material.color.setRGB(1/.40,1/.33,1/.26);
  material.userData.vertexAlbedo=true;
  return material;
}
export async function surface(def, lowDetail, ground=false) {
  const windows=def.color?.startsWith('color-wall-');
  const [color,normal,orm]=await Promise.all([
    !windows && def.color && texture(def.color),
    !lowDetail && def.normal && texture(def.normal),
    !lowDetail && def.orm && texture(def.orm)
  ]);
  const material=lowDetail?new THREE.MeshLambertMaterial():new THREE.MeshStandardMaterial();
  material.name=def.name || 'Paving';
  material.vertexColors=!ground;
  material.side=ground?THREE.FrontSide:THREE.DoubleSide;
  if(def.base)material.color.fromArray(def.base);
  if(color)material.map=color;
  if(windows && !lowDetail)await facade(material,def.color);
  if(!lowDetail){
    material.metalness=def.metal??0;
    material.roughness=def.rough??1;
    if(orm){
      material.roughnessMap=material.aoMap=orm;
      if(def.metal)material.metalnessMap=orm;
      material.aoMapIntensity=.85;
    }
    if(normal){
      material.normalMap=normal;
      material.normalScale.setScalar(ground?1.05:.88);
    }
    if(def.name==='Glass' || def.name==='HeroGlass'){
      material.metalness=.75;
      material.roughness=.36;
      material.envMapIntensity=1.05;
    }
  }
  return material;
}

export async function packet(name) {
  const r=await fetch(new URL('./assets/world/' + name + '.bin',import.meta.url));
  if(!r.ok)throw Error(name+' ('+r.status+')');
  const raw=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n=new DataView(raw).getUint32(0,true);
  const {models, extra}=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,n)));
  function geometry(part){
    const {points,indices}=part, start=4+n+part.byte;
    const g=new THREE.BufferGeometry();
    if(part.native){
      const floats=(offset,w)=>new Float32Array(readPlane(Uint32Array,raw,start+offset*points,points,w).buffer);
      g.setAttribute('position',new THREE.BufferAttribute(floats(0,3),3));
      g.setAttribute('uv',new THREE.BufferAttribute(floats(12,2),2));
      g.setAttribute('normal',new THREE.BufferAttribute(floats(20,3),3));
      g.setAttribute('color',new THREE.BufferAttribute(readPlane(Uint8Array,raw,start+32*points,points,3),3,true));
      const firstIndex=start+Math.ceil(35*points/4)*4;
      g.setIndex(new THREE.BufferAttribute(readPlane(Uint32Array,raw,firstIndex,indices,1),1));
      return g;
    }
    const pos=readPlane(Uint16Array,raw,start,points,3,part.origin,part.step);
    const uv=readPlane(Uint16Array,raw,start+6*points,points,2,part.uv0,part.uvStep);
    const normal=readPlane(Int8Array,raw,start+10*points,points,3);
    const col=readPlane(Uint8Array,raw,start+13*points,points,3);
    const idx=readPlane(points>65535?Uint32Array:Uint16Array,raw,start+16*points,indices,1);
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    g.setAttribute('normal',new THREE.BufferAttribute(normal,3,true));
    g.setAttribute('color',new THREE.BufferAttribute(col,3,true));
    g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    g.setIndex(new THREE.BufferAttribute(idx,1));
    return g;
  }
  return {models,extra,geometry};
}

// A small fraction of the source normals are zero-length (not a direction).
// Normalising zero in the vertex shader emits NaN on several WebGL drivers.
// Keep every valid normal bit-for-bit, filling only the missing directions in
// a separate rendering attribute with area-weighted adjacent face normals.
export function litGeometry(g){
  const {position,normal}=g.attributes;
  const data=normal.array;
  let empty=false;
  for(let i=0;i<data.length;i+=3){
    if(!data[i] && !data[i+1] && !data[i+2]){empty=true;break;}
  }
  if(!empty)return g;
  const saved=normal.clone();
  const accum=new Float32Array(data.length);
  const p=position.array,indices=g.index.array;
  function fill(k,x,y,z){
    if(data[k] || data[k+1] || data[k+2])return;
    accum[k]+=x;accum[k+1]+=y;accum[k+2]+=z;
  }
  for(let i=0;i<indices.length;i+=3){
    const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2];
    const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
    const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2];
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
    fill(a,nx,ny,nz);fill(b,nx,ny,nz);fill(c,nx,ny,nz);
  }
  for(let k=0;k<data.length;k+=3){
    if(data[k] || data[k+1] || data[k+2])continue;
    const x=accum[k],y=accum[k+1],z=accum[k+2];
    const length=Math.hypot(x,y,z);
    if(length>1.e-15)saved.setXYZ(k/3,x/length,y/length,z/length);
    else saved.setXYZ(k/3,0,1,0);
  }
  g.setAttribute('normal',saved);
  return g;
}

export async function loadBaku(lowDetail=false){
  const {models,extra,geometry}=await packet('icheri');
  const kit={};
  const finishes=new Map();
  await Promise.all(Object.entries(models).map(async ([name,[part]])=>{
    const g=litGeometry(geometry(part));
    if(lowDetail && softwareGrid[name])coarsen(g,softwareGrid[name]);
    if(!finishes.has(part.surface.name))finishes.set(part.surface.name,surface(part.surface,lowDetail));
    g.userData.surface=await finishes.get(part.surface.name);
    kit[name]=g;
  }));
  Object.defineProperty(kit,'data',{value:extra});
  return kit;
}

export async function pavingSurface(kit,key,lowDetail){
  return surface(kit.data.ground[key], lowDetail, true);
}

// The three towers share a district-scale mesh budget, never an anchor or a transform.
export async function monument(layout, detail, skyline=false){
  // Preserve the stone silhouette at low detail when the camera rides
  // through the landmark. Other landmarks stay beyond the playable court.
  const compact=detail==='low' && layout.model!=='DoubleGates';
  const suffix=compact?'-lite':detail==='high'?'':'-medium';
  const pkg=await packet(skyline?'skyline':layout.model+suffix);
  const root=new THREE.Group();
  root.name=skyline?'Alov qüllələri':layout.model;
  for(const [name,parts] of Object.entries(pkg.models)){
    const obj=new THREE.Group();
    obj.name=name;
    const [x,y,z,turn]=layout.marks[name];
    obj.position.set(x,y,z);
    obj.rotation.y=turn;
    root.add(obj);
    const materials=await Promise.all(parts.map(p=>surface(p.surface,detail==='low')));
    parts.forEach((p,i)=>{
      const g=litGeometry(pkg.geometry(p));
      const mesh=new THREE.Mesh(g,materials[i]);
      mesh.name=p.surface.name;
      mesh.receiveShadow=mesh.castShadow=!skyline;
      obj.add(mesh);
    });
  }
  return root;
}
