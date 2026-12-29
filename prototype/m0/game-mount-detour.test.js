'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const at=u=>({x:u.x,y:u.y});

// Isolate the two live-play jams without a nearby enemy or ally pushing.
function jam(mounted=false,layer=0){
  const s=B.create({scenario:'bend'});
  const unit=id=>s.units.find(u=>u.id===id);
  for(const u of s.units)Object.assign(u,{x:2*u.n,y:u.side==='A'?-23:28,layer:u.side==='B'?1:0});
  function loss(id,x,y){
    Object.assign(unit(id),{x,y,layer});
    B.settle(s,0,{kills:[id]});
  }
  const u=unit(mounted?'A06':'A04');
  if(mounted){
    Object.assign(u,{x:5.177,y:11.472});
    loss('B06',5.129,9.281);loss('B01',3.189,10.55);
  }else{
    Object.assign(u,{x:3.018,y:4.553});
    loss('B06',2.901,5.574);loss('A06',4.089,5.791);
  }
  const command=cmd=>assert.ok(B.order(s,cmd,mounted?'horse':'foot'));
  command('advance');
  return {s,u,command};
}

for(const mounted of [false,true]){
  test('QA-13'+(mounted?'4 · süvari':'3 · piyada')+' · sürəti və maneəni pozmadan meydana çatır',()=>{
    for(const dt of [.01,.02]){
      const {s,u}=jam(mounted),start=at(u),horses=structuredClone(s.horses);
      const speed=mounted?5.9:3.45;
      for(let frame=0;frame<2.4/dt;frame++){
        const before=at(u);
        B.step(s,dt);
        assert.ok(gap(before,u)<=speed*dt+1e-8);
        for(const h of horses)
          assert.ok(gap(h,u)>=Math.min(gap(h,before),u.r+.75)-1e-8);
        if(!mounted && s.t<=.3)assert.deepEqual(at(u),start);
      }
      assert.ok(B.inZone(u),JSON.stringify(at(u)));
      assert.deepEqual(s.horses,horses);
      assert.equal(u.order,'advance');
    }
  });
}

test('QA-133 · dayan əmri ilişmə müddətini və cari yayınmanı dayandırır',()=>{
  const {s,u,command}=jam(),start=at(u);
  B.step(s,.28);command('hold');B.step(s,.4);
  command('advance');B.step(s,.28);
  assert.deepEqual(at(u),start);
  B.step(s,.16);
  assert.ok(gap(u,start)>.2);
  const stop=at(u);command('hold');B.step(s,.6);
  assert.deepEqual(at(u),stop);
});

test('QA-133/134 · yuxarı qatda qalan atlar aşağıdakı yolu dəyişmir',()=>{
  for(const mounted of [false,true]){
    function run(layer){
      const {s,u}=jam(mounted,1);
      if(!layer)s.horses=[];
      const trace=[];
      for(let i=0;i<60;i++){B.step(s,.02);trace.push([u.x,u.y,u.dir]);}
      return trace;
    }
    assert.deepEqual(run(1),run(0));
  }
});
