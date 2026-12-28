'use strict';
// M0 R02/R04/R06. node --test qa-ai-boundaries.test.js
// Açıq qüsurlar üçün həqiqi gözləntilər saxlanır. Səhv davranış yaşıl sayılmır.
const test = require('node:test');
const assert = require('node:assert/strict');
require('./commander.js');
require('./battle.js');
const B = globalThis.Battle;
const actor = (s,id) => s.units.find(u => u.id===id);
const place = (s,id,x,y) => Object.assign(actor(s,id),{x,y});
function field() {
  const s=B.create({scenario:'bend',adaptive:true});
  for(const u of s.units) place(s,u.id,2*u.n,u.side==='A'?-24:29);
  return s;
}
function runSuccession(roadY) {
  const s=field();
  place(s,'B01',14,5);
  place(s,'A01',-5,5);
  place(s,'A06',14,roadY);
  const observers=s.units.filter(u=>u.side==='B'&&B.visible(s,u,'A06')).map(u=>u.id);
  B.settle(s,0);
  for(let n=0;n<51;n++) B.step(s,.02,{dx:-1});
  assert.equal(s.t,1.02);
  assert.equal(s.events.some(e=>e.type==='order'),false);
  const old=s.decisions.at(-1);
  B.settle(s,0,{kills:['B01']});
  B.step(s,.02);
  const first=s.decisions.at(-1);
  assert.equal(first.leader,'B02');
  assert.deepEqual(first.memory,[]);
  assert.equal(s.events.some(e=>e.type==='order'),false);
  const before=s.units.filter(u=>u.side==='B').map(u=>[u.id,u.order,u.x,u.y,u.hp]);
  for(let n=0;n<349;n++) B.step(s,.02);
  assert.equal(s.t,8.02);
  assert.ok(s.decisions.filter(d=>d.leader==='B02').every(d=>d.memory.length===0));
  return {observers, old, before, first, archer:actor(s,'B05').order};
}
test('R04 · iki gizli yer eyni əmri verir, yalnız 01-in gördüyü ayrıca haldır',()=>{
  const a=runSuccession(-24), b=runSuccession(-22), c=runSuccession(-13);
  assert.deepEqual(a.observers,[]);
  assert.deepEqual(a,b);
  assert.deepEqual(c.observers,['B01']);
  assert.ok(c.old.memory.some(m=>m.private && m.observer==='B01' && m.event==='A06'));
});
test('R02/R04 · göndərilməmiş şəxsi plan varisin ilk qərarını və real əmrini dəyişmir',()=>{
  const a=runSuccession(-24), b=runSuccession(-13);
  assert.deepEqual(a.before,b.before);
  assert.deepEqual(a.first.zone,b.first.zone);
  assert.deepEqual(a.first.ranking,b.first.ranking);
  assert.deepEqual([a.first.plan,a.archer],[b.first.plan,b.archer]);
});

function lane(x) {
  const s=field();
  const shooter=place(s,'B05',12,10);
  const target=place(s,'A01',7.752,-3);
  place(s,'B03',x,4);
  const ray=()=>B.firstHit(s,shooter,target,shooter.id,.06).target?.id;
  for(let i=0;i<35;i++) B.step(s,.02,{dx:1});
  const early=ray();
  B.step(s,.02,{dx:1});
  assert.equal(s.t,.72);
  const last=ray();
  assert.ok(B.visible(s,'B05','B03'));
  assert.ok(B.visible(s,'B05','A01'));
  assert.equal(shooter.ammo,8);
  B.step(s,.02,{dx:1});
  return [early,last,shooter.ammo,s.arrows.filter(a=>a.owner==='B05').length];
}
test('R06 · bir addım erkən bağlanmış xəttdə atış yoxdur',()=>{
  assert.deepEqual(lane(12.37),['B03','B03',8,0]);
});
test('R06 · buraxma anında açıq xətdə bir ox yaranır',()=>{
  assert.deepEqual(lane(12.50),['A01','A01',7,1]);
});
test('R06 · görünən dost məhz buraxma qərarında xətti kəsəndə bot atmır',()=>{
  assert.deepEqual(lane(12.42),['A01','B03',8,0]);
});
