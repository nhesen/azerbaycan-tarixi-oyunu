'use strict';
// R06. Eyni ox eyni anda iki səthə çatdıqda uyğun blok bədəndən əvvəldir.
// R01a. 330-da başlamış nəzarət 360-da bitirsə, vaxtdan üstün tutulur.
const test=require('node:test');
const assert=require('node:assert/strict');
require('./battle.js');
const {create,settle,swap,step}=globalThis.Battle;

function run(offset,front,dt,reverse,successor=false){
  const s=create({bots:false});
  settle(s,330);
  const unit=id=>s.units.find(u=>u.id===id);
  const body=Object.assign(unit(successor?'A05':'A02'),{x:4.6,y:9,hp:30});
  const guard=Object.assign(unit(successor?'A02':'A05'),{x:5.4,y:9+offset});
  const shooter=Object.assign(unit('B05'),{x:5,y:19,dir:-Math.PI/2});
  assert.ok(Math.hypot(body.x-guard.x,body.y-guard.y)>body.r+guard.r);
  if(reverse)s.units.reverse();
  if(successor)settle(s,0,{kills:['A01']});
  else assert.ok(swap(s));
  assert.equal(s.selected,guard.id);
  settle(s,0);
  settle(s,29.5);
  assert.equal(s.zone.time,29.5);
  assert.deepEqual(s.units.filter(Battle.inZone).map(u=>u.id),[body.id]);
  settle(s,0,{release:shooter.id});
  assert.equal(shooter.ammo,7);
  assert.equal(s.arrows.length,1);
  // Cənuba 28 m/s. Hər iki mərkəz şaquli xəttdən 0,4 m uzaqdır.
  const r=body.r+.045;
  const first=359.5+(10-Math.max(0,offset)-Math.sqrt(r*r-.4*.4))/28;
  for(let i=0;i<Math.round(.5/dt);i++)step(s,dt,{aim:front?Math.PI/2:-Math.PI/2,block:true});
  assert.equal(guard.block,true);
  const contact=s.events.filter(e=>e.type==='hit'||e.type==='block');
  assert.equal(contact.length,1);
  assert.ok(Math.abs(contact[0].t-first)<1e-7);
  assert.equal(s.arrows.length,0);
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  assert.equal(s.t,360);
  return [contact[0].type,contact[0].id,body.hp,guard.hp,s.result.winner,s.result.reason];
}

const blocks=['block','A05',30,78,'A','control'];
const bodyFirst=['hit','A02',0,78,null,'time'];
const guardHit=['hit','A05',30,14,'A','control'];
for(const [label,offset,front,expected] of [
  ['bədən 5 sm öndə',-.05,true,bodyFirst],
  ['ön blok 5 sm öndə',.05,true,blocks],
  ['arxadan gələn ox bloklanmır',.05,false,guardHit],
  ['eyni anda ön blok meydanı qoruyur',0,true,blocks]
])test('R06 / R01a · '+label,()=>{
  const cases=[];
  for(const dt of [.02,.001])for(const reverse of [false,true])cases.push(run(offset,front,dt,reverse));
  for(const result of cases)assert.deepEqual(result,expected);
});

// Bütün bərabərliklərdə sadəcə böyük ID-ni seçən düzəlişi də tut.
test('R06 / R01a · ön bloku kiçik ID-li varis də saxlayır',()=>{
  for(const dt of [.02,.001])for(const reverse of [false,true])
    assert.deepEqual(run(0,true,dt,reverse,true),['block','A02',30,94,'A','control']);
});
