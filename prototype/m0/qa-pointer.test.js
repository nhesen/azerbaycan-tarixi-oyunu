// QA · W3C Pointer Events §4.1.1.1, eyni siçanın bir neçə düyməsi.
// Yığılmış oyunun skriptləri, sadə DOM və sintetik siçan hadisələri.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

function play(roll,action) {
  const nodes=new Map(), events={};
  const el=id=>{
    if(!nodes.has(id))nodes.set(id,{
      style:{},classList:{toggle(){}},setAttribute(){},
      addEventListener(k,f){this[k]=f;}, setPointerCapture(){},
      getContext:()=>({setTransform(){}})
    });
    return nodes.get(id);
  };
  let state,view,next,now=100;
  const context=vm.createContext({
     performance:{now:()=>now},innerWidth:1280,innerHeight:800,devicePixelRatio:1,
    document:{getElementById:el,querySelectorAll:()=>[],addEventListener(){}},
    addEventListener:(k,f)=>events[k]=f,requestAnimationFrame:f=>next=f,
    Math:Object.assign(Object.create(Math),{random:()=>roll})
  });
  const html=readFileSync(join(__dirname,'Qala_Qapisi_M0.html'),'utf8');
  const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
  for(const script of scripts) {
    if(context.World)context.World={...context.World,draw(c,s,v){state=s;view=v;}};
    vm.runInContext(script,context);
  }
  function tick(){now+=20;next(now);}
  tick(); el('bend').onclick();el('go').onclick();tick();
  const press=code=>events.keydown({code,preventDefault(){}});
  const release=code=>events.keyup({code});
  press('Tab'); release('Tab'); tick();
  const unit=state.units.find(u=>u.id==='A05');
  assert.equal(state.selected,unit.id);
  assert.equal(state.bendVariant,roll<.5?'road':'reserve');
  const mouse=(kind,button,buttons,offset=8)=>{
    const p=context.World.project(unit.x+offset,unit.y,view);
    el('field')[kind]({pointerType:'mouse',pointerId:1,clientX:p.x,clientY:p.y,button,buttons});
  };
  mouse('pointerdown',0,1);
  for(let i=0;i<15;i++)tick();
  assert.ok(unit.draw>0 && !unit.block);
  if(action==='right')mouse('pointermove',2,3);
  if(action==='shift')press('ShiftLeft');
  tick();
  const blocked=unit.draw===0;
  if(action==='right')mouse('pointermove',0,2);
  else mouse('pointerup',0,0);
  if(action==='early')mouse('pointermove',-1,0,-8);
  tick();
  if(action==='late')mouse('pointermove',-1,0,-8);
  if(action==='right')mouse('pointerup',2,0);
  if(action==='shift')release('ShiftLeft');
  tick();
  const shots=state.arrows.filter(a=>a.owner===unit.id);
  return [blocked,unit.ammo,shots.length,Math.sign(shots[0]?.vx||0)];
}

for(const roll of [.25,.75]){
  const name='Dar döngə · '+(roll<.5?'yol':'ehtiyat')+' · ';
  test(name+'Shift yayı endirir',()=>assert.deepEqual(play(roll,'shift'),[true,8,0,0]));
  test(name+'sol düymə basılı ikən sağ düymə yayı endirir',()=>{
    assert.deepEqual(play(roll,'right'),[true,8,0,0]);
  });
  test(name+'buraxılışdan bir addım sonra siçan oxu dəyişmir',()=>{
    assert.deepEqual(play(roll,'late'),[false,7,1,1]);
  });
  test(name+'buraxılışla növbəti addım arasındakı hərəkət oxu çevirmir',()=>{
    assert.deepEqual(play(roll,'early'),[false,7,1,1]);
  });
}
