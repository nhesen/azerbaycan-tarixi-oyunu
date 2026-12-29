'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle,get=(s,id)=>s.units.find(u=>u.id===id);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
const rates=[.02,.013,.01,.005,.001];
function advance(s,duration,dt,input={}){
  for(let left=duration;left>1e-9&&!s.result;left-=dt)B.step(s,Math.min(left,dt),input);
}
function court(exit=.01,edge=0,leader='A01'){
  const s=B.create();
  B.step(s,2.3);
  assert.ok(B.order(s,'hold','all','B01'));
  B.settle(s,329.97+edge-s.t);
  const id=leader==='A02'?'A03':'A02';
  const u=Object.assign(get(s,id),{x:5-3.45*exit,y:5.2});
  Object.assign(get(s,'B02'),{x:8.5,y:5.2});
  Object.assign(get(s,'B03'),{x:-4.3,y:9});
  if(leader==='A02')B.settle(s,0,{kills:['A01']});
  return {s,u};
}

// The archer shoots before the infantry order. Only the shot's flight
// distance varies. No steps are skipped after the arrow leaves the bow.
function hit({dt,loss='A01',hp=64,delay=.01,reverse=false,exit=.01,edge=0}){
  const {s,u}=court(exit,edge,loss);
  const target=Object.assign(get(s,loss),{x:-4,y:-21,hp});
  const bow=Object.assign(get(s,'B05'),{x:target.x-target.r-.045-28*(delay+.02),y:target.y,dir:0});
  B.settle(s,0,{release:'B05'});
  assert.equal(bow.ammo,7);
  assert.equal(s.arrows.at(-1).owner,'B05');
  B.step(s,.02);
  assert.ok(s.zone.contested);assert.equal(target.hp,hp);
  assert.ok(B.order(s,'advance','foot'));
  if(reverse)s.units.reverse();
  advance(s,.04,dt);
  const when=s.events.find(e=>e.type==='hit'&&e.id===loss);
  near(when.t,329.99+edge+delay);
  assert.equal(target.hp,hp-64);
  const inherited=hp===64 && loss!=='A06';
  const out=!inherited || delay>exit;
  assert.equal(s.selected,inherited?u.id:'A01');
  near(u.x,5+3.45*((inherited?delay:.04)-exit));
  assert.equal(B.inZone(u),!out);
  assert.equal(s.zone.contested,!out);
  near(s.zone.time,out ? .04-exit : 0);
  const owners=s.events.filter(e=>e.type==='zone'&&e.side==='B');
  assert.equal(owners.length,out?1:0);
  if(out)near(owners[0].t,329.99+edge+exit);
  assert.ok(B.order(s,'hold','foot'));
  B.step(s,30);
  const win=out && edge+exit<=.01+1e-8;
  near(s.t,win?359.99+edge+exit:360);
  assert.deepEqual(s.result,win?{winner:'B',reason:'control'}:{winner:null,reason:'time'});
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
}

for(const loss of ['A01','A02'])test('R01/R02 · '+loss+' itiriləndə varisin qalan bot yolu hökm yaratmır',()=>{
  for(const dt of rates)for(const delay of [.009,.01,.011])
    hit({dt,loss,delay,reverse:dt===.013||dt===.005});
});
test('R01/R02 · başqa süvari itiriləndə və komandir yaralananda piyada yola davam edir',()=>{
  for(const dt of [.02,.01,.001])for(const edge of [-.001,0,.001]){
    hit({dt,edge,loss:'A06'});
    hit({dt,edge,hp:65});
  }
});
test('R01/R02 · sərhəd addımın sonuna düşəndə növbəti addım varisi yerindən oynatmır',()=>{
  for(const dt of rates)hit({dt,exit:.02,delay:.02,edge:-.01});
});
