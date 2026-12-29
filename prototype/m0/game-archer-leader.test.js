'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;

// Both archers outlive their leader. The human controls A05 directly.
// The same public position and current B plan must give the same fight.
function duel(previous,{scenario='bend',reserve=false,defend=false,alone=false,reverse=false,start=8}={}){
  const s=B.create({scenario,adaptive:true,bendVariant:reserve?'reserve':'road'});
  if(reverse)s.units.reverse();
  const at=(side,y)=>Object.assign(s.units.find(u=>u.id===side+'05'),{x:-3,y,ammo:0});
  const a=at('A',defend?4.97:5.8),b=at('B',12.2);
  for(const side of ['A','B'])assert.ok(B.order(s,previous,'archer',side+'01'));
  const kills=s.units.filter(u=>u!==a && u!==b && (alone || u.id!=='B06')).map(u=>u.id);
  B.settle(s,start,{kills});
  assert.equal(s.selected,a.id);
  assert.equal(s.commanders.B,b.id);
  const trace=[];
  for(let i=0;i<(start<8?1:250) && !s.result;i++){
    B.step(s,.02,defend&&i<13?{dy:1}:{});
    const d=s.decisions.at(-1);
    assert.equal(d.leader,b.id);
    assert.equal(d.plan,defend?'hold':alone?null:'commit');
    assert.equal(b.order,previous);
    assert.equal(s.arrows.length,0);
    if(!defend)assert.equal(a.y,5.8);
    trace.push([s.t,b.x,b.y,a.hp,b.hp]);
  }
  return {trace,result:s.result,hits:s.events.filter(e=>e.type==='hit').map(e=>[e.t,e.from,e.id])};
}

for(const [label,options] of [['Açıq yol',{scenario:'open'}],['Dar döngə',{}],
  ['Ehtiyat',{reserve:true,reverse:true}],['Tək varis',{alone:true}]]){
  test('R02 · oxsuz B05 yeni qərarla döyüşür · '+label,()=>{
    const advance=duel('advance',options),hold=duel('hold',options);
    assert.deepEqual(advance.result,{winner:'B',reason:'loss'});
    assert.equal(advance.hits.length,4);
    assert.ok(advance.hits.every(([,from,id])=>from==='B05' && id==='A05'));
    assert.deepEqual(hold.result,advance.result);
    assert.deepEqual(hold,advance);
  });
}
test('R02 · B05 mövqeyi saxlayır, əvvəlki İrəli əmrinə qayıtmır',()=>{
  const active=duel('advance',{defend:true});
  assert.ok(active.trace.every(([,x,y])=>x===-3 && y===12.2));
  assert.deepEqual(active.hits,[]);
  assert.deepEqual(duel('hold',{defend:true}),active);
});
test('R02 · öz qərarı qüvvəyə minənədək B05 son qəbul olunan əmri saxlayır',()=>{
  assert.equal(duel('hold',{start:7.98}).trace[0][2],12.2);
  assert.ok(duel('advance',{start:7.98}).trace[0][2]<12.2);
});
