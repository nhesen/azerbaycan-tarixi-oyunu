'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
require('./battle.js');
const B=globalThis.Battle;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
const unit=(s,id)=>s.units.find(u=>u.id===id);
const rates=[.02,.013,.005,.001];
const edges=[['x',-8],['x',20],['y',-26],['y',30]];

function start([axis,edge],foot=false){
  const s=B.create({bots:false});
  if(foot)assert.ok(B.swap(s));
  const u=unit(s,s.selected),sign=Math.sign(edge),limit=edge-sign*u.r;
  const side=axis==='x'?'y':'x',line=axis==='x'?9:10;
  Object.assign(u,{[axis]:limit-sign*(foot ? .06 : .11),[side]:line});
  return {s,u,axis,side,line,sign,limit};
}
function walk(s,dt,axis,sign,total=.02){
  for(let t=total;t>1e-8;t-=dt)B.step(s,Math.min(dt,t),{['d'+axis]:sign});
}

test('R06 · xəritənin dörd kənarında paralel uçan ox, açıq yol və təmas',()=>{
  for(const edge of edges)for(const dt of rates)for(const gap of [.69,.61]){
    const {s,u,axis,side,line,limit,sign}=start(edge);
    Object.assign(unit(s,'B05'),{[axis]:limit-sign*gap,[side]:line-4,dir:axis==='x'?Math.PI/2:0});
    B.settle(s,0,{release:'B05'});
    assert.equal(s.arrows.length,1);
    walk(s,dt,axis,sign);B.step(s,.14);
    assert.equal(u.hp,gap>.655?140:76);
    const hits=s.events.filter(e=>e.type==='hit' && e.id===u.id);
    assert.equal(hits.length,gap>.655?0:1);
    if(hits.length)near(hits[0].t,(4-Math.sqrt((u.r+.045)**2-gap**2))/28);
  }
});

test('R06 · xəritənin dörd kənarı qılıncın çatdığı məsafəni artırmır',()=>{
  for(const edge of edges)for(const dt of rates)for(const gap of [2.85,2.79]){
    const {s,axis,side,line,sign,limit}=start(edge);
    const v=Object.assign(unit(s,'B02'),{[axis]:limit-sign*gap,[side]:line});
    walk(s,dt,axis,sign);
    B.step(s,.02,{attack:true,aim:axis==='x'?(sign>0?Math.PI:0):-sign*Math.PI/2});
    assert.equal(v.hp,gap>2.8?94:55);
  }
});

test('R06 · kənara çatmazdan əvvəl və sonra oxun dəqiq vaxtı',()=>{
  for(const dt of rates)for(const delay of [.008,.11/5.9,.0195]){
    const {s,u,limit}=start(['x',20]);
    const x=Math.min(limit,u.x+5.9*delay);
    s.arrows.push({id:++s.serial,owner:'B05',x:x-u.r-.045-28*delay,y:u.y,
      vx:28,vy:0,damage:39,life:1,layer:0});
    walk(s,dt,'x',1);
    near(s.events.find(e=>e.type==='hit' && e.id===u.id).t,delay);
    assert.equal(u.hp,101);
  }
});

test('Kənara dirənən piyada və süvari çölə çıxmadan yana və geri gedə bilir',()=>{
  for(const edge of edges)for(const foot of [false,true])for(const dt of rates){
    const {s,u,axis,side,line,sign,limit}=start(edge,foot);
    const speed=foot?3.45:5.9;
    walk(s,dt,axis,sign,.12);
    near(u[axis],limit);assert.ok(sign*(u[axis]-limit)<=0);
    walk(s,dt,side,1);
    near(u[side],line+speed*.02);near(u[axis],limit);
    walk(s,dt,axis,-sign);
    near(u[axis],limit-sign*speed*.02);
  }
});

test('Kənar xəttindən əvvəlki sahibsiz at yolu birinci kəsir',()=>{
  for(const dt of rates){
    const {s,u,limit}=start(['x',20]);
    Object.assign(unit(s,'B06'),{x:limit-.01,y:u.y+Math.sqrt((u.r+.75)**2-.02**2)});
    B.settle(s,0,{kills:['B06']});
    walk(s,dt,'x',1);
    near(u.x,limit-.03);
  }
});
