'use strict';
// R01a. Yeni atın kənarı ilə meydanın kənarı iki ayrı təmasdır.
// Əvvəlki QA-128-dəki 1,14 m sərhədi saxlanılır. Qadağan son nöqtə
// piyadanın daha əvvəl keçə biləcəyi sərbəst hissəni ləğv etməməlidir.
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' və '+b);
const crossing=359.98+.02/3.45;

function run(x,dt,mode,reverse){
  const s=B.create({bots:false}),unit=id=>s.units.find(u=>u.id===id);
  B.settle(s,330);
  const a=Object.assign(unit('A05'),{x:5.089,y:9,dir:Math.PI,hp:30});
  const b=Object.assign(unit('B06'),{x,y:9,hp:48});
  Object.assign(unit('B02'),{x:0,y:9});
  if(mode==='follow'){
    // İkinci ox dayanan piyadanın x=4,99 m mövqeyini tutur.
    Object.assign(unit('B05'),{x:4.57,y:10.05,dir:-Math.PI/2});
  }else if(mode==='two'){
    // İkinci itki başqa yoldadır, birinci keçidi əvəz etmir.
    Object.assign(unit('A06'),{x:14,y:14,hp:48});
    Object.assign(unit('B05'),{x:14,y:15.439,dir:-Math.PI/2});
  }
  assert.ok(B.swap(s));
  B.settle(s,0);B.settle(s,28.94);
  B.step(s,1,{attack:true,aim:Math.PI});B.step(s,.02,{aim:Math.PI});
  if(mode!=='solo')B.settle(s,0,{release:'B05'});
  B.step(s,.02,{dx:-1});
  near(s.t,359.98);near(s.zone.time,29.98);near(a.x,5.02);
  assert.equal(a.ammo,7);assert.equal(b.hp,48);
  assert.equal(s.arrows.length,mode==='solo'?1:2);
  if(reverse){s.units.reverse();s.arrows.reverse();}
  const death=359.96+(5.089-x-b.r-.045)/28;
  assert.ok(death>359.98&&death<crossing);
  for(let i=0;i<Math.round(.02/dt);i++)B.step(s,dt,{dx:-1});
  near(s.t,360);
  const losses=s.events.filter(e=>e.type==='loss');
  assert.equal(losses[0].id,'B06');near(losses[0].t,death);
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  assert.equal(s.horses.length,mode==='two'?2:1);
  if(mode==='two'){assert.equal(losses[1].id,'A06');near(losses[1].t,359.988);}
  assert.ok(a.x+1e-7>=x+a.r+.75,'Atın keçilməz hissəsinə girdi');
  const touch=s.events.find(e=>e.type==='zone'&&e.contested);
  if(touch)near(touch.t,crossing);
  return [s.result.winner,s.result.reason,!!touch,a.hp];
}

for(const [title,x,mode] of [
  ['maneə xəttdən 1 sm əvvəldir',3.87,'solo'],
  ['maneə bu addımın sonundan uzaqdır',3.79,'solo'],
  ['meydan maneədən 1 sm əvvəldir',3.85,'solo'],
  ['ayrı vaxtlarda iki boş at yaranır',3.85,'two'],
  ['sonrakı ox sərhədi keçmiş piyadaya dəyir',3.85,'follow']
])test('R01a · yeni at və qalan yol · '+title,()=>{
  const expected=x>3.86?['B','control',false,30]:[null,'time',true,mode==='follow'?0:30];
  const results=[];
  for(const dt of [.02,.005,.001])for(const reversed of [false,true])
    results.push(run(x,dt,mode,reversed));
  assert.deepEqual(results,Array(6).fill(expected));
});
