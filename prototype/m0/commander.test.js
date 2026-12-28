'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
require('./battle.js');
require('./commander.js');
const C=globalThis.Commander, B=globalThis.Battle;
const roster=['B01','B02','B03','B04','B05','B06'];
const g1={battle:1,kind:'sight',observer:'B02',event:'E1',id:'G1',
  x:0,y:-6,observed:10,sent:11,received:12};
const g2={...g1,observer:'B03',id:'G2',x:14,y:2,observed:12.5,sent:13,received:14.5};
const noise={battle:1,kind:'sound',observer:'B04',event:'E2',id:'S1',
  observed:12,sent:12.2,received:13,sector:'centre'};
function decision(relay,t,extra={}) {
  return relay.decide({battle:1,leader:'B01',roster,t,...extra});
}
function read(reports,t,extra) {
  const relay=C.create();
  for (const r of reports) assert.ok(relay.submit(r));
  return decision(relay,t,extra);
}
const standard={hold:[1000,300,1000,1000],split:[900,800,800,500],commit:[200,1000,700,0]};

test('R04 · 790, 815, 495 və ciddi 0,050 həddi',()=>{
  const initial=C.choose(standard);
  assert.equal(initial.plan,'split');
  assert.deepEqual(initial.ranking.map(e=>e.score),[81500,79000,49500]);
  for(const [reserve,want] of [[250,'hold'],[500,'hold'],[750,'hold'],[760,'split']]) {
    const result=C.choose({...standard,split:[900,800,800,reserve]},'hold');
    assert.equal(result.plan,want);
  }
  assert.equal(C.choose({...standard,split:null},'split').plan,'hold');
  assert.equal(C.choose({...standard,split:standard.hold}).plan,'hold');
  assert.equal(C.choose({}).plan,null);
});

for(const [code,hidden1,hidden2] of [
  ['D1/D2', {x:-4}, {x:4}],
  ['D5/D6', {dx:-1}, {dx:0}],
  ['D7/D8', {cameraY:10}, {cameraY:0}],
  ['D9/D10', {congestion:2}, {congestion:0}]
]) test(code+' · gizli fərq qərarı dəyişmir',()=>{
  const left=read([{...g1,target:hidden1}],14,{world:hidden1});
  const right=read([{...g1,target:hidden2}],14,{world:hidden2});
  assert.deepEqual(left,right);
  assert.equal(left.memory[0].age,4);
  assert.equal(left.memory[0].x,0);
  assert.ok(!('target' in left.memory[0]));
});

test('D3/D4 · eyni səs eşidilir, dəqiq şəxs və yer saxlanmır',()=>{
  const hear=(x,who)=>read([{...noise,x,y:7,who}],14);
  const check=hear(-4,'A01');
  assert.deepEqual(check,hear(4,'A05'));
  assert.equal(check.memory[0].age,2);
  assert.equal(check.memory[0].sector,'centre');
  for (const key of ['who','x','y']) assert.ok(!(key in check.memory[0]));
});

test('D11/D12 · çatmayan şahid gizlidir, ilk xəbərin ikiqat hücuma çevrilməsi yoxdur',()=>{
  const relay=C.create();
  relay.submit(g1);relay.submit(g2);
  const at14=decision(relay,14);
  assert.deepEqual(at14,read([g1],14));
  assert.deepEqual(at14.memory.map(m=>m.id),['G1']);
  const at15=decision(relay,15);
  assert.equal(at15.memory.length,1);
  const [r]=at15.memory;
  assert.deepEqual([r.id,r.observer,r.x,r.witnesses,r.observed,r.sent,r.received,r.age],['G2','B03',14,2,12.5,13,14.5,2.5]);
  assert.ok(r.confidence>at14.memory[0].confidence);
  assert.equal(decision(relay,15),null);
});

