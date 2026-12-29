'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const unit=(s,id)=>s.units.find(u=>u.id===id);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
const rates=[.02,.013,.005,.001];
function walk(s,dt,input,time=.02){
  for(let left=time;left>1e-8;left-=dt)B.step(s,Math.min(dt,left),input);
}

function north(){
  const s=B.create({bots:false});
  const u=Object.assign(unit(s,'A01'),{x:4,y:1.72});
  return {s,u};
}

test('R06 · D2 boyunca uçan ox divara çatmış süvariyə dəyir',()=>{
  for(const dt of rates){
    const {s,u}=north();
    Object.assign(unit(s,'B05'),{x:0,y:1.058,dir:0});
    B.settle(s,0,{release:'B05'});
    walk(s,dt,{dy:-1},.18);
    assert.equal(u.hp,76);
    const hit=s.events.find(e=>e.type==='hit' && e.id===u.id);
    near(hit.t,(4-Math.sqrt((u.r+.045)**2-(1+u.r-1.058)**2))/28);
  }
});

test('R06 · D2 qarşısında yarımçıq addım qılınc məsafəsini artırmır',()=>{
  for(const dt of rates)for(const offset of [.01,-.01]){
    const {s,u}=north(),v=unit(s,'B02');
    Object.assign(v,{x:4,y:1+u.r+2.22+v.r+.19+offset});
    walk(s,dt,{dy:-1});
    B.step(s,.02,{aim:Math.PI/2,attack:true});
    assert.equal(v.hp,offset>0?94:55);
  }
});

test('R06 · ox dayanma anından əvvəl və sonra doğru vaxtda dəyir',()=>{
  for(const dt of rates)for(const delay of [.008,.11/5.9,.0195]){
    const {s,u}=north();
    const y=Math.max(1+u.r,u.y-5.9*delay);
    s.arrows.push({id:++s.serial,owner:'B05',x:u.x,y:y+u.r+.045+28*delay,
      vx:0,vy:-28,damage:39,life:1,layer:0});
    walk(s,dt,{dy:-1});
    near(s.events.find(e=>e.type==='hit' && e.id===u.id).t,delay);
    near(u.y,1+u.r);
    assert.equal(u.hp,101);
  }
});

test('Q1 · süvari boş atın yanından yalnız qanuni boşluqda keçir',()=>{
  for(const dt of rates)for(const side of [-1,1])for(const at of [.5,.56,.7]){
    const s=B.create({bots:false}),u=Object.assign(unit(s,'A01'),{x:side*.9,y:-.97});
    Object.assign(unit(s,'B06'),{x:-side*at,y:.7});
    B.settle(s,0,{kills:['B06']});
    walk(s,dt,{dx:side});walk(s,dt,{dy:1},.6);
    if(at>.53)near(u.y,2.57);
    else assert.ok(u.y<.7);
    near(side*u.x,1.6-u.r);
    const h=s.horses[0];
    assert.ok(Math.hypot(h.x-u.x,h.y-u.y)>=u.r+.91-1e-8);
  }
});

test('Q1 · divardan əvvəlki boş at yolu daha tez saxlayır',()=>{
  for(const dt of rates){
    const s=B.create({bots:false}),u=Object.assign(unit(s,'A01'),{x:.9,y:0});
    Object.assign(unit(s,'B06'),{x:.98,y:Math.sqrt((u.r+.75)**2-.02**2)});
    B.settle(s,0,{kills:['B06']});
    walk(s,dt,{dx:1});
    near(u.x,.96);near(u.y,0);
  }
});

test('D1, D2, D3 · divara dirənmək nə batma, nə də ilişmə yaradır',()=>{
  for(const dt of rates)for(const foot of [false,true]){
    for(const [x,y,sign] of [[-4,1,-1],[4,-1,1],[-2,-5,-1],[-2,-6,1]]){
      const s=B.create({bots:false});
      if(foot)assert.ok(B.swap(s));
      const u=unit(s,s.selected),speed=foot?3.45:5.9;
      const limit=y-sign*u.r;
      Object.assign(u,{x,y:limit-sign*.04});
      walk(s,dt,{dy:sign},.2);
      near(u.y,limit);assert.ok((limit-u.y)*sign>0);
      walk(s,dt,{dx:1},.08);
      near(u.x,x+.08*speed);near(u.y,limit);
      walk(s,dt,{dy:-sign},.02);
      near(u.y,limit-sign*.02*speed);
    }
  }
});
