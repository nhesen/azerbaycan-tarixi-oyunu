'use strict';
// node ai-battles.test.js --batch FIRST COUNT [--paired] > results.ndjson
// Replay a particular battle with --batch ID 1. No state edits or privileged input.
const assert = require('node:assert/strict');
require('./commander.js');
require('./battle.js');
const B = globalThis.Battle;
const policies = ['rush','horse','foot','reserve','wave','all','reform','delay'];

function schedule(id, active=false) {
  let state;
  function pick(n) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * n);
  }
  // Each pair of scenarios receives identical input. All times are 20 ms ticks.
  const scenario = id%2 ? 'bend' : 'open';
  const pair = Math.floor(id/2);
  state = Math.imul(1 + pair, 0x9e3779b1) >>> 0;
  const policy = policies[pair % policies.length];
  let foot = pick(300), horse = pick(300), archer = 300 + pick(600);
  const commands = [];
  const push = (tick,group,cmd='advance') => commands.push([tick,group,cmd]);
  switch (policy) {
    case 'rush': foot %= 61; horse %= 61; archer %= 300; break;
    case 'horse': foot += 225; horse %= 80; break;
    case 'foot': horse += 225; foot %= 80; break;
    case 'reserve': archer += 500; break;
    case 'wave': push(360 + pick(75),'foot','hold'); push(480+pick(225),'foot'); break;
    case 'all': push(pick(600),'all'); break;
    case 'reform': push(350 + pick(50),'horse','hold'); push(410+pick(220),'horse'); break;
    case 'delay': foot += 350; horse += 350; archer += 350; break;
  }
  if (policy !== 'all') {
    push(foot,'foot'); push(horse,'horse'); push(archer,'archer');
  } else {
    push(605 + pick(180),'archer','hold'); push(800 + pick(200),'archer');
  }
  const sample={id,scenario,policy,commands:commands.sort((a,b)=>a[0]-b[0])};
  if (active) sample.player={depart:pick(600),strike:pick(600),road:11+pick(60)/10,
    destination:-3+pick(60)/10,block:pick(3)===0};
  return sample;
}

function *variants(sample,paired) {
  if (sample.scenario!=='bend' || !paired) { yield sample; return; }
  for (const bendVariant of ['road','reserve']) yield {...sample,bendVariant};
}

function simulate(sample) {
  const s=B.create({scenario:sample.scenario,bendVariant:sample.bendVariant,adaptive:true});
  if (sample.bendVariant) assert.equal(s.bendVariant,sample.bendVariant,'GD bendVariant required');
  const actions=[];
  let lastDecision=0,previousPlan=null,switches=0,firstPlan=null;
  const seen=new Set();
  let tick=0,waypoint=0;
  // Scripted human-side commands use only the selected fighter's own position
  // and a fixed sequence of waypoints. Heading updates every 200 ms or order.
  function steer() {
    const p=sample.player;
    if (!p || tick>=1500) return {};
    const u=s.units.find(v=>v.id===s.selected);
    const via=[[p.road,-3],[p.road,4],[p.destination,9]];
    let dx=0,dy=0;
    while (waypoint<via.length) {
      const [x,y]=via[waypoint], distance=Math.hypot(x-u.x,y-u.y);
      if (distance>.65) {
        if (tick>=p.depart) {dx=(x-u.x)/distance;dy=(y-u.y)/distance;}
        break;
      }
      waypoint++;
    }
    const block=p.block && tick%150<35;
    return {dx,dy,block,attack:!block && tick>=p.strike};
  }
  function runTo(end) {
    while (!s.result && tick<end) {
      const delta=Math.min(sample.player && tick<1500 ? 10-tick%10 : 250,end-tick);
      B.step(s,delta/50,steer());
      tick+=delta;
      for (const d of s.decisions) {
        if (d.decision<=lastDecision) continue;
        assert.equal(d.decision,lastDecision+1, 'decision missing');
        lastDecision=d.decision;
        assert.ok(d.memory.every(r=>r.observed<=r.sent && r.sent<=r.received && r.received<=d.t));
        assert.ok(d.orders.every(o=>o.id!==d.leader && o.id.startsWith('B')));
        if (d.t<8) continue;
        if (firstPlan===null) firstPlan=d.plan;
        if (previousPlan!==null && d.plan!==previousPlan) switches++;
        previousPlan=d.plan;
        seen.add(d.plan);
      }
    }
  }
  for(const [at,group,cmd] of sample.commands) {
    runTo(at);
    if (s.result) break;
    actions.push(B.order(s,cmd,group));
  }
  runTo(18000);
  assert.ok(s.result && s.t<=360 && s.t>0);
  assert.ok(s.ownershipChanges===(s.result.winner==='A'?1:0));
  assert.ok(s.units.every(u=>Number.isFinite(u.x)&&Number.isFinite(u.y)&&Number.isInteger(u.ammo)&&u.ammo>=0&&u.ammo<=8));
  const alive=side=>s.units.filter(u=>u.side===side && u.hp>0).length;
  const ammunition=side=>s.units.find(u=>u.id===side+'05').ammo;
  const winner=s.result.winner;
  if (s.result.reason==='control') assert.ok(s.zone.side===winner && s.zone.time===30 && !s.zone.contested);
  if (s.result.reason==='loss') assert.ok(alive(winner)>0 && alive(winner==='A'?'B':'A')===0);
  return {...sample,actions,winner,reason:s.result.reason,time:s.t,alive:[alive('A'),alive('B')],
    ammo:[ammunition('A'),ammunition('B')],firstPlan,plans:[...seen],switches,decisions:lastDecision};
}

