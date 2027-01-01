// Run with node --test gate.test.mjs. No downloaded assets or browser required.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import {gateFloor} from './gate_floor.js';

const source = file => readFileSync(new URL('../../m0/' + file, import.meta.url), 'utf8');
const commander = source('commander.js');
const classic = source('battle.js');
const compiled = execFileSync('python3', ['-B', '-c', [
  'from pathlib import Path',
  'from gate_rules import compile_gate',
  'print(compile_gate(Path("../../m0/battle.js")))',
].join('\n')], {cwd:new URL('.', import.meta.url), encoding:'utf8'});

function battle() {
  // The commander connects to the selected global rules when the fight starts.
  const context = vm.createContext({});
  for (const [filename,code] of [['commander.js',commander],['battle.js',classic],['gate.js',compiled]]) {
    vm.runInContext(code, context, {filename});
  }
  assert.notEqual(context.Battle, context.DoubleGate);
  vm.runInContext('globalThis.Battle=DoubleGate', context);
  const B = context.Battle;
  return {B, s:B.create({scenario:'classic', adaptive:true, bots:true})};
}

const near = (a,b,eps=1e-7) => assert.ok(Math.abs(a-b) < eps, a + ' != ' + b);

// Verify every 20 ms endpoint as well as the chord travelled within each tick.
// M0's crowded() starts resolving compressed lines at 10 cm of overlap.
// Measure that tolerance separately from solid collisions, which allow none.
function check(B, s, before = s.units) {
  const [left,bottom,right,top] = B.field;
  let compression = 0;
  for (const [i,u] of s.units.entries()) {
    if (before[i].hp <= 0) continue;
    assert.ok(u.x-u.r >= left-1e-8 && u.x+u.r <= right+1e-8 &&
              u.y-u.r >= bottom-1e-8 && u.y+u.r <= top+1e-8, u.id + ' outside at ' + s.t);
    assert.equal(B.wallHit(before[i],u,u.r-1e-8), Infinity, u.id + ' hit wall at ' + s.t);
    if (u.hp <= 0) continue;
    for (let j=0;j<i;j++) {
      const v=s.units[j];
      if (v.hp <= 0 || u.layer !== v.layer) continue;
      const overlap = u.r + v.r - Math.hypot(v.x-u.x,v.y-u.y);
      assert.ok(overlap <= .1+1e-8, u.id + ' overlaps ' + v.id + ' at ' + s.t);
      compression = Math.max(compression,overlap);
    }
  }
  return compression;
}

function run({B,s}, frames, controls) {
  assert.equal(check(B,s),0);
  const crossings = new Map();
  let compression = 0;
  for (let tick=0;tick<frames && !s.result;tick++) {
    const before = s.units.map(({x,y,hp}) => ({x,y,hp}));
    B.step(s,.02,controls(tick));
    compression = Math.max(compression,check(B,s,before));
    for (const [i,u] of s.units.entries()) {
      if (u.side !== 'A' || u.hp <= 0 || before[i].y >= 0 || u.y < 0) continue;
      const x = u.x;
      assert.ok(Math.min(Math.abs(x),Math.abs(x-10.2))+u.r <= 1.56, 'invalid crossing ' + u.id);
      if (!crossings.has(u.id)) crossings.set(u.id,{t:s.t,x});
    }
  }
  return {crossings,compression};
}

test('Measured 3.20 m openings, stone trim and two signs leave both cavalry routes open', () => {
  const {B,s}=battle();
  assert.deepEqual([...B.field],[-3,-19,13,17]);
  assert.deepEqual([...B.court],[-2,5,8,13]);
  assert.equal(s.units.length,12);
  for (const side of ['A','B']) assert.equal(s.units.filter(u=>u.side===side).length,6);
  assert.equal(check(B,s),0);
  const [left,pier,right,sign] = B.sightWalls;
  // Each reveal gets another 4 cm of stone beyond the source collision mesh.
  for (const [a,b,center] of [[left[2],pier[0],0],[pier[2],right[0],10.2]]) {
    near(b-a,3.20-2*.04);
    near((a+b)/2,center);
  }
  for (const wall of [left,pier,right]) {
    near(wall[1],-1.14);
    near(wall[3],1.14);
  }
  assert.deepEqual([...sign],[-1.81,1.14,-1.09,2.13]);
  const crossing = x => B.wallHit({x,y:-3},{x,y:3},.61);
  for (const x of [0,.2,10.2]) assert.equal(crossing(x),Infinity);
  for (const x of [-.6,1,5,9.2,11.2]) assert.ok(Number.isFinite(crossing(x)));
});

test('W alone walks A01 from spawn through the left arch to the courtyard', () => {
  const game=battle(), u=game.s.units[0];
  assert.equal(game.s.selected,u.id);
  assert.deepEqual([u.id,u.x,u.y],['A01',.2,-14.6]);
  const {crossings}=run(game,200,()=>({dy:1}));
  near(crossings.get('A01').x,.2);
  assert.ok(game.B.inZone(u));
});

