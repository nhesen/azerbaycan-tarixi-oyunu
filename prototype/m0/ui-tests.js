// Node-only integration checks of the actual packaged JS, with a small DOM
// substitute. No external runtime required. Not a browser or performance test.
'use strict';
const path=require('node:path'), fs=require('node:fs'), vm=require('node:vm');
const assert=require('node:assert/strict'), test=require('node:test');
const bundle=fs.readFileSync(path.join(__dirname,'Qala_Qapisi_M0.html'),'utf8');
const scripts=[...bundle.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function host(){
  const listeners=new Map(), nodes=new Map(), buttons=[];
  const ctx=new Proxy({},{
    get(o,p){if(p in o)return o[p];
      if(p==='createLinearGradient'||p==='createRadialGradient')return ()=>({addColorStop(){}});
      return ()=>{};
    }
  });
  const target=()=>({
    style:{},dataset:{},classList:{toggle(k,value){this[k]=value;}},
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
  const sandbox={document,innerWidth:1280,innerHeight:800,devicePixelRatio:1,
    requestAnimationFrame:f=>next=f,addEventListener:(k,f)=>listeners.set(k,f)};
  vm.createContext(sandbox);
  for(const [i,source] of scripts.entries()){
    if(i===2){
      const {draw,...projection}=sandbox.World;
      sandbox.World={...projection,draw:(c,s,v)=>{current=s;view=v;draw(c,s,v);}};
    }
    vm.runInContext(source,sandbox);
  }
  const tick=(ms=20)=>{now+=ms;next(now);};
  const event=(name,data)=>listeners.get(name)(data);
  const press=code=>event('keydown',{code,preventDefault(){}});
  const release=code=>event('keyup',{code});
  const tap=code=>{press(code);release(code);};
  tick();
  return {el,tick,press,release,tap,event,s:current,view,project:sandbox.World.project,document};
}
test('Tək fayl · hər üç skript və üslub paketdədir',()=>{
  assert.equal(scripts.length,3);
  assert.ok(bundle.includes('<style>'));
  assert.doesNotMatch(bundle,/<script src=|<link rel="stylesheet"|https?:\/\/(?!www.w3.org)/);
  for(const [i,name] of ['battle.js','world.js','app.js'].entries()){
    assert.equal(scripts[i].trim(),fs.readFileSync(path.join(__dirname,name),'utf8').trim());
  }
});
test('Başla, hərəkət, dəstə əmri, xəritə, fokus itkisi və ikiqat təkrar',()=>{
  const {el,tick,tap,press,release,s,event}=host();
  assert.equal(s.paused,true);
  tick(500);assert.equal(s.t,0);
  el('go').onclick();
  press('KeyW'); tick(400); release('KeyW');
  assert.ok(s.units[0].y>-17);
  tap('Digit2');tap('KeyE');assert.equal(s.units[1].order,'advance');
  assert.equal(s.units[5].order,'hold');
  tap('KeyM');assert.equal(el('map').classList.active,true);
  tap('KeyQ');assert.equal(s.units[1].order,'hold');
  tap('Tab');tick();assert.equal(s.selected,'A05');
  press('Space');tick(300);assert.ok(s.units[4].draw>0);
  event('blur');const t=s.t;tick(5000);assert.equal(s.t,t);
  assert.equal(s.units[4].draw,0);
  assert.equal(el('title').textContent,'Fasilə');
  release('Space');tap('Escape');tick(100);
  assert.ok(s.t>t);assert.equal(s.units[4].ammo,8);
  tap('Escape');el('reset').onclick();el('reset').onclick();tick(100);
  assert.equal(s.id,2);assert.equal(s.selected,'A01');
  assert.equal(el('round').textContent,'DÖYÜŞ 02');
});
test('Oxçu · qısa siçan basışı nişanı saxlayır, bir ox yaranır, keçid təkrarlanmır',()=>{
  const {el,tick,tap,s,view,project}=host();
  el('go').onclick();tap('Tab');tick();
  const field=el('field'),pos=project(14,-16,view);
  const mouse={button:0,pointerId:4,clientX:pos.x,clientY:pos.y,buttons:0};
  field.pointerdown(mouse);field.pointerup(mouse);
  tick(60);assert.equal(s.arrows.length,1);
  assert.ok(s.arrows[0].vx>0 && Math.abs(s.arrows[0].vy)<.001);
  assert.equal(s.units[4].ammo,7);
  tap('Tab');tick(40);
  assert.equal(s.selected,'A01');assert.equal(s.units[4].ammo,7);
});
test('Vaxt davam edir, yekun dondurulur, yeni döyüş açılır',()=>{
  const {el,tick,s}=host();el('go').onclick();
  for(let i=0;i<100 && !s.result;i++)tick(500);
  assert.equal(s.result?.winner,'B');assert.equal(el('title').textContent,'Məğlubiyyət');
  const t=s.t;tick(500);assert.equal(s.t,t);
  el('go').onclick();tick();
  assert.equal(s.id,2);assert.equal(s.result,null);
});
