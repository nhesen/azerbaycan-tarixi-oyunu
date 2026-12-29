'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const get=(s,id)=>s.units.find(u=>u.id===id);

function sample(s,u){
  const near=s.horses.filter(h=>h.layer===u.layer && h.id!==u.id && distance(h,u)<u.r+1.6);
  const clear=!u.block && !u.hit && !u.attack &&
    !s.units.some(v=>v.hp && v.side!==u.side && v.layer===u.layer && distance(v,u)<7);
  return {x:u.x,y:u.y,live:!!u.hp && !s.result,inside:B.inZone(u),clear,
    near:near.map(h=>h.id),advance:u.order==='advance'};
}

// Every transition, including the last, requires a live fighter. Staying on
// the assigned post counts as occupation, never as extra distance travelled.
function measure(trace,start,count,mounted){
  const pts=trace.slice(start,start+count+1);
  assert.equal(pts.length,count+1);
  assert.ok(pts.every(p=>p.live),'Canlı müşahidə müddəti yarımçıqdır');
  let moved=0,inside=0,spread=0,turns=0,prev;
  for(let i=1;i<=count;i++){
    const p=pts[i],last=pts[i-1],dx=p.x-last.x,dy=p.y-last.y;
    const length=Math.hypot(dx,dy);
    assert.ok(length<=(mounted?5.9:3.45)*.02+1e-8,'Sürət həddi aşıldı');
    if(length>1e-8)moved++;
    if(p.inside)inside++;
    spread=Math.max(spread,distance(p,pts[0]));
    if(prev && prev.dx*dx+prev.dy*dy< -1e-9)turns++;
    prev={dx,dy};
  }
  assert.ok(moved>=5 && spread>.4,'Hərəkət dayanıb və ya yerində titrəyir');
  assert.ok(turns<75,'Kəskin dönüşlər '+turns);
  return inside;
}

function replay(mounted,shift,orderAtGate=false){
  const s=B.create({scenario:mounted?'bend':'classic',adaptive:mounted,bendVariant:'reserve'});
  const u=get(s,mounted?'B06':'B04'),trace=[sample(s,u)];
  const times=mounted?[160,219,1362]:[212,295,1128];
  let sent=0;
  for(let i=0;i<(mounted?1860:2500) && !s.result;i++){
    if(sent<3 && i===times[sent]+shift){
      assert.ok(B.order(s,'advance',['foot','horse','archer'][sent]));
      sent++;
    }
    if(orderAtGate && i===1710){
      assert.equal(u.order,'hold');
      assert.ok(B.order(s,'advance','horse',s.commanders.B));
    }
    B.step(s,.02);
    trace.push(sample(s,u));
  }
  assert.equal(sent,3);
  const first=trace.find(p=>p.live && p.inside);
  assert.ok(first && first.advance && distance(first,trace[0])>1,'İlkin yürüş olmadı');
  return trace;
}

for(const shift of [-3,0,3]){
  test('QA-133 · B04 iki atın yanından meydana qayıdır · '+shift*20+' ms',()=>{
    const t=replay(false,shift);
    // By 40 s the fighter may be dead. Begin at the actual unopposed jam.
    const at=t.findIndex(p=>p.live && p.advance && p.clear && !p.inside &&
      p.near.includes('B06') && p.near.includes('A06'));
    assert.ok(at>0,'İki atın yanındakı vəziyyət təkrarlanmadı');
    assert.ok(t.slice(0,at).some(p=>p.inside));
    assert.ok(t.slice(at,at+501).every(p=>p.advance && p.clear));
    assert.ok(measure(t,at,500,false)>300);
  });
}

test('QA-134 · B06 irəli əmri ilə atların yanından meydana qayıdır',()=>{
  let t=replay(true,0);
  const at=t[1710]; // 34.20 s
  assert.ok(at.live && at.clear && !at.inside);
  assert.ok(at.near.includes('A06'));
  assert.ok(t.slice(0,1710).some(p=>p.inside));
  if(at.advance){
    // The integrated commander ordered the approach without intervention.
    assert.ok(at.near.includes('B01'));
  }else{
    // The original M0 commander orders hold at 13.02 s. Require both
    // the live march and the uninterrupted hold, then issue an explicit
    // order in a second run. A stationary soldier cannot pass this check.
    assert.ok(measure(t,390,150,true)>=80);
    assert.ok(t[650].advance && t.slice(651,1711).every(p=>p.live && !p.advance));
    assert.ok(t.slice(1640,1711).every(p=>distance(p,at)<1e-8));
    const control=replay(true,0,true);
    assert.deepEqual(control[1710],at);
    assert.ok(control[1711].advance);
    t=control;
  }
  // The live window 32.80–35.80 includes the approach and the escape.
  assert.ok(measure(t,1640,150,true)>=40);
  assert.ok(measure(t,1710,75,true)>=40);
});

test('QA-134 · 60 ms erkən · B06 meydanda atların yanında da irəliləyir',()=>{
  const t=replay(true,-3);
  assert.ok(t[1710].inside && t[1710].near.length);
  assert.ok(measure(t,1710,150,true)>=100);
});

test('QA-134 · 60 ms gec · B06-nın ilk yürüşü və döyüşü canlıdır',()=>{
  const t=replay(true,3);
  // Early combat can eliminate B06. This control tests the initial march
  // only. It is not evidence of an escape in the later 34.20 s window.
  assert.ok(measure(t,390,150,true)>=80);
});

// Replay the original obstructed positions without combat or an early end.
// Losses leave real horses on the map. The two posts are 1.6,8 and 3.6,9.
for(const [id,x,y,horses] of [
  ['B04',3.018470157,4.553323935,[['B06',2.900722300,5.573725649],
    ['A06',4.089362639,5.790581136],['B01',.093882305,9.928090877]]],
  ['B06',5.136973984,11.453172247,[['A06',5.128565846,9.280737997],
    ['B01',3.189404603,10.549813339]]]
])test('QA-133/134 · ilkin maneələr və tam canlı müşahidə · '+id,()=>{
  const mounted=id==='B06',n=mounted?150:500;
  const s=B.create({scenario:mounted?'bend':'classic',bendVariant:'reserve'});
  // Keep the original succession (B04 or B05). Isolate both living
  // archers in the reserve case so a later shot cannot shorten the run.
  const survivors=mounted?['A01','A05','B05','B06']:['A01','B04'];
  if(mounted){get(s,'A05').layer=1;get(s,'B05').layer=2;}
  const u=Object.assign(get(s,id),{x,y,hp:mounted?5:65});
  assert.ok(B.order(s,'advance',mounted?'horse':'foot','B01'));
  for(const [rider,x,y] of horses)Object.assign(get(s,rider),{x,y,layer:0});
  B.settle(s,0,{kills:s.units.filter(v=>!survivors.includes(v.id)).map(v=>v.id)});
  assert.equal(s.commanders.B,mounted?'B05':'B04');
  const fixed=structuredClone(s.horses),t=[sample(s,u)];
  assert.equal(fixed.length,horses.length);
  assert.ok(!t[0].inside && t[0].near.length);
  for(let i=0;i<n;i++){
    B.step(s,.02);
    for(const h of fixed)
      assert.ok(distance(h,u)+1e-8>=Math.min(u.r+.75,distance(h,t[i])));
    t.push(sample(s,u));
  }
  assert.deepEqual(s.horses,fixed);
  assert.ok(t.every(p=>p.clear && p.advance));
  assert.ok(measure(t,0,n,mounted)>n/2);
  assert.ok(t.at(-1).inside);
});