test('E alone sends the horse right and all three infantry left', () => {
  const game=battle(), {B,s}=game;
  assert.ok(B.order(s,'advance','all'));
  const {crossings}=run(game,190,()=>({}));
  for (const id of ['A02','A03','A04']) {
    assert.ok(Math.abs(crossings.get(id).x) <= 1.56-.39);
  }
  near(crossings.get('A06').x,10.2);
  assert.ok(crossings.get('A06').t < crossings.get('A02').t);
  assert.ok(!crossings.has('A01'));
  assert.ok(s.events.some(e=>e.type==='order' && e.issuer==='B01'));
});

test('Riding into the field edges and right wall stops at the body radius', () => {
  const game=battle(), u=game.s.units[0];
  run(game,350,tick=>{
    if (tick<120) return {dx:1};
    near(u.x,13-u.r);
    if (tick<170) return {dy:-1};
    if (tick===170) near(u.y,-19+u.r);
    return {dy:1};
  });
  near(u.x,13-u.r);
  near(u.y,-1.14-u.r);
});

test('Live 6v6 victory and replay from identical timed keyboard input', () => {
  const game=battle(), {B,s}=game;
  function take() {
    // E at 0.00, hold Space throughout, W from 0.50 until 4.00.
    // The camera starts facing forward. No mouse aim or selection changes.
    assert.ok(B.order(s,'advance','all'));
    const {crossings,compression}=run(game,800,tick=>({
      dy:tick>=25 && tick<200 ? 1 : 0, attack:true,
    }));
    assert.equal(crossings.size,6);
    assert.ok(compression<.03);
    assert.equal(s.result?.winner,'A');
    assert.equal(s.result.reason,'loss');
    assert.equal(s.selected,'A01');
    assert.equal(s.units.filter(u=>u.side==='B' && u.hp>0).length,0);
    assert.ok(s.events.some(e=>e.type==='hit' && e.from==='A01'));
    assert.equal(s.events.filter(e=>e.type==='result').length,1);
    near(s.t,12.4430570288);
    return {t:s.t,crossings,compression,units:s.units.map(u=>[u.id,u.x,u.y,u.hp]),events:s.events};
  }
  const first=take();
  const id=s.id;
  assert.ok(B.restart(s,id));
  assert.equal(s.t,0);
  assert.equal(s.id,id+1);
  assert.equal(s.result,null);
  assert.deepEqual(take(),first);
});

// Minimal BufferAttribute interface for a plane in the original survey frame.
// Mix indexed and non-indexed triangles without loading Three or an asset pack.
function plane(name,x0,x1,y0,y1,height,indexed) {
  const vertices=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y])=>[x-1.35,height(x,y),-39.33-y]);
  const indices=[0,1,2,0,2,3];
  const points=indexed ? vertices : indices.map(i=>vertices[i]);
  const position={count:points.length,getX:i=>points[i][0],getY:i=>points[i][1],getZ:i=>points[i][2]};
  const index=indexed ? {count:indices.length,getX:i=>indices[i]} : null;
  return {isMesh:true,name,geometry:{attributes:{position},index}};
}

test('Terrain samples match both survey axes, upper pavement and the complete 10 cm grid', () => {
  const slope=(x,y)=>.032*x+.041*y-.15;
  const meshes=[
    plane('@0/paveslab',1,3,5,7,(x,y)=>slope(x,y)+.15,true),
    plane('@0/cobbles',-4,14,-20,18,slope,false),
    plane('@0/roofs',-4,14,-20,18,()=>12,true),
    plane('@1/ground',-4,14,-20,18,()=>27,false),
  ];
  const field=gateFloor({position:{x:1.35,y:29,z:39.33},traverse:visit=>meshes.forEach(visit)});
  for (let j=-200;j<=180;j++) for (let i=-40;i<=140;i++) {
    const pavement=i>=10 && i<=30 && j>=50 && j<=70;
    near(field(i/10,j/10),slope(i/10,j/10)+(pavement ? .15 : 0));
  }
  for (const [x,y] of [[-.06,2.85],[.2,-14.6],[10.2,3.035],[12.31,16.91]]) {
    near(field(x,y),slope(x,y));
  }
  near(field(1.001,5.52),slope(1.001,5.52)+.15);
  near(field(.999,5.52),slope(.999,5.52));
});

test('Survey cut edge is filled and absent ground is reported', () => {
  const clipped=plane('@0/ground',-4,14,-20,16.9,(_,y)=>.04*y,true);
  const field=gateFloor({traverse:visit=>visit(clipped)});
  for (const y of [17,17.8,18]) near(field(.2,y),.04*16.9);
  assert.throws(()=>gateFloor({traverse(){}}),/Qoşa Qala/);
});
