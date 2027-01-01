// Adapted Baku Drive models by orzazade and contributors, CC BY 4.0.
// Source, modifications and reproducible import in prepare_world.py.
import * as THREE from 'three';

// Coarser vertex clusters for software rendering, in each source mesh's
// local metres. Keep original face UVs, lighting normals and hard edges.
// The gameplay gate, archway clearance and paver lines retain full detail.
const softwareGrid = {
  OldCityCarved:.245, OldCityStudded:.245, OldCityArch:.24, OldCityShutters:.24,
  OldCityShebeke:.24, OldCityPlain:.24, OldCityBars:.24, OldCityBench:.24,
  OldCityTea:.24, OldCityWalnut:.34, OldCityBlue:.34, OldCityIron:.34,
  WallRun:.14, WallTower:.47, CarpetRack:.15, CypressB:.36,
  Caravanserai:.93, DoubleGates:.75, MaidenTower:1.1, ShirvanshahPalace:.84, FlameNorth:10,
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

async function loadBaku(lowDetail) {
  const response = await fetch(new URL('./assets/world/icheri.bin', import.meta.url));
  if (!response.ok) throw new Error('İçərişəhər modelləri yüklənmədi (' + response.status + ')');
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const raw = await new Response(stream).arrayBuffer();
  const size = new DataView(raw).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, size)));
  const models = {};
  const textures = new Map();
  const loader = new THREE.TextureLoader();
  for (const [name, [offset, count, n, min, scale, albedo]] of Object.entries(header)) {
    if (lowDetail && ['OldCityLantern','OldCityVine','Pots','Fountain','OliveA'].includes(name)) continue;
    const start = 4 + size + offset;
    const q = new Uint16Array(raw, start, count * 3);
    const pos = Float32Array.from(q, (v, i) => v * scale[i % 3] + min[i % 3]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(raw, start + count * 6, count * 3), 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(raw, start + count * 9, count * 3), 3, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw, start + count * 12, n), 1));
    if (albedo) {
      const packed = new Int16Array(raw,start + count * 12 + n * 2,count * 2);
      g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(packed, v => v / 4096),2));
      if (!textures.has(albedo)) {
        const url = new URL('./assets/world/' + albedo + '.webp', import.meta.url);
        textures.set(albedo,loader.loadAsync(url.href).then(map => {
          map.flipY = false;
          map.colorSpace = THREE.SRGBColorSpace;
          map.wrapS = map.wrapT = THREE.RepeatWrapping;
          map.anisotropy = lowDetail ? 1 : 4;
          return new THREE.MeshLambertMaterial({vertexColors:true, map, side:THREE.DoubleSide});
        }));
      }
      g.userData.surface = textures.get(albedo);
    }
    if (name === 'FlameNorth') {
      const uv = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        uv[2 * i] = (pos[i * 3] + pos[i * 3 + 2]) / 11;
        uv[2 * i + 1] = pos[i * 3 + 1] / 13;
      }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    }
    if (lowDetail && softwareGrid[name]) coarsen(g, softwareGrid[name]);
    models[name] = g;
  }
  await Promise.all(textures.values());
  for (const g of Object.values(models)) g.userData.surface = await g.userData.surface;
  return models;
}

