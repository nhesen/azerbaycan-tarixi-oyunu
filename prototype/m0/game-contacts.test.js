'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
require('./battle.js');
const {create, step, settle} = globalThis.Battle;
const byId = (s, id) => s.units.find(u => u.id === id);
const events = (s, type) => s.events.filter(e => e.type === type);
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-7,
  `${actual} ≠ ${expected}`);
const flight = power => (10 - .39 - .045) / (18 + 10 * power);

function duel(a, b, reverse, reserve = false) {
  const s = create({bots:false});
  Object.assign(byId(s,'A05'), {x:14, y:-5, hp:30, dir:Math.PI/2});
  Object.assign(byId(s,'B05'), {x:14, y:5, hp:30, dir:-Math.PI/2});
  const kills = s.units.filter(u => u.n !== 5 && !(reserve && u.id === 'B02'));
  settle(s, 0, {kills:kills.map(u => u.id)});
  const releases = [{id:'A05',power:a},{id:'B05',power:b}];
  if (reverse) {
    s.units.reverse();
    releases.reverse();
  }
  settle(s, 0, {releases});
  assert.equal(s.arrows.length,2);
  return s;
}

function final(s, t, winner, reason) {
  near(s.t, t);
  assert.deepEqual(s.result, {winner, reason});
  assert.equal(s.owner, winner || 'B');
  assert.equal(s.ownershipChanges, winner === 'A' ? 1 : 0);
  assert.equal(events(s,'result').length, 1);
  near(events(s,'result')[0].t,t);
  const frozen = structuredClone(s);
  step(s, .1, {attack:true});
  settle(s, 0, {kills:['A05','B05']});
  assert.deepEqual(s, frozen);
}

for (const [a,b,winner] of [[1,.98,'A'],[.98,1,'B'],[1,1,null],[1,.4,'A']]) {
  test(`QA-105 · ox gücləri ${a} və ${b} · ilk təmas, 20 və 1 ms, hər iki sıra`, () => {
    for (const dt of [.02,.001]) for (const reverse of [false,true]) {
      const s = duel(a,b,reverse);
      for (let i=0; i<Math.round(.34/dt); ++i) step(s,dt);
      assert.equal(s.result,null);
      assert.equal(s.arrows.length,2);
      assert.equal(events(s,'hit').length,0);
      for (let i=0; i<Math.round(.02/dt); ++i) step(s,dt);
      const first = Math.min(flight(a),flight(b));
      const hits = events(s,'hit');
      assert.equal(hits.length,winner ? 1 : 2);
      for (const hit of hits) near(hit.t, first);
      for (const side of ['A','B']) {
        const id = side + '05';
        const loss = events(s,'loss').find(e => e.id===id);
        if (side === winner) {
          assert.equal(byId(s,id).hp,30);
          assert.equal(loss,undefined);
        } else {
          assert.equal(byId(s,id).hp,0);
          near(loss.t,first);
        }
      }
      final(s,first,winner,winner ? 'loss' : 'double');
    }
  });
}

test('QA-105 · komanda hələ sağdırsa itirilmiş oxçunun uçan oxu sahibini saxlayır', () => {
  for (const dt of [.02,.001]) for (const reverse of [false,true]) {
    const s = duel(1,.98,reverse,true);
    for (let i=0; i<Math.round(.36/dt); ++i) step(s,dt);
    const hits = events(s,'hit');
    assert.deepEqual(hits.map(e => [e.from,e.id]),[['A05','B05'],['B05','A05']]);
    near(hits[0].t,flight(1));
    near(hits[1].t,flight(.98));
    assert.equal(s.commanders.B,'B02');
    final(s,flight(.98),'B','loss');
  }
});

test('R01b · son itki 30 saniyədən əvvəl, düz sərhəddə və sərhəddən sonra', () => {
  for (const dt of [.02,.001]) for (const delta of [-.001,0,.001]) {
    const s = create({bots:false});
    const a = Object.assign(byId(s,'A05'),{x:0,y:9,hp:30});
    Object.assign(byId(s,'B05'),{x:28*(.36+delta)+a.r+.045,y:9,dir:Math.PI});
    settle(s,0,{kills:s.units.filter(u=>u.n!==5).map(u=>u.id)});
    settle(s,29.64);
    settle(s,0,{release:'B05'});
    assert.equal(s.arrows.length,1);
    for (let i=0; i<Math.round(.38/dt); ++i) step(s,dt);
    if (delta<=0) {
      assert.equal(a.hp,0);
      final(s,30+delta,'B','loss');
    } else {
      assert.equal(a.hp,30);
      assert.equal(events(s,'hit').length,0);
      final(s,30,'A','control');
    }
  }
});

