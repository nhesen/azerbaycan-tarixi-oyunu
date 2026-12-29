'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-7,actual+' ≠ '+expected);

function play({start,x,y,dy=0,layer=0},dt,mirror){
  const s=B.create({bots:false}), get=id=>s.units.find(u=>u.id===id);
  B.settle(s,330);
  const u=Object.assign(get('A05'),{x:mirror*start,y:9});
  Object.assign(get('B02'),{x:0,y:9});
  Object.assign(get('B06'),{x:mirror*x,y,layer});
  assert.ok(B.swap(s));
  B.settle(s,0,{kills:['B06']});
  B.settle(s,29.98);
  assert.equal(s.zone.time,29.98);assert.equal(s.zone.side,'B');
  assert.equal(s.horses.length,1);
  const [h]=s.horses;
  const gap=()=>Math.hypot(h.x-u.x,h.y-u.y);
  assert.ok(gap()>u.r+.75);
  for(let i=0;i<Math.round(.02/dt);i++){
    const a={x:u.x,y:u.y};
    B.step(s,dt,{dx:-mirror,dy});
    assert.ok(Math.hypot(a.x-u.x,a.y-u.y)<=3.45*dt+1e-8);
    if(!layer)assert.ok(gap()>=u.r+.75-1e-8);
  }
  assert.equal(s.t,360);
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  const touch=s.events.find(e=>e.type==='zone'&&e.contested);
  if(touch)near(touch.t,359.98+(start-5)*Math.hypot(1,dy)/3.45);
  return [s.result.winner,s.result.reason,!!touch,B.inZone(u)];
}

const slant={start:5.02,x:3.86,y:8.9,dy:1};
const chord={start:5.04,x:5.012,y:7.8601};
for(const [title,spec,enters] of [
  ['maili hərəkət meydanı ata çatmamış keçir',slant,true],
  ['maili hərəkət əvvəl ata çatır',{...slant,x:3.88},false],
  ['hər iki ucu açıq xətt atın daxilindən keçir',chord,false],
  ['dəqiq toxunan xətt sərbəstdir',{...chord,y:7.86},true],
  ['0,1 mm kənar xətt sərbəstdir',{...chord,y:7.8599},true],
  ['yuxarı qatdakı at hərəkəti saxlamır',{...chord,layer:1},true]
])test('R01a · mövcud boş at · '+title,()=>{
  const expected=enters?[null,'time',true,true]:['B','control',false,false];
  for(const mirror of [1,-1]){
    const rows=[.02,.005,.001].map(dt=>play(spec,dt,mirror));
    assert.deepEqual(rows,[expected,expected,expected]);
  }
});