// Consistent stone markings and landscaping across site changes.
function seedRandom(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function texture(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function stoneMap() {
  const rand = seedRandom(300);
  return texture(1024, (c, s) => {
    c.fillStyle = '#897766';
    c.fillRect(0, 0, s, s);
    const row = s / 16;
    for (let j = 0; j < 16; j++) {
      let x = j % 2 * row;
      for (let i = 0; i < 8; i++) {
        const end = (i + 1) * row * 2 + j % 2 * row + (i < 7 ? (rand() - .5) * 62 : 0);
        const light = 69 + rand() * 12;
        const color = 'hsl(' + (30 + rand() * 7) + ', ' + (14 + rand() * 7) + '%, ' + light + '%)';
        for (const a of [x, x - s]) {
          c.beginPath();
          c.roundRect(a + .8, j * row + .7, end - x - 1.6, row - 1.4, 2 + rand() * 3);
          c.fillStyle = color;
          c.fill();
          c.strokeStyle = '#52413255';
          c.lineWidth = 2;
          c.stroke();
          c.fillStyle = '#fff9d68c';
          c.fillRect(a + 4, j * row + 2, end - x - 8, 1.6);
        }
        x = end;
      }
    }
    // Patina and pitted limestone.
    for (let i = 0; i < 5800; i++) {
      c.fillStyle = rand() < .55 ? '#68473a0a' : '#ffefcf08';
      c.beginPath();
      c.ellipse(rand() * s, rand() * s, 1 + rand() ** 4 * 21, 1 + rand() ** 4 * 12, rand(), 0, 2 * Math.PI);
      c.fill();
    }
    const frame = c.getImageData(0, 0, s, s);
    const data = frame.data;
    for (let i = 0; i < data.length; i += 4) {
      const grain = 17 * (rand() + rand() - 1);
      for (let k = i; k <= i + 2; k++) data[k] += grain;
    }
    c.putImageData(frame, 0, 0);
  });
}

function paving(scene, lowDetail) {
  const map = stoneMap();
  if (lowDetail) map.anisotropy = 1;
  function pavement(x, z, w, d, scale, tint, height) {
    const geometry = new THREE.PlaneGeometry(w, d);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / scale, uv.getY(i) * d / scale);
    const slab = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({map, color: tint}));
    slab.rotation.x = -Math.PI / 2;
    slab.position.set(x, height, z);
    slab.receiveShadow = true;
    scene.add(slab);
  }
  pavement(0, 0, 205, 205, 5.6, 0xeadcc5, -.018);
  // Two subtly lighter routes delineate the central gate and open flank.
  for (const [x, width] of [[0, 4.4], [14, 6.6]]) {
    pavement(x, 0, width, 62, 7.2, 0xfffbec, -.011);
    for (const sign of [-1, 1]) {
      const edge = x + sign * (width * .5 + .18);
      pavement(edge, 0, .39, 62, 6.3, 0x9c8b7c, -.008);
      pavement(edge, 0, .22, 62, 6.3, 0xe3be91, -.005);
    }
  }
  for (const x of [-9.45,21.45]) pavement(x,-2,2.75,64,5.35,0xd6c5aa,.124);
  // Baked contact shade also works on devices without shadow maps.
  const shade = texture(128, (c, s) => {
    const g = c.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
    g.addColorStop(0, '#2f1513ab');
    g.addColorStop(.5, '#2f15135b');
    g.addColorStop(1, '#2f151300');
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);
  });
  const shadow = new THREE.MeshBasicMaterial({map: shade, transparent: true, depthWrite: false});
  const areas = [[0,0,19,4], [-1.9,5.55,3.9,2]];
  if (lowDetail) areas.push([-1.8,-1.1,22,7], [20.5,-2,10,92]);
  for (const x of [-8.8, 20.8]) areas.push([x,0,6,89]);
  for (const x of [-6.5, 6.5]) areas.push([x,0,6.4,4]);
  for (const [x, z, w, d] of areas) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), shadow);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, -.002, z);
    scene.add(mesh);
  }
}

