// QA-135 · "Dar döngə", dəyişdirilməmiş döyüş. Eyni fiziki girişdə
// yalnız son kadrın çatdırılma anı dəyişir. Real brauzer sınağı deyil.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const html=readFileSync(join(__dirname,'Qala_Qapisi_M0.html'),'utf8');
function run(kind,gap,raf){
  let now=100,next,s;
  const events={},nodes=new Map();
  const node=()=>({dataset:{},style:{},classList:{toggle(){}},setAttribute(){},
    addEventListener(k,f){this[k]=f;},setPointerCapture(){},getContext:()=>({setTransform(){}})});
  const el=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
  const orders=['hold','advance'].map(order=>Object.assign(node(),{dataset:{order}}));
  const document={getElementById:el,querySelectorAll:q=>q==='[data-order]'?orders:[],
    addEventListener:(k,f)=>events[k]=f};
  const env=vm.createContext({document,innerWidth:1280,innerHeight:800,devicePixelRatio:1,
    Math:Object.assign(Object.create(Math),{random:()=>.25}),performance:{now:()=>now},
    addEventListener:(k,f)=>events[k]=f,requestAnimationFrame:f=>next=f});
  for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
    if(env.World)env.World={...env.World,draw(c,state){s=state;}};
    vm.runInContext(script,env);
  }
  const tick=ms=>{now+=ms;next(now);};
  const tap=code=>{
    events.keydown({code,timeStamp:now,preventDefault(){}});
    events.keyup({code,timeStamp:now});
  };
  tick(20);el('bend').onclick();tick(20);el('go').onclick({timeStamp:now});tick(0);
  for(let i=0;i<38;i++)tick(1000);
  if(kind==='pointer'||kind==='Space')tap('Tab');
  tick(200);
  assert.equal(s.t,38.2);assert.equal(s.result,null);
  assert.equal(s.zone.side,'B');assert.ok(s.zone.time>29.90 && s.zone.time<29.92);
  now+=gap;if(raf)next(now);
  if(kind==='pointer'){
    const p={timeStamp:now,clientX:400,clientY:450,pointerType:'mouse',pointerId:1,button:0};
    el('field').pointerdown({...p,buttons:1});el('field').pointerup({...p,buttons:0});
  }else if(kind==='keys'){tap('KeyE');tap('Tab');tap('KeyQ');}
  else if(kind==='buttons'){
    if(!el('hud').hidden && !orders[1].disabled)orders[1].onclick({timeStamp:now});
    if(!el('hud').hidden && !el('swap').disabled)el('swap').onclick({timeStamp:now});
  }else if(kind==='Space')tap('Space');
  tick(140);
  assert.equal(s.result?.winner,'B');assert.equal(s.result.reason,'control');
  assert.equal(s.events.filter(e=>e.type==='result').length,1);
  const count=type=>s.events.filter(e=>e.t>=38.2 && e.type===type).length;
  return [count('order'),count('swap'),count('arrow'),s.units.find(u=>u.id==='A05').ammo,s.selected];
}
for(const kind of ['keys','buttons','pointer','Space']){
  test('QA-135 · '+kind+' · həddən əvvəl qəbul, həddən sonra rədd',()=>{
    const archer=kind==='pointer'||kind==='Space';
    const early=archer?[0,0,1,7,'A05']:[kind==='keys'?2:1,1,0,8,'A05'];
    const late=[0,0,0,8,archer?'A05':'A01'];
    assert.deepEqual(run(kind,20,false),early);
    assert.deepEqual(run(kind,100,true),late);
    assert.deepEqual(run(kind,100,false),late);
  });
}
