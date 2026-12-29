'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./battle.js');
const B=globalThis.Battle;
const unit=(s,id)=>s.units.find(u=>u.id===id);
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' ≠ '+expected);

function duel(archer=false) {
  const s=B.create({bots:false});
  if(archer)assert.ok(B.swap(s));
  const u=unit(s,s.selected);
  Object.assign(u,{x:0,y:19,dir:0});
  for(const f of s.units)if(f.side==='B')Object.assign(f,{x:f.n*2,y:28});
  const ahead=Object.assign(unit(s,'B02'),{x:1.45,y:19});
  const behind=Object.assign(unit(s,'B03'),{x:-1.45,y:19});
  return {s,u,ahead,behind};
}

test('R06 · təmasdan sonra nişanı çevirmək qılıncın davam hərəkətini çevirmir',()=>{
  for(const archer of [false,true])for(const dt of [.02,.005]){
    const {s,u,ahead,behind}=duel(archer);u.ammo=0;
    B.step(s,.02,{attack:true,aim:0});
    assert.ok(u.attack>0);assert.ok(ahead.hp<ahead.maxHp);
    for(let i=0;i<Math.round(.20/dt);i++){
      B.step(s,dt,{aim:Math.PI,attack:true});
      near(u.dir,0);
    }
    assert.equal(behind.hp,behind.maxHp);
    assert.equal(s.events.filter(e=>e.type==='hit').length,1);
    B.step(s,.04,{aim:Math.PI});near(u.dir,Math.PI);
    B.step(s,.42,{aim:Math.PI,attack:true});
    assert.ok(behind.hp<behind.maxHp);
    assert.equal(s.events.filter(e=>e.type==='hit').length,2);
  }
});

test('R06 · zərbə zamanı hərəkət davam edir, keçid hücumu çevirmir',()=>{
  const {s,u}=duel();
  B.step(s,.02,{attack:true,aim:0});
  B.step(s,.08,{dy:1});near(u.dir,0);near(u.y,19+.08*5.9);
  assert.ok(B.swap(s));B.step(s,.08,{dx:-1});near(u.dir,0);
  assert.ok(B.swap(s));B.step(s,.12,{dy:1});near(u.dir,Math.PI/2);
  assert.equal(s.events.filter(e=>e.type==='hit').length,1);
});

test('R06 · buraxılışdan sonra ox və yayın istiqaməti uyğun qalır',()=>{
  const {s,u}=duel(true);
  B.step(s,.28,{attack:true,aim:Math.PI/2});
  assert.ok(B.acceptRelease(s,Math.PI/2));
  B.step(s,.02);assert.equal(s.arrows.length,1);
  const arrow=s.arrows[0];near(arrow.vx,0);assert.ok(arrow.vy>0);
  B.step(s,.16,{aim:Math.PI,dx:-1});near(u.dir,Math.PI/2);
  near(arrow.vx,0);assert.ok(arrow.vy>0);
  B.step(s,.08,{aim:Math.PI});near(u.dir,Math.PI);
  assert.equal(u.ammo,7);
});

test('R06 · hücumun son anında blok 20, 10, 5 və 1 ms addımlarda eyni vaxtda açılır',()=>{
  for(const bow of [false,true])for(const dt of [.02,.01,.005,.001]){
    const {s,u}=duel(bow);
    if(bow){B.step(s,.2,{attack:true,aim:Math.PI/2});assert.ok(B.acceptRelease(s,Math.PI/2));}
    B.step(s,.02,{attack:!bow,aim:Math.PI/2});
    const duration=bow?.22:.24;
    near(u.attack,duration);
    const count=Math.round(duration/dt);
    for(let i=1;i<count;i++){
      B.step(s,dt,{aim:Math.PI,block:true});
      assert.equal(u.block,false);
      assert.ok(u.attack>0);near(u.dir,Math.PI/2);
    }
    B.step(s,dt,{aim:Math.PI,block:true});
    assert.equal(u.attack,0);
    assert.equal(u.block,true);
    near(u.dir,Math.PI);
    assert.equal(s.events.filter(e=>e.type==='arrow').length,bow?1:0);
  }
});

