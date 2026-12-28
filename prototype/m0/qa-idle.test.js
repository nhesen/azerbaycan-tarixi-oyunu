// Node və kiçik DOM əvəzi. World.draw çağırışlarını sayır, FPS ölçmür.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

function host(){
  const nodes=new Map(), events={}, queue=new Map();
  let serial=0, now=100, draws=0, state, last;
  const el=id=>{
    if(!nodes.has(id))nodes.set(id,{
      style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},
      getContext:()=>({setTransform(){}})
    });
    return nodes.get(id);
  };
  const env=vm.createContext({
     performance:{now:()=>now},innerWidth:1280,innerHeight:720,devicePixelRatio:1,
    document:{getElementById:el,querySelectorAll:()=>[],addEventListener(){}},
    addEventListener:(k,f)=>events[k]=f,
    requestAnimationFrame(f){queue.set(++serial,f);return serial;},
    cancelAnimationFrame:id=>queue.delete(id),
    Math:Object.assign(Object.create(Math),{random:()=>.25})
  });
  function load(name){
    vm.runInContext(readFileSync(join(__dirname,name),'utf8'),env,{filename:name});
  }
  for(const f of ['commander.js','battle.js','world.js'])load(f);
  env.World={...env.World,draw(ctx,s,v){
    draws++;state=s;last={w:v.w,t:s.t,id:s.id};
  }};
  load('app.js');
  function tick(ms=20){
    now+=ms;
    const callbacks=[...queue.values()];queue.clear();
    for(const cb of callbacks)cb(now);
  }
  tick();el('bend').onclick();tick();el('go').onclick();tick(100);
  assert.ok(draws>0 && last.t>0 && !state.paused);
  return {el,tick,resize(){env.innerWidth=1024;events.resize();},
    get draws(){return draws;},get s(){return state;},get last(){return last;}};
}

for(const end of [false,true])test('Sabit ekranın yenidən çəkilməsi · '+(end?'yekun':'fasilə'),()=>{
  const g=host();
  if(end){
    for(let i=0;i<800 && !g.s.result;i++)g.tick(500);
    assert.ok(g.s.result);
  }else g.el('pause').onclick();
  assert.equal(g.s.paused,true);
  const {t,id}=g.s;
  // Ölçü dəyişəndə kamera sabitləşməli və yeni görüntü çəkilməlidir.
  const before=g.draws;
  g.resize();g.tick();
  assert.ok(g.draws>before && g.last.w===1024);
  const settled=g.draws;
  for(let i=0;i<30;i++)g.tick();
  const extra=g.draws-settled;
  assert.equal(g.s.t,t);
  g.el('go').onclick();g.tick();g.tick(100);
  assert.ok(g.draws>settled+extra && !g.s.paused && !g.s.result);
  assert.equal(g.last.id,end?id+1:id);
  assert.ok(g.last.t>(end?0:t));
  assert.equal(extra,0,'30 sabit kadrda əlavə World.draw sayı: '+extra);
});
