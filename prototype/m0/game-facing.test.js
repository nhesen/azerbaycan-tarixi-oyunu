'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const unit=(s,id)=>s.units.find(u=>u.id===id);
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' ≠ '+expected);

function duel(archer=false) {
  const s=B.create({bots:false});
  if(archer)assert.ok(B.swap(s));
  const u=unit(s,s.selected);
  Object.assign(u,{x:0,y:19,dir:0});
  for(const f of s.units)if(f.side==='B')Object.assign(f,{x:f.n*2,y:28});
  const ahead=Object.assign(unit(s,'B02'),{x:1.45,y:19});
  const behind=Object.assign(unit(s,'B03'),{x:-1.45,y:19});
  return {s,u,ahead,behind};
}

test('R06 · təmasdan sonra nişanı çevirmək qılıncın davam hərəkətini çevirmir',()=>{
  for(const archer of [false,true])for(const dt of [.02,.005]){
    const {s,u,ahead,behind}=duel(archer);u.ammo=0;
    B.step(s,.02,{attack:true,aim:0});
    assert.ok(u.attack>0);assert.ok(ahead.hp<ahead.maxHp);
    for(let i=0;i<Math.round(.20/dt);i++){
      B.step(s,dt,{aim:Math.PI,attack:true});
      near(u.dir,0);
    }
    assert.equal(behind.hp,behind.maxHp);
    assert.equal(s.events.filter(e=>e.type==='hit').length,1);
    B.step(s,.04,{aim:Math.PI});near(u.dir,Math.PI);
    B.step(s,.42,{aim:Math.PI,attack:true});
    assert.ok(behind.hp<behind.maxHp);
    assert.equal(s.events.filter(e=>e.type==='hit').length,2);
  }
});

test('R06 · zərbə zamanı hərəkət davam edir, keçid hücumu çevirmir',()=>{
  const {s,u}=duel();
  B.step(s,.02,{attack:true,aim:0});
  B.step(s,.08,{dy:1});near(u.dir,0);near(u.y,19+.08*5.9);
  assert.ok(B.swap(s));B.step(s,.08,{dx:-1});near(u.dir,0);
  assert.ok(B.swap(s));B.step(s,.12,{dy:1});near(u.dir,Math.PI/2);
  assert.equal(s.events.filter(e=>e.type==='hit').length,1);
});

test('R06 · buraxılışdan sonra ox və yayın istiqaməti uyğun qalır',()=>{
  const {s,u}=duel(true);
  B.step(s,.28,{attack:true,aim:Math.PI/2});
  assert.ok(B.acceptRelease(s,Math.PI/2));
  B.step(s,.02);assert.equal(s.arrows.length,1);
  const arrow=s.arrows[0];near(arrow.vx,0);assert.ok(arrow.vy>0);
  B.step(s,.16,{aim:Math.PI,dx:-1});near(u.dir,Math.PI/2);
  near(arrow.vx,0);assert.ok(arrow.vy>0);
  B.step(s,.08,{aim:Math.PI});near(u.dir,Math.PI);
  assert.equal(u.ammo,7);
});
