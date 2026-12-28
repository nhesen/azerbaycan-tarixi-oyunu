'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js'); require('./commander.js');
const B=globalThis.Battle, C=globalThis.Commander;
// Compare identical armies. The rider is already lost in both worlds.
// His loose mount can be seen by a marcher below Q1, not by the captain.
function trace({x=0,y=0,layer=0,scout=true}={}) {
  const s=B.create({bots:false,scenario:'bend',adaptive:true});
  const get=id=>s.units.find(u=>u.id===id);
  const put=(id,x,y,layer=0)=>Object.assign(get(id),{x,y,layer});
  B.settle(s,6);
  for(const u of s.units) put(u.id,2*u.n,u.side==='A'?-25.3:28);
  put('B01',0,26);
  put('B02',scout?0:6,-3);
  put('B06',x,y,layer);
  put('A02',1,8); put('A04',-1,8);
  B.settle(s,0,{kills:['B06','B03']});
  const read=C.connect(B,s);
  const decisions=[read(s)];
  B.settle(s,1);
  decisions.push(read(s));
  B.settle(s,1);
  decisions.push(read(s));
  return decisions;
}

test('R04/R05 · görünməyən yük və ayrı qat heç bir qərarı dəyişmir',()=>{
  assert.deepEqual(trace({x:0,scout:false}),trace({x:12,scout:false}));
  assert.deepEqual(trace({layer:1}),trace({x:12}));
});

test('R05 · Q1-də yanlardan keçə bilməyən piyadanın xəbəri çatanda gözləmə qısalır',()=>{
  const clear=trace({x:12}), blocked=trace();
  assert.deepEqual(blocked.slice(0,2),clear.slice(0,2));
  const a=blocked.at(-1), b=clear.at(-1);
  assert.ok(b.stagger);
  assert.equal(a.stagger,null);
  assert.equal(a.plan,'commit');
  assert.ok(a.orders.every(o=>o.cmd==='advance'));
  const note=a.memory.find(m=>m.kind==='passage');
  assert.deepEqual([note.observer,note.observed,note.sent,note.received,note.age],['B02',6,6,8,2]);
  for(const k of ['x','y','horse','owner','target','enemy']) assert.ok(!(k in note));
  for(const sign of [-1,1]){
    assert.equal(trace({x:sign*.09}).at(-1).stagger,null);
    assert.deepEqual(trace({x:sign*.0901}),clear);
  }
  assert.deepEqual(trace({y:1.001}),clear);
});

test('R05 · keçid xəbəri hədəf sayılmır və gecikmiş məlumat ehtiyatı açmır',()=>{
  function decide(t,roster,contacts=2) {
    const c=C.create();
    const r={battle:1,kind:'passage',event:'Q1_B02',observer:'B02',id:'X',
      observed:6,sent:6,received:8};
    assert.equal(c.submit({...r,event:'Q1_B04'}),false);
    assert.equal(c.submit({...r,event:'Q1_B06',observer:'B06'}),false);
    assert.ok(c.submit(r));
    for(let n=0;n<contacts;n++) c.submit({...r,id:'K'+n,kind:'sight',event:'A0'+(n+2),observer:'B04',
      observed:t,sent:t,received:t,x:n,y:8});
    return c.decide({battle:1,leader:'B01',t,hasBow:true,roster,zone:{side:'A',time:1}});
  }
  const team=['B01','B02','B03','B04','B05'];
  assert.equal(decide(9,team).stagger,null);
  assert.ok(decide(9.001,team).stagger);
  assert.ok(decide(8,team.filter(x=>x!=='B02')).stagger);
  assert.equal(decide(9.001,team,1).stagger,null);
});
