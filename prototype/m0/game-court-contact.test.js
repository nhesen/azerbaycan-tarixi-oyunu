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

function duel(reverse){
  const g=approach(reverse);
  const {s}=g;
  assert.equal(s.selected,'A05');
  for(let i=0;i<90;i++)B.step(s,.02,{attack:i<10 || (i>=54 && i<64)});
  assert.equal(get(s,'B05').hp,0);
  assert.equal(get(s,'A05').hp,22);
  return g;
}
test('Geniş yol · iki atışdan sonra görünən son oxçu ilə döyüş davam edir',()=>{
  for(const reverse of [false,true]){
    const {s,u,v}=duel(reverse),a=get(s,'A05');
    assert.ok(s.zone.contested && B.visible(s,u,a) && B.inZone(a));
    const origin={x:u.x,y:u.y};
    let idle=0;
    for(let i=0;i<500 && !s.result;i++){
      const [x,y,w,z]=[u.x,u.y,v.x,v.y];
      B.step(s,.02);
      idle=Math.hypot(u.x-x,u.y-y,v.x-w,v.y-z)<1e-8?idle+1:0;
      assert.ok(idle<=150,'Hər iki döyüşçü üç saniyədən çox hərəkətsiz qaldı');
    }
    assert.ok(dist(origin,u)>1);
    assert.ok(a.hp<22);
  }
});

test('Geniş yol · gözləmə bitəndə başqa qata və meydandan çıxan rəqibə yönəlmir',()=>{
  // Each commander reaches the blockage at a slightly different time.
  // Repeat the last waiting step with only the target's eligibility changed.
  const first=duel(),start={x:first.u.x,y:first.u.y};
  let steps=0;
  while(steps<151 && dist(first.u,start)<1e-8){B.step(first.s,.02);steps++;}
  assert.ok(steps>1 && steps<=150);
  for(const option of ['layer','outside','visible']){
    const {s,u}=duel();
    const a=get(s,'A05');
    for(let i=1;i<steps;i++)B.step(s,.02);
    const position=[u.x,u.y];
    if(option==='layer')a.layer=1;
    if(option==='outside')a.y=4.9;
    B.step(s,.02);
    if(option==='visible')assert.notDeepEqual([u.x,u.y],position);
    else assert.deepEqual([u.x,u.y],position);
  }
});

function chase(right,up,reverse=false){
  const {s,u,v}=duel(reverse),a=get(s,'A05');
  B.step(s,.18);
  assert.equal(s.t,19);
  const previous=new Map();
  let turns=0;
  for(let i=0;i<350 && !s.result;i++){
    const before=[u,v].map(b=>({x:b.x,y:b.y}));
    B.step(s,.02,i<right?{dx:1}:i<right+up?{dy:1}:{});
    [u,v].forEach((b,j)=>{
      const dx=b.x-before[j].x,dy=b.y-before[j].y,p=previous.get(b);
      if(p && dx*p.dx+dy*p.dy< -1e-9)turns++;
      previous.set(b,{dx,dy});
      for(const h of s.horses)assert.ok(dist(b,h)+1e-8>=b.r+.75);
    });
  }
  assert.ok(turns<10,'D '+right+' W '+up+' · '+turns+' dönüş');
  assert.ok(a.hp<22);
  return s.result;
}

test('Geniş yol · sağa hərəkət edən oxçunun dalınca boş atların yanından keçilir',()=>{
  for(const reverse of [false,true])for(const length of [25,30,60,90,110])
    chase(length,0,reverse);
});

test('Geniş yol · oxçu sağa, sonra irəli gedəndə ayrılan döyüşçülər geri dönüb ilişmir',()=>{
  for(const [right,up] of [[10,20],[45,10],[45,15],[55,15],[60,15],[60,20],[25,30]])
    assert.deepEqual(chase(right,up),{winner:'B',reason:'loss'});
});

test('Geniş yol · 6 m sərhədindən keçən hədəf yalnız göründükcə izlənir',()=>{
  const samples=[0,1].map(layer=>{
    const {s,v}=duel(),a=get(s,'A05');
    // Put the archer just within pursuit range. One normal step takes
    // it outside this range. Only the layer changes between the two replays.
    a.x=3.5;
    a.y=v.y-Math.sqrt(5.99**2-(v.x-a.x)**2);
    const start={x:v.x,y:v.y};
    B.step(s,.02,{dy:-1});
    assert.ok(dist(v,a)>6 && B.inZone(a));
    const moving=dist(start,v)>1e-8,dir=v.dir,angle=Math.atan2(a.y-v.y,a.x-v.x);
    a.layer=layer;
    assert.equal(B.visible(s,v,a),layer===0);
    B.step(s,.02,{dy:-1});
    // A clear route keeps the fighter moving. If pinned between horses
    // the fighter can still turn toward the observed archer.
    if(!moving)assert.ok(Math.abs(v.dir-(layer?dir:angle))<1e-8);
    else if(!layer)assert.ok(dist(start,v)>.13);
    return [v.x,v.y,v.dir];
  });
  assert.notDeepEqual(...samples);
});

test('Geniş yol · gözləmə zamanı idarə, blok və atış sərbəstdir',()=>{
  const {s,u}=duel(),a=get(s,'A05');
  B.step(s,.48);
  const x=a.x,ammo=a.ammo;
  B.step(s,.02,{dx:1});assert.ok(Math.abs(a.x-x-.069)<1e-8);
  B.step(s,.02,{attack:true});assert.equal(a.draw,.02);
  B.step(s,.02,{block:true});assert.ok(a.block && !a.draw);
  assert.equal(a.ammo,ammo);
  B.step(s,.2,{attack:true});B.step(s,.02);
  assert.equal(a.ammo,ammo-1);
  assert.ok(s.arrows.some(p=>p.owner===a.id));
  B.step(s,.22,{dy:-1});
  assert.ok(!B.inZone(a) && B.visible(s,u,a));
});
