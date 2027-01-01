// Run with Node >=18 and dependencies installed beside this script:
// npm install --no-save @gltf-transform/core@4.2.1 @gltf-transform/functions@4.2.1 meshoptimizer@0.24.0 sharp@0.34.3
// node prepare-actors.mjs ../../m1/assets /workspace/qala-web/feth/assets/actors
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { NodeIO, Logger } from '@gltf-transform/core';
import { compactPrimitive, simplify, simplifyPrimitive, prune, weld, joinPrimitives, dedup } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';

const [, , src, dst] = process.argv;
await mkdir(dst, { recursive: true });
await MeshoptSimplifier.ready;
const io = new NodeIO();

// The horse has 22 solid materials. Multiply their linear base colours into
// the artist's vertex colours and keep the woven saddle cloth textured.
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
  const parts = mesh.listPrimitives().filter(p => !p.getMaterial().getBaseColorTexture());
  const coat = doc.createMaterial('Bay').setMetallicFactor(0).setRoughnessFactor(.78);
  for (const p of parts) {
    tint(doc, p);
    p.setAttribute('TEXCOORD_0', null).setMaterial(coat);
  }
  merge(mesh, parts);
}

// Body and mantle are always drawn together, as are shield and sword.
// Their materials and skeletons coincide in both source files.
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

// Bake the albedo to vertex colours for a cheaper one-pass material per
// visible body part. Sample the repeated UVs in sRGB before converting.
async function paint(doc, prim, flat) {
  const img = prim.getMaterial().getBaseColorTexture();
  if (img) {
    const {data,info} = await sharp(img.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});
    const {width,height,channels} = info;
    const uv = prim.getAttribute('TEXCOORD_0');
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
  prim.setAttribute('TEXCOORD_0',null).setMaterial(flat);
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
  Body:[550,135,590,300,240,128],
  'Bow.001':[16,172,186],
  Mantle:[95,20],
  Shield:[60,88,106],
  Stirrups:[30,0],
  Sword:[48,56],
  Volume:[1340,72,0,88,80,52,40,0,0,330,180,80,66,48,120,0,0,30,0,0,105,36,0],
};
async function lowDetail(doc) {
  const flat = doc.createMaterial('Dyed leather').setMetallicFactor(0);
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
      const fragile = name.startsWith('05') || name.startsWith('03') || zone==='Bow.001' ||
        (zone==='Volume' && !['Aged brass','Enamel'].includes(name));
      let error = fragile ? .022 : .048;
      if (name.startsWith('03')) error = .020;
      if (name.startsWith('05') || name==='Enamel') error = .019;
      if (zone==='Bow.001') error = .009;
      simplifyPrimitive(p, {simplifier:fragile ? MeshoptSimplifier : trim, ratio, error});
      if (!p.getIndices().getCount()) { mesh.removePrimitive(p); continue; }
      await paint(doc,p,flat);
    }
    merge(mesh, mesh.listPrimitives());
  }
}

for (const id of ['rider', 'enemy', 'horse']) for (const low of [false, true]) {
  const doc = await io.read(join(src, id + '.glb'));
  doc.setLogger(new Logger(Logger.Verbosity.WARN));
  const root = doc.getRoot();
  for (const n of root.listNodes()) if (n.getMesh()) n.setName('Part_' + n.getName());
  for (const a of root.listAnimations()) if (['jump','mount','ride_bow'].includes(a.getName())) a.dispose();
  for (const m of root.listMaterials()) {
    m.setMetallicRoughnessTexture(null).setNormalTexture(null).setOcclusionTexture(null);
    m.setMetallicFactor(/steel|hardware|mail/.test(m.getName()) ? .28 : .02).setRoughnessFactor(.65);
  }
  for (const mesh of root.listMeshes()) {
    for (const p of mesh.listPrimitives()) p.setAttribute('TANGENT', null);
    if (!low && id === 'horse') batchHorse(doc, mesh);
  }
  await doc.transform(prune(), weld());
  if (low) await lowDetail(doc);
  else await doc.transform(simplify({simplifier:MeshoptSimplifier,ratio:.16,error:.012}));
  if (id !== 'horse') {
    batchParts(root, 'Body', 'Mantle');
    batchParts(root, 'Shield', 'Sword');
  }
  if (low) await doc.transform(prune(), weld());
  await doc.transform(dedup(), prune());
  const name = low ? id + '-low' : id;
  await io.write(join(dst, name + '.glb'), doc);
  console.log(name, root.listMeshes().flatMap(m => m.listPrimitives())
    .reduce((sum,p) => sum + p.getIndices().getCount()/3,0), 'triangles');
}
