'use strict';
// Fasilə iki brauzer kadrı arasına düşür. performans saatı və RAF müstəqildir.
// Döyüş öz paketinin real qaydaları ilə işləyir, DOM və ekran saatı sınaq üçündür.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const html=readFileSync(join(__dirname,'Qala_Qapisi_M0.html'),'utf8');

function start(){
  const nodes=new Map(),events={};
  const el=id=>{
    if(!nodes.has(id))nodes.set(id,{
      style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},
      getContext:()=>({setTransform(){}})
    });
    return nodes.get(id);
  };
  let state,now=100,serial=0;
  const queue=new Map();
  const document={getElementById:el,querySelectorAll:()=>[],hidden:false,addEventListener:(k,f)=>events[k]=f};
  const env=vm.createContext({
    innerWidth:1280,innerHeight:800,devicePixelRatio:1,document,performance:{now:()=>now},
    addEventListener:(k,f)=>events[k]=f,
    requestAnimationFrame(f){queue.set(++serial,f);return serial;},
    cancelAnimationFrame(id){queue.delete(id);}
  });
  for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
    if(env.World)env.World={...env.World,draw(c,s){state=s;}};
    vm.runInContext(script,env);
  }
  function tick(ms,frame=true,lag=0){
    now+=ms;
    if(!frame)return;
    const calls=[...queue.values()];queue.clear();
    for(const cb of calls)cb(now-lag);
  }
  const key=code=>events.keydown({code,preventDefault(){},timeStamp:now});
  const vis=h=>{document.hidden=h;events.visibilitychange({timeStamp:now});};
  const pause=type=>{
    if(type==='hidden')vis(true);
    if(type==='esc')key('Escape');
    if(type==='blur')events.blur({timeStamp:now});
    if(type==='button'&&!state.result)el('pause').onclick({timeStamp:now});
    assert.ok(state.paused);
  };
  tick(20);el('classic').onclick();tick(20);el('go').onclick();tick(0);
  return {s:state,B:env.Battle,el,tick,key,vis,pause};
}

function endgame(type,delay,raf){
  const {s,B,el,tick,key,vis,pause}=start();
  s.bots=false;
  B.settle(s,330);
  Object.assign(s.units.find(u=>u.id==='A05'),{x:5.02,y:9});
  Object.assign(s.units.find(u=>u.id==='B02'),{x:0,y:9});
  el('swap').onclick();B.settle(s,0);B.settle(s,29.98);
  assert.equal(s.t,359.98);
  assert.equal(s.zone.time,29.98);
  assert.equal(s.zone.side,'B');
  tick(15);tick(delay,raf);pause(type);
  tick(500,false);vis(false);
  if(!s.result)el('go').onclick();
  key('KeyA');tick(20);
  assert.equal(s.t,360);
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  return [s.result.winner,s.result.reason,el('summary').hidden];
}
for(const delay of [4,5,6])test('R01a · 360-dan əvvəl '+(15+delay)+' ms aktiv vaxt, son kadrın çatdırılması',()=>{
  const expected=delay<5?[null,'time',false]:['B','control',false];
  const results=[];
  for(const type of ['hidden','esc','blur','button']){
    for(const raf of [true,false])results.push(endgame(type,delay,raf));
  }
  assert.deepEqual(results,Array(8).fill(expected));
});

test('M0-07 · on fasilə arasında 210 ms fəal vaxt 10 tam addımdır',()=>{
  const {s,tick,pause,vis,el}=start();
  for(let n=0;n<10;n++){
    tick(16);tick(5,false);
    pause('hidden');tick(200,false);vis(false);el('go').onclick();
  }
  tick(0);
  assert.equal(s.t,.2);
});

test('M0-07 · gec çatmış kadr qalıq vaxtı artırmır',()=>{
  const {s,tick,pause,vis,el}=start();
  tick(15);pause('hidden');tick(5000,false);vis(false);el('go').onclick();
  tick(1,true,8);tick(3);
  assert.equal(s.t,0);assert.equal(s.paused,false);
  tick(1);assert.equal(s.t,.02);
});

test('M0-14 · yeni döyüş əvvəlki yarımçıq addımı daşımır',()=>{
  const {s,tick,pause,vis,el}=start();
  tick(15);tick(4,false);pause('hidden');tick(5000,false);
  vis(false);el('reset').onclick();tick(5);
  assert.equal(s.id,2);assert.equal(s.t,0);
  tick(15);assert.equal(s.t,.02);
});
