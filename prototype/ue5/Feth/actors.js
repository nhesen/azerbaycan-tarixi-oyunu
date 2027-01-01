import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const halfPi = Math.PI / 2;
const clamp = THREE.MathUtils.clamp;
const flat = () => 0;
const up = new THREE.Vector3(0,1,0);
const normal = new THREE.Vector3();

// M0 uses (x,y), the render plane uses (x,-z). Sample the grade across
// the stance and apply it independently of the combatant's heading.
function onGround(frame, x, y, yaw, elevation) {
  frame.position.set(x,elevation(x,y),-y);
  if (elevation === flat) {
    frame.rotation.set(0,yaw,0);
    return;
  }
  const r = .4;
  normal.set(elevation(x-r,y)-elevation(x+r,y),2*r,
    elevation(x,y+r)-elevation(x,y-r)).normalize();
  frame.quaternion.setFromUnitVectors(up,normal);
  frame.rotateY(yaw);
}

// Mesh, skin and clip names are shared by both levels. Bind the distant
// body part to the high-resolution skeleton, so the pose (and momentum of
// an attack) is continuous when the camera crosses a detail boundary.
function addDistantParts(model, distant) {
  distant.traverse(src => {
    if (!src.isSkinnedMesh) return;
    const near = model.getObjectByName(src.name);
    const root = near.parent;
    const skin = near.isSkinnedMesh ? near : near.children.find(child => child.isSkinnedMesh);
    const far = src.clone();
    far.bind(skin.skeleton,skin.bindMatrix);
    const lod = new THREE.LOD();
    lod.name = src.name;
    near.name += '_near';
    far.name += '_far';
    far.visible = false;
    root.add(lod);
    lod.addLevel(near,0).addLevel(far,20,.12);
  });
}

function livery(mat, u, horse) {
  const rival = u.side === 'B';
  if (horse) {
    if (mat.name.startsWith('Copper bay') || mat.isMeshLambertMaterial) {
      const coats = {A01:[1,1,.93], A06:[.64,.65,.63], B01:[.17,.22,.26], B06:[.43,.45,.44]};
      mat.color.setRGB(...coats[u.id]);
    } else if (mat.name === 'Enamel' && rival) mat.color.setHex(0x9e1734);
    else if (mat.name === 'Woven saddlecloth' && rival) mat.color.setRGB(1,.65,.68);
  } else if (mat.name.startsWith('01')) {
    const dye = [1.24,.97,1,.91,1.11,.86][u.n-1];
    mat.color.multiplyScalar(dye);
  } else if (mat.name.startsWith('03')) {
    if (rival) mat.color.setRGB(.84,.75,.63);
    if (u.n===1) mat.roughness *= .92;
  }
  for (const map of [mat.map,mat.normalMap,mat.roughnessMap]) if (map) map.anisotropy = 4;
}

// M1 supplies full-body actions. Split them at the spine once so a moving
// archer, swordsman or guard can keep the planted foot of a walk/run cycle.
function splitClips(clips) {
  const legs = /^(Root|Pelvis|Thigh_[LR]|Shin_[LR]|Foot_[LR]|Hem_[LR]|Stirrup_[LR]|Mantle|Scabbard)\./;
  return [false,true].map(lower => clips.map(clip => new THREE.AnimationClip(
    clip.name,clip.duration,clip.tracks.filter(track=>legs.test(track.name)===lower))));
}

function layer(mixer, clips, phase) {
  const actions = new Map(clips.map(c=>[c.name,mixer.clipAction(c)]));
  let current;
  function pose(name, rate, sample) {
    const next = actions.get(name);
    if (current !== next) {
      next.reset().play();
      if (name === 'fall') {
        next.setLoop(THREE.LoopOnce, 1);
        next.clampWhenFinished = true;
      } else if (!name.includes('sword') && name !== 'bow') {
        next.time = phase * next.getClip().duration;
      }
      if (current) next.crossFadeFrom(current,name==='fall' ? .15 : .09);
      current = next;
    }
    if (sample !== null) {
      current.time = sample * current.getClip().duration;
      current.paused = true;
    }
    current.timeScale = rate;
  }
  return {pose,reset() { current=null; }};
}