function intercept(delay,dt,rear=false){
  const s=B.create({bots:false}),u=s.units[0];
  Object.assign(u,{x:0,y:8,dir:0});
  B.step(s,.02,{attack:true,aim:0});
  s.arrows.push({id:++s.serial,owner:'B05',x:u.r+.045+28*delay,y:u.y,vx:-28,vy:0,damage:39,life:1,layer:0});
  let left=.26;
  while(left>1e-9){
    const span=Math.min(dt,left);
    B.step(s,span,{block:true,aim:rear?Math.PI:0});
    left-=span;
  }
  const contacts=s.events.filter(e=>e.type==='block'||e.type==='hit');
  assert.equal(contacts.length,1);
  near(contacts[0].t,.02+delay);
  return [contacts[0].type,u.hp];
}

test('R06 · son addımın əvvəlində oxu hələ açılmamış sipər saxlaya bilmir',()=>{
  for(const dt of [.02,.013,.01,.005,.001])for(const delay of [.221,.23,.239,.24,.241]){
    assert.deepEqual(intercept(delay,dt),delay<.24?['hit',101]:['block',140],JSON.stringify({dt,delay}));
    assert.deepEqual(intercept(delay,dt,true),['hit',101]);
  }
});

test('R06 · müdafiə sürəti yalnız hücum bitəndən sonrakı yola aiddir',()=>{
  for(const dt of [.02,.013,.01,.005,.001]){
    const s=B.create({bots:false}),u=s.units[0],start=u.y;
    B.step(s,.02,{attack:true,aim:0});
    let left=.26;
    while(left>1e-9){
      const span=Math.min(left,dt);
      B.step(s,span,{block:true,dy:1});
      left-=span;
    }
    near(u.y-start,5.9*(.24+.02*.48));assert.ok(u.block);
  }
});

test('R01b/R06 · at yıxılanda təmas vaxtı saxlanır, son itkidən sonra ox işləmir',()=>{
  for(const final of [false,true])for(const reverse of [true,false])for(const dt of [.02,.005,.001]){
    const s=B.create({bots:false}),u=s.units[0],rider=unit(s,'B06');
    Object.assign(u,{x:0,y:8,dir:Math.PI,hp:final?39:140});
    Object.assign(rider,{x:12,y:8,hp:1});
    if(final)B.settle(s,0,{kills:s.units.filter(v=>v.side==='A' && v!==u).map(v=>v.id)});
    B.step(s,.02,{attack:true,aim:Math.PI});B.step(s,.23,{block:true,aim:0});
    function arrow(owner,target,t){
      s.arrows.push({id:++s.serial,owner,x:target.x+target.r+.045+28*t,y:8,
        vx:-28,vy:0,damage:39,life:1,layer:0});
    }
    arrow('B05',u,.004);arrow('A05',rider,.008);arrow('B05',u,.016);
    if(reverse){s.units.reverse();s.arrows.reverse();}
    for(let i=0;i<Math.round(.02/dt);i++)B.step(s,dt,{block:true,aim:0});
    const impacts=s.events.filter(e=>e.t>.25 && ['hit','block','loss'].includes(e.type)).map(e=>[e.t,e.type,e.id]);
    if(final){
      assert.deepEqual(impacts,[[.254,'hit','A01'],[.254,'loss','A01']]);
      near(s.t,.254);assert.equal(s.result.winner,'B');assert.equal(rider.hp,1);
      near(s.horses.find(h=>h.id===u.id).dir,Math.PI);
    }else{
      assert.deepEqual(impacts,[[.254,'hit','A01'],[.258,'hit','B06'],[.258,'loss','B06'],[.266,'block','A01']]);
      assert.equal(u.hp,101);assert.equal(s.result,null);
    }
  }
});