test('D13 · eyni müşahidənin ikinci xəbərçisi inamı artırmır',()=>{
  const first={...g1,via:['B03']};
  const second={...g1,via:['B04'],sent:11.5,received:13};
  const base=read([first],15);
  assert.deepEqual(read([second,first],15),base);
  assert.deepEqual(read([first,second],15),base);
  assert.equal(base.memory[0].witnesses,1);
  assert.equal(base.memory[0].age,5);
});

test('D14 · gec gələn köhnə xəbər mövqeyi geri qaytarmır',()=>{
  const relay=C.create();
  relay.submit({...g1,received:16});relay.submit(g2);
  assert.equal(decision(relay,15).memory[0].id,'G2');
  const result=decision(relay,17);
  assert.equal(result.memory.length,1);
  assert.deepEqual([result.memory[0].x,result.memory[0].age],[14,4.5]);
});

test('D15 · meydandan yalnız status, tərəf və saat ötürülür',()=>{
  const result=read([],14,{zone:{contested:true,side:'A',time:19,units:['A04'],count:2,x:2,y:8}});
  assert.deepEqual(result.zone,{contested:true,side:null,time:0});
  assert.deepEqual(result.memory,[]);
});

test('R02 · varis yalnız çatmış xəbəri alır, şəxsi müşahidə ötürülmür',()=>{
  const relay=C.create();
  relay.submit({...g1,private:true,observer:'B01'});relay.submit(g2);
  assert.equal(decision(relay,13).memory[0].observer,'B01');
  const next={roster:roster.slice(1),leader:'B02'};
  assert.deepEqual(decision(relay,14,next).memory,[]);
  const result=decision(relay,15,next);
  assert.deepEqual(result.memory.map(m=>m.observer),['B03']);
  assert.equal(result.memory[0].witnesses,1);
  assert.equal(result.memory[0].age,2.5);
  assert.ok(result.orders.every(order=>order.id!=='B01'&&order.id!=='B02'));
});

test('R04 · köhnə döyüş və imkansız vaxt rədd edilir, yaddaşda istinad qalmır',()=>{
  const relay=C.create({battle:2});
  assert.equal(relay.submit(g1),false);
  assert.equal(relay.submit({...g1,battle:2,sent:9}),false);
  assert.equal(relay.submit({...g1,battle:2,observer:'A02'}),false);
  const sample={...g1,battle:2,via:['B04']};
  assert.ok(relay.submit(sample));
  sample.x=19;sample.via[0]='A01';
  assert.equal(decision(relay,14),null);
  const first=decision(relay,14,{battle:2});
  assert.equal(first.memory[0].x,0);
  assert.deepEqual(first.memory[0].via,['B04']);
  first.memory[0].via[0]='B01';
  assert.deepEqual(decision(relay,15,{battle:2}).memory[0].via,['B04']);
  assert.deepEqual(decision(relay,36,{battle:2}).memory,[]);
});

test('R04 · həqiqi C3 görünüşü ilə yalnız iki saniyə sonra müşahidə fərqi yaranır',()=>{
  // B01 starts beyond range of A01. Move B06 into view on one route,
  // leaving the commander's direct sight and public zone identical.
  const capture=x=>{
    const s=B.create({scenario:'open',bots:false});
    const u=id=>s.units.find(v=>v.id===id);
    Object.assign(u('B06'),{x,y:2});
    const observe=C.connect(B,s);
    const d0=observe(s);
    assert.equal(observe(s),null);
    B.step(s,1); const d1=observe(s);
    B.step(s,1); const d2=observe(s);
    B.restart(s,s.id);
    assert.equal(observe(s),null);
    return [d0,d1,d2];
  };
  const [l0,l1,l2]=capture(-6),[r0,r1,r2]=capture(14);
  assert.deepEqual(l0,r0);assert.deepEqual(l1,r1);
  assert.notDeepEqual(l2.memory,r2.memory);
  assert.ok(r2.memory.some(m=>m.observer==='B06'&&m.age===2));
});