// One palette per unit, shared across that unit's submeshes. SkeletonUtils
// keeps the motion independent while sharing textures, vertex and index data.
function puppet(source, phase, unit, horse = false) {
  const model = clone(source.scene);
  if (source.distant) addDistantParts(model,source.distant);
  const palette = new Map();
  model.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    mesh.castShadow = mesh.receiveShadow = !!source.distant;
    const original = mesh.material;
    if (original.name==='Breeching' && unit.n!==1) mesh.visible = false;
    if (!palette.has(original)) {
      const mat = original.clone();
      livery(mat, unit, horse);
      palette.set(original, mat);
    }
    mesh.material = palette.get(original);
    // A bind-pose bound does not contain the extended arms or a fallen man.
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,.55,0), 2.45);
  });

  const mixer = new THREE.AnimationMixer(model);
  const upper = layer(mixer,source.layers[0],phase);
  const lower = horse ? null : layer(mixer,source.layers[1],phase);
  function play(name, dt, rate = 1, sample = null, gait = null, pace = 1) {
    upper.pose(name,rate,sample);
    if (lower) {
      if (gait) lower.pose(gait,pace,null);
      else lower.pose(name,rate,sample);
    }
    mixer.update(dt);
  }
  function reset() {
    mixer.stopAllAction();
    upper.reset();
    lower?.reset();
    model.position.set(0,0,0);
    model.rotation.set(0,0,0);
  }
  function damage(intensity) {
    for (const mat of palette.values()) mat.emissive.setRGB(intensity, intensity*.18, intensity*.05);
  }
  return {model, play, reset, damage};
}

function contactShadow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const ramp = ctx.createRadialGradient(32,32,0,32,32,32);
  ramp.addColorStop(0,'rgba(27, 17, 11, .57)');
  ramp.addColorStop(.45,'rgba(27, 17, 11, .29)');
  ramp.addColorStop(1,'rgba(27, 17, 11, 0)');
  ctx.fillStyle = ramp;
  ctx.fillRect(0,0,64,64);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas), transparent:true,
      depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1}));
  mesh.rotation.x = -halfPi;
  mesh.position.y = .016;
  return mesh;
}

// A small contact mark follows each foot and shrinks as it lifts from the
// paving. All 32 soles and hooves share a single transparent draw call.
function footContacts(scene, shadow) {
  const mesh = new THREE.InstancedMesh(shadow.geometry,shadow.material,32);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);
  const point = new THREE.Vector3();
  const stamp = new THREE.Object3D();
  function add(bones, mounted, orientation, elevation) {
    for (const bone of bones) {
      point.set(0,mounted ? .022 : .086,mounted ? -.046 : -.067);
      bone.localToWorld(point);
      const height = elevation(point.x,-point.z);
      const blend = clamp(1-(point.y-height)/.11,0,1);
      if (blend < .09) continue;
      stamp.position.set(point.x,height+.018,point.z);
      stamp.quaternion.copy(orientation);
      stamp.rotateX(-halfPi);
      stamp.scale.set(.29*blend,(mounted ? .32 : .48)*blend,1);
      stamp.updateMatrix();
      mesh.setMatrixAt(mesh.count++,stamp.matrix);
    }
  }
  return {
    add,
    begin() { mesh.count = 0; },
    finish() { mesh.instanceMatrix.needsUpdate = true; }
  };
}

// All fittings below are built in metres in the rig's neutral pose. These
// parts turn with the actual bones, including in the fall animation.
function fitting(model, bone) {
  const frame = new THREE.Group();
  frame.rotation.x = halfPi;
  model.getObjectByName(bone).add(frame);
  return frame;
}

