'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('./commander.js');
require('./battle.js');
const B=globalThis.Battle;

// No order is activated before 8s. B01 alone can see A02 and dies at 2s.
// B03 has reported the road contact A06 in both scenes, without seeing A02.
function replay(x) {
  const s=B.create({scenario:'bend',adaptive:true});
  function put(id,x,y) {Object.assign(s.units.find(u=>u.id===id),{x,y});}
  put('B01',15,29);
  put('B03',-5,5);
  put('A02',x,27);
  put('A06',14,4);
  for (const n of [2,4,5,6]) put('B0'+n,-6+n*2,-22);
  B.settle(s,0,{kills:['A01','A03','A04','A05']});
  assert.equal(B.visible(s,'B01','A02'),true);
  for (const n of [2,3,4,5,6]) assert.equal(B.visible(s,'B0'+n,'A02'),false);
  B.step(s,2);
  const old=s.decisions.at(-1);
  assert.ok(old.memory.some(r=>r.private && r.x===x));
  assert.equal(s.planStarted,false);
  B.settle(s,0,{kills:['B01']});
  B.step(s,.02);
  const successor=s.decisions.at(-1);
  assert.equal(successor.leader,'B02');
  assert.ok(successor.memory.some(r=>r.observer==='B03' && !r.private));
  assert.equal(successor.memory.some(r=>r.observer==='B01'),false);
  B.step(s,6);
  assert.equal(s.planStarted,true);
  const orders=s.units.filter(u=>u.side==='B' && u.hp>0).map(u=>[u.id,u.order]);
  return {successor,orders};
}

test('R02 · ötürülməmiş şəxsi xəbər köhnə planın seçim həddindən varisə keçmir',()=>{
  const left=replay(6),right=replay(14);
  assert.deepEqual(left.successor.memory,right.successor.memory);
  assert.deepEqual(left.successor.ranking,right.successor.ranking);
  assert.deepEqual(left.orders,right.orders);
  assert.deepEqual(left.successor,right.successor);
});

// QA-106 · iki fərqli şəxsi müşahidə, ilk əmrədək sərkərdə itkisi.
test('QA-106 · çatdırılmamış plan B05-in ilk əmrini dəyişə bilməz',()=>{
  function run(y) {
    const s=B.create({scenario:'bend',adaptive:true});
    const fighter=id=>s.units.find(u=>u.id===id);
    for(const u of s.units) Object.assign(u,{x:2*u.n,y:u.side==='A'?-24:29});
    Object.assign(fighter('B01'),{x:14,y:5});
    Object.assign(fighter('A01'),{x:-5,y:5});
    Object.assign(fighter('A06'),{x:14,y});
    B.settle(s);
    B.step(s,1.02,{dx:-1});
    assert.equal(s.planStarted,false);
    const original=s.decisions.at(-1).plan;
    B.settle(s,0,{kills:['B01']});
    B.step(s,.02);
    const next=s.decisions.at(-1);
    assert.equal(next.leader,'B02');
    assert.deepEqual(next.memory,[]);
    B.step(s,7);
    assert.equal(s.planStarted,true);
    return {original,next,archer:fighter('B05').order};
  }
  const a=run(-24),b=run(-13);
  assert.notEqual(a.original,b.original);
  assert.equal(a.archer,b.archer);
  assert.equal(a.next.previous,null);
  assert.deepEqual(a.next,b.next);
});
