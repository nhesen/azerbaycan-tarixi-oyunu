'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
const get=(s,id)=>s.units.find(u=>u.id===id);
const rates=[.02,.013,.005,.001],speed=5.9/Math.SQRT2;
const edges=[['x',-8],['x',20],['y',-26],['y',30]];
function start([axis,edge]=edges[1],cross=1) {
  const s=B.create({bots:false}),u=get(s,'A01');
  const side=axis==='x'?'y':'x',line=axis==='x'?9:10;
  const sign=Math.sign(edge),limit=edge-sign*u.r;
  Object.assign(u,{[axis]:limit-sign*.065,[side]:line});
  return {u,s,side,limit,line,axis,sign,input:{['d'+axis]:sign,['d'+side]:cross}};
}
function walk({s,input},dt){
  for(let t=.02;t>1e-8;t-=dt)B.step(s,Math.min(dt,t),input);
}

test('R06 · çəp addımda sərhədə çatmaq paralel oxun təmasını düzgün saxlayır',()=>{
  for(const edge of edges)for(const dt of rates)for(const cross of [-1,1])for(const gap of [.69,.61]){
    const g=start(edge,cross),{s,u,axis,side,line,sign,limit}=g;
    Object.assign(get(s,'B05'),{[axis]:limit-sign*gap,[side]:line-4,dir:axis==='x'?Math.PI/2:0});
    B.settle(s,0,{release:'B05'});
    walk(g,dt);B.step(s,.14);
    assert.equal(u.hp,gap>.655?140:76);
    near(u[axis],limit);near(u[side],line+cross*.02*speed);
    const hits=s.events.filter(e=>e.type==='hit'&&e.id===u.id);
    assert.equal(hits.length,gap>.655?0:1);
    if(hits.length)near(hits[0].t,(4+cross*.02*speed-Math.sqrt((u.r+.045)**2-gap**2))/28);
  }
});

test('R06 · çəp addımda sərhədə çatmazdan əvvəl, həmin anda və sonra ox dəyir',()=>{
  for(const dt of rates)for(const delay of [.008,.065/speed,.018]){
    const g=start(),{u,s,limit}=g;
    const x=Math.min(limit,u.x+delay*speed);
    s.arrows.push({id:++s.serial,owner:'B05',x:x-u.r-.045-28*delay,
      y:u.y+delay*speed,vx:28,vy:0,damage:39,life:1,layer:0});
    walk(g,dt);
    near(s.events.find(e=>e.type==='hit' && e.id===u.id).t,delay);
    assert.equal(u.hp,101);
  }
});

test('Küncə iki ayrı vaxtda çatır və ilişmədən geri çıxır',()=>{
  for(const dt of rates)for(const first of ['x','y']){
    const g=start(),{s,u}=g;
    Object.assign(u,{x:19.39-(first==='x' ? .04 : .06),y:29.39-(first==='y' ? .04 : .06)});
    walk(g,dt);walk(g,dt);
    near(u.x,19.39);near(u.y,29.39);
    B.step(s,.02,{dx:-1,dy:-1});
    near(u.x,19.39-.02*speed);near(u.y,29.39-.02*speed);
  }
});

test('Çəp addımı kənardan əvvəl və sonra kəsən boş atı keçmir',()=>{
  for(const dt of rates)for(const gap of [.04,.075]){
    const g=start(),{s,u,limit}=g;
    const x=Math.min(limit,u.x+gap),y=u.y+gap;
    Object.assign(get(s,'B06'),{x,y:y+u.r+.75});
    B.settle(s,0,{kills:['B06']});
    walk(g,dt);near(u.x,x);near(u.y,y);
    assert.equal(s.horses.length,1);
  }
});

test('R06 · blokun başlanması və süvari itkisi çəp yolun qalan hissəsini silmir',()=>{
  for(const dt of rates)for(const gap of [.025,.052])for(const loss of [.003,.014]){
    const g=start(),{s,u,limit,input}=g;
    Object.assign(u,{x:limit-gap,attack:.01});
    Object.assign(input,{block:true,aim:0});
    const h=Object.assign(get(s,'B06'),{x:12,y:9,hp:1});
    s.arrows.push({id:++s.serial,owner:'A05',x:h.x-h.r-.045-28*loss,
      y:9,vx:28,vy:0,damage:39,life:1,layer:0});
    walk(g,dt);
    near(u.x,limit);near(u.y,9+speed*(.01+.01*.48));
    assert.ok(u.block);assert.equal(s.horses.length,1);
    near(s.events.find(e=>e.type==='loss' && e.id===h.id).t,loss);
  }
});
