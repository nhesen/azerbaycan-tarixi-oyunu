'use strict';
// QA-135. Eyni fiziki vaxtda qəbul edilmiş giriş yalnız sonrakı addımlara təsir edə bilər.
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
  const up=code=>events.keyup({code,timeStamp:now});const key=code=>events.keydown({code,preventDefault(){},timeStamp:now});
  const vis=h=>{document.hidden=h;events.visibilitychange({timeStamp:now});};
  const pause=type=>{
    if(type==='hidden')vis(true);
    if(type==='esc')key('Escape');
    if(type==='blur')events.blur({timeStamp:now});
    if(type==='button'&&!state.result)el('pause').onclick({timeStamp:now});
    assert.ok(state.paused);
  };
  tick(20);el('classic').onclick();tick(20);el('go').onclick();tick(0);
  return {s:state,B:env.Battle,el,tick,key,up,vis,pause};
}

function finalMove(ms,raf,action){
 const {s,B,el,tick,key,up}=start();s.bots=false;B.settle(s,330);
 const a=s.units.find(u=>u.id==='A05');
 Object.assign(a,{x:5.02,y:9});Object.assign(s.units.find(u=>u.id==='B02'),{x:0,y:9});
 el('swap').onclick();B.settle(s,0);B.settle(s,29.98);
 if (action==='release')key('KeyA');
 tick(ms,raf);
 if(action==='release')up('KeyA'); else key('KeyA');
 tick(20);
 return [s.t,s.result?.reason,s.result?.winner,a.x,s.events.filter(e=>e.type==='result').length];
}
// 19 ms nəzarəti yalnız kadrın olub-olmamasını müqayisə edir.
// Vaxtı bitmiş addımlar üçün gözlənti ayrıca hesablanır.
for(const action of ['press','release'])for(const ms of [19,21,100]){
  test('QA-135 · '+action+' · son hərəkət girişi '+ms+' ms-də',()=>{
    const withFrame=finalMove(ms,true,action), noFrame=finalMove(ms,false,action);
    for(const row of [withFrame,noFrame]){
      assert.equal(row[0],360);assert.equal(row[4],1);
      if(ms>20) assert.deepEqual(row.slice(1,3),action==='press'?['control','B']:['time',null]);
    }
    assert.deepEqual(noFrame,withFrame);
  });
}
function latePress(raf){
  const {s,tick,key}=start();
  const u=s.units.find(x=>x.id==='A01'),initial=u.x;
  tick(400,raf);
  key('KeyD');tick(20);
  return [s.t,u.x-initial];
}
test('QA-135 · yeni döyüşdə 400 ms əvvəlki vaxt geriyə hərəkət yaratmır',()=>{
  const normal=latePress(true),delayed=latePress(false);
  assert.equal(normal[0],.42);assert.ok(normal[1]>0 && normal[1]<.25);
  assert.deepEqual(delayed,normal);
});