test('R01a · sərhədi keçməzdən əvvəl itirilən süvari nəzarəti sıfırlamır', () => {
  for (const dt of [.02,.001]) for (const delay of [.004,.0095]) {
    const s = create({bots:false});
    Object.assign(byId(s,'A02'),{x:0,y:8});
    // Süvari qərbə 5,9 m/s sürətlə gedib 9 ms sonra meydanın kənarına çatır.
    const rider = Object.assign(byId(s,'B06'),{x:5+5.9*.009,y:8,hp:1});
    s.selected = rider.id;
    settle(s,0);
    settle(s,29.99);
    const x = rider.x + rider.r + .045 + delay*(28-5.9);
    s.arrows.push({id:1,owner:'A05',x,y:8,vx:-28,vy:0,layer:0,life:1.45,damage:64});
    for (let i=0; i<Math.round(.02/dt); ++i) step(s,dt,{dx:-1});
    assert.equal(rider.hp,0);
    near(events(s,'hit')[0].t,29.99+delay);
    if (delay<.009) {
      assert.equal(events(s,'zone').some(e=>e.contested),false);
      final(s,30,'A','control');
    } else {
      assert.ok(events(s,'zone').some(e=>e.contested));
      assert.equal(s.result,null);
      assert.equal(s.zone.side,'A');
      near(s.zone.time,.02-delay);
    }
  }
});

test('R06 · artıq sıradan çıxmış dost sonrakı oxu dayandırmır', () => {
  for (const dt of [.02,.001]) for (const delay of [.004,.014]) {
    const s = create({bots:false});
    const foot = Object.assign(byId(s,'B02'),{x:12,y:7,hp:1});
    const shot = (id,owner,vx,t) => ({
      id, owner, vx, vy:0, x:12-Math.sign(vx)*(foot.r+.045+28*t),
      y:7, layer:0, life:.7, damage:64
    });
    // İlk ox 4 ms-də dəyir. Dostun oxu ya eyni anda, ya 10 ms sonra çatır.
    s.arrows = [shot(1,'A05',28,.004),shot(2,'B05',-28,delay)];
    for (let i=0; i<Math.round(.02/dt); ++i) step(s,dt);
    assert.equal(foot.hp,0);
    assert.equal(events(s,'loss').length,1);
    assert.equal(events(s,'hit').length,1);
    assert.equal(s.arrows.length,delay===.004 ? 0 : 1);
    if (delay>.004) {
      assert.equal(s.arrows[0].owner,'B05');
      near(s.arrows[0].x,12+foot.r+.045-28*(.02-delay));
    }
  }
});

test('R04 · uzaq oxun təmas anı gizli mövqe üçün müşahidə yaratmır',()=>{
  // A05 sees B03 just inside the radius and moves away. A collision
  // elsewhere before B03 leaves sight must not create an extra reading.
  const s=create({bots:false,scenario:'bend'});
  s.selected='A05';
  Object.assign(byId(s,'A05'),{x:12,y:-14});
  const target=Object.assign(byId(s,'B03'),{x:12,y:7.96});
  settle(s,0);
  assert.equal(s.intel.seen.B03.t,0);
  const earlier=structuredClone(s.intel.seen.B03);
  const remote=Object.assign(byId(s,'B02'),{x:12,y:21});
  s.arrows.push({id:1,owner:'A05',x:12-remote.r-.045-28*.004,y:21,
    vx:28,vy:0,damage:1,layer:0,life:1});
  step(s,.02,{dy:-1});
  assert.equal(remote.hp,remote.maxHp-1);
  assert.equal(Battle.sight(s).has(target.id),false);
  assert.deepEqual(s.intel.seen.B03,earlier);
});

test('R01b · son anda ox və qılınc eyni hökmə düşür, erkən itki zərbəni kəsir',()=>{
  for(const delay of [.018,.02]){
    const s=create({bots:false});
    const a=Object.assign(byId(s,'A01'),{x:12,y:-8,hp:1});
    const b=Object.assign(byId(s,'B01'),{x:12,y:-6.5,hp:1});
    settle(s,0,{kills:s.units.filter(u=>u.n!==1).map(u=>u.id)});
    s.arrows.push({id:1,owner:'B05',x:12-a.r-.045-28*delay,y:-8,
      vx:28,vy:0,damage:64,layer:0,life:1});
    step(s,.02,{aim:Math.PI/2,attack:true});
    assert.equal(b.hp,delay<.02?1:0);
    final(s,delay,delay<.02?'B':null,delay<.02?'loss':'double');
  }
});

test('QA-129 · toxunan oxun hökmü istiqamətdən, məsafədən və zaman addımından asılı deyil',()=>{
  for(const dt of [.02,.005,.001])for(const sign of [1,-1])for(const range of [1.5,3]){
    for(const delta of [-.001,0,.001]){
      const s=create({bots:false});
      const target=Object.assign(byId(s,'A02'),{x:14+sign*range,y:.435+delta,hp:30});
      Object.assign(byId(s,'B05'),{x:14,y:0,dir:sign>0?0:Math.PI});
      settle(s,0,{kills:s.units.filter(u=>!['A02','B05'].includes(u.id)).map(u=>u.id)});
      settle(s,359.7);
      settle(s,0,{release:'B05'});
      for(let i=0;i<Math.round(.3/dt);++i)step(s,dt);
      if(delta>0){
        assert.equal(target.hp,30);
        final(s,360,null,'time');
      }else{
        const offset=Math.sqrt(Math.max(0,.435**2-target.y**2));
        assert.equal(target.hp,0);
        final(s,359.7+(range-offset)/28,'B','loss');
      }
    }
  }
});
