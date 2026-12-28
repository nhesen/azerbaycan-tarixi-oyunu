'use strict';
// node ai-battles.test.js --batch FIRST COUNT  > results.ndjson
// Replay a particular battle with --batch ID 1. No state edits or privileged input.
const assert = require('node:assert/strict');
require('./commander.js');
require('./battle.js');
const B = globalThis.Battle;
const policies = ['rush','horse','foot','reserve','wave','all','reform','delay'];

function schedule(id) {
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
  return {id,scenario,policy,commands:commands.sort((a,b)=>a[0]-b[0])};
}

function simulate(sample) {
  const s=B.create({scenario:sample.scenario,adaptive:true});
  const actions=[];
  let lastDecision=0,previousPlan=null,switches=0,firstPlan=null;
  const seen=new Set();
  let tick=0;
  function runTo(end) {
    while (!s.result && tick<end) {
      const delta=Math.min(250,end-tick);
      B.step(s,delta/50);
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

if (require.main===module && process.argv[2]==='--batch') {
  const [start,count]=process.argv.slice(3).map(Number);
  assert.ok(Number.isSafeInteger(start)&&start>=0&&Number.isSafeInteger(count)&&count>0&&start+count<=2**31);
  for(let i=start;i<start+count;i++) {
    try { process.stdout.write(JSON.stringify(simulate(schedule(i)))+'\n'); }
    catch (err) { console.error('Replay: node ai-battles.test.js --batch '+i+' 1'); throw err; }
  }
} else {
  const test=require('node:test');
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
  test('AI · yoxlama dəsti qələbə və məğlubiyyəti eyni qaydalarla qeyd edir',()=>{
    const idle={scenario:'open',commands:[]};
    const rush={scenario:'open',commands:[[0,'horse','advance'],[0,'foot','advance'],[500,'archer','advance']]};
    assert.equal(simulate(idle).winner,'B');
    assert.equal(simulate(rush).winner,'A');
  });
}
