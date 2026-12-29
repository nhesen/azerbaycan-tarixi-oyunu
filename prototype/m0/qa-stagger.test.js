// Qəbul meyarı: əmrdə müşahidənin dəqiq andakı meydan statusu qorunur.
// 0,001 m və 0,001 s təqribi yaddaş sərhədini PM qəbul edərsə hədləri yenilə.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;

function firstOrder(x,y,time=1) {
  const s=B.create({scenario:'bend',adaptive:true});
  const get=id=>s.units.find(u=>u.id===id);
  B.settle(s,8-time,{kills:['B06','B04']});
  Object.assign(get('A01'),{x:0,y:9});
  Object.assign(get('A02'),{x,y});
  B.settle(s,0);B.settle(s,time);
  assert.equal(s.zone.side,'A');
  assert.equal(s.zone.time,time);
  assert.equal(s.t,8);
  const occupants=s.units.filter(u=>u.side==='A' && B.inZone(u));
  assert.ok(B.visible(s,get('B01'),get('A01')) && B.visible(s,get('B01'),get('A02')));
  B.step(s,.02);
  const record=s.decisions.at(-1);
  assert.equal(record.plan,'commit');
  const shouldHold=occupants.length===2 && time<4;
  assert.deepEqual([!!record.stagger, get('B02').order, get('B03').order, get('B05').order],
      [shouldHold,shouldHold?'hold':'advance',shouldHold?'hold':'advance','advance']);
}
test('Mərhələ · sərhəd nöqtəsi daxildir, 0,6 mm kənar daxil deyil',()=>{
  firstOrder(5,8);firstOrder(5.0006,8);
});
test('Mərhələ · 0,4 mm kənar hədəf meydanı tutmur',()=>{
  for(const [x,y] of [[5.0004,8],[-5.0004,8],[3,4.9996],[3,13.0004]])firstOrder(x,y);
});
test('Mərhələ · 4 saniyəyə çatma və 0,6 ms öncəki qərarlar ayrıdır',()=>{
  firstOrder(3,10,4);firstOrder(3,10,3.9994);
});
test('Mərhələ · 4 saniyəyə 0,4 ms qalanda meydanın vaxtı hələ bitməyib',()=>{
  firstOrder(3,10,3.9996);
});
