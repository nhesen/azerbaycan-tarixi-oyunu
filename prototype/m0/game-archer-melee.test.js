// QA-132. Neither side receives a larger sight radius or a pursuit order.
'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;
const unit=(s,id)=>s.units.find(u=>u.id===id);
const gap=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y);
function court({side='A',order='advance',ammo=0,outside=false}={}){
  const s=B.create({scenario:'open',adaptive:true});
  const foe=side==='A'?'B':'A';
  for(const u of s.units)Object.assign(u,{x:u.n*2,y:u.side==='A'?-24:29});
  const y=side==='A'?5.8:12.2;
  const archer=Object.assign(unit(s,side+'05'),{x:-3,y,ammo});
  const rival=Object.assign(unit(s,foe+'02'),{x:outside?6:4,y:18-y});
  B.settle(s,0);
  assert.equal(s.zone.contested,!outside);
  assert.ok(B.visible(s,archer,rival));assert.ok(gap(archer,rival)>6);
  assert.ok(B.order(s,order,'archer',side+'01'));
  return {s,archer,rival,foe};
}

test('QA-132 · döyüş meydanında oxsuz və irəli əmri almış hər iki tərəf yaxınlaşır',()=>{
  for(const side of ['A','B']){
    const {s,archer,rival}=court({side}),start=gap(archer,rival);
    B.step(s,.4);
    assert.ok(gap(archer,rival)<start-.5);
    assert.equal(archer.ammo,0);assert.equal(s.arrows.length,0);
    B.order(s,'hold','archer',side+'01');
    const point=[archer.x,archer.y];
    B.step(s,.4);assert.deepEqual([archer.x,archer.y],point);
  }
});

test('QA-132 · mövqeyi saxla, meydandan kənar rəqib və birbaşa idarə',()=>{
  for(const opts of [{order:'hold'},{outside:true},{player:true}]){
    const {s,archer}=court(opts),point=[archer.x,archer.y];
    if(opts.player)assert.ok(B.swap(s));
    B.step(s,.5);
    assert.deepEqual([archer.x,archer.y],point);
  }
});

test('QA-132 · sursatı qalan oxçu ox atır və mövqeyini tərk etmir',()=>{
  const {s,archer}=court({ammo:2}),point=[archer.x,archer.y];
  B.step(s,.76);
  assert.deepEqual([archer.x,archer.y],point);
  assert.equal(archer.ammo,1);assert.equal(s.arrows.length,1);
  assert.equal(s.arrows[0].owner,archer.id);
});

test('QA-132 · gizli, başqa qatdakı və meydan xaricindəki rəqib yeni hədəfə çevrilmir',()=>{
  function trace(decoy){
    const {s,archer,foe}=court();
    const u=Object.assign(unit(s,foe+'03'),decoy);
    if(decoy.layer)assert.ok(!B.visible(s,archer,u));
    B.step(s,.2);
    return [archer.x,archer.y,archer.dir];
  }
  const ref=trace({x:12,y:29});
  assert.deepEqual(trace({x:-3,y:12.2,layer:1}),ref);
  assert.deepEqual(trace({x:-7.4,y:10.4}),ref);
});

test('QA-132 · Açıq yolda üç əmr iki oxçunu sona qədər hərəkətsiz saxlamır',()=>{
  const s=B.create({scenario:'open',adaptive:true});
  for(const [at,group] of [[1.34,'foot'],[6.14,'archer'],[9.52,'horse']]){
    B.step(s,at-s.t);assert.ok(B.order(s,'advance',group));
  }
  const a=unit(s,'A05'),b=unit(s,'B05');
  while(s.t<30 && !s.result && !(s.zone.contested && !a.ammo && !b.ammo))B.step(s,.02);
  assert.ok(a.hp>0 && b.hp>0 && !a.ammo && !b.ammo && s.zone.contested);
  assert.equal(a.order,'advance');assert.ok(B.visible(s,a,b));
  B.step(s,1); // Let each archer finish travelling to their usual post.
  const hp=a.hp+b.hp,dist=gap(a,b);
  B.step(s,10);
  assert.ok(s.result || !s.zone.contested || hp>a.hp+b.hp || gap(a,b)<dist-.5);
});
