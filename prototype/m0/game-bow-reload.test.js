'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const unit=(s,id)=>s.units.find(u=>u.id===id);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
const rates=[20,13,10,5,1];
function advance(s,ms,dt,input) {
  for(let i=0;i<ms;i+=dt)B.step(s,Math.min(dt,ms-i)/1000,input);
}
const attack={attack:true,aim:0};

function fire(){
  const s=B.create({bots:false}),u=unit(s,'A05');
  assert.ok(B.swap(s));
  B.step(s,.2,attack);assert.ok(B.acceptRelease(s,0));B.step(s,.02);
  assert.equal(u.ammo,7);assert.equal(u.charge,1);
  near(u.cool,.86);near(u.attack,.22);
  return {s,u,y:u.y};
}

test('R06 · 860 ms sərhədində ikinci ox üçün gərmə hələ yoxdur',()=>{
  for(const dt of rates){
    const {s,u,y}=fire();
    advance(s,860,dt,{...attack,dy:1});
    assert.equal(u.cool,0);assert.equal(u.draw,0);assert.equal(u.charge,1);
    assert.equal(B.acceptRelease(s,0),false);
    near(u.y-y,.86*3.45);
    B.step(s,.02);assert.equal(u.ammo,7);
    assert.equal(s.events.filter(e=>e.type==='arrow').length,1);
  }
});

test('R06 · ikinci ox yalnız soyumadan sonrakı 40 ms gərməni və sürəti alır',()=>{
  for(const dt of rates){
    const {s,u,y}=fire();
    advance(s,900,dt,{...attack,dy:1});
    near(u.draw,.04);assert.equal(u.charge,2);
    near(u.y-y,3.45*(.86+.04*.56));
    assert.ok(B.acceptRelease(s,0));B.step(s,.02);
    const arrow=s.arrows.at(-1);
    near(arrow.vx,18.4);near(arrow.vy,0);
    assert.equal(u.ammo,6);assert.equal(arrow.damage,35);
  }
});

test('R06 · soyuma bitmədən buraxılan düymə və blok yeni atış yaratmır',()=>{
  for(const dt of rates)for(const cancel of [false,true]){
    const {s,u}=fire();
    advance(s,859,dt,attack);
    near(u.cool,.001);assert.equal(u.draw,0);
    assert.equal(B.acceptRelease(s,0),false);
    advance(s,20,dt,cancel?{attack:true,block:true}:{});
    assert.equal(u.draw,0);assert.equal(u.charge,1);assert.equal(u.ammo,7);
  }
});

// Force a pace change 10 ms into a 20 ms tick. The leading and trailing
// segments must move at their own speeds, not the average for the whole tick.
const travel=t=>3.45*(Math.min(t,.01)+Math.max(0,t-.01)*.56);
test('R06 · soyuma bitən addımda meydan xəttinə giriş və oxun təması',()=>{
  for(const dt of rates)for(const delay of [.004,.01,.016]){
    const {s,u}=fire();
    B.step(s,.85,attack);near(u.cool,.01);assert.equal(u.draw,0);
    Object.assign(u,{x:5+travel(delay),y:9});
    s.arrows.push({id:++s.serial,owner:'B05',x:5-u.r-.045-28*delay,y:9,
      vx:28,vy:0,damage:39,life:1,layer:0});
    const since=s.t;
    advance(s,20,dt,{...attack,dx:-1});
    near(u.draw,.01);near(u.x,5+travel(delay)-travel(.02));
    near(s.events.find(e=>e.type==='zone' && e.side==='A').t,since+delay);
    near(s.events.find(e=>e.type==='hit' && e.id==='A05').t,since+delay);
    assert.equal(u.hp,39);
  }
});

test('R06 · yavaşlayan oyunçu başqa oxçunun buraxılışını qabağa çəkmir',()=>{
  for(const fatal of [true,false])for(const dx of [0,1]){
    const {s,u}=fire();
    B.step(s,.85,attack);near(u.cool,.01);
    Object.assign(u,{x:14,y:8});
    const archer=Object.assign(unit(s,'B05'),{x:14,y:12,hp:fatal?39:78,draw:.72});
    s.arrows.push({id:++s.serial,owner:'A05',x:14+archer.r+.045+28*.016,y:12,
      vx:-28,vy:0,damage:39,life:1,layer:0});
    const since=s.t;
    s.bots=true;
    B.step(s,.02,{...attack,dx});
    near(s.events.find(e=>e.type==='hit' && e.id==='B05').t,since+.016);
    assert.equal(archer.ammo,fatal?8:7);
    const shots=s.events.filter(e=>e.type==='arrow' && e.id==='B05');
    assert.equal(shots.length,fatal?0:1);
    if(!fatal)near(shots[0].t,since+.02);
  }
});

test('R06 · botun da gərməsi gözləmə bitəndən sonra başlayır',()=>{
  for(const dt of rates){
    const s=B.create();
    for(const v of s.units)v.layer=1;
    const u=Object.assign(unit(s,'B05'),{x:14,y:10,layer:0});
    Object.assign(unit(s,'A01'),{x:14,y:-2,layer:0});
    for(let i=0;i<1000 && u.ammo===8;i++)B.step(s,dt/1000);
    assert.equal(u.ammo,7);
    const count=u.charge;
    advance(s,860,dt,{});
    assert.equal(u.charge,count);assert.equal(u.draw,0);
    advance(s,40,dt,{});
    assert.equal(u.charge,count+1);near(u.draw,.04);
  }
});
