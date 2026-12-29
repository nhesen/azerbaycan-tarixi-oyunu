'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle, get=(s,id)=>s.units.find(u=>u.id===id);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);

// An arrow is already airborne when the last mounted fighter enters at
// 359.985. Changing only the old control clock must not advance his slash.
function duel(deadline,flight=.015,{reverse=false,bots=true,attack=true,enter=.005}={}){
  const s=B.create({bots});
  const a=Object.assign(get(s,'A01'),{x:0,y:5-5.9*enter,hp:64});
  const b=Object.assign(get(s,'B05'),{x:0,y:a.y+a.r+.045+28*.02+(28+5.9)*flight,hp:39,dir:-Math.PI/2});
  B.settle(s,329.98+deadline,{kills:s.units.filter(u=>u!==a && u!==b).map(u=>u.id)});
  if(reverse)s.units.reverse();
  B.settle(s,29.98-deadline,{release:b.id});
  B.step(s,.02);
  near(s.t,359.98);near(s.zone.time,30-deadline);
  assert.equal(s.zone.side,'B');assert.equal(s.arrows.length,1);
  B.step(s,.02,{dy:1,attack,aim:Math.PI/2});
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  return {t:s.t,result:s.result,hp:[a.hp,b.hp],y:a.y,
    details:s.events.filter(e=>e.t>359.98 && ['hit','loss','zone','result'].includes(e.type))
      .map(e=>[e.type,e.id,e.t])};
}
test('R01 · itirilmiş meydan vaxtı son qılıncı oxdan əvvələ çəkmir',()=>{
  for(const reverse of [false,true])for(const bots of [false,true]){
    const control=duel(.021,.015,{reverse,bots});
    assert.deepEqual(control.result,{winner:'B',reason:'loss'});
    near(control.t,359.995);assert.deepEqual(control.hp,[0,39]);
    for(const edge of [.005,.006,.014,.015,.016,.01999]){
      const actual=duel(edge,.015,{reverse,bots});
      near(actual.y,control.y);
      assert.deepEqual(actual.details,control.details);
      assert.deepEqual(actual.result,control.result);
      assert.deepEqual(actual.hp,control.hp);
    }
  }
});
test('R01 · həqiqi nəzarət, eynianlı itki və gecikmiş ox ayrılır',()=>{
  for(const reverse of [false,true])for(const bots of [false,true]){
    const early=duel(.004,.015,{reverse,bots});
    assert.deepEqual(early.result,{winner:'B',reason:'control'});
    near(early.t,359.984);near(early.y,5-5.9*.001);
    assert.deepEqual(early.hp,[64,39]);
    const same=duel(.01,.02,{reverse,bots});
    assert.deepEqual(same.result,{winner:null,reason:'double'});
    assert.equal(same.t,360);assert.deepEqual(same.hp,[0,0]);
    const late=duel(.01,.021,{reverse,bots});
    assert.deepEqual(late.result,{winner:'A',reason:'loss'});
    assert.equal(late.t,360);assert.deepEqual(late.hp,[64,0]);
    const idle=duel(.01,.021,{reverse,bots,attack:false});
    assert.deepEqual(idle.result,{winner:null,reason:'time'});
  }
});

test('R01 · botun özü gərib atdığı oxun təması köhnə sayğacdan asılı deyil',()=>{
  for(const reverse of [false,true])for(const edge of [.014,.015,.016,.021]){
    const s=B.create();
    const a=Object.assign(get(s,'A01'),{x:0,y:5-5.9*.005,hp:56});
    const b=Object.assign(get(s,'B05'),{x:0,y:a.y+a.r+.045+25.2*.04+(25.2+5.9)*.015,hp:39,dir:-Math.PI/2});
    B.settle(s,329.98+edge,{kills:s.units.filter(v=>v!==a && v!==b).map(v=>v.id)});
    if(reverse)s.units.reverse();
    B.settle(s,359.20-s.t);
    for(let i=0;i<39;i++)B.step(s,.02);
    near(s.t,359.98);near(s.zone.time,30-edge);
    assert.equal(s.arrows.length,1);
    assert.equal(s.events.find(e=>e.type==='arrow' && e.id==='B05').t,359.94);
    B.step(s,.02,{dy:1,attack:true,aim:Math.PI/2});
    assert.deepEqual(s.result,{winner:'B',reason:'loss'});
    near(s.t,359.995);assert.equal(a.hp,0);assert.equal(b.hp,39);
    assert.equal(s.events.filter(e=>e.type==='result').length,1);
  }
});