// North is -z. Preserve the atlas coordinates relative to each landmark
// beyond the central M0 playfield. One compact vertex-colour mesh per site.
function cityBlocks(map, site, facades, radius) {
  const [x0, y0] = map.sites[site];
  const dz = [35, 54, 61][site];
  const pos = [], rgb = [], uv = [];
  const rand = seedRandom(site + 3880);
  const tints = [0xbd876d, 0xd2b096, 0x958477, 0xb9a180, 0xa56b50];
  const paint = new THREE.Color();
  function triangle(a, b, c) {
    for (const p of [a,b,c]) {
      pos.push(...p);
      rgb.push(paint.r, paint.g, paint.b);
    }
  }
  for (const ring of map.roofs) {
    const h = ring[0];
    const shape = [];
    for (let i = 1; i < ring.length; i+=2) {
      shape.push(new THREE.Vector2(ring[i]-x0+[4,-8,1][site], y0-ring[i+1]-dz));
    }
    if (!shape.some(p => p.lengthSq() < radius ** 2)) continue;
    const box = new THREE.Box2().setFromPoints(shape);
    // Keep the streets, landmark meshes and camera orbit unobstructed.
    if (box.min.x < 32 && box.max.x > -20 && box.min.y < 46 &&
        box.max.y > -[40,75,91][site]) continue;
    const faces = THREE.ShapeUtils.triangulateShape(shape, []);
    const top = shape.map(p => [p.x,h,p.y]);
    paint.setHex(tints[Math.floor(rand() * tints.length)]);
    for (const [a,b,c] of faces) {
      triangle(top[a], top[b], top[c]);
      uv.push(.1,.1,.1,.1,.1,.1);
    }
    paint.setHex(rand() < .45 ? 0xe3cda4 : 0xd1ba95);
    for (let i = 0; i < top.length; i++) {
      const a = top[i], b = top[(i+1) % top.length];
      const footA = [a[0], -.25, a[2]], footB = [b[0], -.25, b[2]];
      triangle(a, b, footA);
      triangle(footA, b, footB);
      const u = Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/2.8);
      const v = Math.round(h/3.4);
      uv.push(0,v, u,v, 0,0, 0,0, u,v, u,0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, facades);
  mesh.name = 'İçərişəhər · Baku Drive / OpenStreetMap';
  return mesh;
}

export async function createWorld(scene, map, lowDetail = false) {
  const models = await loadBaku(lowDetail);
  paving(scene, lowDetail);
  const rand = seedRandom(1413);
  const cube = new THREE.BoxGeometry();
  const tint = new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide});
  const solid = new THREE.MeshLambertMaterial();
  const glass = new THREE.MeshPhongMaterial({
    map: texture(128, (c, s) => {
      c.fillStyle = '#3074a5';
      c.fillRect(0,0,s,s);
      for (let i = 0; i < s; i += 16) {
        c.fillStyle = '#a3d5ee';
        c.fillRect(i,0,1,s);
        c.fillRect(0,i, s,2);
        c.fillStyle = '#173452';
        c.fillRect(0,i+2,s,3);
      }
    }), shininess: 28, specular: 0xdddddd, side: THREE.DoubleSide
  });
  const batches = new Map();
  function block(group, name, x, y, z, w=1, h=w, d=w, turn=0, color=0xffffff) {
    const list = batches.get(group) || new Map();
    batches.set(group,list);
    const objects = list.get(name) || [];
    list.set(name,objects);
    const transform = new THREE.Matrix4().makeRotationY(turn);
    transform.scale(new THREE.Vector3(w, h, d));
    transform.setPosition(x, y, z);
    objects.push([transform, color]);
  }
  function group(name) {
    const g = new THREE.Group();
    g.name = name;
    scene.add(g);
    return g;
  }
  const scenery = group('Bakı');
  const sites = ['Qoşa qala qapıları','Qız qalası','Şirvanşahlar sarayı'].map(group);
  if (map) {
    // Repeating windows on the georeferenced background walls. Roof colours
    // and the actual footprint outline come from the district mesh.
    const windows = texture(128, (c, s) => {
      c.fillStyle = '#f7f6f1';
      c.fillRect(0,0,s,s);
      c.fillStyle = '#b7a99c';
      c.fillRect(0,0,s,6);
      c.fillRect(34,30,60,71);
      c.fillStyle = '#766759';
      c.fillRect(39,33,50,61);
      c.fillStyle = '#565561';
      c.fillRect(41,39,45,55);
      c.fillStyle = '#c4b9af';
      c.fillRect(62,35,3,61);
      c.fillRect(39,54,50,3);
      c.fillRect(30,95,68,7);
    });
    const facades = new THREE.MeshLambertMaterial({map:windows, vertexColors:true, side:THREE.DoubleSide});
    sites.forEach((site, i) => site.add(cityBlocks(map,i,facades,lowDetail ? 90 : 165)));
  }
  block(sites[0], 'DoubleGates', 4, -.1, -35, 1.05);
  block(sites[1], 'MaidenTower', -8, -.12, -54, .73,.73,.73, -.3);
  block(sites[2], 'ShirvanshahPalace', 1, -.2, -61, .74);
  for (const [x,z,s,a] of [[22,-80,.190,.48],[35,-87,.175,2.8],[45,-77,.155,1.4]]) {
    block(scenery,'FlameNorth',x,-1,z,s,s,s,a);
  }
  block(scenery,'Caravanserai', 6, -.2, 38, 1.28,1.28,1.28,Math.PI);
  // All gameplay positions are in metres. x is east and -z is north.
  const battlements = [];
  function fortress(name, l, r, height) {
    const g = group(name);
    const box = new THREE.Box3(new THREE.Vector3(l,0,-1.25),new THREE.Vector3(r,height,1.25));
    const ghost = tint.clone();
    ghost.transparent = true;
    ghost.depthWrite = false;
    ghost.opacity = .14;
    ghost.side = THREE.FrontSide;
    battlements.push({g,box,ghost});
    return g;
  }
  const arch = fortress('Tağ',-1.85,1.85,5.35);
  battlements[0].box.min.y = 2.85;
  block(arch,'StoneArch',0,-.03,0,1.6/1.5,1.26,1.18);
  for (const s of [-1,1]) {
    const x = 4.8*s;
    const wall = fortress('Qala divarı',x-3.2,x+3.2,6.5);
    block(wall,'WallRun',4.52*s,-.04,0,1.39,.64,1.1);
    block(wall,'WallTower',6.62*s,-.02,0,.396,.66,.605);
    if (!lowDetail) for (const f of [-1,1]) {
      block(wall,'OldCityLantern',2.45*s,2.37,f*.94,.7,.7,.7,f < 0 ? Math.PI : 0);
    }
  }
  // Single low cover. Keep its footprint aligned with the original M0 bounds.
  const half = 2.25 / 2;
  for (let i=0; i<3; i++) {
    const count = 2 + i%2;
    for (let j=0; j<count; j++) {
      block(scenery,'Box',-3+(j+.5)*2*half/count,.16+.32*i,5.5,
        2*half/count-.015,.312,.976,0, i%2 ? 0x9e8062 : 0xbda385);
    }
  }
  block(scenery,'Box',-1.875,1.01,5.5,2.25,.135,1,0,0xd5bb92);

  const sides = [];
  const choose = list => list[Math.floor(rand()*list.length)];
  for (const sign of [-1,1]) {
    const row = group('İçərişəhər');
    const x = sign < 0 ? -9.45 : 21.45;
    const a = -sign * Math.PI/2;
    sides.push({row,sign,x});
    block(row,'Box',x,0,-2,2.76,.24,64,0,0xc1a987);
    for (let k = 0; k < 64; k++) {
      const stone = k%3===0 ? 0xbdab91 : 0xd4c0a4;
      block(row,'Box',x-sign*1.295,.075,k-33.5,.26,.15,.987,0,stone);
    }
    for (let i = 0; i < 8; i++) {
      const z = -29.3 + i * 7.8;
      const eaves = 6.58 + rand()*.65;
      const roof = choose([0x7f543b,0x945c46,0x5d655f,0x785b46]);
      const facade = x + sign * (.4 + rand()*.6);
      block(row,'Box',facade+sign*3.25,eaves/2,z,6.01,eaves,7.8,0,0xb9a282);
      block(row,'Box',facade+sign*3,eaves,z,6.9,.25,8,0,roof);
      for (const y of [3.39,6.6]) {
        block(row,'Box',facade,y,z,.69,.165,7.81,0,0xd1bc95);
      }
      for (let j = -1; j <= 1; j++) {
        const ground = j ? choose(['Tea','Plain','Arch','Bars','Bench']) : choose(['Studded','Carved']);
        const upper = j ? choose(['Shutters','Shebeke','Arch']) : choose(['Blue','Iron','Walnut']);
        block(row,'OldCity'+ground,facade,.1,z+2.6*j,1,1,1,a);
        block(row,'OldCity'+upper,facade,3.4,z+2.6*j,1,1,1,a);
      }
      if (!lowDetail) block(row,'OldCityLantern',facade-sign*.14,2,z+1.15,.85,.85,.85,a);
      if (!lowDetail && i%2===0) block(row,'OldCityVine',facade-sign*.25,1.67,z-1.38,1,1,1,a);
      const prop = choose(['CarpetRack','Fountain','Pots']);
      if (!lowDetail || prop === 'CarpetRack') block(row,prop,facade-sign*.8,.13,z-2.6,1,1,1,a);
      const tree = i%2===1 ? 'CypressB' : 'OliveA';
      const breadth = .92+rand()*.45, treeHeight = 1+rand()*.32, rotation = rand()*Math.PI;
      if (!lowDetail || tree === 'CypressB') {
        block(row,tree,x-sign*.45,.1,z+2.55,breadth,treeHeight,1,rotation);
      }
      // Roofline and rear terraces.
      const top = 5+rand()*3.5;
      block(row,'Box',x+sign*12,top/2,z,11,top,8,0,0xcfbfa1);
      block(row,'Box',x+sign*12,top,z,11.3,.22,8,0,0x9e7254);
      for (let k=0; k<2; k++) {
        block(row,'Box',facade+sign*(1+rand()*3),eaves+.28,z+rand()*4-2,.62,.58,.6,0,0xd2b390);
      }
      if (!lowDetail) block(row,'CypressB',x+sign*18.5,0,z,1.6,1.6,1.6,0);
    }
    for (let i=0; i<(lowDetail ? 4 : 7); i++) {
      block(scenery,'CypressB',sign*(12+rand()*6)+5,0,-32-i*1.2,1.32,1.5,1.5,0);
    }
  }

  // Each district uses one GPU submission per distinct model.
  for (const [district, list] of batches) {
    for (const [name, objects] of list) {
      const material = name==='Box' ? solid : name==='FlameNorth' ? glass : (models[name].userData.surface || tint);
      const mesh = new THREE.InstancedMesh(name==='Box' ? cube : models[name], material, objects.length);
      for (const [i,[matrix,color]] of objects.entries()) {
        mesh.setMatrixAt(i,matrix);
        if (material===solid) mesh.setColorAt(i,new THREE.Color(color));
      }
      mesh.name = name;
      mesh.userData.normal = material;
      mesh.castShadow = name === 'Box' || name.startsWith('Wall') || name==='StoneArch'
        || name==='OliveA' || name==='CypressB';
      mesh.receiveShadow = material!==glass;
      district.add(mesh);
    }
  }
  function setSite(index) {
    sites.forEach((s,i) => s.visible = i === index);
  }
  setSite(0);
  const ray = new THREE.Ray();
  const hit = new THREE.Vector3();
  function update(camera, focus) {
    const p = camera.position;
    const distance = p.distanceTo(focus);
    ray.origin.copy(p);
    ray.direction.subVectors(focus,p).normalize();
    for (const {g,box,ghost} of battlements) {
      const inFront = p.y < 23 && (box.containsPoint(p) ||
        (ray.intersectBox(box,hit) && p.distanceTo(hit) < distance-.06));
      for (const obj of g.children) obj.material = inFront ? ghost : obj.userData.normal;
    }
    for (const {row,sign,x} of sides) {
      const clearance = (x-p.x)*sign;
      row.visible = clearance > .92 || p.y > 15;
      for (const child of row.children) {
        if (child.name === 'CypressB' || child.name === 'OliveA' || child.name === 'OldCityLantern') {
          child.visible = clearance > 3.15 || p.y > 8;
        }
      }
    }
    for (const mesh of scenery.children) {
      if (mesh.name === 'Caravanserai') mesh.visible = p.z < 27 || p.y > 21;
    }
    for (const site of sites) {
      for (const child of site.children) child.visible = p.z > -31 || p.y > 25;
    }
  }
  return {update,setSite};
}