function ornament(low) {
  const vertices = [], colours = [], indices = [];
  const swatch = new THREE.Color();
  function point(x,y,z,colour) {
    swatch.setHex(colour);
    colours.push(swatch.r,swatch.g,swatch.b);
    return vertices.push(x,y,z)/3-1;
  }
  function panel(a,b,c,d) { indices.push(a,b,d, b,c,d); }
  function finish(metalness, roughness) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const base = {vertexColors:true,side:THREE.DoubleSide};
    const material = low ? new THREE.MeshLambertMaterial(base) :
      new THREE.MeshStandardMaterial({...base,metalness,roughness});
    const mesh = new THREE.Mesh(geo,material);
    mesh.castShadow = mesh.receiveShadow = !low;
    return mesh;
  }
  return {point,panel,finish};
}

function crest(model, side, low) {
  const frame = fitting(model,'Head_helm');
  const feather = ornament(low);
  const aqua = side==='A' ? 0x0a9893 : 0xc11f25;
  // A fan of feathers drawn from a single socket on the helmet finial.
  // Staggered barbs break up the edges of the long swept vanes.
  const fan = low ? 3 : 5, segments = low ? 6 : 28;
  for (let j=-fan; j<=fan; j++) {
    const spread = j/fan;
    const tint = j%2===0 ? 0xfdf1ce : aqua;
    for (let i=0; i<=segments; i++) {
      const u = i/segments;
      const arc = Math.sin(Math.PI*u);
      const x = spread*.081*Math.sin(u*1.78);
      const y = .17*u-.195*u*u + (.161-.064*spread*spread)*arc;
      const z = (.30-.071*spread*spread+.02*Math.cos(j*7))*u;
      const width = .017*Math.pow(arc,.61)*(i%5===1 ? .47 : 1);
      const a = feather.point(x-width,y-.003*arc-spread*width,z,tint);
      feather.point(x,y,z,j%2===0 ? 0xe9c383 : 0xb17d32);
      feather.point(x+width,y-.003*arc+spread*width,z,tint);
      if (i) {
        feather.panel(a-3,a-2,a+1,a);
        feather.panel(a-2,a-1,a+2,a+1);
      }
    }
  }
  const mesh = feather.finish(.02,.84);
  mesh.position.set(0,low ? .316 : .346,.005);
  frame.add(mesh);
  return mesh;
}

// One mesh for the leather case and one for the eight fletched shafts.
// Shorten its draw range rather than constructing objects as arrows fly.
function quiver(model, side, low) {
  const frame = fitting(model,'Torso');
  const holder = new THREE.Group();
  holder.position.set(-.116,-.147,.195);
  holder.rotation.z = -.49;
  frame.add(holder);
  const leather = ornament(low), shafts = ornament(low);
  const trim = side==='A' ? 0x15877a : 0xa72221;
  const gilt = 0xe5b568;
  const profile = [[0,.012,0x482010],[.025,.042,0x46251e],[.032,.046,gilt],
    [.046,.046,gilt],[.052,.046,0x50271a],[.37,.062,0x6a3420],[.375,.063,gilt],
    [.386,.064,gilt],[.392,.064,trim],[.455,.069,trim],[.462,.070,gilt],
    [.472,.070,gilt],[.472,.060,0x372525],[.4,.056,0x221813],[.4,0,0x110906]];
  const sides = low ? 6 : 24;
  for (let k=0; k<profile.length; k++) {
    const [y,r,colour] = profile[k];
    for (let j=0; j<sides; j++) {
      const a = 2*Math.PI*j/sides;
      const edge = k===8 || k===9 ? .014*(j%2===1 ? 1 : -1) : 0;
      const v = leather.point(r*Math.sin(a),y+edge,r*Math.cos(a),colour);
      const next = j===sides-1 ? v-sides+1 : v+1;
      if (k) leather.panel(v-sides,next-sides,next,v);
    }
  }
  // Buckled strap passes over the shoulder and disappears under the armour.
  const strap = [[.04,.173,.195],[.145,.306,.145],[.161,.381,.096],
    [.167,.42,.032],[.162,.423,-.050],[.165,.353,-.122]];
  for (const [k,[x,y,z]] of strap.entries()) {
    const local = new THREE.Vector3(x,y,z).sub(holder.position).applyAxisAngle(new THREE.Vector3(0,0,1),.49);
    const v = leather.point(local.x-.021,local.y+.01,local.z,0x6c3420);
    leather.point(local.x+.021,local.y-.01,local.z,0x662c1b);
    if(k) leather.panel(v-2,v-1,v+1,v);
  }
  for (let i=0; i<8; i++) {
    const a = Math.PI*i*.75;
    const x = .04*Math.cos(a), z = .04*Math.sin(a);
    const h = .765-.017*(i%4);
    const point = (r,y,angle,colour) => {
      const spread = 1+(y-.463)*4.2;
      return shafts.point(x*spread + r*Math.sin(angle),y,z*spread + r*Math.cos(angle),colour);
    };
    const edges = low ? 3 : 6;
    for (let j=0; j<edges; j++) {
      const t=j*2*Math.PI/edges;
      const v = point(.004,.405,t,0x6e391b);
      point(.004,.405,t+2*Math.PI/edges,0x6e391b);
      point(.004,h,t+2*Math.PI/edges,0xd9a869);
      point(.004,h,t,0xd9a869);
      shafts.panel(v,v+1,v+2,v+3);
      if (j%2) {
        const f = point(.004,h-.14,t,trim);
        point(.004,h-.036,t,trim);
        point(.017,h-.017,t,0xffecd2);
        point(.012,h-.109,t,0xffecd2);
        shafts.panel(f,f+1,f+2,f+3);
      }
    }
  }
  const arrows = shafts.finish(.03,.81);
  const count = arrows.geometry.index.count/8;
  holder.add(leather.finish(.19,.54),arrows);
  return ammo => arrows.geometry.setDrawRange(0,Math.max(0,ammo)*count);
}

