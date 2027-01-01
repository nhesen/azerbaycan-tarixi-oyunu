import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const halfPi = Math.PI / 2;
const clamp = THREE.MathUtils.clamp;

// One palette per unit, shared across that unit's submeshes. SkeletonUtils
// keeps the motion independent while sharing textures, vertex and index data.
function puppet(source, phase, darkHorse = false) {
  const model = clone(source.scene);
  const palette = new Map();
  model.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const original = mesh.material;
    if (!palette.has(original)) {
      const mat = original.clone();
      if (darkHorse) mat.color.multiply(new THREE.Color(.46,.42,.45));
      palette.set(original, mat);
    }
    mesh.material = palette.get(original);
    // A bind-pose bound does not contain the extended arms or a fallen man.
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,.55,0), 2.45);
  });

  const mixer = new THREE.AnimationMixer(model);
  const actions = new Map(source.animations.map(c => [c.name, mixer.clipAction(c)]));
  let action;
  function play(name, dt, rate = 1, sample = null) {
    const next = actions.get(name);
    if (action !== next) {
      next.reset().play();
      if (name === 'fall') {
        next.setLoop(THREE.LoopOnce, 1);
        next.clampWhenFinished = true;
      } else if (!name.includes('sword') && name !== 'bow') {
        next.time = phase * next.getClip().duration;
      }
      if (action) next.crossFadeFrom(action, name === 'fall' ? .15 : .09);
      action = next;
    }
    if (sample !== null) {
      action.time = sample * action.getClip().duration;
      action.paused = true;
    }
    action.timeScale = rate;
    mixer.update(dt);
  }
  function reset() {
    mixer.stopAllAction();
    action = null;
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
  ramp.addColorStop(0,'rgba(27, 17, 11, .8)');
  ramp.addColorStop(.45,'rgba(27, 17, 11, .46)');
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

function makeUnit(u, humanSource, mountSource, shadow) {
  const group = new THREE.Group();
  group.name = u.id;
  const phase = (u.n * .381966 + (u.side === 'B' ? .25 : 0)) % 1;
  const human = puppet(humanSource, phase);
  const part = name => human.model.getObjectByName('Part_' + name);
  // The preparation script batches the sword with its shield.
  const melee = part('Shield'), bow = part('Bow');
  const stirrups = part('Stirrups');
  const ground = shadow.clone();
  group.add(ground);

  let mount, mountShadow;
  let seat = group;
  if (u.mounted) {
    mount = puppet(mountSource, phase, u.side === 'B');
    mountShadow = shadow.clone();
    mountShadow.scale.set(1.8,3.6,1);
    group.add(mount.model, mountShadow);
    // Back's local Z is vertical. Carry the rider on the saddle's actual
    // animated transform, including the roll and heave of each stride.
    seat = new THREE.Group();
    seat.rotation.x = halfPi;
    seat.position.z = .44;
    mount.model.getObjectByName('Back').add(seat);
  }

  let speed, swinging, releasing, wasAttacking, fallen, fallTime, lastAmmo;
  function reset(unit) {
    human.reset();
    mount?.reset();
    seat.add(human.model);
    group.position.set(unit.x,0,-unit.y);
    group.rotation.y = unit.dir - halfPi;
    speed = swinging = releasing = fallTime = 0;
    wasAttacking = fallen = false;
    lastAmmo = unit.ammo;
    ground.position.x = 0;
  }

  function update(unit, dt, visible, looseHorse) {
    group.visible = visible;
    const dead = unit.hp <= 0;
    const pose = looseHorse || unit;
    if (dt > 0) {
      const distance = Math.hypot(group.position.x - pose.x, group.position.z + pose.y);
      speed = THREE.MathUtils.damp(speed, distance/dt, 15, dt);
      const turn = pose.dir - halfPi - group.rotation.y;
      group.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) *
        (1 - Math.exp(-dt * (unit.attack ? 45 : 19)));
    }
    group.position.set(pose.x,0,-pose.y);
    if (mount) {
      mount.model.visible = mountShadow.visible = !dead || !!looseHorse;
      const pace = dead || speed < .12 ? 'idle' : speed < 2.4 ? 'walk' : speed < 4 ? 'trot' : 'gallop';
      if (visible) mount.play(pace, dt);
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

    const archer = unit.n === 5 && (unit.ammo > 0 || releasing > 0);
    stirrups.visible = !!mount && !dead;
    bow.visible = archer;
    melee.visible = !archer;
    ground.visible = !mount || dead;
    ground.scale.set(dead ? 1.35 : 1.18, dead ? 2.65 : 1.08, 1);
    ground.position.z = dead ? .45 : 0;
    human.damage(.46 * Math.min(1, unit.hit/.18) * (dead ? Math.max(0,1-5*fallTime) : 1));

    if (dead) {
      if (mount) {
        const drop = clamp(fallTime/.47,0,1);
        human.model.position.set(-.9*drop, .76*(1-drop*drop), 0);
        ground.position.x = human.model.position.x;
      }
      // Entering sight after a death must show the body already on the ground.
      human.play('fall', dt, 1, Math.min(.999, fallTime / (34/30)));
    } else if (archer && (unit.draw > 0 || releasing)) {
      const sample = releasing ? .999 - .28 * releasing/.24 : .16 + .55 * unit.draw;
      human.play('bow', dt, 1, sample);
    } else if (swinging) {
      human.play(mount ? 'ride_sword' : 'sword', dt, 1.18);
    } else if (unit.block) {
      human.play(mount ? 'ride_guard' : 'guard', dt);
    } else if (mount) {
      human.play('ride', dt, speed < .12 ? .28 : clamp(speed/3,.55,1.45));
    } else if (speed > .12) {
      const run = speed > 2.25;
      human.play(run ? 'run' : 'walk', dt, clamp(speed / (run ? 3.4 : 1.85), .54, 1.4));
    } else human.play('idle', dt);
  }
  return {group, reset, update};
}

export async function createActors(scene, lowDetail = false) {
  const loader = new GLTFLoader();
  const [ally, enemy, horse] = await Promise.all(['rider','enemy','horse'].map(async id => {
    const name = lowDetail ? id + '-low' : id;
    const source = await loader.loadAsync(new URL('./assets/actors/' + name + '.glb', import.meta.url).href);
    if (lowDetail) {
      const diffuse = new THREE.MeshLambertMaterial({vertexColors:true});
      source.scene.traverse(mesh => { if (mesh.isSkinnedMesh) mesh.material = diffuse; });
    }
    return source;
  }));
  const shadow = contactShadow();
  const units = new Map();
  let battle, round;
  function update(s, dt) {
    const restart = battle !== s || s.id !== round;
    battle = s;
    round = s.id;
    const seen = s.scenario === 'classic' ? null : globalThis.Battle.sight(s);
    for (const u of s.units) {
      let actor = units.get(u.id);
      if (!actor) {
        actor = makeUnit(u, u.side === 'A' ? ally : enemy, horse, shadow);
        units.set(u.id, actor);
        scene.add(actor.group);
        actor.reset(u);
      } else if (restart) actor.reset(u);
      const visible = !seen || u.side === 'A' || (u.hp > 0 ? seen.has(u.id) :
        globalThis.Battle.visiblePoint(s,u.x,u.y,u.layer));
      actor.update(u, dt, visible, u.mounted && u.hp <= 0 && s.horses.find(h => h.id === u.id));
    }
  }
  return {update};
}
