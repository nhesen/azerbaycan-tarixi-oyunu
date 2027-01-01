// Baku Drive v1 scenery at source scale and elevation. District.setSurvey()
// removes the corresponding inset in the outer district while this is visible.
import * as THREE from 'three';
import {packet, surface, litGeometry} from './art.js';

// Static low-detail meshes avoid visible transitions around both passages.
// Area cutoffs in square metres apply to specific layered facades and trim.
// Leave every floor, gate wall, leaf canopy and the landmark mesh intact.
const laneTrim = {HeroStone:.038, HeroWood:.004, HeroIron:.002};
const civicTrim = {Stone:.033, Paint:.006, HeroStone:.036, HeroPaint:.012};
const pavement = /\/(ground|grass|cobbles|kerbs|pave\w+|roads|lines|letters)$/;

function reduceDetails(g,name,finish) {
  const twig = finish==='Bark';
  let area = 0;
  if (name.startsWith('Lane')) area = laneTrim[finish] || 0;
  if (name==='ConstitutionalCourt' || name==='TradeUnions') area = civicTrim[finish] || 0;
  if (name==='LampOne') area = .001;
  if (!twig && !area) return;
  const pos=g.attributes.position;
  const indices=g.index.array;
  if (twig) {
    // Snap twigs in each 20 cm cell to a vertex already on the branch.
    const cells=new Map();
    for (let i=0; i<pos.count; i++) {
      const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
      const key=(Math.round(x*5)*4096+Math.round(y*5))*4096+Math.round(z*5);
      if (!cells.has(key)) cells.set(key,i);
      else {
        const ref=cells.get(key);
        pos.setXYZ(i,pos.getX(ref),pos.getY(ref),pos.getZ(ref));
      }
    }
  }
  const a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3();
  let end=0;
  const limit=4*area*area;
  for (let i=0; i<indices.length; i+=3) {
    a.fromBufferAttribute(pos,indices[i]);
    b.fromBufferAttribute(pos,indices[i+1]);
    c.fromBufferAttribute(pos,indices[i+2]);
    if (b.sub(a).cross(c.sub(a)).lengthSq()<=limit) continue;
    indices[end++]=indices[i];
    indices[end++]=indices[i+1];
    indices[end++]=indices[i+2];
  }
  if (end && end<indices.length) g.setIndex(new THREE.BufferAttribute(indices.slice(0,end),1));
}

// Keep source matrices and tints paired. Test the actual bounds of each
// placement, then compact just the changed slots in the GPU instance buffers.
function instanceFilter(item) {
  const matrices=item.instanceMatrix, colors=item.instanceColor;
  const matrix=new THREE.Matrix4();
  const g=item.geometry;
  if (!g.boundingBox) g.computeBoundingBox();
  item.computeBoundingSphere();
  const boxes=Array.from({length:item.count},(_,i)=>{
    item.getMatrixAt(i,matrix);
    return g.boundingBox.clone().applyMatrix4(matrix).expandByScalar(.02);
  });
  if (boxes.length===1) return view=>{ item.visible=view.intersectsBox(boxes[0]); };
  const slots=boxes.map((_,i)=>i);
  const source=matrices.array.slice(), tint=colors.array.slice();
  return view=>{
    let count=0, changed=false;
    for (let i=0;i<boxes.length;i++) {
      if (!view.intersectsBox(boxes[i])) continue;
      if (i!==slots[count]) {
        slots[count]=i;
        matrices.array.set(source.subarray(i*16,i*16+16),count*16);
        colors.array.set(tint.subarray(i*3,i*3+3),count*3);
        changed=true;
      }
      count++;
    }
    item.count=count;
    item.visible=count>0;
    if (changed) {
      matrices.needsUpdate=true;
      colors.needsUpdate=true;
    }
  };
}

