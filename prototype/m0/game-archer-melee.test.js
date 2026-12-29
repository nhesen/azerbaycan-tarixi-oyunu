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

// A change of tactics may eliminate one archer before their quivers empty.
// Exercise the exact deadlock independently of that emergent outcome.
test('QA-138 · hər iki oxçunun sursatı bitəndə 6,64 m məsafə qısalır',()=>{
  const {s,archer:a,foe}=court(), b=unit(s,foe+'05');
  Object.assign(unit(s,foe+'02'),{x:10,y:29});
  Object.assign(a,{x:-3,y:5.68,hp:22});
  Object.assign(b,{x:-3,y:12.32,hp:22,ammo:0,order:'hold'});
  B.settle(s,0);
  assert.ok(s.zone.contested && B.visible(s,a,b));
  assert.equal(B.firstHit(s,a,b,a.id,.19).target,b);
  const start=gap(a,b);
  B.step(s,.4);
  assert.ok(gap(a,b)<start-.5);
  assert.equal(b.y,12.32);
  assert.equal(s.arrows.length,0);
  B.step(s,4);
  assert.ok(a.hp+b.hp<44);
});

test('QA-132/138 · Açıq yolda üç əmrlə həqiqi gedişdə durğunluq olmur',()=>{
  const s=B.create({scenario:'open',adaptive:true});
  const a=unit(s,'A05'),b=unit(s,'B05'), origin={x:a.x,y:a.y};
  const commands=new Map([[67,'foot'],[307,'archer'],[476,'horse']]);
  let orders=0, travel=0, watching;
  for(let i=0;i<18000 && !s.result;i++){
    if(commands.has(i)){assert.ok(B.order(s,'advance',commands.get(i)));orders++;}
    B.step(s,.02);
    travel=Math.max(travel,gap(origin,a));
    if(!s.zone.contested || !B.inZone(a) || !B.inZone(b) || a.ammo || b.ammo ||
       a.order!=='advance' || !B.visible(s,a,b) || B.firstHit(s,a,b,a.id,.19).target!==b){
      watching=null;continue;
    }
    const d=gap(a,b), hp=a.hp+b.hp;
    if(!watching || hp<watching.hp || d<watching.d-.5)watching={t:s.t,hp,d};
    assert.ok(s.t-watching.t<10,'10 saniyə ərzində nə yaxınlaşma, nə zərbə oldu');
  }
  assert.equal(orders,3);assert.ok(travel>1);
  assert.ok(s.result);assert.equal(s.events.filter(e=>e.type==='result').length,1);
});

function playerStrike({ammo=0,gap=6,aim,dy=1,foot=false,layer=0,reverse=false}={}){
  const s=B.create({scenario:'bend',bots:false});
  if(foot)B.settle(s,0,{kills:['A01']});
  else assert.ok(B.swap(s));
  const actor=unit(s,s.selected);
  assert.equal(actor.id,foot?'A02':'A05');
  for(const u of s.units)if(u!==actor)u.layer=1;
  Object.assign(actor,{x:12,y:6,dir:-Math.PI/2,ammo});
  const foe=Object.assign(unit(s,'B02'),{x:12-gap,y:6,layer});
  if(reverse)s.units.reverse();
  B.step(s,.02,{dy,aim,attack:true});
  return {s,actor,foe};
}

test('R06 · son oxdan sonra avtomatik qılınc istiqaməti piyada ilə eynidir',()=>{
  for(const reverse of [true,false])for(const dy of [-1,0,1])for(const gap of [2.401,6,15]){
    const {s,actor,foe}=playerStrike({gap,dy,reverse});
    const standard=playerStrike({gap,dy,reverse,foot:true});
    assert.equal(standard.actor.dir,dy===1?Math.PI/2:-Math.PI/2);
    assert.equal(actor.dir,standard.actor.dir);
    assert.equal(actor.attack,.24);
    assert.equal(actor.ammo,0);assert.equal(s.arrows.length,0);
    assert.equal(foe.hp,foe.maxHp);
  }
});

test('R06 · yaxın hədəf, son ox, əl ilə nişan və başqa qat',()=>{
  for(const gap of [1.48,2.399]){
    const {actor,foe}=playerStrike({gap});
    assert.equal(actor.dir,Math.PI);
    assert.equal(foe.hp,foe.maxHp-(gap<2?21:0));
  }
  const {s,actor}=playerStrike({ammo:1,gap:6});
  assert.equal(actor.dir,Math.PI);assert.equal(actor.draw,.02);
  B.step(s,.02);
  assert.equal(actor.ammo,0);assert.equal(s.arrows.length,1);
  assert.ok(s.arrows[0].vx<0);
  assert.equal(playerStrike({aim:0,gap:1.48}).actor.dir,0);
  assert.equal(playerStrike({gap:1.48,layer:1}).actor.dir,Math.PI/2);
});
