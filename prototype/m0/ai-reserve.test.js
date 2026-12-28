'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
require('./battle.js');
require('./commander.js');
const C=globalThis.Commander, B=globalThis.Battle;
const roster=['B01','B02','B04','B05'];
const input={battle:1,leader:'B01',roster,t:10,zone:{side:'A',time:1},hasBow:true};
const report=(id,x,y,observed=8)=>({
  battle:1,observer:'B02',kind:'sight',event:id,id,x,y,observed,sent:observed,received:10
});
const first=report('E1',1,7), second=report('E2',-1,8), rear=report('R',0,-8);
function decide(change={},reports=[first,second,rear]) {
  const relay=C.create();
  for(const r of reports) assert.ok(relay.submit(r));
  return relay.decide({...input,...change});
}

test('Ehtiyat · uzaq xəbər çatmalıdır, tək meydan təması və ya səs yetərli deyil',()=>{
  const d=decide();
  assert.equal(d.reserve,'R');
  assert.equal(d.plan,'hold');
  assert.equal(d.ranking[0].plan,'hold');
  assert.deepEqual(d.stagger,['E1','E2']);
  assert.deepEqual(d.orders.map(o=>o.cmd),['hold','hold','advance']);
  const noRear=decide({},[first,second]);
  assert.deepEqual(decide({},[first,second,{...rear,received:10.1}]),noRear);
  assert.equal(noRear.plan,'commit');
  for(const bad of [{...rear,kind:'sound',sector:'centre'},{...rear,layer:1},
    {...rear,rear:true,x:5.0001},{...rear,rear:true,y:-6.9999}])
    assert.equal(decide({},[first,second,bad]).reserve,null);
  assert.equal(decide({},[first,{...first,id:'copy',observer:'B04'},rear]).reserve,null);
  assert.equal(decide({},[first,{...second,observed:7.9999},rear]).reserve,null);
});

test('Ehtiyat · köhnə xəbər yeni plan açmır, qəbul edilmiş əmrin müddəti məhduddur',()=>{
  const choose=(observed,bowAdvancing)=>decide({bowAdvancing},[first,second,{...rear,observed,sent:observed}]);
  assert.equal(choose(7,false).reserve,'R');
  assert.equal(choose(6.9999,false).reserve,null);
  assert.equal(choose(6.9999,'true').reserve,null);
  assert.equal(choose(5,true).reserve,null);
  function continuePlan(t,bowAdvancing){
    const relay=C.create();
    for(const r of [first,second,{...rear,observed:5,sent:5}]) assert.ok(relay.submit({...r,received:8}));
    assert.equal(relay.decide({...input,t:8}).reserve,'R');
    for(const r of [first,second]) assert.ok(relay.submit({...r,id:r.id+'b',observed:9,sent:9}));
    return relay.decide({...input,t,bowAdvancing});
  }
  assert.equal(continuePlan(10,true).reserve,'R');
  assert.equal(continuePlan(10,false).reserve,null);
  assert.equal(continuePlan(10,'true').reserve,null);
  assert.equal(continuePlan(10.0001,true).reserve,null);
  assert.equal(decide({nearFront:true}).stagger,null);
  const release=decide({zone:{side:'A',time:4}});
  assert.equal(release.reserve,'R');
  assert.equal(release.stagger,null);
  assert.ok(release.orders.every(o=>o.cmd==='advance'));
  for(const change of [{hasBow:false},{roster:['B01','B02','B05']},{zone:{side:'A',time:6}},
    {zone:{contested:true}},{zone:{side:'B',time:1}},
    {leader:'B02',roster:['B02','B03','B04','B05']}]){
    assert.equal(decide(change).reserve,null);
  }
});

test('Ehtiyat · sıx meydanda piyada sərkərdəni tək qoymur',()=>{
  const third=report('E3',0,9), fourth=report('E4',3,10);
  for(const contacts of [[first,second,third],[first,second,third,fourth,rear]]) {
    const d=decide({},contacts);
    assert.equal(d.plan,'commit');
    assert.equal(d.reserve,null);
    assert.equal(d.stagger,null);
    assert.ok(d.orders.every(o=>o.cmd==='advance'));
  }
});

