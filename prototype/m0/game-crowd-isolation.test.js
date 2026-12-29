'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;
const get=(s,id)=>s.units.find(u=>u.id===id);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);

// Two separate lines. In the south B01 walks behind three stationary
// allies. The empty horse is invisible to A05 in both trials. Near the
// court, A05 takes one step behind two allies with no other contacts.
function lastStep(gap,offset,reverse){
  const s=B.create({scenario:'bend'});
  B.step(s,8.04);
  assert.ok(B.order(s,'hold','all','B01'));
  assert.ok(B.swap(s));
  const put=(id,x,y)=>Object.assign(get(s,id),{x,y});
  const row=['A05','A02','A03'].map((id,i)=>put(id,3,5-gap-.78*(2-i)));
  put('B04',0,10);
  put('B06',14,-19+offset);
  put('B02',14,-20.14);put('B03',14,-20.92);put('B05',14,-21.70);put('B01',14,-22.70);
  if(reverse)s.units.reverse();
  B.settle(s,330-s.t,{kills:['B06']});
  B.settle(s,29.84);
  for(let i=0;i<7;i++)B.step(s,.02);
  assert.equal(s.t,359.98);
  assert.deepEqual(s.zone,{side:'B',time:29.98,contested:false});
  for(const [i,u] of row.entries())near(u.y,5-gap-.78*(2-i));
  assert.equal(B.visiblePoint(s,14,-19+offset),false);
  assert.deepEqual([...B.sight(s)].filter(id=>id[0]==='B'),['B04']);
  const before=structuredClone(s.intel);
  B.step(s,.02,{dy:1});
  assert.equal(s.t,360);
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  return {before,result:s.result,zone:s.zone,row:row.map(u=>[u.x,u.y])};
}

test('R01 · uzaqdakı sıxlıq müstəqil sıranın meydan vaxtını və hökmü dəyişmir',()=>{
  for(const gap of [.03,.025]){
    const control=lastStep(gap,2,false);
    assert.deepEqual(control.result,gap===.025?{winner:null,reason:'time'}:{winner:'B',reason:'control'});
    for(const reverse of [false,true])for(const offset of [.03,.02,0])
      assert.deepEqual(lastStep(gap,offset,reverse),control);
  }
});
