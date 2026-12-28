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
  return {el,tick,press,release,tap,event,get s(){return current;},view,project:sandbox.World.project,document,buttons,B:sandbox.Battle};
}

// Aşağıdakı sınaqları yalnız oyun kodunda müvafiq düzəlişlə birləşdirin.
// "node --test qa-visual.test.js" açıq qüsurları real xətalar kimi göstərir.
function start(scenario='classic',w=1280,h=720) {
  const g=host(w,h);
  g.el(scenario).onclick();g.el('go').onclick();g.tick(0);
  return g;
}

test('R01 · nəticə açılmadan əvvəl saniyənin onluq hissəsi 30-a yuvarlanmır',()=>{
  const g=start('bend');
  // Son sərhədi konkret qur. Saxlamanı bu anda itirmək hələ mümkündür.
  const u=g.s.units.find(u=>u.id==='A05');
  Object.assign(u,{x:0,y:9});
  g.B.settle(g.s,0);g.B.settle(g.s,29.96);
  g.tap('KeyM');
  assert.equal(g.s.zone.time,29.96);assert.equal(g.s.result,null);
  const label=g.el('hold').textContent;
  assert.equal(g.el('hud').hidden,false);
  const b=g.s.units.find(u=>u.id==='B01');
  Object.assign(b,{x:2,y:10});
  g.B.settle(g.s,.04);
  assert.equal(g.s.zone.time,0);assert.equal(g.s.result,null);
  assert.equal(label,'29,9 / 30 s');
});

function succession(alone){
  const g=start('classic',800,600);g.tap('Tab');
  const u=g.s.units.find(u=>u.id==='A05');
  Object.assign(u,{x:0,y:9,ammo:7});
  g.B.settle(g.s,0,{kills:['A01','A02','A03','A04'].concat(alone?['A06']:[])});
  g.B.settle(g.s,10);
  g.tap('Digit3');
  assert.equal(g.s.commanders.A,'A05');assert.equal(g.s.selected,'A05');
  assert.equal(g.s.zone.time,10);assert.equal(u.ammo,7);
  const disabled=g.document.querySelectorAll('[data-order]').map(b=>!!b.disabled);
  g.tap('KeyE');
  const accepted=g.s.events.filter(e=>e.type==='order'&&e.issuer==='A05');
  assert.equal(accepted.length,alone?0:1);
  for(let i=0;i<50;i++)g.tick(20);
  assert.equal(g.s.zone.time,11);assert.equal(u.ammo,7);
  return disabled;
}

test('M0-16a əks halı · A06 sağdırsa əmr açıqdır',()=>{
  assert.deepEqual(succession(false),[false,false]);
});
test('M0-16a · A05 təkdirsə iki düymə də sönür',()=>{
  assert.deepEqual(succession(true),[true,true]);
});

function runFrames(cmd,pattern){
  const g=start('bend');
  g.tap(cmd);g.tap('Tab');g.press('KeyW');
  for(let i=0;i<240;i++)g.tick(20);
  assert.equal(g.s.t,4.8);assert.equal(g.s.selected,'A05');
  for(const ms of pattern)g.tick(ms);
  return g;
}
test('R02 əks halı · əmr E, oyunçu sağ qalır və vaxt fərqi ən çox bir addımdır',()=>{
  const slow=runFrames('KeyE',[900]),fast=runFrames('KeyE',Array(45).fill(20));
  assert.equal(slow.s.selected,'A05');assert.equal(fast.s.selected,'A05');
  assert.ok(Math.abs(slow.s.t-fast.s.t)<=.020001);
});
test('R02 · məcburi keçiddə 900 ms kadrın qalan vaxtı itmir',()=>{
  const slow=runFrames('KeyQ',[900]),fast=runFrames('KeyQ',Array(45).fill(20));
  assert.equal(slow.s.selected,'A01');assert.equal(fast.s.selected,'A01');
  assert.ok(Math.abs(slow.s.t-fast.s.t)<=.020001,slow.s.t+' / '+fast.s.t);
});
test('R02 · keçid kadrında HUD canlı döyüşçünü göstərir',()=>{
  const g=runFrames('KeyQ',Array(5).fill(20));
  assert.equal(g.s.selected,'A01');
  assert.equal(g.el('unitTag').textContent,g.s.selected);
});