test('Ehtiyat · gec oxçuya qarşı həqiqi dəstə əmrləri ilə meydan saxlanır',()=>{
  const s=B.create({scenario:'open',adaptive:true});
  assert.ok(B.order(s,'advance','horse'));
  B.step(s,3);
  assert.ok(B.order(s,'advance','foot'));
  B.step(s,5.1);
  const d=s.decisions.at(-1);
  assert.ok(d.reserve && d.memory.some(r=>r.id===d.reserve && r.received<=d.t));
  assert.equal(d.plan,'hold');
  assert.equal(s.units.find(u=>u.id==='B05').order,'advance');
  B.step(s,11.9);
  assert.ok(B.order(s,'advance','archer'));
  B.step(s,80);
  assert.deepEqual(s.result,{winner:'B',reason:'control'});
});

test('Boş meydan · əvvəlki gözləmə əmri sərkərdəni kənarda saxlamır',()=>{
  for(const road of [false,true]) {
    const c=C.create();
    if (road) assert.ok(c.submit(report('Road',12,0)));
    const tick=(t,zone)=>c.decide({...input,t,zone});
    assert.equal(tick(10,{side:'B',time:1}).plan,'hold');
    assert.equal(tick(11,{contested:true}).plan,'hold');
    const d=tick(12,{side:null,contested:false});
    assert.equal(d.previous,'hold');
    assert.equal(d.plan,'commit');
    assert.ok(d.margin>5000);
    assert.ok(d.orders.every(o=>o.cmd==='advance'));
  }
});

test('Ehtiyat · adi müdafiə və başqa müşahidə köhnə arxa xətt xəbərini təzələmir',()=>{
  const c=C.create();
  const defend=c.decide({...input,t:8,zone:{side:'B',time:2}});
  assert.equal(defend.plan,'hold');
  assert.equal(defend.reserve,null);
  for(const r of [first,second,{...rear,observed:5,sent:5}]) assert.ok(c.submit(r));
  const d=c.decide({...input,bowAdvancing:true});
  assert.equal(d.reserve,null);
  assert.equal(d.plan,'commit');
});

test('Ehtiyat · şərq yolundakı xəbər dörd təmaslı meydanda köhnə bölünmə planını üstün saxlamır',()=>{
  const c=C.create(), team={...input,roster:['B01','B02','B03','B04','B05','B06']};
  c.submit({...report('east',12,4,7),received:8});
  for(const r of [first,second,report('E3',0,9),report('E4',2,12),rear]) c.submit(r);
  assert.equal(c.decide({...team,t:8,zone:{}}).plan,'split');
  const d=c.decide(team);
  assert.equal(d.plan,'commit');
  assert.ok(d.margin>5000);
  assert.equal(d.reserve,null);
  assert.equal(d.stagger,null);
  assert.ok(d.orders.every(o=>o.cmd==='advance'));
});

test('Ehtiyat · sağ qalan ikinci süvari arxa xətt xəbəri ilə əlavə gözləmə yaratmır',()=>{
  const east=report('east',12,5);
  for (const side of ['A','B']) {
    const members=[1,2,4,5,6].map(n=>side+'0'+n);
    const decideWith=(hasRider,onRoad)=>{
      const c=C.create({side});
      for (const m of [first,second,rear,...(onRoad?[east]:[])]) {
        const y=side==='A' ? 18-m.y : m.y;
        assert.ok(c.submit({...m,observer:members[1],y}));
      }
      return c.decide({...input,roster:hasRider?members:members.slice(0,-1),leader:members[0],
        zone:{side:side==='B'?'A':'B',time:1}});
    };
    for(const road of [false,true]){
      const d=decideWith(true,road);
      assert.equal(d.reserve,null);
      assert.equal(d.stagger,null);
      assert.ok(d.orders.some(o=>o.id===side+'06' && o.cmd==='advance'));
      assert.equal(decideWith(false,road).reserve,'R');
    }
  }
});
