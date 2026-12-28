// QA-128. The last shot is real. Additional projectiles below isolate
// contacts that must be re-evaluated after a rider falls mid-step.
'use strict';
const assert=require('node:assert/strict'), test=require('node:test');
require('./battle.js');
const B=globalThis.Battle;
const unit=(s,id)=>s.units.find(u=>u.id===id);
const events=(s,type,id)=>s.events.filter(e=>e.type===type && (!id || e.id===id));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} ≠ ${b}`);
const hitDelay=x=>(5.06-x-.61-.045)/28;
const steps=[.02,.005,.001];

function opening({x=3.98,hp=48,layer=0,offset=0}={}){
  const s=B.create({bots:false});
  B.settle(s,330);
  Object.assign(unit(s,'B02'),{x:0,y:9});
  Object.assign(unit(s,'B06'),{x:x+offset,y:9,hp,layer});
  Object.assign(unit(s,'A05'),{x:5.06+offset,y:9,layer});
  if(layer)Object.assign(unit(s,'A03'),{x:5.06+offset,y:9});
  assert.ok(B.swap(s));
  B.settle(s,0);B.settle(s,28.96);
  B.step(s,1,{attack:true,aim:Math.PI});B.step(s,.02);
  near(s.t,359.98);near(s.zone.time,29.98);
  assert.equal(s.zone.side,'B');assert.equal(s.arrows.length,1);
  near(s.arrows[0].vx,-28);
  if(layer)s.selected='A03';
  return s;
}

function finish(s,dt,winner,dx=-1){
  for(let i=0;i<Math.round(.02/dt);i++)B.step(s,dt,{dx});
  near(s.t,360);
  assert.deepEqual(s.result,{winner,reason:winner?'control':'time'});
  assert.equal(events(s,'result').length,1);
  assert.equal(events(s,'arrow','A05').length,1);
  assert.equal(unit(s,'A05').ammo,7);
  assert.equal(s.ownershipChanges,0);
  const final=structuredClone(s);
  B.step(s,.02,{dx});B.settle(s,0,{kills:['B06']});
  assert.deepEqual(s,final);
}
function fallen(s,x=3.98,offset=0){
  const losses=events(s,'loss','B06');
  assert.equal(losses.length,1);near(losses[0].t,359.98+hitDelay(x));
  assert.equal(s.horses.length,1);assert.equal(s.horses[0].id,'B06');
  near(s.horses[0].x,x+offset);near(s.horses[0].y,9);
}

test('QA-128 · sərhəddən əvvəl yaranan at meydana girişi kəsir',()=>{
  for(const dt of steps){
    const s=opening();
    finish(s,dt,'B');fallen(s);
    assert.ok(unit(s,'A05').x>5);
    assert.equal(events(s,'zone').some(e=>e.contested),false);
    assert.equal(s.zone.time,30);
  }
});

test('QA-128 · sağ süvari, sərhəddə və sonrakı itki girişi dəyişmir',()=>{
  for(const dt of steps)for(const control of [{hp:112},{x:3.88},{x:5.06-.655-28*.06/3.45}]){
    const s=opening(control);
    finish(s,dt,null);
    const entries=events(s,'zone').filter(e=>e.contested);
    assert.equal(entries.length,1);near(entries[0].t,359.98+.06/3.45);
    if(control.hp){
      assert.equal(unit(s,'B06').hp,48);assert.equal(s.horses.length,0);
      near(unit(s,'A05').x,4.991);
    }else fallen(s,control.x);
  }
});

test('QA-128 · yeni maneədən uzaqlaşmaq və başqa qatda keçmək sərbəstdir',()=>{
  for(const dt of steps){
    const away=opening();
    finish(away,dt,'B',1);fallen(away);
    near(unit(away,'A05').x,5.06+3.45*.02);
    const upper=opening({layer:1});
    finish(upper,dt,null);fallen(upper);
    assert.equal(upper.horses[0].layer,1);
    near(unit(upper,'A03').x,4.991);
  }
});

// Shift both fighters three metres east to isolate arrow contacts from court entry.
function incoming(s,x,y,vx,vy,damage){
  s.arrows.push({id:++s.serial,owner:'B05',x,y,vx,vy,damage,life:1,layer:0});
}
test('QA-128 · atın saxladığı oxçuya çatan ikinci ox və tək itki',()=>{
  for(const dt of steps)for(const reverse of [false,true]){
    const s=opening({offset:3});
    // End x=8.434. The moving archer would escape, the stopped one cannot.
    incoming(s,8.994,9,-28,0,90);
    if(reverse){s.arrows.reverse();s.units.reverse();}
    finish(s,dt,'B');fallen(s,3.98,3);
    assert.equal(unit(s,'A05').hp,0);assert.equal(s.selected,'A01');
    assert.equal(s.arrows.length,0);
    assert.deepEqual(events(s,'hit').map(e=>e.id),['B06','A05']);
    assert.deepEqual(events(s,'loss').map(e=>e.id),['B06','A05']);
    assert.ok(events(s,'loss','A05')[0].t>events(s,'loss','B06')[0].t);
  }
});

test('QA-128 · dayandırılan yolun əvvəlki son nöqtəsinə yönələn ox boşa çıxır',()=>{
  for(const dt of steps){
    const s=opening({offset:3});
    // End (7.72,9.334) would intersect x=7.991, but misses x>8.004.
    incoming(s,7.72,9.894,0,-28,64);
    finish(s,dt,'B');fallen(s,3.98,3);
    assert.equal(unit(s,'A05').hp,78);
    assert.deepEqual(events(s,'hit').map(e=>e.id),['B06']);
    assert.equal(s.arrows.length,1);
    near(s.arrows[0].y,9.334);near(s.arrows[0].life,.98);
  }
});

// QA-136. Measure continuous movement up to the contact, including the
// next tick when the horse is already present. The court boundary is closed.
function walkToMount(x,dt,layer=0){
  const s=B.create({bots:false});
  const a=Object.assign(unit(s,'A05'),{x:5.02,y:9});
  Object.assign(unit(s,'B02'),{x:0,y:9});
  Object.assign(unit(s,'B06'),{x,y:9,layer});
  assert.ok(B.swap(s));
  B.settle(s,0,{kills:['B06']});
  for(let i=0;i<Math.round(.02/dt);i++)B.step(s,dt,{dx:-1});
  return {s,a};
}
test('QA-136 · at meydandan əvvəl, sərhəddə və sonra, addım boyunca eyni təmas',()=>{
  for(const dt of steps)for(const x of [3.87,3.86,3.85,3.79]){
    const {s,a}=walkToMount(x,dt);
    const stop=Math.max(x+1.14,5.02-.02*3.45);
    near(a.x,stop);
    const entry=events(s,'zone').filter(e=>e.contested);
    assert.equal(entry.length,x<=3.86?1:0);
    if(entry.length)near(entry[0].t,.02/3.45);
    B.step(s,.08,{dx:-1});near(a.x,x+1.14);
    B.step(s,.02,{dx:1});near(a.x,x+1.14+.069);
    assert.equal(s.horses.length,1);
  }
  const upper=walkToMount(3.85,.02,1);
  near(upper.a.x,5.02-.069);
});

test('QA-136 · dayanandan sonra uçuşu davam edən oxun həqiqi təmas vaxtı',()=>{
  for(const dt of steps){
    const s=B.create({bots:false});
    const a=Object.assign(unit(s,'A05'),{x:5.02,y:9});
    Object.assign(unit(s,'B06'),{x:3.85,y:9});B.settle(s,0,{kills:['B06']});
    assert.ok(B.swap(s));
    // The archer reaches x=4.99 at 8.696 ms. A second arrow arrives at 15 ms.
    incoming(s,4.99+.435+28*.015,9,-28,0,32);
    for(let i=0;i<Math.round(.02/dt);i++)B.step(s,dt,{dx:-1});
    near(a.x,4.99);assert.equal(a.hp,46);
    near(events(s,'hit','A05')[0].t,.015);
    assert.equal(s.arrows.length,0);
  }
});
