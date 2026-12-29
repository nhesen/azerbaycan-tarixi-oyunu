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

// Construct a path whose free walk crosses the court at 10 ms. The horse
// centre follows from the chosen contact normal, independently of walkLimit.
// Run the full lattice with node game-horse-sweep.test.js --dense.
const dense=process.argv.includes('--dense');
const directions=dense?[-69,-45,-25,0,25,45,69]:[-45,45];
const incidence=dense?[-89.5,-80,-60,-30,0,30,60,80,89.5]:[-89.5,0,89.5];
const times=dense?[2,5,9,10,11,15,18]:[9,10,11];
test('R01a · həndəsədən hesablanmış ilk təmas vaxtı və ayaq izi üst-üstə düşür',()=>{
  for(const mounted of [false,true])for(const mirror of [-1,1])
  for(const angle of directions)for(const normal of incidence)for(const ms of times){
    const dir=angle*Math.PI/180, contact=(angle+normal)*Math.PI/180;
    const dx=-mirror*Math.cos(dir),dy=Math.sin(dir);
    const speed=mounted?5.9:3.45, radius=mounted?1.36:1.14;
    const start={x:5*mirror-.01*speed*dx,y:9-.01*speed*dy};
    const end={x:start.x+speed*dx*ms/1000,y:start.y+speed*dy*ms/1000};
    const horse={x:end.x-mirror*radius*Math.cos(contact),y:end.y+radius*Math.sin(contact)};
    for(const dt of [.02,.005,.001]){
      const s=B.create({bots:false}),unit=id=>s.units.find(u=>u.id===id);
      B.settle(s,330);
      const u=Object.assign(unit(mounted?'A01':'A05'),start);
      Object.assign(unit('B02'),{x:0,y:9});
      Object.assign(unit('B06'),horse);
      if(!mounted)assert.ok(B.swap(s));
      B.settle(s,0,{kills:['B06']});B.settle(s,29.98);
      for(let i=0;i<Math.round(.02/dt);i++)B.step(s,dt,{dx,dy});
      const label=JSON.stringify({mounted,mirror,angle,normal,ms,dt});
      assert.equal(s.t,360,label);
      assert.deepEqual(s.result,ms<10?{winner:'B',reason:'control'}:{winner:null,reason:'time'},label);
      assert.ok(Math.hypot(u.x-end.x,u.y-end.y)<1e-7,label);
      const entries=s.events.filter(e=>e.type==='zone'&&e.contested);
      assert.equal(entries.length,ms<10?0:1,label);
      if(entries.length)assert.ok(Math.abs(entries[0].t-359.99)<1e-7,label);
    }
  }
});
