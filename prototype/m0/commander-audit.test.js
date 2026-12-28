'use strict';
// M0-v1 · R02 və R04 üçün müstəqil əks-sınaqlar.
const test = require('node:test');
const assert = require('node:assert/strict');
require('./commander.js');
require('./battle.js');
const C = globalThis.Commander;
const B = globalThis.Battle;
const unit = (s,id) => s.units.find(u => u.id === id);
const ids = side => [1,2,3,4,5,6].map(n => side+'0'+n);
const input = (side,t,roster=ids(side)) => ({battle:1,t,leader:roster[0],roster});

for (const side of ['A','B']) {
  test(`R02 · ${side} üçün iki varis, şəxsi yaddaş və yolda olan xəbər`, () => {
    const relay = C.create({side});
    const members = ids(side);
    const sample = {battle:1,kind:'sight',observer:members[0],event:'E',id:'a',
      x:14,y:2,observed:1,sent:1,received:1,private:true};
    assert.ok(relay.submit(sample));
    assert.ok(relay.submit({...sample,observer:members[1],id:'b',observed:2,sent:3,received:5,private:false}));
    const d0 = relay.decide(input(side,1));
    assert.equal(d0.memory[0].observer,members[0]);
    assert.equal(relay.decide({...input(side,2), roster:members.slice(2)}),null);
    const d1 = relay.decide(input(side,2,members.slice(2)));
    assert.deepEqual(d1.memory,[]);
    assert.equal(d1.decision,2);
    assert.deepEqual(d1.orders.map(o => o.id),members.slice(3));
    const d2 = relay.decide(input(side,5,members.slice(3)));
    assert.equal(d2.leader,members[3]);
    assert.deepEqual(d2.orders.map(o => o.id),members.slice(4));
    assert.equal(d2.memory.length,1);
    assert.deepEqual([d2.memory[0].observer,d2.memory[0].age,d2.memory[0].witnesses],[members[1],3,1]);
    const d3 = relay.decide(input(side,6,[members[4]]));
    assert.deepEqual(d3.orders,[]);
    assert.equal(d3.plan,null);
  });

  test(`D1/D2 · ${side} üçün gizli hədəf və açıq müşahidə arasında fərq`, () => {
    const other = side === 'A' ? 'B' : 'A';
    function trace(x, open=false) {
      const s = B.create({bots:false});
      const sign = side === 'A' ? 1 : -1;
      const observer = unit(s,side+'02');
      const target = unit(s,other+'06');
      for (const u of s.units) {
        u.x = u.n*2;
        u.y = u.side === side ? -23*sign : 24*sign;
      }
      Object.assign(unit(s,side+"01"),{x:-6,y:-25*sign});
      Object.assign(observer,{x:4,y:-3*sign});
      Object.assign(target,{x,y:(open?-3:3)*sign});
      assert.equal(B.visible(s,observer,target),open);
      const read = C.connect(B,s,side);
      const decisions = [];
      for (const t of [0,1,2]) {
        s.t=t;
        decisions.push(read(s));
        assert.equal(read(s),null);
      }
      return decisions;
    }
    const a=trace(3), b=trace(6), c=trace(8,true);
    assert.deepEqual(a,b);
    assert.deepEqual(a.slice(0,2),c.slice(0,2));
    assert.equal(a[2].memory.length,0);
    assert.equal(c[2].memory[0]?.observer,side+'02');
    assert.equal(c[2].memory[0]?.age,2);
  });
}

test('D11 · 0,28-də göndərilən xəbər 2,28-də çatır, bir qərar gecikmir', () => {
  for (const [end, expected] of [[2.279,false],[2.28,true]]) {
    const s = B.create({scenario:'open',bots:false});
    const read = C.connect(B,s);
    s.t=0.28;
    assert.deepEqual(read(s).memory,[]);
    s.t=end;
    assert.equal(read(s).memory.some(r => r.observer === 'B06' && r.age === 2),expected);
  }
});

test('R02 · yeni qəbul edilmiş əmri köhnə plan yenidən yazmır', () => {
  const s = B.create({scenario:'bend',adaptive:true});
  B.step(s,8.4);
  assert.equal(unit(s,'B06').order,'advance');
  const n = s.decisions.at(-1).decision;
  assert.ok(B.order(s,'hold','horse','B01'));
  B.step(s,0.02);
  assert.equal(s.decisions.at(-1).decision,n);
  assert.equal(unit(s,'B06').order,'hold');
});

test('R02 · varis ölən sərkərdənin əvvəlki planı ilə özbaşına hərəkət etmir', () => {
  const s = B.create({scenario:'open',adaptive:true});
  B.step(s,8.4);
  const archer = unit(s,'B05');
  const initial = [archer.x,archer.y];
  assert.equal(archer.order,'hold');
  B.settle(s,0,{kills:['B01','B02','B03','B04']});
  assert.equal(s.commanders.B,'B05');
  assert.equal(B.order(s,'hold','horse','B01'),false);
  B.step(s,.2);
  const active = s.decisions.at(-1);
  if (active.leader !== 'B05') assert.deepEqual([archer.x,archer.y],initial);
  B.step(s,.5);
  assert.equal(s.decisions.at(-1).leader,'B05');
  assert.ok(s.decisions.at(-1).orders.every(o=>o.id==='B06'));
});

test('R04 · boş ölçülər və natamam xəbər etibarlı giriş deyil', () => {
  assert.equal(C.choose({split:Array(4)}).plan,null);
  assert.equal(C.create().submit(null),false);
  assert.equal(C.create().decide({battle:1,t:0,leader:'B01'}),null);
});

test('R01 · fasilə, təkrar və son hökm xəbər növbəsini dondurur', () => {
  const s = B.create({scenario:'open',adaptive:true});
  B.step(s,1.4);
  s.paused = true;
  const first=structuredClone(s.decisions);
  B.step(s,3);
  assert.deepEqual(s.decisions,first);
  assert.ok(B.restart(s,1));
  assert.deepEqual(s.decisions,[]);
  B.step(s,1.4);
  assert.equal(s.decisions[0].battle,2);
  assert.equal(s.decisions[0].decision,1);
  assert.deepEqual(s.decisions.at(-1).memory,[]);
  B.settle(s,0,{kills:ids('B')});
  const count=s.decisions.length;
  B.step(s,5);
  assert.equal(s.decisions.length,count);
});
