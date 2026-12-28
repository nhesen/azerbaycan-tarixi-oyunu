// M0-07 · Fasilə iki kadrın arasındadır. Fasilədən əvvəl və sonra keçən
// aktiv vaxt eyni saxlanılır. Yalnız callback-in vaxtı dəyişir.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

function play({via='hidden',raf=false,pre=16,post=4,fight=false,restart=false}={}){
  let now=100,next,s;
  const events={},nodes=new Map();
  function el(id) {
    if(!nodes.has(id))nodes.set(id,{
      style:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},
      getContext:()=>({setTransform(){}})
    });
    return nodes.get(id);
  }
  const document={getElementById:el,querySelectorAll:()=>[],hidden:false,
    addEventListener:(k,f)=>events[k]=f};
  const env=vm.createContext({document,innerWidth:1280,innerHeight:800,devicePixelRatio:1,
    Math:Object.assign(Object.create(Math),{random:()=>.25}),performance:{now:()=>now},
    addEventListener:(k,f)=>events[k]=f,requestAnimationFrame:f=>next=f});
  const html=readFileSync(join(__dirname,'Qala_Qapisi_M0.html'),'utf8');
  for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
    if(env.World)env.World={...env.World,draw(c,state){s=state;}};
    vm.runInContext(script,env);
  }
  const frame=ms=>{now+=ms;next(now);};
  const event=()=>({timeStamp:now});
  frame(20);el('bend').onclick();frame(20);el('go').onclick(event());
  if(fight)for(let i=0;i<38;i++)frame(1000);
  frame(fight?200:100);
  assert.equal(s.t,fight?38.2:.1);
  assert.equal(s.result,null);
  now+=pre;
  if(raf)next(now);
  if(via==='hidden'){
    document.hidden=true;events.visibilitychange(event());
  }else if(via==='blur')events.blur(event());
  else el('pause').onclick(event());
  assert.equal(s.paused,true);
  now+=5000;
  if(document.hidden){document.hidden=false;events.visibilitychange(event());}
  el(restart?'reset':'go').onclick(event());
  frame(post);
  return [s.id,s.t,s.result?.winner||null,s.paused];
}

test('M0-07 · fasiləyə girənə qədər işlənmiş 16 ms davamda qalır',()=>{
  assert.deepEqual(play({raf:true}),[1,.12,null,false]);
});
for(const via of ['hidden','blur','button']){
  test('M0-07 · fəal 16 ms, fasilə, fəal 4 ms · '+via,()=>{
    assert.deepEqual(play({via}),[1,.12,null,false]);
  });
}
test('M0-14 · əvvəlki 16 ms növbəti döyüşə keçmir',()=>{
  for(const raf of [true,false])assert.deepEqual(play({restart:true,raf}),[2,0,null,false]);
});
test('M0-07 · eyni 80 + 20 ms nəzarət hökmü kadr sırasından asılı deyil',()=>{
  const setup={pre:80,post:20,fight:true};
  const first=play({...setup,raf:true});
  assert.equal(first[2],'B');
  assert.deepEqual(play(setup),first);
});
