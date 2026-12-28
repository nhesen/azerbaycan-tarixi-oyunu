'use strict';
// Eyni addımda əvvəl süvari itir, sonra piyadanın yolu yeni maneəyə dəyir.
// Əmr və atış birbaşa step ilədir. Son 20 ms-dən əvvəl iki gediş eynidir.
const test=require('node:test');
const assert=require('node:assert/strict');
require('./battle.js');
const {create,settle,step,swap}=globalThis.Battle;

function run(x,hp,dx,dt){
  const s=create({bots:false}),unit=id=>s.units.find(u=>u.id===id);
  settle(s,330);
  const player=Object.assign(unit('A05'),{x:5.06,y:9,dir:Math.PI});
  const rider=Object.assign(unit('B06'),{x,y:9,hp});
  Object.assign(unit('B02'),{x:0,y:9});
  assert.ok(swap(s));
  settle(s,0);
  settle(s,28.96);
  step(s,1,{attack:true,aim:Math.PI});
  step(s,.02,{aim:Math.PI});
  assert.equal(s.t,359.98);
  assert.equal(s.zone.time,29.98);
  assert.equal(s.zone.side,'B');
  assert.equal(player.ammo,7);
  assert.equal(s.arrows.length,1);
  assert.equal(s.arrows[0].vx,-28);
  // Hətta tam addımda da iki canlı bədənin başlanğıc yolu kəsişmir.
  assert.ok(player.x-.02*3.45-rider.x>player.r+rider.r);
  const hit=(player.x-x-rider.r-.045)/28;
  const crossing=(player.x-5)/3.45;
  assert.ok(hit>0&&hit<.02&&crossing>0&&crossing<.02);
  const gap=player.x+dx*3.45*hit-x;
  if(hp===48)assert.ok(gap<player.r+.75);
  for(let i=0;i<Math.round(.02/dt);i++)step(s,dt,{dx});
  assert.equal(s.t,360);
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  const impact=s.events.find(e=>e.type==='hit'&&e.id===rider.id);
  assert.ok(impact&&Math.abs(impact.t-359.98-hit)<1e-8);
  assert.equal(s.horses.length,hp===48?1:0);
  if(hp===48)assert.equal(s.horses[0].x,x);
  if(dx===1)assert.ok(player.x>5.12);
  return [s.result.winner,s.result.reason,s.zone.contested,player.x<=5];
}

for(const [title,x,hp,dx,win] of [
  ['süvari sağ qalır',3.98,112,-1,false],
  ['süvari girişdən sonra itir',3.88,48,-1,false],
  ['boş atdan uzaqlaşmağa icazə var',3.98,48,1,true],
  ['girişdən əvvəl yaranan at yaxınlaşmanı saxlayır',3.98,48,-1,true]
])test('R01a · meydan, boş at və 360 s · '+title,()=>{
  const normal=run(x,hp,dx,.02),fine=run(x,hp,dx,.001);
  const expected=win?['B','control',false,false]:[null,'time',true,true];
  assert.deepEqual(fine,expected);
  assert.deepEqual(normal,expected);
});