test('R02/R06 · varisə əvvəlki giriş və gecikmiş bot bloku ötürülmür',()=>{
  for(const bots of [true,false])for(const death of [.004,.014,null])for(const dt of [.02,.01,.005,.001]){
    const s=B.create({bots}),[u,v]=s.units;
    Object.assign(u,{x:0,y:8,hp:1,attack:.01,dir:Math.PI});
    Object.assign(v,{x:11,y:8,attack:.01,dir:Math.PI,cool:1});
    Object.assign(unit(s,'B02'),{x:12.5,y:8,cool:1});
    const shoot=(p,t,side=1)=>s.arrows.push({id:++s.serial,owner:'B05',x:p.x+side*(p.r+.045+28*t),
      y:p.y,vx:-28*side,vy:0,damage:39,life:1,layer:0});
    if(death)shoot(u,death,-1);
    shoot(v,.016);
    const input=bots?{}:{dx:1,block:true,aim:0};
    for(let i=0;i<Math.round(.02/dt);i++)B.step(s,dt,s.selected===u.id?input:{});
    const botGuard=bots && !death;
    assert.equal(s.selected,death?v.id:u.id);
    near(v.x,11);assert.equal(v.block,botGuard);
    assert.equal(v.hp,botGuard?94:55);
    near(v.dir,bots && (!death || death>=.01)?0:Math.PI);
    if(death){
      B.step(s,.02,{dx:1,block:true,aim:0});
      assert.ok(v.x>11 && v.block);
    }
  }
});

function pending(dx,fatal){
  const s=B.create({bots:false});
  const archer=s.units.find(u=>u.id==='A05');
  archer.hp=fatal?1:archer.maxHp;
  B.step(s,.02,{attack:true,aim:0});
  assert.ok(B.swap(s));
  B.step(s,.23,{attack:true,aim:Math.PI/2});
  assert.ok(B.acceptRelease(s));
  assert.ok(B.swap(s));
  assert.equal(s.t,.25);
  s.arrows.push({id:++s.serial,owner:'B05',
    x:archer.x+archer.r+.045+28*.016,y:archer.y,vx:-28,vy:0,damage:39,life:1,layer:0});
  B.step(s,.02,{dx,block:true,aim:0});
  assert.equal(s.t,.27);
  assert.equal(s.selected,'A01');
  assert.equal(s.pendingRelease,null);
  assert.equal(s.events.find(e=>e.id==='A05'&&e.type==='hit').t,.266);
  return [archer.hp,archer.ammo,s.events.filter(e=>e.type==='arrow').map(e=>e.t)];
}

test('R02/R06 · komandirin blokla addımı ölmüş oxçunun atışını qabağa çəkmir',()=>{
  for(const dx of [0,1,-1])assert.deepEqual(pending(dx,true),[0,8,[]]);
});

test('R02/R06 · sağ qalan oxçu komandirin hərəkətindən asılı olmadan bir dəfə atır',()=>{
  for(const dx of [0,1,-1])assert.deepEqual(pending(dx,false),[39,7,[.27]]);
});

test('R06 · sipərin yavaşıtdığı atın yolu ilk maneə və oxla eyni vaxt xəttindədir',()=>{
  const distance=t=>5.9*(Math.min(.01,t)+.48*Math.max(0,t-.01));
  for(const dt of [.02,.013,.005,.001])for(const hit of [.004,.01,.016])
  for(const stop of [.006,.01,.014,.019]){
    const s=B.create({bots:false}),u=s.units[0];
    Object.assign(u,{x:0,y:8,dir:Math.PI,attack:.01,cool:.39});
    s.horses.push({x:distance(stop)+u.r+.75,y:8,id:'B06',layer:0});
    s.arrows.push({id:++s.serial,owner:'B05',x:u.r+.045+28*hit+distance(Math.min(stop,hit)),y:8,
      vx:-28,vy:0,damage:39,life:1,layer:0});
    for(let t=0;t<.02-1e-8;t+=dt)B.step(s,Math.min(dt,.02-t),{dx:1,block:true,aim:0});
    near(u.x,distance(stop));
    const contact=s.events.find(e=>e.type==='hit'||e.type==='block');
    near(contact.t,hit);assert.equal(contact.type,hit<.01?'hit':'block');
  }
});
