// QA-132. İki tam gedişin nəticəsi sərbəstdir. Əlavə sabit səhnələr
// taktika dəyişsə də sursatsız iki oxçunun eyni mövqeyini sınaqda saxlayır.
'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;
const samples=[
  {id:81924,ticks:[67,307,476],bx:-2.9876266706823253,by:12.32125862731321},
  {id:98404,ticks:[33,383,441],bx:-2.9901457964981124,by:12.351642705783716}
];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function state(){
  const s=B.create({scenario:'open',adaptive:true});
  assert.equal(s.units.filter(u=>u.hp>0).length,12);
  return {s,a:s.units.find(u=>u.id==='A05'),b:s.units.find(u=>u.id==='B05')};
}
function exposed({s,a,b}){
  return !s.result && s.zone.contested && B.inZone(a) && B.inZone(b) &&
    s.selected!==a.id && a.order==='advance' && a.ammo===0 && b.ammo===0 &&
    B.visible(s,a,b) && B.visible(s,b,a) &&
    B.firstHit(s,a,b,a.id,.19).target===b && B.firstHit(s,b,a,b.id,.19).target===a;
}
function fixed(sample){
  // 30-cu saniyədə ölçülən həndəsə, real hərəkət qaydaları, yalnız ilkin vəziyyət qurulur.
  const g=state(),{s,a,b}=g;
  Object.assign(a,{x:-2.9502724614455778,y:5.678157052155967,hp:22,ammo:0});
  Object.assign(b,{x:sample.bx,y:sample.by,hp:22,ammo:0});
  B.settle(s,30,{kills:s.units.filter(u=>!['A01','A05','B05'].includes(u.id)).map(u=>u.id)});
  assert.equal(s.t,30);
  assert.equal(s.commanders.B,'B05');
  assert.ok(B.order(s,'advance','archer'));
  assert.ok(exposed(g));
  assert.ok(distance(a,b)>6.6 && distance(a,b)<6.7);
  assert.ok(s.horses.every(h=>distance(a,h)>3 && distance(b,h)>3));
  return g;
}
for(const sample of samples){
  test('QA-132 · canlı '+sample.id+' · görünən rəqiblər 10 s hərəkətsiz qalmır',()=>{
    const g=state(),{s,a,b}=g;
    let actions=0,anchor;
    const origins=[{x:a.x,y:a.y},{x:b.x,y:b.y}];let travelled=0;
    for(let i=0;i<18000&&!s.result;i++){
      const cmd=sample.ticks.indexOf(i);
      if(cmd!==-1){assert.ok(B.order(s,'advance',['foot','archer','horse'][cmd]));actions++;}
      B.step(s,.02);
      travelled=Math.max(travelled,distance(a,origins[0]),distance(b,origins[1]));
      if(!exposed(g)||distance(a,b)<=6){anchor=null;continue;}
      if(!anchor || distance(a,anchor.a)>.2 || distance(b,anchor.b)>.2 ||
         a.hp!==anchor.a.hp || b.hp!==anchor.b.hp)
        anchor={a:{x:a.x,y:a.y,hp:a.hp},b:{x:b.x,y:b.y,hp:b.hp},t:s.t,step:i};
      assert.ok(i-anchor.step<500,'Oxçular '+anchor.t+'–'+s.t+' s, məsafə '+distance(a,b));
    }
    assert.equal(actions,3);
    assert.ok(travelled>1,'Heç bir oxçu yürüşə başlamadı');
    assert.ok(s.result && s.t>sample.ticks[2]/50 && s.t<=360);
    if(s.result.reason==='control'){
      assert.equal(s.zone.time,30);
      assert.equal(s.zone.side,s.result.winner);
    }
    if(s.result.reason==='time')assert.equal(s.t,360);
  });
  test('QA-132 · '+sample.id+' həndəsəsi · irəli əmri yaxınlaşma yaradır',()=>{
    const g=fixed(sample),{s,a,b}=g,initial=distance(a,b);
    let min=initial;
    for(let i=0;i<500&&!s.result;i++){
      B.step(s,.02);min=Math.min(min,distance(a,b));
    }
    assert.ok(initial-min>.5 || a.hp<22 || b.hp<22,
      '10 saniyədə yaxınlaşma '+(initial-min)+' m, can '+a.hp+'/'+b.hp);
  });
  test('QA-132 · '+sample.id+' əks hal · Tab, 240 ms W, Tab',()=>{
    const {s,a,b}=fixed(sample),initial=distance(a,b);
    assert.ok(B.swap(s));assert.equal(s.selected,'A05');
    B.step(s,.24,{dy:1});
    assert.ok(initial-distance(a,b)>.5);
    assert.ok(B.swap(s));assert.equal(s.selected,'A01');
    B.step(s,5);assert.ok(a.hp<22 || b.hp<22);
  });
}
