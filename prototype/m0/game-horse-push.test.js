'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const get=(s,id)=>s.units.find(u=>u.id===id);

// A05 walks parallel to the north edge. Contact with B02 redirects the
// endpoint. The endpoints clear the horse but the chord between them may not.
test('R01 · itələmə ilə birləşən addım boş atın içindən meydan sərhədinə keçmir',()=>{
  for(const reverse of [false,true])for(const mirror of [-1,1])
  for(const [offset,layer,enters] of [[0,0,false],[-.001,0,true],[0,1,true]]){
    const s=B.create({bots:false}); B.settle(s,330); assert.ok(B.swap(s));
    const u=Object.assign(get(s,'A05'),{x:-.0345*mirror,y:13.00005});
    const b=Object.assign(get(s,'B02'),{x:u.x+.825*mirror/Math.SQRT2,y:u.y+.825/Math.SQRT2});
    Object.assign(get(s,'B03'),{x:3,y:9});
    Object.assign(get(s,'A06'),{x:0,y:11.86+offset,layer});
    B.settle(s,0,{kills:['A06']}); B.settle(s,29.98);
    assert.equal(s.zone.side,'B');assert.equal(s.zone.time,29.98);
    const [h]=s.horses, x=u.x-h.x,y=u.y-h.y;
    const before=b.y;
    if(reverse)s.units.reverse();
    B.step(s,.02,{dx:mirror});
    assert.equal(s.t,360);assert.ok(b.y>before && u.x*mirror>.03);
    const dx=u.x-h.x-x,dy=u.y-h.y-y,t=-(x*dx+y*dy)/(dx*dx+dy*dy);
    assert.ok(t>0 && t<1);
    const clearance=k=>Math.hypot(x+dx*k,y+dy*k)-u.r-.75;
    assert.ok(clearance(0)>0 && clearance(1)>0);
    if(!layer)assert.ok(clearance(t)>=-1e-8,'Addım atın daxilindən keçir');
    assert.equal(B.inZone(u),enters);
    assert.deepEqual(s.result,enters?{winner:null,reason:'time'}:{winner:'B',reason:'control'});
  }
});
