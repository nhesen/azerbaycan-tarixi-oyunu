'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;
const get=(s,id)=>s.units.find(u=>u.id===id);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b);

// Baselines for the two existing command policies, not a QA acceptance
// verdict. Any intentional change of tactics requires reviewing the trace.
// Observe the unmodified battle. The three player orders are the only inputs.
// A loss may precede the end of a step, so retain the actual event time.
function play(mounted,shift){
  const s=B.create({scenario:mounted?'bend':'classic',adaptive:mounted,bendVariant:'reserve'});
  const u=get(s,mounted?'B06':'B04'),a=get(s,'A05'),c=get(s,'A06');
  const times=mounted?[160,219,1362]:[212,295,1128];
  const sample=()=>({x:u.x,y:u.y,hp:u.hp,t:s.t,inside:B.inZone(u),order:u.order,
    leader:s.commanders.B===u.id,near:s.horses.filter(h=>h.layer===u.layer &&
      h.id!==u.id && dist(h,u)<u.r+1.6).length});
  const trace=[sample()],hits=[],orders=[];
  let sent=0,loss,shot,sword;
  for(let i=0;i<(mounted?1860:2500) && !s.result;i++){
    if(i===times[sent]+shift){
      assert.ok(B.order(s,'advance',['foot','horse','archer'][sent]));
      sent++;
    }
    const prev=s.events.at(-1);
    const melee=u.hp>0 && c.hp>0 && dist(c,u)<=2.22 && B.visible(s,c,u) &&
      B.firstHit(s,c,u,c.id,.19).target===u;
    B.step(s,.02);
    trace.push(sample());
    for(const e of s.events.slice(s.events.indexOf(prev)+1)){
      if(e.type==='order' && e.group==='horse')orders.push([e.t,e.issuer,e.cmd]);
      if(e.id!==u.id && e.id!==a.id)continue;
      if(e.type==='arrow' && e.id===a.id && u.hp){
        const p=s.arrows.find(p=>p.id===e.serial);
        assert.equal(p.owner,a.id);
        const end={x:p.x+p.vx*p.life,y:p.y+p.vy*p.life};
        const first=B.firstHit(s,p,end,a.id,.045);
        if(first.target!==u)continue;
        // The observed fatal shots are straight, unobstructed and aimed
        // at stationary targets. Derive the flight from centre distance.
        const speed=Math.hypot(p.vx,p.vy),flight=(dist(p,u)-u.r-.045)/speed;
        near(speed,25.2);
        assert.ok(B.visible(s,a,u));
        assert.equal(B.wallHit(p,u),Infinity);
        shot={at:e.t+flight,x:u.x,y:u.y,contact:first.t*p.life,flight};
      }
      if(e.id!==u.id)continue;
      if(e.type==='hit'){
        hits.push(e);
        if(e.from===a.id){
          assert.ok(shot && dist(shot,u)<1e-8);
          near(shot.contact,shot.flight);near(e.t,shot.at);assert.equal(e.amount,56);
          shot=null;
        }
        if(e.from===c.id && !u.hp)sword=melee && c.attack>0;
      }
      if(e.type==='loss'){
        assert.equal(loss,undefined);
        loss=e.t;near(loss,hits.at(-1).t);
      }
    }
  }
  assert.equal(sent,3);
  assert.ok(trace.some(p=>p.hp && p.inside && p.order==='advance' && dist(trace[0],p)>1));
  return {trace,orders,hits,loss,sword,end:s.t};
}

// Include only complete 20 ms intervals with a living fighter at both ends.
// A dead body near a horse never counts as occupation, motion or a jam.
function measure(trace,start,count){
  const pts=trace.slice(start,start+count+1);
  const m={requested:count,observed:0,live:0,inside:0,moved:0,near:0,leaderMoves:0,
    path:0,spread:0,flips:0};
  let prev;
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i];
    if(b.t-a.t<.02-1e-8)break;
    m.observed++;
    if(!a.hp || !b.hp)continue;
    m.live++;
    if(b.inside)m.inside++;
    if(b.near)m.near++;
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(len<=1e-8)continue;
    m.moved++;
    if(b.leader)m.leaderMoves++;
    if(prev && dx*prev.dx+dy*prev.dy< -1e-9)m.flips++;
    prev={dx,dy};
    m.path+=len;m.spread=Math.max(m.spread,dist(pts[0],b));
  }
  return m;
}
function progress(m,allowedTurns=0){
  assert.equal(m.live,m.requested,'Canlı müşahidə yarımçıqdır');
  assert.ok(m.moved>0,'Hərəkət yoxdur');
  assert.ok(m.flips<=allowedTurns && m.spread>.4,'Yerində titrəmə');
}

