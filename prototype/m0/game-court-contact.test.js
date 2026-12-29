'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=globalThis.Battle;
const get=(s,id)=>s.units.find(u=>u.id===id);
const dist=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y);

// Actual wide-road play. No repositioning, injected casualties or B orders.
function approach(reverse=false){
  const s=B.create({scenario:'bend',bendVariant:'road',adaptive:true});
  if(reverse)s.units.reverse();
  for(let i=0;i<851;i++){
    if(i===138)assert.ok(B.order(s,'advance','foot'));
    if(i===240)assert.ok(B.order(s,'advance','archer'));
    if(i===384)assert.ok(B.order(s,'advance','horse'));
    // D, W, then two single steps W and A.
    const input=i>=311 && i<360?{dx:1}:(i>=360 && i<478) || i===517?{dy:1}:i===541?{dx:-1}:{};
    B.step(s,.02,input);
  }
  assert.equal(s.t,17.02);
  return {s,u:get(s,'B01'),v:get(s,'B04')};
}

test('Geniş yol · iki atın qarşısında süvari ilə piyada bir-birini davamlı itələmir',()=>{
  for(const reverse of [false,true]){
    const {s,u,v}=approach(reverse);
    assert.ok(!B.inZone(u) && B.inZone(v));
    assert.ok(s.horses.filter(h=>dist(h,v)<2).length>=2);
    const stats=[u,v].map(()=>({turns:0,inside:0,walk:0}));
    let steps=0;
    for(;steps<150;steps++){
      const prev=[{x:u.x,y:u.y},{x:v.x,y:v.y}];
      B.step(s,.02);
      if(s.result)break; // A partial last step is never a full observation.
      assert.ok(u.hp && v.hp && !u.attack && !v.attack);
      assert.equal(s.decisions.at(-1).plan,'commit');
      [u,v].forEach((b,j)=>{
        const m=stats[j],dx=b.x-prev[j].x,dy=b.y-prev[j].y;
        if(B.inZone(b))m.inside++;
        m.walk+=Math.hypot(dx,dy);
        if(m.dx*dx+m.dy*dy< -1e-9)m.turns++;
        m.dx=dx;m.dy=dy;
        if(s.t>=18)assert.ok(dist(b,prev[j])<1e-8);
      });
    }
    // The original commander ends the battle at 19.7518 s. The integrated
    // one runs the whole 17.02–20.02 s window. Retain both actual traces.
    const [rider,foot]=stats;
    assert.ok(rider.walk>.4 && rider.walk<1 && foot.walk<1);
    assert.equal(foot.inside,steps);
    if(s.result){
      assert.equal(s.t,19.7518027332);
      assert.deepEqual(s.result,{winner:'B',reason:'loss'});
      assert.deepEqual([steps,rider.inside],[136,127]);
      assert.ok(rider.turns<=4 && foot.turns<=11);
    }else{
      assert.deepEqual([steps,rider.inside],[150,149]);
      assert.ok(rider.turns<=1 && foot.turns===0);
    }
  }
});

test('Geniş yol · yol açılanda dərhal yürüş, görünən təhlükəyə dərhal cavab',()=>{
  for(const mode of ['away','layer','enemy','hidden']){
    const {s,u,v}=approach();
    B.step(s,.98);
    assert.equal(s.t,18);
    assert.ok(Math.abs(dist(u,v)-u.r-v.r)<1e-8);
    const prev={x:u.x,y:u.y};
    if(mode==='away')v.x+=4;
    else if(mode==='layer')v.layer=1;
    else Object.assign(get(s,'A05'),{x:u.x-1.8,y:u.y,layer:mode==='hidden'?1:0});
    B.step(s,.02);
    if(mode==='enemy')assert.ok(u.attack>0);
    else if(mode==='hidden')assert.ok(!u.attack && dist(u,prev)<1e-8);
    else assert.ok(Math.abs(dist(u,prev)-.118)<1e-8);
  }
});
