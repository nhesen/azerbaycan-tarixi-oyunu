// R04. İdentifikator eyni və ya fərqli olanda zidd şahidlik əlavə surətlə bərpa olunmur.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');
const entry={battle:1,leader:'B01',roster:['B01','B02','B04','B05'],hasBow:true,t:10,zone:{side:'A',time:1}};
const sight={battle:1,kind:'sight',observer:'B02',event:'A02',id:'G1',
 x:1,y:8,observed:8,sent:8,received:10};
const independent={...sight,event:'A03',id:'G3',x:-1,observer:'B04'};
function collect(contacts) {
  const c=Commander.create();
  for(const r of [...contacts,independent])assert.ok(c.submit(r));
  function result(t){
    const d=c.decide({...entry,t});
    return [d.memory.map(r=>r.id),d.orders.map(o=>o.cmd),d.stagger];
  }
  return [result(10),result(11)];
}
const expected=collect([]);
test('R04 · ziddiyyətsiz iki ayrı hədəfdə mərhələ açılır',()=>{
  assert.deepEqual(collect([sight])[0],[['G1','G3'],['hold','hold','advance'],['G1','G3']]);
});
for(const other of ['G1','G2'])for(const received of [10,11]){
  test('R04 · G1/'+other+' ziddiyyəti və yeni G5 surəti '+received+' s',()=>{
    const conflict={...sight,id:other,x:14};
    const copy={...sight,id:'G5',received};
    for(const pair of [[sight,conflict],[conflict,sight]]){
      assert.deepEqual(collect(pair),expected);
      assert.deepEqual(collect([...pair,copy]),expected);
    }
  });
}
