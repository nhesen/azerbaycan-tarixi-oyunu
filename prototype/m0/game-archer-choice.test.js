'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
require('./battle.js');
const B=globalThis.Battle;
const unit=(s,id)=>s.units.find(u=>u.id===id);
function approach({side='A',gap=2.02,reverse=false,hold=false,split=false,ammo=8}={}){
  const s=B.create(),other=side==='A'?'B':'A';
  for(const f of s.units)f.layer=1;
  const bow=Object.assign(unit(s,side+'05'),{x:12,y:9,dir:0,layer:0,ammo});
  const infantry=Object.assign(unit(s,other+'02'),{x:12+gap,y:9,layer:0});
  if(!hold)assert.ok(B.order(s,'advance','foot',other+'01'));
  if(split){
    const r=Object.assign(unit(s,'B06'),{x:10,y:16,layer:0,hp:1});
    s.arrows.push({id:++s.serial,owner:'A05',x:r.x-r.r-.045-28*.008,y:r.y,
      vx:28,vy:0,life:1,damage:39,layer:0});
  }
  if(reverse)s.units.reverse();
  B.step(s,.02);
  if(split)assert.equal(s.horses.length,1);
  assert.equal(s.events.filter(e=>e.type==='arrow').length,0);
  assert.equal(bow.ammo,ammo);
  const contacts=s.events.filter(e=>e.from===bow.id && e.id===infantry.id);
  return [bow.draw,bow.attack,infantry.hp,contacts.length];
}

for(const side of ['A','B'])test('R06 · '+side+' oxçusu yaxınlaşan piyadaya qarşı silahı addımın əvvəlində seçir',()=>{
  for(const reverse of [false,true])for(const split of [false,true]){
    const opt={side,reverse,split};
    for(const gap of [2.001,2.02,2.069,2.071]){
      assert.deepEqual(approach({...opt,gap}),[.02,0,94,0]);
      assert.deepEqual(approach({...opt,gap,hold:true}),[.02,0,94,0]);
    }
    for(const gap of [1.99,2])assert.deepEqual(approach({...opt,gap}),[0,0,94,0]);
    for(const ammo of [0,8])assert.deepEqual(approach({...opt,gap:1.55,ammo}),[0,.24,73,1]);
  }
});
