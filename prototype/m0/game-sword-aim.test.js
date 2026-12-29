'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const get=(s,id)=>s.units.find(u=>u.id===id);

// Before firstHit ranks simultaneous contacts, Space and bots must choose
// which ray to send. The two targets here are in opposite directions.
function swing({reverse=false,bot=false,friend=false,delta=0,aim,layer=0,split=false}={}){
  const s=B.create({bots:bot});
  for(const u of s.units)u.layer=1;
  const rider=Object.assign(get(s,bot?'A06':'A01'),{x:14,y:8,dir:Math.PI/2,layer:0});
  const west=Object.assign(get(s,'B02'),{x:12+delta,y:8,layer});
  const east=Object.assign(get(s,'B03'),{x:16,y:8,layer:0});
  const ally=get(s,'A02');
  if(friend)Object.assign(ally,{x:12.9,y:8,layer:0});
  if(split){
    // A mounted loss at 8 ms rebuilds the remaining paths.
    const v=Object.assign(get(s,'B06'),{x:10,y:16,hp:1,layer:0});
    s.arrows.push({id:++s.serial,owner:'A05',x:v.x-v.r-.045-28*.008,y:v.y,
      vx:28,vy:0,damage:39,life:1,layer:0});
  }
  if(reverse)s.units.reverse();
  B.step(s,.02,bot?{}:{attack:true,aim});
  if(split)assert.equal(s.events.find(e=>e.type==='loss' && e.id==='B06').t,.008);
  const contacts=s.events.filter(e=>e.from===rider.id).map(e=>[e.t,e.type,e.id]);
  return [rider.dir,west.hp,east.hp,ally.hp,contacts];
}
const west=[Math.PI,55,94,94,[[.02,'hit','B02']]];
const east=[0,94,55,94,[[.02,'hit','B03']]];

for(const bot of [false,true])test('R06 · iki istiqamətdə bərabər məsafə · '+(bot?'süvari':'Space'),()=>{
  for(const reverse of [false,true])for(const split of [false,true]){
    assert.deepEqual(swing({reverse,split,bot}),west);
    assert.deepEqual(swing({reverse,split,bot,delta:.001}),west);
    assert.deepEqual(swing({reverse,split,bot,delta:-.001}),east);
    assert.deepEqual(swing({reverse,split,bot,layer:1}),east);
  }
});

test('R06 · dost zərbəni kəsir, əllə seçilən əks istiqamət qüvvədə qalır',()=>{
  for(const reverse of [false,true]){
    assert.deepEqual(swing({reverse,friend:true}),[Math.PI,94,94,94,[]]);
    assert.deepEqual(swing({reverse,friend:true,aim:0}),east);
    assert.deepEqual(swing({reverse,aim:Math.PI}),west);
  }
});

test('R06 · D2 küncünün arxasındakı daha yaxın rəqib nə istiqaməti dəyişir, nə zərər alır',()=>{
  for(const reverse of [false,true])for(const manual of [false,true]){
    const s=B.create({scenario:'bend',bots:false});
    for(const u of s.units)u.layer=1;
    const put=(id,x,y)=>Object.assign(get(s,id),{x,y,layer:0});
    const u=put('A01',7.4,-1.75),hidden=put('B02',8.4,-.2),seen=put('B03',5.4,-1.75);
    assert.ok(!B.visible(s,u,hidden) && B.visible(s,u,seen));
    assert.ok(Math.hypot(u.x-hidden.x,u.y-hidden.y)<2);
    const aim=Math.atan2(hidden.y-u.y,hidden.x-u.x);
    if(reverse)s.units.reverse();
    B.step(s,.02,manual?{attack:true,aim}:{attack:true});
    assert.equal(u.dir,manual?aim:Math.PI);
    assert.equal(hidden.hp,94);
    assert.equal(seen.hp,manual?94:55);
    assert.equal(s.events.filter(e=>e.from===u.id).length,manual?0:1);
  }
});

test('R06 · rəqibin bu addımdakı qaçışı avtomatik nişanı tərsinə çevirmir',()=>{
  for(const reverse of [false,true])for(const bow of [false,true])for(const aim of [undefined,0]){
    const s=B.create();
    if(bow)assert.ok(B.swap(s));
    for(const f of s.units)f.layer=1;
    const u=Object.assign(get(s,s.selected),{x:14,y:8,dir:Math.PI/2,layer:0});
    const a=Object.assign(get(s,'B01'),{x:12,y:8,layer:0});
    const b=Object.assign(get(s,'B02'),{x:16.02,y:8,layer:0});
    assert.ok(B.order(s,'advance','foot','B01'));
    if(reverse)s.units.reverse();
    const input=Object.freeze({attack:true,aim});
    B.step(s,.02,input);
    assert.equal(u.dir,aim??Math.PI);
    assert.ok(b.x<16);
    assert.equal(a.hp,a.maxHp-(!bow && aim===undefined?39:0));
    assert.equal(b.hp,b.maxHp-(!bow && aim===0?39:0));
    if(bow){
      B.step(s,.02);const shot=s.arrows.find(v=>v.owner===u.id);
      assert.equal(Math.sign(shot.vx),aim===0?1:-1);
    }
  }
});
