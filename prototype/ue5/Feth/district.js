// Static scenery from the open Baku Drive packs. See prepare_district.py.
// Positions use signed centimetres (near) and decimetres (horizon). Keep the
// integer buffer on the GPU to avoid a second, larger array for each site.
import * as THREE from 'three';
import {caspian} from './sea.js';
import {facade} from './art.js';

const DETAIL = 1, BATTLE = 2, SURVEY = 4, OUTER = 8, FOLIAGE = 16;
// The distant layer uses its own bits. The lower three identify the sites.
const SILHOUETTE = 8, FOOTPRINT = 16;

// A single repeating bay breaks up the large distant extrusion walls.
// Footprints and roof heights come from the map. The windows are illustrative.
function skylineMaterial() {
  const data = new Uint8Array(32*32*4);
  data.fill(255);
  for (let y = 7; y <= 25; y++) {
    for (let x = 9; x <= 22; x++) {
      const frame = x === 9 || x === 22 || y === 7 || y === 25;
      const shade = y === 24 ? [46,55,59] : [68,85,103];
      data.set([...(frame ? [183,174,166] : shade),255],(y*32+x)*4);
    }
  }
  const map = new THREE.DataTexture(data,32,32);
  map.generateMipmaps = true;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  return new THREE.MeshBasicMaterial({map,vertexColors:true,side:THREE.DoubleSide});
}

function wallUV(pos) {
  const uv = new Float32Array(pos.length*2/3);
  for (let i = 0; i < pos.length; i += 9) {
    // Each wall has one vertical edge. Roof and hillside triangles keep
    // neutral white texels at (0,0), independent of the slope of the land.
    const pair = pos[i] === pos[i+3] && pos[i+2] === pos[i+5] ||
      pos[i+3] === pos[i+6] && pos[i+5] === pos[i+8];
    if (!pair) continue;
    const dx = pos[i+6] - pos[i], dz = pos[i+8] - pos[i+2];
    const scale = 1 / (32 * Math.hypot(dx,dz));
    if (!Number.isFinite(scale)) continue;
    for (let j = i; j < i+9; j += 3) {
      uv[j/3*2] = ((pos[j]-pos[i])*dx + (pos[j+2]-pos[i+2])*dz)*scale;
      uv[j/3*2+1] = pos[j+1] / 32;
    }
  }
  return new THREE.BufferAttribute(uv,2);
}

function crownMaterial() {
  // Vary groups of sunlit leaves across the fitted lobes. The same tile
  // repeats on every tree and mipmaps converge to a solid crown at distance.
  const side=128, pixels=new Uint8Array(side*side*4);
  let seed=71293;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<1780;i++){
    const a=2*Math.PI*random(), x=side*random(), y=side*random();
    const c=Math.cos(a),s=Math.sin(a),size=2+3*random(), light=90+random()*162;
    for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){
      const r=((dx*c+dy*s)**2+3*(dy*c-dx*s)**2)/(size*size);
      if(r>1)continue;
      const k=4*(((x+dx)&127)+side*((y+dy)&127));
      const grey=light*(1-.35*r);
      pixels[k]=pixels[k+1]=pixels[k+2]=grey;
      pixels[k+3]=255;
    }
  }
  const map=new THREE.DataTexture(pixels,side,side);
  map.generateMipmaps=true;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.needsUpdate=true;
  return new THREE.MeshBasicMaterial({map,vertexColors:true,side:THREE.DoubleSide,alphaTest:.48,color:new THREE.Color(2,2,2)});
}

