'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
require('./battle.js');
require('./commander.js');
const C=globalThis.Commander, B=globalThis.Battle;
const officers=['B01','B02','B04','B05'];
const sample={battle:1,kind:'sight',observer:'B02',event:'E1',id:'G1',
  x:1,y:8,observed:8,sent:8,received:10};
const second={...sample,event:'E2',id:'G2',x:-1};
const entry={battle:1,leader:'B01',roster:officers,hasBow:true,t:10,zone:{side:'A',time:1}};
function decide(change={},report=sample) {
  const relay=C.create();
  assert.ok(relay.submit(second));
  if(report) assert.ok(relay.submit(report));
  return relay.decide({...entry,...change});
}

test('Piyada ehtiyatı · meydan xəbəri çatmadan və köhnəldikdə mərhələ açılmır',()=>{
  const d=decide();
  assert.equal(d.plan,'commit');
  assert.deepEqual(d.stagger,['G1','G2']);
  assert.deepEqual(d.orders.map(o=>o.cmd),['hold','hold','advance']);
  const none=decide({},null);
  assert.deepEqual(decide({},{...sample,received:10.01}),none);
  assert.equal(none.stagger,null);
  assert.ok(none.orders.every(o=>o.cmd==='advance'));
  for (const report of [{...second,observer:'B04',id:'G3'},{...sample,observed:7.9999},{...sample,x:5.1},{...sample,y:4.9},
    {...sample,kind:'sound',sector:'centre'}]) assert.equal(decide({},report).stagger,null);
});

test('Piyada ehtiyatı · vaxt, ox, heyət və varis məhdudiyyətləri',()=>{
  const relay=C.create();
  assert.ok(relay.submit(second));
  assert.ok(relay.submit(sample));
  assert.deepEqual(relay.decide(entry).stagger,['G1','G2']);
  assert.ok(relay.submit({...sample,observed:11,sent:11,received:11,id:'G3'}));
  const next=relay.decide({...entry,t:11,zone:{side:'A',time:4}});
  assert.equal(next.stagger,null);
  assert.ok(next.orders.every(o=>o.cmd==='advance'));
  for(const change of [{hasBow:false},{hasBow:'false'},{roster:officers.slice(0,3)},
    {roster:['B01','B02','B05']},{roster:[...officers,'B06']},
    {roster:['B02','B03','B04','B05'],leader:'B02'},
    {zone:{contested:true}},{zone:{side:'B',time:1}}]){
    assert.equal(decide(change).stagger,null);
  }
  const late=C.create();
  for(const r of [sample,second]) assert.ok(late.submit({...r,observed:348,sent:348,received:350}));
  assert.equal(late.decide({...entry,t:350}).stagger,null);
});

test('Açıq yol · piyada cəbhəsi birgə gözləyir, növbəti əmrdə birgə hərəkət edir',()=>{
  const s=B.create({scenario:'open',adaptive:true});
  const status=()=>s.units.filter(u=>u.side==='B'&&u.hp>0&&u.n>=2&&u.n<=5).map(u=>u.order);
  B.step(s,1);
  assert.ok(B.order(s,'advance','horse'));
  B.step(s,2);
  assert.ok(B.order(s,'advance','foot'));
  B.step(s,5.1);
  const d=s.decisions.at(-1);
  assert.equal(d.stagger.length,2);
  for(const id of d.stagger) assert.ok(d.memory.some(m=>m.id===id&&m.received<=d.t));
  assert.deepEqual(status(),['hold','hold','advance']);
  B.step(s,1);
  B.step(s,2);
  assert.deepEqual(status(),['advance','advance','advance']);
});

test('Meydan saatı · dörd saniyəlik həddin hər iki yanında dəqiq ictimai vaxt qərara düşür',()=>{
  for(const time of [3.9999999999,4,4.0000000001]) {
    const d=decide({zone:{side:'A',time}});
    assert.equal(d.zone.time,time);
    assert.equal(Boolean(d.stagger),time<4);
  }
});
