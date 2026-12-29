// R06. Tam toxunmada addımın bölünməsi qalibi dəyişməməlidir.
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
require('./battle.js');
const {create,step,settle}=globalThis.Battle;

function run(dx,dt,delta){
  const s=create({bots:false}),unit=id=>s.units.find(u=>u.id===id);
  const a=Object.assign(unit('A02'),{x:10+dx,y:.435+delta,hp:30});
  const b=Object.assign(unit('B05'),{x:10,y:0,dir:0});
  assert.equal(a.r+.045,.435);
  assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>a.r+b.r);
  settle(s,0,{kills:s.units.filter(u=>u!==a&&u!==b).map(u=>u.id)});
  settle(s,359.7);
  settle(s,0,{release:b.id});
  assert.equal(s.arrows.length,1);
  assert.equal(s.arrows[0].vy,0);
  assert.equal(s.arrows[0].vx,28);
  for(let i=0;i<Math.round(.3/dt);i++)step(s,dt);
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  return [s.result.winner,s.result.reason,a.hp];
}

for(const [label,delta] of [['1 mm içəridə',-.001],['1 mm kənarda',.001],['toxunan xətt',0]]){
  test('R06 · oxun təmas həddi · '+label,()=>{
    const outcomes=[];
    for(const dx of [1.5,3])for(const dt of [.02,.001])outcomes.push(run(dx,dt,delta));
    const expected=delta>0?[null,'time',30]:['B','loss',0];
    assert.deepEqual(outcomes,Array(4).fill(expected));
  });
}
