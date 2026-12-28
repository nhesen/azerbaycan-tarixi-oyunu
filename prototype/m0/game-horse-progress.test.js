'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
require('./commander.js');
require('./battle.js');
const B=globalThis.Battle;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const foot={id:'B04',x:3.018,y:4.553,goal:{x:1.6,y:8},mounts:[['B06',2.901,5.574]]};
const rider={id:'B06',x:5.177,y:11.472,goal:{x:3.6,y:9},
  mounts:[['A06',5.129,9.281],['B01',3.189,10.55]]};

// Isolate the observed geometry from damage, reinforcements and crowd pressure.
// Defeated riders generate real stationary horses through the succession rule.
function run(spec,{mounts=spec.mounts,layer=0,reverse=false,hold=false}={}){
  const s=B.create({scenario:spec===foot?'classic':'bend',bendVariant:'reserve'});
  const unit=id=>s.units.find(u=>u.id===id);
  for(const u of s.units)u.layer=u.side==='A'?2:3;
  const u=Object.assign(unit(spec.id),{x:spec.x,y:spec.y,layer:0});
  for(const [id,x,y] of mounts)Object.assign(unit(id),{x,y,layer});
  B.settle(s,0,{kills:mounts.map(([id])=>id)});
  assert.equal(s.horses.length,mounts.length);
  if(reverse)s.horses.reverse();
  const fixed=structuredClone(s.horses);
  const command=hold?'hold':'advance';
  assert.ok(B.order(s,command,u.mounted?'horse':'foot',s.commanders.B));
  const trace=[];
  let flips=0,inside=0,prior;
  for(let tick=0;tick<(hold?50:150);tick++){
    const from={x:u.x,y:u.y};
    B.step(s,.02);
    const dx=u.x-from.x,dy=u.y-from.y;
    assert.equal(u.order,command);
    assert.equal(u.hp,u.maxHp);
    assert.ok(Math.hypot(dx,dy)<=(u.mounted?5.9:3.45)*.02+1e-8,'Bir addımda həddən artıq yol');
    assert.equal(B.wallHit(from,u,u.r-.001),Infinity,'Divardan keçid');
    for(const h of s.horses)if(h.layer===u.layer){
      // The infantry starts inside a new clearance ring. It may move outward
      // but cannot cut further inside or re-enter a cleared ring.
      const limit=Math.min(u.r+.75,distance(from,h));
      assert.ok(distance(u,h)>=limit-1e-8,'Atın daxilinə hərəkət');
    }
    if(prior && prior.dx*dx+prior.dy*dy< -1e-9)flips++;
    prior={dx,dy};
    if(B.inZone(u))inside++;
    trace.push([u.x,u.y]);
  }
  assert.deepEqual(s.horses,fixed);
  return {trace,flips,inside,progress:distance(spec,spec.goal)-distance(u,spec.goal)};
}

function progresses(r){
  assert.ok(r.inside>=10,'Meydanda 10 addım belə qalmadı');
  assert.ok(r.progress>.4,'Meydan hədəfinə yaxınlaşmadı');
  assert.ok(r.flips<75,'İstiqamət dəyişmələri '+r.flips);
}

test('QA-133 · tək atın yaxınlığından piyada məsafəni pozmadan çıxır',()=>{
  assert.ok(distance(foot,{x:2.901,y:5.574})<1.14);
  progresses(run(foot));
});

test('QA-134 · iki atın sırası dəyişsə də süvari dolanıb meydana çatır',()=>{
  for(const reverse of [false,true])progresses(run(rider,{reverse}));
});

test('QA-133/134 · boş yol, üst qat və iki atdan hər biri ayrılıqda',()=>{
  for(const spec of [foot,rider]){
    const clear=run(spec,{mounts:[]});
    progresses(clear);
    assert.deepEqual(run(spec,{layer:1}).trace,clear.trace);
  }
  for(const mount of rider.mounts)progresses(run(rider,{mounts:[mount]}));
});

test('QA-133/134 · gözləmə əmri özbaşına irəliləyiş yaratmır',()=>{
  for(const spec of [foot,rider]){
    const r=run(spec,{hold:true});
    assert.ok(r.trace.every(([x,y])=>x===spec.x && y===spec.y));
  }
});