test('R04 · D1/D2 həqiqi divarlar, iki gizli mövqe və eyni qərar izi',()=>{
  function trace(x) {
    const s=B.create({scenario:'bend',bots:false});
    const u=id=>s.units.find(r=>r.id===id);
    for (const a of s.units.filter(v=>v.side==='A')) Object.assign(a,{x:a.n*2,y:-24});
    for (const b of s.units.filter(v=>v.side==='B')) Object.assign(b,{x:b.n*2,y:26});
    Object.assign(u('B02'),{x:0,y:3});
    Object.assign(u('A06'),{x:0,y:-9});
    const observe=C.connect(B,s);
    const decisions=[observe(s)];
    assert.ok(B.visible(s,'B02','A06'));
    Object.assign(u('A06'),{x,y:-3});
    assert.equal(B.visible(s,'B02','A06'),false);
    for (let i=1;i<=4;i++) {
      B.step(s,1);
      decisions.push(observe(s));
    }
    assert.deepEqual(decisions[1].memory,[]);
    assert.deepEqual(decisions[4].memory.map(r=>[r.x,r.y,r.age]),[[0,-9,4]]);
    return decisions;
  }
  assert.deepEqual(trace(-6),trace(6));
});

test('R04 · işə salınan rəqib həqiqi dəstə əmrini verir, fasilədən və təkrardan məlumat sızmır',()=>{
  const s=B.create({scenario:'bend',adaptive:true});
  const u=id=>s.units.find(v=>v.id===id);
  B.step(s,7);
  assert.equal(s.decisions.length,7);
  assert.equal(u('B06').order,'hold');
  const copy=structuredClone(s.decisions);
  s.paused=true;
  B.step(s,2);
  assert.deepEqual(s.decisions,copy);
  s.paused=false;
  B.step(s,1.02);
  const plan=s.decisions.at(-1);
  assert.equal(plan.t,8);
  assert.equal(plan.plan,'split');
  assert.equal(u('B06').order,'advance');
  assert.equal(u('B05').order,'hold');
  assert.equal(s.events.filter(e=>e.type==='order'&&e.issuer==='B01'&&e.group==='horse').length,1);
  assert.ok(B.restart(s,s.id));
  assert.ok(s.adaptive);
  assert.deepEqual(s.decisions,[]);
  B.step(s,.02);
  assert.equal(s.decisions.length,1);
  assert.equal(s.decisions[0].battle,s.id);
  assert.equal(s.decisions[0].decision,1);
  assert.ok(s.decisions[0].memory.every(r=>r.observer==='B01'));
});

test('R04 · qərar həmişə yeni sərkərdədən gəlir',()=>{
  const s=B.create({scenario:'bend',adaptive:true});
  B.step(s,7.5);
  B.settle(s,0,{kills:['B01','B02']});
  B.step(s,1);
  assert.equal(s.commanders.B,'B03');
  assert.equal(s.decisions.at(-1).leader,'B03');
  assert.ok(s.events.some(e=>e.type==='order'&&e.issuer==='B03'));
  assert.ok(s.decisions.at(-1).memory.every(m=>!m.private || m.observer==='B03'));
});

test('R04 · taktiki gedişdə əmrlərin vaxtı nəticəni dəyişir',()=>{
  function simulate(advance) {
    const s=B.create({scenario:'open',adaptive:true});
    if (advance) {
      B.order(s,'advance','horse');
      B.order(s,'advance','foot');
    }
    B.step(s,10);
    if (advance) B.order(s,'advance','archer');
    B.step(s,50);
    return s;
  }
  const idle=simulate(false), rush=simulate(true);
  assert.equal(idle.result.winner,'B');
  assert.equal(rush.result.winner,'A');
  assert.ok(idle.decisions.length<=12&&rush.decisions.length<=12);
  assert.ok(rush.decisions.every(d=>d.memory.every(m=>m.observed<=m.sent&&m.sent<=m.received&&m.received<=d.t)));
});