function makeUnit(u, humanSource, mountSource, shadow, contacts) {
  const group = new THREE.Group();
  group.name = u.id;
  const phase = (u.n * .381966 + (u.side === 'B' ? .25 : 0)) % 1;
  const human = puppet(humanSource, phase, u);
  const part = name => human.model.getObjectByName('Part_' + name);
  // The preparation script batches the sword with its shield.
  const melee = part('Shield'), bow = part('Bow');
  const stirrups = part('Stirrups'), mantle = part('Mantle');
  const plume = u.n===1 ? crest(human.model,u.side,!humanSource.distant) : null;
  const arrows = u.n===5 ? quiver(human.model,u.side,!humanSource.distant) : null;
  const ground = shadow.clone();
  group.add(ground);

  let mount, mountShadow, horseFrame;
  let seat = group;
  if (u.mounted) {
    mount = puppet(mountSource, phase, u, true);
    mountShadow = shadow.clone();
    mountShadow.scale.set(1.61,3.47,1);
    horseFrame = new THREE.Group();
    horseFrame.add(mount.model, mountShadow);
    group.add(horseFrame);
    // Back's local Z is vertical. Carry the rider on the saddle's actual
    // animated transform, including the roll and heave of each stride.
    seat = new THREE.Group();
    seat.rotation.x = halfPi;
    seat.position.z = .44;
    mount.model.getObjectByName('Back').add(seat);
  }

  const feet = mount
    ? ['FrontLHoof','FrontRHoof','HindLHoof','HindRHoof'].map(n=>mount.model.getObjectByName(n))
    : ['Foot_L','Foot_R'].map(n=>human.model.getObjectByName(n));
  const rein = mount?.model.getObjectByName('ReinHold');
  const grip = human.model.getObjectByName('Hand_L');
  const torso = human.model.getObjectByName('Torso');
  const base = new THREE.Quaternion();
  const resting = new THREE.Vector3(-.163,.39,1.64);
  const anchor = new THREE.Vector3(), relative = new THREE.Quaternion();
  let yaw, speed, swinging, releasing, wasAttacking, fallen, fallTime, lastAmmo, t;
  function reset(unit) {
    human.reset();
    mount?.reset();
    seat.add(human.model);
    t = 0;
    base.copy(torso.quaternion);
    group.position.set(unit.x,0,-unit.y);
    yaw = unit.dir - halfPi;
    speed = swinging = releasing = fallTime = 0;
    wasAttacking = fallen = false;
    lastAmmo = unit.ammo;
    ground.position.set(0,.016,0);
  }

  function update(unit, dt, elapsed, visible, looseHorse, elevation) {
    group.visible = visible;
    const dead = unit.hp <= 0;
    if (elapsed > 0) {
      const distance = Math.hypot(group.position.x - unit.x, group.position.z + unit.y);
      speed = THREE.MathUtils.damp(speed, distance/elapsed, 15, elapsed);
      const turn = unit.dir - halfPi - yaw;
      yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) *
        (1 - Math.exp(-elapsed * (unit.attack ? 45 : 19)));
    }
    onGround(group,unit.x,unit.y,yaw,elevation);
    // Playback speeds measured from the planted M1 sole/hoof trajectories
    // at native frame rate. The clock advances in 20 ms simulation ticks.
    let riderRate = .28;
    if (mount) {
      horseFrame.visible = !dead || !!looseHorse;
      if (looseHorse) {
        // A horse left on the field keeps its own position, even when
        // the fallen rider lies farther down the slope.
        onGround(horseFrame,looseHorse.x,looseHorse.y,looseHorse.dir-halfPi,elevation);
        relative.copy(group.quaternion).invert();
        horseFrame.position.sub(group.position).applyQuaternion(relative);
        horseFrame.quaternion.premultiply(relative);
      } else {
        horseFrame.position.set(0,0,0);
        horseFrame.quaternion.identity();
      }
      const pace = dead || speed<.12 ? 'idle' : speed<2.15 ? 'walk' : speed<4.8 ? 'trot' : 'gallop';
      const native = {walk:1.35, trot:5.9, gallop:10.5};
      const rate = pace==='idle' ? 1 : clamp(speed/native[pace],.26,1.6);
      if (pace!=='idle') riderRate = rate * ({walk:1, trot:32/18, gallop:32/15})[pace];
      if (visible) mount.play(pace,dt,rate);
    }

    if (dead && !fallen) {
      fallen = true;
      group.add(human.model);
    }
    if (dead) fallTime += dt;

    swinging = Math.max(0, swinging - dt);
    releasing = Math.max(0, releasing - dt);
    if (unit.attack > 0 && !wasAttacking) {
      if (unit.n === 5 && (unit.ammo > 0 || unit.ammo < lastAmmo)) releasing = .24;
      else swinging = .47;
    }
    wasAttacking = unit.attack > 0;
    lastAmmo = unit.ammo;
    if (!visible) return;

    t += dt;
    const archer = unit.n === 5 && !unit.block && (unit.ammo > 0 || releasing > 0);
    if (arrows) arrows(unit.ammo - (archer && !releasing ? 1 : 0));
    if (mount) torso.quaternion.copy(base);
    mantle.visible = stirrups.visible = !!mount && !dead;
    bow.visible = archer;
    melee.visible = !archer;
    ground.visible = !mount || dead;
    ground.scale.set(dead ? 1.35 : 1.18, dead ? 2.65 : 1.08, 1);
    ground.position.z = dead ? .45 : 0;
    human.damage(.46 * Math.min(1, unit.hit/.18) * (dead ? Math.max(0,1-5*fallTime) : 1));

    const gait = mount || dead || speed<.12 ? null : speed>2.25 ? 'run' : 'walk';
    const pace = clamp(speed/(gait==='run' ? 5.6 : 3.45),.22,1.5);
    if (dead) {
      if (mount) {
        const drop = clamp(fallTime/.47,0,1);
        human.model.position.set(-.9*drop, .76*(1-drop*drop), 0);
        ground.position.x = human.model.position.x;
      }
      // The centre of a prone body can be over a metre from the upright
      // origin. Correct the shared offset of that body and its shadow.
      anchor.copy(ground.position).setY(0).applyQuaternion(group.quaternion).add(group.position);
      const correction = elevation(anchor.x,-anchor.z) - anchor.y;
      ground.position.y = .016 + correction;
      human.model.position.y = (mount ? human.model.position.y : 0) + correction;
      // Entering sight after a death must show the body already on the ground.
      human.play('fall',dt,1,Math.min(.999,fallTime/(34/30)));
    } else if (archer && (unit.draw > 0 || releasing)) {
      const sample = releasing ? .999-.28*releasing/.24 : .16+.55*unit.draw;
      human.play('bow',dt,1,sample,gait,pace);
    } else if (swinging) {
      human.play(mount ? 'ride_sword' : 'sword',dt,1.18,null,gait,pace);
    } else if (unit.block) {
      human.play(mount ? 'ride_guard' : 'guard',dt,1,null,gait,pace);
    } else if (mount) human.play('ride',dt,riderRate);
    else if (gait) human.play(gait,dt,pace);
    else human.play('idle',dt);
    if (mount) {
      const stride = clamp(speed/5.9,0,1);
      // Lean from the hips, leaving both feet in the stirrups. Constrain
      // the rein contact to the rider's palm; drape it when unoccupied.
      base.copy(torso.quaternion);
      if (!dead) torso.rotateX(-.135*stride);
      if (plume) {
        plume.rotation.x = .09 + .25*stride + .058*Math.sin(8*t+phase);
        plume.rotation.y = .096*Math.sin(5.4*t+phase);
      }
      rein.position.set(-.007,.069,.004);
      grip.localToWorld(rein.position);
      rein.parent.worldToLocal(rein.position);
      if (dead) rein.position.lerp(resting,clamp(5*fallTime,0,1));
      else if (unit.block) rein.position.copy(resting);
    }
    if (!dead || looseHorse) {
      const orientation = looseHorse ? relative.multiplyQuaternions(group.quaternion,horseFrame.quaternion)
        : group.quaternion;
      contacts.add(feet,!!mount,orientation,elevation);
    }

  }
  return {group, reset, update};
}

