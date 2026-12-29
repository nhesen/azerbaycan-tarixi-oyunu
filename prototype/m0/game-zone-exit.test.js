'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle,get=(s,id)=>s.units.find(u=>u.id===id);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
const rates=[.02,.013,.01,.005,.001];
function opening(exit,mode,contested,offset){
  const s=B.create();
  B.step(s,2.3);
  assert.ok(B.order(s,'hold','all','B01'));
  B.settle(s,330-s.t-(contested?exit-offset:0));
  const u=Object.assign(get(s,'A02'),{x:5-3.45*exit,y:5.2});
  Object.assign(get(s,'B02'),{x:8.5,y:5.2});
  if(contested)Object.assign(get(s,'B03'),{x:-4.3,y:9});
  const guard=mode==='guard'||mode==='both';
  const slide=mode==='slide'||mode==='both';
  const stop=mode==='stop'||slide;
  const cut=contested?exit:.01;
  const speed=5.9/(slide?Math.SQRT2:1);
  const a=Object.assign(get(s,'A01'),{x:stop?19.39-speed*cut:15,y:-10});
  B.settle(s,0);
  assert.equal(s.zone.contested,contested);
  if(!contested)B.settle(s,29.99);
  if(guard)a.attack=cut;
  assert.ok(B.order(s,'advance','foot'));
  return {s,u,a,input:{dx:1,dy:slide?1:0,block:guard},cut,guard,slide,stop,speed};
}

for(const mode of ['plain','stop','slide','guard','both']){
  test('R01 · uzaq hərəkət və meydanın son nöqtəsindən eyni anda çıxış · '+mode,()=>{
    for(const dt of rates)for(const exit of [.01,.02])for(const offset of [-.001,0,.001]){
      const {s,u,a,input,guard,slide,stop,speed}=opening(exit,mode,true,offset);
      const start=a.x;
      // On the closed edge ownership still belongs to neither side.
      if(dt===exit){
        B.step(s,dt,input);near(u.x,5);
        assert.ok(s.zone.contested);assert.equal(s.zone.time,0);
      }
      for(let t=.04-(dt===exit?dt:0);t>1e-9;t-=dt)B.step(s,Math.min(t,dt),input);
      const walk=speed*(exit+(.04-exit)*(guard ? .48 : 1));
      near(a.x,stop?19.39:start+walk);
      near(a.y,slide?-10+walk:-10);
      assert.equal(a.block,guard);
      near(u.x,5+3.45*(.04-exit));
      assert.deepEqual(s.zone,{side:'B',contested:false,time:.04-exit});
      const owners=s.events.filter(e=>e.type==='zone'&&e.side==='B');
      assert.equal(owners.length,1);near(owners[0].t,330+offset);
      assert.ok(B.order(s,'hold','foot'));
      B.step(s,30);
      near(s.t,Math.min(360,360+offset));
      assert.deepEqual(s.result,offset>0?{winner:null,reason:'time'}:{winner:'B',reason:'control'});
      assert.equal(s.events.filter(e=>e.type==='result').length,1);
    }
  });
  test('R01 · A meydanı 360-a düz 1 ms qalmış, həddə və ya sonra tərk edir · '+mode,()=>{
    for(const dt of rates)for(const exit of [.009,.01,.011]){
      const {s,input}=opening(exit,mode,false,0);
      assert.equal(s.zone.side,'A');near(s.zone.time,29.99);
      for(let t=.02;t>1e-9&&!s.result;t-=dt)B.step(s,Math.min(t,dt),input);
      assert.equal(s.t,360);
      assert.deepEqual(s.result,exit<.01?{winner:null,reason:'time'}:{winner:'A',reason:'control'});
      assert.equal(s.events.filter(e=>e.type==='result').length,1);
    }
  });
}