for(const shift of [-3,0,3]){
  test('QA-133 · B04 · 40–50 s və iki atın yanından çıxış · '+shift*20+' ms',t=>{
    const {trace,loss,hits,end}=play(false,shift);
    const late=measure(trace,2000,500);
    t.diagnostic(JSON.stringify({loss:loss??null,end,late}));
    if(late.live===500)progress(late,1);
    near(loss,shift===3?25.5565089366:27.0965089366+shift*.02);
    assert.equal(hits.at(-1).from,'A05');
    assert.equal(late.observed,shift===3?0:249+shift);
    assert.deepEqual([late.live,late.moved,late.inside,late.near],[0,0,0,0]);
    const at=trace.findIndex(p=>p.hp && p.near===2 && !p.inside && p.order==='advance');
    assert.ok(at>0 && trace.slice(0,at).some(p=>p.inside));
    const walk=measure(trace,at,500);
    t.diagnostic(JSON.stringify({start:trace[at].t,walk}));
    // One turn from southwest to north clears the horse. Oscillation
    // would repeatedly reverse the displacement without a net advance.
    progress(walk,1);
    assert.deepEqual([walk.moved,walk.flips],[81,1]);
    near(walk.path,81*.069);
    assert.equal(walk.inside,447);
    assert.ok(trace.slice(at,at+501).every(p=>p.order==='advance'));
    assert.ok(trace[at+53].inside===false && trace[at+54].inside);
    if(shift===0){
      // Mutate copies of the observations only, never the battle or its clock.
      const run=trace.slice(at,at+501);
      const fake=step=>run.map((p,i)=>({...p,x:run[0].x+(i%2)*step,y:run[0].y,inside:false}));
      assert.throws(()=>progress(measure(fake(0),0,500),1),/Hərəkət yoxdur/);
      assert.throws(()=>progress(measure(fake(.06),0,500),1),/Yerində titrəmə/);
      assert.throws(()=>progress(late),/yarımçıq/);
    }
  });

  test('QA-134 · B06 · 34,20–37,20 s · '+shift*20+' ms',t=>{
    const {trace,loss,hits,orders,sword,end}=play(true,shift);
    const m=measure(trace,1710,150);
    t.diagnostic(JSON.stringify({loss:loss??null,end,m}));
    if(m.live===150)progress(m);
    assert.deepEqual(hits.slice(0,3).map(h=>[h.from,h.amount]),[['A06',39],['A04',29],['A06',39]]);
    if(shift<0){
      assert.equal(loss,undefined);
      assert.equal(m.inside,150);assert.equal(m.near,150);
      assert.equal(m.leaderMoves,m.moved);
      assert.equal(m.moved,12);near(m.path,1.416);
      const run=trace.slice(1710,1861);
      assert.ok(run.every(p=>p.order==='hold'));
      const jitter=run.map((p,i)=>({...p,x:run[0].x+(i%2)*.118,y:run[0].y}));
      const bad=measure(jitter,0,150);
      assert.equal(bad.live,150);near(bad.path,17.7);assert.equal(bad.flips,149);
      assert.throws(()=>progress(bad),/Yerində titrəmə/);
      return;
    }
    assert.throws(()=>progress(m),/yarımçıq/);
    if(shift>0){
      near(loss,10.94);assert.ok(sword);
      assert.deepEqual([m.observed,m.live,m.moved,m.inside,m.near],[146,0,0,0,0]);
      return;
    }
    assert.equal(hits.at(-1).from,'A05');
    assert.equal(m.observed,150);assert.equal(m.near,m.live);
    // Distinguish the live advance from the older commander's hold by
    // the order actually received, not a property of the AI module.
    if(trace[1710].order==='advance'){
      near(loss,35.7251778321);
      assert.deepEqual(orders.slice(-2),[[34.1,'B05','advance'],[35,'B05','hold']]);
      assert.deepEqual([m.live,m.moved,m.inside,m.flips],[76,40,70,0]);
      progress(measure(trace,1710,40));
      assert.ok(trace.slice(1751,1787).every(p=>p.hp && p.order==='hold' && p.inside));
    }else{
      near(loss,35.9413464781);
      assert.deepEqual([m.live,m.moved,m.inside,m.flips],[87,0,0,0]);
      assert.ok(trace.slice(1710,1798).every(p=>p.hp && p.order==='hold'));
    }
  });
}