export async function createActors(scene, lowDetail = false) {
  const loader = new GLTFLoader();
  const load = name => loader.loadAsync(new URL('./assets/actors/' + name + '.glb', import.meta.url).href);
  const [ally, enemy, horse] = await Promise.all(['rider','enemy','horse'].map(async id => {
    const [distant, close] = await Promise.all([load(id+'-low'), lowDetail ? null : load(id)]);
    let diffuse;
    distant.scene.traverse(mesh => {
      if (!mesh.isSkinnedMesh) return;
      diffuse ??= new THREE.MeshLambertMaterial({
        vertexColors:true, side:THREE.DoubleSide, map:mesh.material.map,
      });
      mesh.material = diffuse;
    });
    if (close) close.distant = distant.scene;
    const source = close || distant;
    source.layers = id==='horse' ? [source.animations] : splitClips(source.animations);
    return source;
  }));
  const shadow = contactShadow();
  const contacts = footContacts(scene,shadow);
  const units = new Map();
  let battle, round, simulationTime;
  function update(s, dt, elevation = flat) {
    const restart = battle !== s || s.id !== round;
    const elapsed = restart ? 0 : s.t-simulationTime;
    simulationTime = s.t;
    battle = s;
    round = s.id;
    const seen = s.scenario === 'classic' ? null : globalThis.Battle.sight(s);
    contacts.begin();
    for (const u of s.units) {
      let actor = units.get(u.id);
      if (!actor) {
        actor = makeUnit(u, u.side === 'A' ? ally : enemy, horse, shadow, contacts);
        units.set(u.id, actor);
        scene.add(actor.group);
        actor.reset(u);
      } else if (restart) actor.reset(u);
      const visible = !seen || u.side === 'A' || (u.hp > 0 ? seen.has(u.id) :
        globalThis.Battle.visiblePoint(s,u.x,u.y,u.layer));
      const looseHorse = u.mounted && u.hp <= 0 && s.horses.find(h => h.id === u.id);
      actor.update(u,dt,elapsed,visible,looseHorse,elevation);
    }
    contacts.finish();
  }
  return {update};
}
