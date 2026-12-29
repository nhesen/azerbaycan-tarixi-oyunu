'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const unit=(s,id)=>s.units.find(u=>u.id===id);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);
const walk=t=>5.9*(Math.min(t,.01)+.48*Math.max(0,t-.01));
function run(dt,death,stop,entry,reverse=false){
  const s=B.create({bots:false});
  const x=5+walk(entry);
  const u=Object.assign(unit(s,'A01'),{x,y:9,attack:.01,dir:Math.PI});
  Object.assign(unit(s,'B02'),{x:0,y:9});
  const rider=Object.assign(unit(s,'B06'),{x:x-walk(stop)-1.36,y:9,hp:39});
  B.settle(s,0,!death?{kills:['B06']}:{});
  if(death)s.arrows.push({id:++s.serial,owner:'A05',x:rider.x,y:rider.y+rider.r+.045+28*death,
    vx:0,vy:-28,damage:39,life:1,layer:0});
  const last=Math.max(death,stop);
  for(const t of [.007,.010,.017])s.arrows.push({id:++s.serial,owner:'B05',
    x:x+u.r+.045+28*t-walk(Math.min(t,last)),y:u.y,vx:-28,vy:0,damage:39,life:1,layer:0});
  if(reverse){s.arrows.reverse();s.units.reverse()}
  for(let left=.02;left>1e-9;left-=dt)B.step(s,Math.min(dt,left),{block:true,aim:0,dx:-1});
  near(u.x,x-walk(last));
  assert.equal(u.hp,101);assert.equal(u.block,true);
  assert.deepEqual(s.events.filter(e=>['hit','block'].includes(e.type)&&e.id===u.id)
    .map(e=>[e.type,e.t]),[['hit',.007],['block',.01],['block',.017]]);
  const zone=s.events.filter(e=>e.type==='zone'&&e.contested);
  assert.deepEqual(zone.map(e=>e.t),last>=entry?[entry]:[]);
  assert.deepEqual(s.horses.map(h=>h.id),['B06']);
}
test('R06 · qorunma sürəti, boş ata toxunma və meydana giriş eyni zaman xəttindədir',()=>{
  for(const dt of [.02,.013,.01,.005,.001])for(const reverse of [false,true])
  for(const death of [0,.004,.01,.013])for(const stop of [.006,.01,.012,.018])
  for(const entry of [.006,.01,.012,.018]){
    run(dt,death,stop,entry,reverse);
  }
});

test('R01/R06 · sərhəddə dayanmış komandirin 30 saniyəlik nəzarətini uzaq ox sıfırlamır',()=>{
  for (const dt of [.02,.01,.005,.001])for(const offset of [0,1e-6,-1e-6]){
    const s=B.create({bots:false});
    const u=Object.assign(unit(s,'A01'),{x:5.059,y:9,attack:.01,dir:Math.PI});
    const rider=Object.assign(unit(s,'B06'),{x:3.64+offset,y:9,hp:39});
    const target=Object.assign(unit(s,'B02'),{x:10,y:9});
    s.arrows.push({id:++s.serial,owner:'A05',x:rider.x,y:rider.y+rider.r+.045+28*.004,
      vx:0,vy:-28,damage:39,life:1,layer:0});
    B.settle(s,0);
    for(let left=.02;left>1e-9;left-=dt)B.step(s,Math.min(dt,left),{dx:-1,block:true,aim:0});
    near(u.x,5+offset);
    assert.equal(B.inZone(u),offset<=0);
    B.settle(s,29.98);
    s.arrows.push({id:++s.serial,owner:'A05',x:target.x+target.r+.045+28*.004,
      y:target.y,vx:-28,vy:0,life:1,damage:39,layer:0});
    B.step(s,.02);
    assert.equal(target.hp,55);
    assert.deepEqual(s.result,offset>0?null:{winner:'A',reason:'control'});
    assert.equal(s.events.filter(e=>e.type==='zone'&&e.side==='A').length,offset>0?0:1);
    if(offset<=0){near(s.t,30.01);assert.equal(s.zone.time,30)}
  }
});

test('R01a · bütün sərhədlər və künclər təkcə uzaqda ox dəyəndə də sabitdir',()=>{
  for(const [x,y] of [[-5,9],[5,9],[0,5],[0,13],[-5,5],[-5,13],[5,5],[5,13]])
  for(const gap of [-1e-6,0,2e-15,1e-8,1.01e-8,1e-6]){
    const s=B.create({bots:false});
    const u=Object.assign(unit(s,'A01'),{x:x+Math.sign(x)*gap,y:y+Math.sign(y-9)*gap});
    const target=Object.assign(unit(s,'B02'),{x:12,y:9});
    const inside=gap<=1e-8;
    assert.equal(B.inZone(u),inside);
    B.settle(s,0);B.settle(s,29.99);
    s.arrows.push({id:++s.serial,owner:'A05',x:target.x+target.r+.045+28*.004,y:9,
      vx:-28,vy:0,life:1,damage:1,layer:0});
    B.step(s,.02);
    assert.equal(target.hp,93);
    assert.equal(s.events.filter(e=>e.type==='zone').length,inside?1:0);
    assert.equal(s.result?.winner,inside?'A':undefined);
    near(s.t,inside?30:30.01);
  }
});