async function load(filename, material, lowDetail, distantMaterial) {
  const distant=!!distantMaterial;
  const response = await fetch(new URL('./assets/district/' + filename, import.meta.url));
  if (!response.ok) throw new Error('Məhəllə yüklənmədi (' + response.status + ')');
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const raw = await new Response(stream).arrayBuffer();
  const size = new DataView(raw).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, size)));
  const district = new THREE.Group();
  district.name = 'District ' + header.model;
  district.scale.setScalar(1 / header.scale);
  district.userData = header.stats;
  const finishes = new Map();
  let crown;
  for (const [offset, count, flags, sheet] of header.blocks) {
    if (!distant && lowDetail && (flags & (DETAIL | FOLIAGE))) continue;
    if (distant && (flags & (lowDetail ? SILHOUETTE : FOOTPRINT))) continue;
    const windowed = distant && !lowDetail && !(flags & SILHOUETTE);
    const start = 4 + size + offset;
    const pos = new Int16Array(raw, start, count * 3);
    const color = new Uint8Array(raw, start + count * 6, count * 3);
    for (let i = 0; i < color.length; i++) color[i] = Math.round(color[i] * color[i] / 255);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(color, 3, true));
    if (windowed) g.setAttribute('uv', wallUV(pos));
    g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, windowed ? distantMaterial : material);
    if (!distant && flags & FOLIAGE) {
      // The old town is in centimetres. Project a 12.8 m repeating tile.
      const uv = new Float32Array(count*2);
      for (let i=0; i<count; i++) {
        uv[i*2]=(pos[i*3]+.63*pos[i*3+2])/1280;
        uv[i*2+1]=(pos[i*3+1]+.41*pos[i*3+2])/1280;
      }
      g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
      mesh.material = crown ??= crownMaterial();
    }
    if (sheet && !lowDetail) {
      const uvOffset = start + count*9 + (count%2);
      const uv = new Int16Array(raw,uvOffset,count*2);
      g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(uv,v=>v/2048),2));
      if (!finishes.has(sheet)) {
        const finish=material.clone();
        finishes.set(sheet,{finish, ready:facade(finish,'color-wall-'+sheet+'.webp')});
      }
      mesh.material = finishes.get(sheet).finish;
    }
    mesh.userData.flags = flags;
    mesh.castShadow = !distant && !lowDetail && !(flags & (DETAIL | FOLIAGE));
    district.add(mesh);
  }
  await Promise.all(Array.from(finishes.values(),v=>v.ready));
  return {district, header};
}

export async function createDistrict(scene, lowDetail, index) {
  const material = new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.DoubleSide});
  const cache = new Map();
  const horizon = load('horizon.bin', material, lowDetail, lowDetail ? material : skylineMaterial());
  // The Caspian is a continuous sea-level plane in the original city, too.
  const water = new THREE.Mesh(new THREE.PlaneGeometry(6600,6600),
    caspian(THREE,lowDetail));
  water.rotation.x = -Math.PI / 2;
  water.name = 'Xəzər';
  let current, selection, hidden = SURVEY;
  function setSurvey(enabled, rim = false) {
    hidden = enabled ? (BATTLE | OUTER) : SURVEY | (rim ? OUTER : 0);
    for (const block of current.children) {
      block.visible = !(block.userData.flags & hidden);
    }
  }
  async function setSite(index) {
    selection = index;
    if (!cache.has(index)) cache.set(index, load(index + '.bin', material, lowDetail).catch(error => {
      cache.delete(index);
      throw error;
    }));
    const [{district:next}, {district:outer, header}] = await Promise.all([cache.get(index), horizon]);
    if (selection !== index || next === current) return;
    if (current) scene.remove(current);
    current = next;
    scene.add(current);
    if (!outer.parent) scene.add(outer, water);
    const [yaw, x, y, z] = header.layouts[index];
    outer.rotation.y = yaw;
    outer.position.set(x,y,z);
    water.position.y = y + header.sea;
    // Each skyline block can be shared by multiple sites. Suppress only
    // the cutout occupied by the currently active full-resolution streets.
    for (const block of outer.children) {
      block.visible = !!(block.userData.flags & (1 << index));
    }
    for (const block of current.children) block.visible = !(block.userData.flags & hidden);
  }
  const eye = new THREE.Vector3();
  function update(camera, focus) {
    eye.copy(camera.position).multiplyScalar(100);
    // Small furniture, mouldings and road markings are a near-view pass.
    const overhead = camera.position.y - focus.y > 40;
    for (const block of current.children) {
      const flags = block.userData.flags;
      const sphere = block.geometry.boundingSphere;
      const distance = sphere.center.distanceTo(eye) - sphere.radius;
      block.visible = !(flags & hidden) &&
        (!(flags & DETAIL) || !overhead && distance < 8500);
    }
  }
  await setSite(index);
  return {setSite, setSurvey, update};
}
