'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle,unit=(s,id)=>s.units.find(u=>u.id===id);
const rates=[.02,.013,.005,.001],speed=5.9/Math.SQRT2;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
const faces=B.sightWalls.flatMap((wall,w)=>[0,1,2,3]
  .filter(i=>w!==0 || i!==0).map(i=>({wall,i})));

function setup({wall,i},foot=false,reverse=false){
  const s=B.create({bots:false});
  if(foot)assert.ok(B.swap(s));
  const u=unit(s,s.selected);
  const axis=i%2?'y':'x',side=i%2?'x':'y',sign=i<2?1:-1;
  const j=(i+1)%2,line=(wall[j]+wall[j+2])/2;
  const dir=(line< -4?-1:1)*(reverse?-1:1);
  const limit=wall[i]-sign*u.r;
  Object.assign(u,{[axis]:limit-sign*(foot ? .035 : .065),[side]:line});
  return {s,u,axis,side,limit,line,sign,dir,input:{['d'+axis]:sign,['d'+side]:dir}};
}
function walk({s,input},dt){
  for(let left=.02;left>1e-8;left-=dt)B.step(s,Math.min(dt,left),input);
}

test('R06 · D1–D3-ün 11 üzündə divara paralel real ox və əks nümunə',()=>{
  assert.equal(faces.length,11);
  for(const face of faces)for(const dt of rates)for(const gap of [.69,.61]){
    const g=setup(face),{s,u,axis,side,limit,sign,line,dir}=g;
    const b=Object.assign(unit(s,'B05'),{[axis]:limit-sign*gap,[side]:line-dir*4,
      dir:axis==='x'?dir*Math.PI/2:dir>0?0:Math.PI});
    assert.equal(B.wallHit(b,b,b.r),Infinity);
    B.settle(s,0,{release:'B05'});assert.equal(s.arrows.length,1);
    walk(g,dt);B.step(s,.14);
    assert.equal(u.hp,gap>.655?140:76);
    const hits=s.events.filter(e=>e.type==='hit'&&e.id===u.id);
    assert.equal(hits.length,gap>.655?0:1);
    if(hits.length)near(hits[0].t,(4+.02*speed-Math.sqrt((u.r+.045)**2-gap**2))/28);
  }
});

test('D1–D3 · piyada və süvari hər iki tərəfə sürüşür, divara batmır',()=>{
  for(const face of faces)for(const dt of rates)for(const foot of [true,false])
  for(const reverse of [true,false]){
    const g=setup(face,foot,reverse),{u,axis,side,sign,dir,limit,line}=g;
    walk(g,dt);walk(g,dt);
    assert.ok(sign*(limit-u[axis])>0);
    near(u[axis],limit);
    near(u[side],line+dir*.04*(foot?3.45:5.9)/Math.SQRT2);
    g.input={['d'+axis]:-sign};
    walk(g,dt);near(u[axis],limit-sign*.02*(foot?3.45:5.9));
  }
});

const north={wall:B.sightWalls[1],i:3};
test('R06 · çəp addım qılınc məsafəsini uzatmır',()=>{
  for(const dt of rates)for(const gap of [2.85,2.79]){
    const g=setup(north),{s,limit,line}=g;
    const b=Object.assign(unit(s,'B02'),{x:line+.02*speed,y:limit+gap});
    walk(g,dt);B.step(s,.02,{attack:true,aim:Math.PI/2});
    assert.equal(b.hp,gap>2.8?94:55);
  }
});

test('R06 · sürüşmədən əvvəl, keçid anında və sonra uçan oxun vaxtı',()=>{
  for(const dt of rates)for(const delay of [.004,.065/speed,.018]){
    const g=setup(north),{u,s,limit}=g;
    const y=Math.max(limit,u.y-delay*speed);
    s.arrows.push({id:++s.serial,owner:'B05',x:u.x+delay*speed,
      y:y+u.r+.045+28*delay,vx:0,vy:-28,damage:39,life:1,layer:0});
    walk(g,dt);
    near(s.events.find(e=>e.type==='hit'&&e.id===u.id).t,delay);
    assert.equal(u.hp,101);
  }
});

test('D1–D3 · son nöqtə dəqiq divara düşəndə çəp addım itmir',()=>{
  const bad=[];
  for(const face of faces)for(const dt of rates)for(const foot of [true,false])
  for(const reverse of [true,false])for(const scale of [1,1-1e-12,1+1e-12]){
    const g=setup(face,foot,reverse),{s,u,input,axis,side,sign,dir,limit,line}=g;
    const step=(foot?3.45:5.9)*dt/Math.SQRT2;
    u[axis]=limit-sign*step*scale;
    B.step(s,dt,input);
    if (sign*(limit-u[axis])<=0 || Math.abs(limit-u[axis])>1e-8 ||
        Math.abs(u[side]-line-dir*step)>1e-8)
      bad.push({face,dt,foot,scale,miss:limit-u[axis]});
  }
  assert.equal(bad.length,0,JSON.stringify(bad.slice(0,3)));
});
