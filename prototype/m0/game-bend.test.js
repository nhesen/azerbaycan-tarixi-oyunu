// Only what reached the selected fighter can inform an opening decision.
'use strict';
const assert=require('node:assert/strict'), test=require('node:test');
require('./commander.js');
require('./battle.js');
const B=globalThis.Battle;
const start=bendVariant=>B.create({scenario:'bend',adaptive:true,bendVariant});
const find=(s,id)=>s.units.find(u=>u.id===id);
const pos=u=>[u.x,u.y];
const contacts=s=>[...B.sight(s)].filter(id=>id.startsWith('B'));
const publicView=s=>({contacts:contacts(s),intel:s.intel,zone:s.zone,
  allies:s.units.filter(u=>u.side==='A'),selected:s.selected,t:s.t,owner:s.owner});

test('Dar döngə · cüt başlanğıc yalnız B06 mövqeyi ilə fərqlənir',()=>{
  const road=start('road'), reserve=start('reserve');
  assert.deepEqual(pos(find(road,'B06')),[14,2]);
  assert.deepEqual(pos(find(reserve,'B06')),[5,15]);
  assert.deepEqual(road.units.slice(0,-1),reserve.units.slice(0,-1));
  assert.deepEqual(start('other'),road);
  for(const scenario of ['classic','open'])
    assert.deepEqual(B.create({scenario,bendVariant:'reserve'}),B.create({scenario}));
  for(const s of [road,reserve]){
    assert.ok(!B.visiblePoint(s,14,2));
    assert.deepEqual(contacts(s),[]);
    B.step(s,.5);
  }
  assert.deepEqual(publicView(road),publicView(reserve));
  for(const s of [road,reserve]){
    assert.ok(B.swap(s));
    assert.ok(B.visiblePoint(s,14,2));
    assert.equal(s.intel.shield.id,'A03');
  }
  assert.deepEqual(contacts(road),['B03','B06']);
  assert.deepEqual(contacts(reserve),['B03']);
  assert.equal(road.intel.road.viewer,'A05');
  assert.equal(reserve.intel.road,null);
  assert.deepEqual(reserve.intel.bendCheck,{viewer:'A05',t:.5});
  assert.equal(reserve.intel.seen.B06,undefined);
});

test('Dar döngə · kor nöqtə kəşf sayılmır, yaddaş gizli hərəkəti izləmir',()=>{
  const s=start('reserve'), archer=find(s,'A05');
  Object.assign(archer,{x:-5,y:-4});
  B.swap(s);
  assert.equal(B.visiblePoint(s,14,2),false);
  assert.equal(s.intel.bendCheck,null);
  Object.assign(archer,{x:-.15,y:-8.6});
  B.step(s,.5);
  assert.equal(s.intel.bendCheck.t,.5);
  B.swap(s);
  const memory=structuredClone(s.intel);
  Object.assign(find(s,'B06'),{x:14,y:2});
  B.step(s,1);
  assert.deepEqual(s.intel,memory);
  B.swap(s);
  assert.equal(s.intel.road.t,1.5);
});

for(const variant of ['road','reserve']){
  test('Dar döngə · '+variant+' · keçiddə əmr və mövqe, təkrarda ilk düzülüş qalır',()=>{
    const s=start(variant);
    B.order(s,'advance','horse');
    B.step(s,.5);
    const rider=find(s,'A06');
    assert.ok(rider.y>-9);
    const units=structuredClone(s.units);
    assert.ok(B.swap(s));
    assert.deepEqual(s.units,units);
    B.step(s,.3);
    const after=structuredClone(s.units);
    assert.ok(B.swap(s));
    assert.deepEqual(s.units,after);
    assert.equal(rider.order,'advance');
    assert.ok(rider.y>find({units},'A06').y);
    B.settle(s,0,{kills:['B06']});
    assert.equal(B.restart(s,1),true);
    assert.equal(B.restart(s,1),false);
    assert.deepEqual(s,{...start(variant),id:2});
  });
}

// Three control scripts, no alterations to health, knowledge or enemy orders.
// The same two command schedules are played on both deployments.
function play(variant,plan){
  const s=start(variant);
  B.step(s,.5); B.swap(s); B.step(s,.5); B.swap(s);
  const issue=(at,group)=>{
    B.step(s,at-s.t);
    assert.ok(B.order(s,'advance',group));
  };
  if(plan==='early'){
    issue(1,'horse');issue(1,'foot');issue(10,'archer');
  }else if(plan==='delay'){
    issue(1,'foot');issue(6,'horse');
  }else{
    issue(2,'horse');issue(6,'foot');
    B.step(s,2);
    B.step(s,1.1,{dx:1,attack:true});
    B.step(s,2.2,{dy:1,attack:true});
  }
  B.step(s,70,{attack:plan==='charge'});
  assert.ok(s.result);
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  assert.equal(s.owner,s.result.winner);
  if(plan!=='charge')assert.deepEqual(pos(find(s,'A01')),[-5.8,-3]);
  if(plan!=='early')assert.equal(find(s,'A05').ammo,8);
  return s.result.winner;
}
test('Dar döngə · yalnız əmrlə iki qələbə, planlar dəyişəndə əks nəticə',()=>{
  assert.equal(play('road','early'),'A');
  assert.equal(play('reserve','early'),'B');
  assert.equal(play('reserve','delay'),'A');
  assert.equal(play('road','delay'),'B');
});
test('Dar döngə · yoldakı süvariyə qarşı əlbəyaxa gedişdə də səkkiz ox qalır',()=>{
  assert.equal(play('road','charge'),'A');
});