export async function createSurvey(scene, level, site) {
  const low = level === 'low';
  const data = await packet('survey');
  const sites = new Map();
  const filters = new WeakMap();
  const geometry = new Map();
  const materials = new Map();
  const root = new THREE.Group();
  root.visible = false;
  root.name = 'Kəşfiyyat';
  let selection, current;

  // packet.geometry decodes its section in place. Share a single decode of
  // each mesh across sites. This also shares textures with the landmarks.
  function resolve(part,name) {
    if (!geometry.has(part)) {
      const g=litGeometry(data.geometry(part));
      if (low) reduceDetails(g,name,part.surface.name);
      geometry.set(part,g);
    }
    const key = JSON.stringify(part.surface);
    if (!materials.has(key)) {
      const promise = surface(part.surface,low).then(material=>{
        if (!low && part.surface.name === 'HeroPane') {
          material.roughness = .25;
          material.metalness = .46;
        }
        return material;
      });
      materials.set(key,promise);
      promise.catch(()=>materials.delete(key));
    }
    return materials.get(key);
  }

  // Split an instanced mesh only where a single model occurs both inside
  // the inset and in the independently visible landmark surroundings.
  function* groups(index) {
    const placements=data.extra[index];
    const ground='@'+index+'/';
    for (const [name,parts] of Object.entries(data.models)) {
      const rows=placements[name];
      if (!rows) {
        if (name.startsWith(ground)) yield [name,parts,null,name.startsWith(ground+'street/')];
      } else if (!index || level!=='high') {
        yield [name,parts,rows,false];
      } else {
        for (const outer of [false,true]) {
          const batch=rows.filter(row=>!!row[15]===outer);
          if (batch.length) yield [name,parts,batch,outer];
        }
      }
    }
  }

  async function build(index) {
    const local = new THREE.Group();
    const ready = [];
    const culling = [];
    if (low) filters.set(local,culling);
    for (const [name,parts,instances,outer] of groups(index)) {
      for (const p of parts) {
        ready.push(resolve(p,name).then(material=>{
          const shape=geometry.get(p);
          const item = instances
            ? new THREE.InstancedMesh(shape,material,instances.length)
            : new THREE.Mesh(shape,material);
          item.name = name;
          item.userData.outer = outer;
          item.userData.paving = !instances && pavement.test(name);
          if (instances) {
            const transform = new THREE.Matrix4();
            const tint = new THREE.Color();
            instances.forEach((a,i)=>{
              transform.set(a[0],a[3],a[6],a[9],
                            a[1],a[4],a[7],a[10],
                            a[2],a[5],a[8],a[11],
                            0,0,0,1);
              item.setMatrixAt(i,transform);
              tint.fromArray(a,12);
              // Simulate transmission through needles backlit at the gate.
              if (name.startsWith('EldarPine') && p.surface.name==='Leaves') {
                tint.multiplyScalar(index===0?2.35:1.8);
              }
              item.setColorAt(i,tint);
            });
          }
          if (low && instances) culling.push(instanceFilter(item));
          item.receiveShadow = !low || item.userData.paving;
          item.castShadow = !low && (!!instances || /houses|skin|wall|roofs/.test(name));
          local.add(item);
        }));
      }
    }
    await Promise.all(ready);
    return local;
  }
  async function setSite(index) {
    selection = index;
    if (!sites.has(index)) {
      const loading = build(index);
      sites.set(index,loading);
      loading.catch(()=>sites.delete(index));
    }
    const next = await sites.get(index);
    if (next === current || index !== selection) return;
    if (current) root.remove(current);
    root.add(next);
    current = next;
  }
  function setVisible(enabled, rim = false) {
    root.visible = enabled || rim;
    if (root.visible) {
      for (const item of current.children) item.visible = enabled || item.userData.outer;
    }
  }
  const clip=new THREE.Matrix4();
  const view=new THREE.Frustum();
  function update(camera) {
    if (!low || !root.visible) return;
    // The tactical survey and the playable gate translate the same scene
    // differently. Transform the frustum once into placement coordinates.
    current.updateWorldMatrix(true,false);
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(current.matrixWorld);
    view.setFromProjectionMatrix(clip);
    for (const filter of filters.get(current)) filter(view);
  }
  await setSite(site);
  scene.add(root);
  return {setSite,setVisible,update,get current(){return current;}};
}
