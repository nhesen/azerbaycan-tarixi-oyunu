'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;
const get=(s,id)=>s.units.find(u=>u.id===id);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

// Actual key presses until the three allies reach the two loose horses.
function approach(reverse=false,delay=0){
  const s=B.create({scenario:'bend',adaptive:true,bendVariant:'reserve'});
  if(reverse)s.units.reverse();
  let reentry;
  for(let i=0;i<796;i++){
    if(i===17)assert.ok(B.order(s,'advance','horse'));
    if(i===312)assert.ok(B.order(s,'advance','foot'));
    const t=i-delay,right=(t>=214 && t<272) || t===337 || t===354;
    const rider=get(s,'B01'),outside=!B.inZone(rider);
    B.step(s,.02,right?{dx:1}:t>=272 && t<406?{dy:1}:{});
    if(outside && B.inZone(rider))reentry=s.t;
  }
  const u=get(s,'B01'),v=get(s,'B06');
  assert.equal(s.t,15.92);
  if(delay)return {s,u,v,reentry};
  assert.equal(s.selected,'A02');
  assert.ok(!B.inZone(u) && B.inZone(v) && B.inZone(get(s,'B04')));
  assert.ok(dist(u,v)<u.r+v.r+.07);
  assert.equal(s.horses.length,2);
  return {s,u,v};
}

test('Dar döngə · iki süvari bir-birini itələyib girişdə titrəmir',()=>{
  for(const reverse of [false,true]){
    const {s,u,v}=approach(reverse);
    const stats=[u,v].map(b=>({start:{x:b.x,y:b.y},turns:0,yaw:0,walk:0,inside:0,spread:0}));
    for(let i=796;i<946;i++){
      if(i===868)assert.ok(B.order(s,'advance','archer'));
      const prev=[u,v].map(b=>({x:b.x,y:b.y,dir:b.dir}));
      B.step(s,.02);
      assert.ok(!s.result && u.hp && v.hp);
      [u,v].forEach((b,j)=>{
        const m=stats[j],dx=b.x-prev[j].x,dy=b.y-prev[j].y;
        if(B.inZone(b))m.inside++;
        if(m.dx*dx+m.dy*dy< -1e-9)m.turns++;
        if(Math.cos(b.dir-prev[j].dir)<0)m.yaw++;
        m.dx=dx;m.dy=dy;
        m.walk+=Math.hypot(dx,dy);
        m.spread=Math.max(m.spread,dist(m.start,b));
        for(const h of s.horses)assert.ok(dist(b,h)+1e-8>=b.r+.75);
      });
    }
    assert.equal(s.t,18.92);
    assert.equal(s.selected,'A05');
    assert.deepEqual(stats.map(m=>m.inside),[127,149]);
    assert.ok(stats[0].spread>2 && stats[1].spread>.8);
    for(const m of stats)assert.ok(m.turns<=3 && m.yaw<=3 && m.walk<4);
    B.step(s,30);
    assert.deepEqual(s.result,{winner:'B',reason:'control'});
    assert.equal(s.t,47.9568834699);
  }
});

test('Dar döngə · başqa qat, açıq keçid və yaxın rəqib hərəkəti dəyişir',()=>{
  for(const mode of ['away','layer','oneHorse','threat','hidden']){
    const {s,u,v}=approach(),x=u.x,y=u.y;
    if(mode==='away')v.x+=4;
    else if(mode==='layer')v.layer=1;
    else if(mode==='oneHorse')s.horses[1].layer=1;
    else Object.assign(get(s,'A02'),{x:x+1.8,y,layer:mode==='hidden'?1:0});
    B.step(s,.02);
    if(mode==='threat')assert.ok(u.attack>0);
    else if(mode==='hidden')assert.ok(!u.attack && u.x>x && u.y>y);
    else assert.ok(u.y<y-.09);
  }
});

test('Dar döngə · 60 ms gec hərəkət edəndə yaxın döyüş və tutulmuş meydan qalır',()=>{
  const {s,u,v}=approach(false,3);
  assert.equal(s.selected,'A05');
  assert.equal(s.zone.side,'B');
  let moved=0;
  for(let i=0;i<150;i++){
    const start={x:u.x,y:u.y};
    B.step(s,.02);
    if(dist(u,start)>1e-8)moved++;
    assert.ok(B.inZone(u) && B.inZone(v));
  }
  assert.equal(moved,4);
  B.step(s,30);
  assert.deepEqual(s.result,{winner:'B',reason:'control'});
  assert.equal(s.t,45.731619791);
});

// The rider returns before 15.92 s. A stationary fighter who never
// reached the court cannot pass merely by avoiding a second push.
test('Dar döngə · süvari meydana qayıdandan sonra yenidən dostunu itələmir',()=>{
  for(const [delay,entry] of [[4,14.62],[5,15.74]]){
    const {s,u,v,reentry}=approach(false,delay);
    assert.equal(reentry,entry);
    assert.ok(B.inZone(u) && B.inZone(v));
    const last=new Map();
    for(let i=0;i<150;i++){
      const prev=[u,v].map(b=>({x:b.x,y:b.y}));
      B.step(s,.02);
      assert.ok(!s.result && B.inZone(u) && B.inZone(v));
      [u,v].forEach((b,j)=>{
        const dx=b.x-prev[j].x,dy=b.y-prev[j].y,p=last.get(b);
        if(p)assert.ok(dx*p.dx+dy*p.dy>= -1e-9);
        last.set(b,{dx,dy});
      });
    }
    assert.equal(s.selected,'A05');
  }
});
