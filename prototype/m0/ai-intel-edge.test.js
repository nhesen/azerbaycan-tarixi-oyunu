'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
require('./commander.js');
const C=globalThis.Commander;
const roster=['B01','B02','B04','B05'];
const entry={battle:1,leader:'B01',roster,hasBow:true,t:10,zone:{side:'A',time:1}};
const sight={battle:1,kind:'sight',observer:'B02',event:'A02',id:'G1',
  x:1,y:8,observed:8,sent:8,received:10};
const other={...sight,event:'A03',id:'G3',x:-1,observer:'B04'};
function decide(...reports) {
  const c=C.create();
  for (const report of reports) c.submit(report);
  return c.decide(entry);
}

test('R04 · eyni şahidin eyni anda zidd yer göstərən surətləri sıraya və nömrəyə görə üstünlük qazanmır',()=>{
  const expected=decide(other);
  for(const [idA,idB] of [['G1','G2'],['G2','G1']]) {
    const a={...sight,id:idA,via:['B04']};
    const b={...sight,id:idB,x:14,via:['B05']};
    for (const messages of [[a,b],[b,a]]) {
      const d=decide(other,...messages);
      assert.deepEqual(d.memory,expected.memory);
      assert.deepEqual(d.orders,expected.orders);
      assert.equal(d.stagger,null);
    }
  }
});

test('R04 · azı bir etibarlı şahid varsa digər şahidin zidd surətləri onu silmir',()=>{
  const witness={...sight,id:'G4',observer:'B04'};
  const d=decide(sight,{...sight,id:'G2',x:14},witness,other);
  assert.deepEqual(d.memory,decide(other,witness).memory);
  assert.deepEqual(d.stagger,['G4','G3']);
});

test('R02 · itkidən əvvəl yola çıxmış xəbər qalır, artıq itirilmiş şahidin sonrakı xəbəri rədd edilir',()=>{
  for (const queued of [false,true]) {
    const c=C.create();
    const old={...sight,observer:'B03',observed:6,sent:6,received:10};
    const fake={...other,observer:'B03'};
    const alive=[...roster,'B03'];
    c.decide({...entry,t:5,roster:alive});
    c.submit(old);
    if(queued) c.submit(fake);
    c.decide({...entry,t:7});
    if(!queued) c.submit(fake);
    const d=c.decide(entry);
    assert.deepEqual(d.memory.map(r=>r.id),['G1']);
    assert.equal(d.stagger,null);
  }
});

test('R02 · ölümdən sonra saxta ikinci şahid piyadaları saxlaya bilmir',()=>{
  const c=C.create();
  c.decide({...entry,t:5,roster:[...roster,'B03']});
  c.decide({...entry,t:7});
  c.submit(sight);
  c.submit({...other,observer:'B03'});
  const d=c.decide(entry);
  assert.equal(d.stagger,null);
  assert.ok(d.orders.every(o=>o.cmd==='advance'));
});

test('R04 · iki xəbərçi bir hədəfi iki təmas etmir, həqiqi ikinci hədəf isə mərhələni açır',()=>{
  const a={...sight,via:['B04']};
  for(const b of [{...sight,via:['B05']},{...sight,id:'G2',via:['B05']},
                  {...sight,id:'G2',observer:'B04',via:['B05']}]) {
    const d=decide(a,b);
    assert.equal(d.memory.length,1);
    assert.equal(d.stagger,null);
    assert.ok(d.orders.every(o=>o.cmd==='advance'));
  }
  assert.deepEqual(decide(a,other).stagger,['G1','G3']);
});

test('R04 · zidd müşahidə yeni nömrə ilə qayıtmır, yeni vaxtın müşahidəsi keçərlidir',()=>{
  const c=C.create();
  for(const r of [sight,{...sight,id:'G2',x:14},{...sight,id:'G5',received:11}]) c.submit(r);
  assert.deepEqual(c.decide(entry).memory,[]);
  assert.deepEqual(c.decide({...entry,t:11}).memory,[]);
  c.submit({...sight,id:'G6',observed:10,sent:10,received:12});
  assert.equal(c.decide({...entry,t:12}).memory[0].id,'G6');
});

test('R04 · zidd seriya eyni anda çatmış başqa nömrələri də bağlayır, əvvəlki xəbərə toxunmur',()=>{
  for(const received of [9,10,11]) {
    const relay=C.create();
    for(const m of [sight,{...sight,x:14},{...sight,id:'A0',received},other]) relay.submit(m);
    const d=relay.decide({...entry,t:11});
    assert.deepEqual(d.memory.map(r=>r.id),received===9?['A0','G3']:['G3']);
  }
});

test('R04 · zidd səs ikinci xəbərçinin nömrəsi ilə geri gəlmir',()=>{
  const c=C.create(), sound={...sight,kind:'sound',sector:'east'};
  for(const m of [sound,{...sound,sector:'west'},{...sound,id:'Z2',received:11}]) c.submit(m);
  assert.deepEqual(c.decide(entry).memory,[]);
  assert.deepEqual(c.decide({...entry,t:11}).memory,[]);
});
