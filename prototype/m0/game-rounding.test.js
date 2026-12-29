'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
function attack({bot=false,reverse=false,shift=0,delta=0,manual=false}={}){
  const s=B.create({bots:bot});
  for(const v of s.units)v.layer=1;
  const put=(id,y)=>Object.assign(s.units.find(v=>v.id===id),{x:0,y:y+shift,layer:0});
  if(!bot)assert.ok(B.swap(s));
  const u=put(bot?'B03':'A05',-2.86001),other=bot?'A':'B';
  if(!bot)u.ammo=0;
  const lower=put(other+'02',-3.64001-delta),higher=put(other+'03',-2.08001);
  if(reverse)s.units.reverse();
  B.step(s,.02,bot?{}:{attack:true,aim:manual?Math.PI/2:undefined});
  const hit=s.events.find(e=>e.type==='hit' && e.from===u.id);
  assert.ok(hit);
  return hit.id===lower.id?'south':hit.id===higher.id?'north':'unexpected';
}
for(const bot of [true,false])test('R06 · santimetrlə eyni məsafədə yuvarlaqlaşdırma hədəfi dəyişmir · '+(bot?'piyada':'oxsuz oxçu'),()=>{
  for(const reverse of [false,true])for(const shift of [0,11,21]){
    assert.equal(attack({bot,reverse,shift}),'south');
    assert.equal(attack({bot,reverse,shift,delta:1e-9}),'north');
    assert.equal(attack({bot,reverse,shift,delta:-1e-9}),'south');
    if(!bot)assert.equal(attack({bot,reverse,shift,manual:true}),'north');
  }
});

test('R06 · üç rəqibdə bərabərlik ən qısa məsafəyə görə ölçülür, silah həddi böyümür',()=>{
  for(const order of ['234','243','324','342','423','432'])for(const far of [false,true]){
    const s=B.create({bots:false});
    assert.ok(B.swap(s));
    const unit=id=>s.units.find(v=>v.id===id);
    for(const v of s.units)v.layer=1;
    const put=(id,x,y)=>Object.assign(unit(id),{x,y,layer:0});
    const u=put('A05',14,-20);
    if(far){
      u.dir=Math.PI;
      put('B02',14,2+5e-15);
    }else{
      put('B02',14,-18+1.1e-14);
      put('B03',16+5e-15,-20);
      put('B04',12,-20);
    }
    s.units.sort((a,b)=>order.indexOf(a.id[1])-order.indexOf(b.id[1]));
    B.step(s,.02,{attack:true});
    assert.equal(u.dir,far?Math.PI:0,order);
  }
});
