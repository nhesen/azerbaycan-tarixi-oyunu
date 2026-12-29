'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle,get=(s,id)=>s.units.find(v=>v.id===id);
function queue(old,reverse,layer=0){
  const s=B.create({scenario:'bend',adaptive:true});
  const a=Object.assign(get(s,'A01'),{x:-4,y:-18});
  const b=Object.assign(get(s,'B02'),{x:.90,y:-2.46});
  const c=Object.assign(get(s,'B03'),{x:1.83,y:-2.42});
  const h=Object.assign(get(s,'B01'),{x:-.23,y:-.14,layer});
  if(reverse)s.units.reverse();
  for(const u of [b,c,h])assert.equal(B.wallHit(u,u,u.r),Infinity);
  assert.ok(Math.hypot(c.x-b.x,c.y-b.y)>b.r+c.r);
  assert.ok(B.order(s,old,'foot','B01'));
  B.settle(s,325,{kills:s.units.filter(u=>u!==a&&u!==b&&u!==c).map(u=>u.id)});
  assert.equal(s.commanders.B,'B02');
  const trace=[],pass=[],entry=[];
  for(let i=0;i<1750&&!s.result;i++){
    const prev=[b,c].map(u=>({x:u.x,y:u.y}));
    B.step(s,.02);
    if(!i){
      assert.equal(s.decisions.at(-1).plan,'commit');
      assert.equal(c.order,'advance');
    }
    if(i<150)trace.push([b.x,b.y,c.x,c.y]);
    for(const [j,u] of [b,c].entries()){
      assert.equal(B.wallHit(prev[j],u,u.r-1e-8),Infinity);
      if(!layer)assert.ok(Math.hypot(u.x-h.x,u.y-h.y)>=u.r+.91-1e-8);
      if(u.y>=h.y&&pass[j]==null){pass[j]=s.t;assert.ok(Math.abs(u.x)<1.6-u.r);}
      if(B.inZone(u)&&entry[j]==null)entry[j]=s.t;
    }
  }
  assert.ok(pass[0]&&pass[1]&&entry[0]&&entry[1]);
  assert.deepEqual(s.result,{winner:'B',reason:'control'});
  assert.equal(trace[0][3]===-2.42,!layer);
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  return {pass,entry,trace,t:s.t};
}
test('Q1 · yeni komandirin əvvəlki əmrindən asılı olmayaraq iki piyada dar keçidi paylaşır',()=>{
  for(const layer of [0,1]){
    const control=queue('advance',false,layer);
    for(const reverse of [false,true])assert.deepEqual(queue('hold',reverse,layer),control);
  }
});
