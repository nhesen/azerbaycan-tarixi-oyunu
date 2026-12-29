'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const steps=[.02,.01,.005,.001];
const get=(s,id)=>s.units.find(u=>u.id===id);
const near=(a,b,label)=>assert.ok(Math.abs(a-b)<1e-8,label+' · '+a+' ≠ '+b);

// The local coordinates are distance into one face and distance out of
// the other face. A cut starts if the former becomes positive first.
function corner(wall,mounted,layer,horse,turn,bottom,left){
  const s=B.create({bots:false});
  if(!mounted)assert.ok(B.swap(s));
  if(horse)B.settle(s,0,{kills:['B06']});
  const u=get(s,s.selected);u.layer=layer;
  const [l,b,r,t]=B.sightWalls[wall];
  const cx=left?l-u.r:r+u.r,cy=bottom?b-u.r:t+u.r;
  const sx=left?1:-1,sy=bottom?-1:1;
  const put=(a,z)=>Object.assign(u,turn?{x:cx-sx*z,y:cy-sy*a}:{x:cx+sx*a,y:cy+sy*z});
  const point=()=>turn?[(cy-u.y)*sy,(cx-u.x)*sx]:[(u.x-cx)*sx,(u.y-cy)*sy];
  const input=turn?{dx:-sx,dy:-sy}:{dx:sx,dy:sy};
  return {s,u,put,point,input,speed:(mounted?5.9:3.45)/Math.SQRT2};
}

for(let w=0;w<3;w++)test('D'+(w+1)+' · iki qanuni nöqtə arasındakı yol divarın küncünü kəsmir',()=>{
  for(const dt of steps)for(const mounted of [false,true])for(const layer of [0,1])
  for(const horse of [false,true])for(const turn of [false,true])for(const bottom of [false,true])
  for(const left of w===0?[false]:[false,true]){
    const {s,put,point,input,speed}=corner(w,mounted,layer,horse,turn,bottom,left);
    const length=speed*dt;
    const label=JSON.stringify({w,dt,mounted,layer,horse,turn,bottom,left});
    // 23% to 67% of the desired step lies inside the expanded box.
    put(-.23*length,-.67*length);
    const [a,z]=point();
    assert.ok(a<0 && z<0 && a+length>0 && z+length>0,label);
    B.step(s,dt,input);
    const [endA,endZ]=point();
    near(endZ-z,length,label);
    assert.ok(endA<=1e-8 || -a/(endA-a)>=-z/(endZ-z)-1e-8,label);
    // Continuing to move around the corner must not lock the unit.
    B.step(s,dt,input);
    const [nextA,nextZ]=point();
    near(nextA-endA,length,label);near(nextZ-endZ,length,label);
  }
});

test('D1–D3 · maili sürüşmə, küncə tək toxunma və kənardan keçid sərbəstdir',()=>{
  for(let w=0;w<3;w++)for(const dt of steps)for(const mounted of [false,true])
  for(const turn of [false,true])for(const kind of ['slide','touch','free']){
    const {s,put,point,input,speed}=corner(w,mounted,0,false,turn,false,w===1);
    const length=speed*dt;
    put(kind==='slide'?-1e-6:-length*.37,kind==='slide'?-.5:-length*.37+(kind==='free'?1e-4:0));
    const [a,z]=point();
    B.step(s,dt,input);
    const [endA,endZ]=point();
    near(endA-a,kind==='slide'?0:length,kind);near(endZ-z,length,kind);
  }
});

test('D1 · küncdə yıxılan at divarın genişləndirilmiş daxilində qalmır',()=>{
  for(const dt of steps){
    const s=B.create({bots:false}),u=Object.assign(get(s,'A01'),{x:-.983,y:1.596,hp:39});
    const delay=.0025,dist=delay*5.9/Math.SQRT2;
    s.arrows.push({id:++s.serial,owner:'B05',x:u.x-dist-u.r-.045-28*delay,y:u.y+dist,
      vx:28,vy:0,damage:39,life:1,layer:0});
    for(let i=0;i<Math.round(.02/dt);i++)B.step(s,dt,{dx:-1,dy:1});
    const [h]=s.horses;
    assert.equal(h.id,'A01');assert.equal(s.horses.length,1);
    assert.ok(h.x>=-1.6+u.r-1e-8 || h.y>=1+u.r-1e-8,JSON.stringify({dt,h}));
  }
});

test('D1 · küncü kəsən yol iki son oxun hökmünü dəyişmir',()=>{
  for(const dt of steps)for(const reverse of [false,true]){
    const s=B.create({bots:false});assert.ok(B.swap(s));
    const u=Object.assign(get(s,'A05'),{x:-1.203,y:1.376,hp:39});
    const b=Object.assign(get(s,'B05'),{x:12,y:8,hp:39});
    B.settle(s,0,{kills:s.units.filter(v=>v!==u&&v!==b).map(v=>v.id)});
    // A straight cut hits A05 at 19.85 ms. Sliding delays contact until
    // after 20 ms, when the counter-shot has already ended the battle.
    const delay=.01985,dist=delay*3.45/Math.SQRT2;
    s.arrows.push({id:++s.serial,owner:'B05',x:u.x-dist-u.r-.045-28*delay,y:u.y+dist,
      vx:28,vy:0,damage:39,life:1,layer:0});
    s.arrows.push({id:++s.serial,owner:'A05',x:b.x-b.r-.045-28*.02,y:b.y,
      vx:28,vy:0,damage:39,life:1,layer:0});
    if(reverse){s.units.reverse();s.arrows.reverse();}
    for(let i=0;i<Math.round(.02/dt);i++)B.step(s,dt,{dx:-1,dy:1});
    assert.deepEqual(s.result,{winner:'A',reason:'loss'});
    assert.equal(s.t,.02);assert.equal(u.hp,39);assert.equal(b.hp,0);
    assert.equal(s.events.filter(e=>e.type==='result').length,1);
  }
});

test('D1 · iki döyüşçü ayrılarkən birləşmiş addım da küncü kəsmir',()=>{
  for(const dt of steps)for(const reverse of [false,true]){
    const s=B.create({bots:false});assert.ok(B.swap(s));
    const u=Object.assign(get(s,'A05'),{x:-1.2098,y:1.376});
    const offset=.7801/Math.SQRT2;
    const v=Object.assign(get(s,'A02'),{x:u.x+offset,y:u.y+offset});
    if(reverse)s.units.reverse();
    assert.ok(Math.hypot(u.x-v.x,u.y-v.y)>u.r+v.r);
    for(let i=0;i<Math.round(.08/dt);i++){
      const old={x:u.x,y:u.y};
      B.step(s,dt,{dx:-1,dy:1});
      assert.equal(B.wallHit(old,u,u.r-1e-8),Infinity);
    }
    assert.ok(u.y>1.5 && u.x<-1.28);
    assert.ok(Math.hypot(u.x-v.x,u.y-v.y)>=u.r+v.r-1e-7);
  }
});
