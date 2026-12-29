// QA-102 · Hər ox yalnız öz idarə sessiyasının ləğvini qəbul edir.
// Real app.js girişləri, süni Pointer Events. Şəbəkə və brauzer tələb etmir.
'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'), {join}=require('node:path'), vm=require('node:vm');

function run(end,control='commander'){
  const nodes=new Map(),events={};
  const el=id=>{
    if(!nodes.has(id))nodes.set(id,{
      style:{},classList:{toggle(){}},setAttribute(){},
      addEventListener(k,f){this[k]=f;},setPointerCapture(){},
      getContext:()=>({setTransform(){}})
    });
    return nodes.get(id);
  };
  let s,next,now=100;
  const env=vm.createContext({
    innerWidth:1280,innerHeight:800,devicePixelRatio:1,
    document:{getElementById:el,querySelectorAll:()=>[],addEventListener(){}},
    addEventListener:(k,f)=>events[k]=f,requestAnimationFrame:f=>next=f,
    performance:{now:()=>now},
    Math:Object.assign(Object.create(Math),{random:()=>.25})
  });
  const load=f=>vm.runInContext(readFileSync(join(__dirname,f),'utf8'),env,{filename:f});
  for(const f of ['commander.js','battle.js','world.js'])load(f);
  env.World={...env.World,draw(c,state){s=state;}};
  load('app.js');
  const tick=()=>{now+=20;next(now);};
  const press=code=>events.keydown({code,preventDefault(){},timeStamp:now});
  const release=code=>events.keyup({code,timeStamp:now});
  const tab=()=>{press('Tab');release('Tab');};
  tick(); el('bend').onclick();el('go').onclick();tick();tab();
  const u=s.units.find(x=>x.id==='A05');
  assert.equal(s.selected,u.id);
  press('Space');for(let i=0;i<15;i++)tick();
  assert.ok(u.draw>0);release('Space');
  if(control!=='archer')tab();
  assert.equal(s.selected,control==='archer'?'A05':'A01');
  if(control==='delayed')tick();
  const field=el('field');
  const mouse={pointerId:4,pointerType:'mouse',button:2,buttons:2,clientX:800,clientY:300,timeStamp:now};
  field.pointerdown(mouse);
  field[end]({...mouse,pointerId:control==='other'?5:4,buttons:0,button:end==='pointerup'?2:-1});
  tick();tick();
  assert.ok(u.hp>0 && !s.paused && !s.result);
  return [u.ammo,s.events.filter(e=>e.type==='arrow' && e.id==='A05').length];
}

test('QA-102 · A01-in sağ düyməsinin normal buraxılışı A05-in oxunu saxlayır',()=>{
  assert.deepEqual(run('pointerup'),[7,1]);
});
for(const end of ['pointercancel','lostpointercapture']) {
  test('QA-102 · '+end+' · A05-in öz ləğvi atışı dayandırır',()=>{
    assert.deepEqual(run(end,'archer'),[8,0]);
  });
  test('QA-102 · '+end+' · yad və ya gec hadisə zərərsizdir',()=>{
    assert.deepEqual(run(end,'other'),[7,1]);
    assert.deepEqual(run(end,'delayed'),[7,1]);
  });
  test('QA-102 · '+end+' · A01-in yeni düyməsi əvvəlki atıcını ləğv etmir',()=>{
    assert.deepEqual(run(end),[7,1]);
  });
}