if (require.main===module && ['--batch','--active'].includes(process.argv[2])) {
  const [start,count]=process.argv.slice(3,5).map(Number);
  const paired=process.argv[5]==='--paired';
  assert.ok(process.argv.length===5 || (paired && process.argv.length===6));
  assert.ok(Number.isSafeInteger(start)&&start>=0&&Number.isSafeInteger(count)&&count>0&&start+count<=2**31);
  for(let i=start;i<start+count;i++) {
    try {
      for(const sample of variants(schedule(i,process.argv[2]==='--active'),paired))
        process.stdout.write(JSON.stringify(simulate(sample))+'\n');
    } catch (err) {
      console.error('Replay: node ai-battles.test.js '+process.argv[2]+' '+i+' 1'+(paired?' --paired':''));
      throw err;
    }
  }
} else {
  const test=require('node:test');
  test('AI · cüt döngə eyni oyunçu girişi ilə hər iki düzülüşü müqayisə edir',()=>{
    const [left,right]=[...variants(schedule(17,true),true)];
    assert.equal(left.bendVariant,'road');
    assert.equal(right.bendVariant,'reserve');
    assert.deepEqual({...left,bendVariant:'reserve'},right);
    assert.equal([...variants(schedule(16),true)].length,1);
    assert.equal([...variants(schedule(17),false)].length,1);
  });
  test('AI · iki xəritədə eyni qanuni əmr cədvəli və hər iki tərəf üçün sursat uçotu',()=>{
    for(let i=0;i<16;i+=2) {
      const a=schedule(i), b=schedule(i+1);
      assert.notEqual(a.scenario,b.scenario);
      assert.deepEqual(a.commands,b.commands);
    }
    const sample=schedule(8);
    const a=simulate(sample);
    assert.deepEqual(a,simulate(sample));
    assert.ok(a.decisions>0 && a.actions.some(Boolean));
  });
  test('AI · yalnız öz mövqeyinə əsaslanan oyunçu hərəkətinin dəqiq təkrarı',()=>{
    const sample=schedule(29,true);
    assert.deepEqual(sample.player,schedule(28,true).player);
    const run=simulate(sample);
    assert.deepEqual(run,simulate(sample));
    assert.ok(run.actions.some(Boolean));
  });
  test('AI · yoxlama dəsti qələbə və məğlubiyyəti eyni qaydalarla qeyd edir',()=>{
    const idle={scenario:'open',commands:[]};
    const rush={scenario:'open',commands:[[0,'horse','advance'],[0,'foot','advance'],[500,'archer','advance']]};
    assert.equal(simulate(idle).winner,'B');
    assert.equal(simulate(rush).winner,'A');
  });
}
