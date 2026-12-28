'use strict';
// R06. Eyni təmasda əvvəl daş. Müxtəlif anlar üçün vaxt əsasdır.
const test=require('node:test');
const assert=require('node:assert/strict');
require('./battle.js');
const {create,step,settle,wallHit}=globalThis.Battle;
function run(delta,dt){
  const s=create({bots:false});
  const unit=id=>s.units.find(u=>u.id===id);
  const x=-1.61, dx=.425, r=.39+.045;
  // İlk gövdə təması divarın cənub üzündə y = −1 + delta.
  const a=Object.assign(unit('A02'),{x:x+dx,y:-1+Math.sqrt(r*r-dx*dx)+delta,hp:30});
  const b=Object.assign(unit('B05'),{x,y:-2,dir:Math.PI/2});
  assert.ok(a.x-a.r > -1.6 && b.y+b.r < -1);
  assert.equal(wallHit(b,{x,y:0}),.5);
  settle(s,0,{kills:s.units.filter(u=>u!==a&&u!==b).map(u=>u.id)});
  settle(s,359.8);
  settle(s,0,{release:b.id});
  assert.equal(b.ammo,7);
  assert.equal(s.arrows.length,1);
  for(let i=0;i<Math.round(.2/dt);i++)step(s,dt);
  assert.equal(s.arrows.length,0);
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  return [s.result.winner,s.result.reason,a.hp,s.events.filter(e=>e.type==='hit').length];
}
for(const [label,delta] of [['bədən 1 sm qabaqdadır',-.01],['eyni anda daş qoruyur',0],['daş 1 sm qabaqdadır',.01]]){
  test('R06 · ox, divar və son piyada · '+label,()=>{
    const expected=delta<0?['B','loss',0,1]:[null,'time',30,0];
    const normal=run(delta,.02),fine=run(delta,.001);
    assert.deepEqual(fine,expected);
    assert.deepEqual(normal,expected);
  });
}
