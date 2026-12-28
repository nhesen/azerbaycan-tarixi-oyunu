// Node-only integration checks of the actual packaged JS, with a small DOM
// substitute. No external runtime required. Not a browser or performance test.
'use strict';
const path=require('node:path'), fs=require('node:fs'), vm=require('node:vm');
const assert=require('node:assert/strict'), test=require('node:test');
const bundle=fs.readFileSync(path.join(__dirname,'Qala_Qapisi_M0.html'),'utf8');
const scripts=[...bundle.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function host(w=1280,h=720){
  const listeners=new Map(), nodes=new Map(), buttons=[];
  const ctx=new Proxy({},{
    get(o,p){if(p in o)return o[p];
      if(p==='createLinearGradient'||p==='createRadialGradient')return ()=>({addColorStop(){}});
      return ()=>{};
    }
  });
  const target=()=>({
    style:{},dataset:{},classList:{toggle(k,value){this[k]=value;}},
    setAttribute(k,v){this[k]=v;},
    addEventListener(key,f){this[key]=f;},getContext(){return ctx;},setPointerCapture(){}
  });
  for(const [,tag,attrs] of bundle.matchAll(/<(\w+)([^>]*)>/g)){
    const node=target(), id=attrs.match(/\bid="([^"]+)"/)?.[1];
    if(id)nodes.set(id,node);
    if(tag==='button'){
      buttons.push(node);
      for(const [,key,val] of attrs.matchAll(/data-(\w+)="([^"]+)"/g))node.dataset[key]=val;
    }
  }
  const el=id=>{assert.ok(nodes.has(id),'missing #'+id);return nodes.get(id);};
  const document={
    createElement:target, getElementById:el,addEventListener(k,f){listeners.set(k,f);},
    querySelectorAll(selector){return selector==='button'?buttons:buttons.filter(b=>selector==='[data-group]'?b.dataset.group:b.dataset.order);}
  };
  let next, now=100, current, view;
  const sandbox={document,performance:{now:()=>now},innerWidth:w,innerHeight:h,devicePixelRatio:1,
    requestAnimationFrame:f=>next=f,addEventListener:(k,f)=>listeners.set(k,f)};
  vm.createContext(sandbox);
  vm.runInContext("Math.random=()=>.25",sandbox);
  for(const [i,source] of scripts.entries()){
    if(i===scripts.length-1){
      const {draw,...projection}=sandbox.World;
      sandbox.World={...projection,draw:(c,s,v)=>{current=s;view=v;}};
    }
    vm.runInContext(source,sandbox);
  }
  const tick=(ms=20)=>{now+=ms;next(now);};
  const event=(name,data)=>listeners.get(name)(data);
  const press=code=>event('keydown',{code,preventDefault(){}});
  const release=code=>event('keyup',{code});
  const tap=code=>{press(code);release(code);};
  tick();
  return {el,tick,press,release,tap,event,get s(){return current;},view,project:sandbox.World.project,document,buttons,B:sandbox.Battle};
}

function run(){
  const g=host();g.el('go').onclick();g.tick(0);
  assert.equal(g.s.t,0);assert.equal(g.s.paused,false);return g;
}
function schedule(key,ms,count,period){
  const g=run();
  for(let i=0;i<count;i++){
    g.tick(ms);
    if((i+1)%period===0){
      if(key==='pointercancel'){
        const event={pointerId:7,button:2,buttons:2,pointerType:'mouse',clientX:25,clientY:100};
        const field=g.el('field');
        field.pointerdown(event);
        field.pointercancel({...event,button:-1,buttons:0});
      }
      else g.tap(key);
    }
  }
  assert.equal(g.s.paused,false);assert.equal(g.s.selected,'A01');
  return g.s.t;
}
test('QA-101 · xəritə vaxtı saxlayır',()=>{
  assert.equal(schedule('KeyM',16,100,6),1.6);
});
test('QA-101 · 16 keçid sabit addımın qalığını silmir',()=>{
  assert.equal(schedule('Tab',16,100,6),1.6);
});
test('QA-101 · göstərici ləğvi oyun saatına toxunmur',()=>{
  assert.equal(schedule('pointercancel',16,10,1),.16);
});
test('QA-114 · tam 80 ms və dörd 20 ms addım eyni vaxta çatır',()=>{
  const g=run();g.tick(19.999);assert.equal(g.s.t,0);
  const ref=schedule('KeyM',20,4,5);assert.equal(ref,.08);
  assert.equal(schedule('KeyM',80,1,5),ref);
});
test('QA-114 · 1000 ms həddi ilə uzun donma ayrılır',()=>{
  const g=run();g.tick(1000.001);
  assert.ok(g.s.paused);assert.equal(g.s.t,0);
  assert.equal(schedule('KeyM',1000,1,5),1);
});
function shot(order){
  const g=run();g.tap('Tab');g.press('Space');g.tick(300);
  const u=g.s.units.find(u=>u.id==='A05');assert.ok(u.draw>0);
  if(order==='cancel'){ g.tap('Tab');g.release('Space'); }
  else {g.release('Space');if(order==='wait')g.tick(20);g.tap('Tab');}
  g.tick(60);
  assert.equal(g.s.selected,'A01');assert.ok(u.hp>0);
  return [u.ammo,g.s.events.filter(x=>x.type==='arrow'&&x.id==='A05').length];
}
test('QA-102 · gərərkən keçid oxu ləğv edir',()=>assert.deepEqual(shot('cancel'),[8,0]));
test('QA-102 · buraxılışdan bir addım sonra keçid',()=>assert.deepEqual(shot('wait'),[7,1]));
test('QA-102 · buraxılışdan dərhal sonra keçid atışı saxlayır',()=>assert.deepEqual(shot('now'),[7,1]));
for(const key of ['Escape','KeyP'])test('QA-104 · fasilə və davam '+key,()=>{
  const g=run();g.tick(100);g.tap(key);const t=g.s.t;
  g.event('keydown',{code:key,repeat:true,preventDefault(){}});g.tick(500);
  assert.equal(g.s.t,t);assert.ok(g.s.paused);
  g.tap(key);g.tick(100);assert.equal(g.s.paused,false);assert.ok(g.s.t>t);
});
