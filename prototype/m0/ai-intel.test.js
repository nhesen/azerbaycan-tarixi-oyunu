'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('./battle.js');
require('./commander.js');
const B=globalThis.Battle, C=globalThis.Commander;
const roster=['B01','B02','B03','B04','B05','B06'];
const sight={battle:1,kind:'sight',observer:'B02',event:'E1',id:'G1',
  observed:5,sent:5,received:6,x:1,y:2};
function decide(c,t,alive=roster) {
  return c.decide({battle:1,t,roster:alive,leader:alive[0]});
}
function read(messages,t=7) {
  const c=C.create();
  for(const m of messages) c.submit(m);
  return decide(c,t);
}

test('R04 · eyni müşahidə nömrəsi başqa adla ikinci şahid olmur',()=>{
  const expected=read([sight]);
  const copy={...sight,observer:'B03',via:['B04'],received:7};
  assert.deepEqual(read([sight,copy]),expected);
  assert.deepEqual(read([copy,sight]),expected);
  const separate=read([sight,{...copy,id:'G2'}]);
  assert.equal(separate.memory[0].witnesses,2);
  assert.ok(separate.memory[0].confidence>expected.memory[0].confidence);
});

test('R04 · əvvəl çatmış yerə başqa nömrə ilə köhnə düzəliş edilmir',()=>{
  const copy={...sight,id:'A',x:14,received:7,via:['B03']};
  assert.deepEqual(read([copy,sight]),read([sight]));
  const fresh={...copy,observed:6,sent:6};
  assert.equal(read([fresh,sight]).memory[0].x,14);
});

test('R04 · eyni andakı ziddiyyətli surətlər giriş sırasına bağlı deyil',()=>{
  const other={...sight,x:14};
  assert.deepEqual(read([other,sight]),read([sight,other]));
});

test('R04 · yoldakı surət ilk xəbəri bloklamır və əvvəlcədən görünmür',()=>{
  const c=C.create();
  c.submit({...sight,x:14,received:8});
  c.submit(sight);
  assert.deepEqual(decide(c,6),read([sight],6));
  assert.equal(decide(c,8).memory[0].x,1);
});

test('R04 · vaxtı keçmiş xəbər eyni nömrə ilə yenidən təzələnmir',()=>{
  const c=C.create();
  c.submit(sight);
  assert.equal(decide(c,6).memory.length,1);
  assert.equal(decide(c,30.01).memory.length,0);
  c.submit({...sight,observed:31,sent:31,received:31});
  assert.deepEqual(decide(c,31).memory,[]);
  c.submit({...sight,id:'G2',observed:32,sent:32,received:32});
  assert.equal(decide(c,32).memory[0].id,'G2');
});

test('R04 · etibarsız koordinat və boş xəbərçi ünvanı rədd edilir',()=>{
  for (const bad of [{x:Number.MAX_VALUE},{y:-Number.MAX_VALUE},{via:Array(1)},{private:'false'}])
    assert.equal(C.create().submit({...sight,...bad}),false);
});

test('R02 · eyni anda iki varis şəxsi xəbəri miras almır, qərar təkrarlanmır',()=>{
  for (const side of ['A','B']) {
    const s=B.create({bots:false,scenario:'open'});
    const target=s.units.find(u=>u.side!==side);
    const leader=s.units.find(u=>u.id===side+'01');
    Object.assign(target,{x:leader.x,y:leader.y});
    const scan=C.connect(B,s,side);
    assert.ok(scan(s).memory.some(r=>r.private && r.observer===leader.id));
    for (const n of [1,2]) {
      B.settle(s,0,{kills:[side+'0'+n]});
      const d=scan(s);
      assert.ok(d);
      assert.equal(d.leader,side+'0'+(n+1));
      assert.ok(d.memory.every(r=>!r.private || r.observer===d.leader));
      assert.equal(scan(s),null);
    }
  }
});

test('R02 · sağ olan daha kiçik nömrənin səlahiyyəti oğurlanmır',()=>{
  const c=C.create();
  assert.equal(c.decide({battle:1,t:0,roster,leader:'B03'}),null);
  assert.equal(decide(c,0).decision,1);
});

test('R04 · bir döyüşün müşahidəçisi eyni nömrəli başqa oyuna qoşulmur',()=>{
  const a=B.create({bots:false}), b=B.create({bots:false});
  const scan=C.connect(B,a);
  assert.equal(scan(b),null);
  assert.equal(scan(a).decision,1);
});
