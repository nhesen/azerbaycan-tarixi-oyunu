// QA · Fasilədə requestAnimationFrame dayana bilər. Real saat və RAF ayrıca irəliləyir.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

function run(hiddenMs,rafDuringPause=false,action='resume') {
  const nodes=new Map(),events={};
  const el=id=>{
    if(!nodes.has(id))nodes.set(id,{
      style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},
      getContext:()=>({setTransform(){}})
    });
    return nodes.get(id);
  };
  let state,next,now=100;
  const document={getElementById:el,querySelectorAll:()=>[],hidden:false,addEventListener:(k,f)=>events[k]=f};
  const context=vm.createContext({
    innerWidth:1280,innerHeight:800,devicePixelRatio:1,document,performance:{now:()=>now},
    addEventListener:(k,f)=>events[k]=f,requestAnimationFrame:f=>next=f,
    Math:Object.assign(Object.create(Math),{random:()=>.25})
  });
  const html=readFileSync(join(__dirname,'Qala_Qapisi_M0.html'),'utf8');
  for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    if(context.World)context.World={...context.World,draw(c,s){state=s;}};
    vm.runInContext(script,context);
  }
  function tick(){now+=20;next(now);}
  tick();el('bend').onclick();tick();el('go').onclick();
  for(let n=0;n<1910;n++)tick();
  assert.equal(state.t,38.2);
  assert.equal(state.result,null);
  assert.ok(state.zone.time>29.89 && state.zone.time<30);
  document.hidden=true;events.visibilitychange({timeStamp:now});
  assert.ok(state.paused);
  now+=hiddenMs;
  if(rafDuringPause)next(now);
  document.hidden=false;events.visibilitychange({timeStamp:now});
  assert.ok(state.paused);
  el(action==='reset'?'reset':'go').onclick({timeStamp:now});
  assert.ok(!state.paused);
  tick();
  return [state.id,state.t,state.result?.winner||null,state.paused];
}

for(const hiddenMs of [200,5000]) {
  test('Fasilədə kadr gəlir · '+hiddenMs+' ms',()=>{
    assert.deepEqual(run(hiddenMs,true),[1,38.22,null,false]);
  });
  test('Fasilədə kadr yoxdur, davam · '+hiddenMs+' ms',()=>{
    assert.deepEqual(run(hiddenMs),[1,38.22,null,false]);
  });
  test('Fasilədə kadr yoxdur, yeni döyüş · '+hiddenMs+' ms',()=>{
    assert.deepEqual(run(hiddenMs,false,'reset'),[2,.02,null,false]);
  });
}
