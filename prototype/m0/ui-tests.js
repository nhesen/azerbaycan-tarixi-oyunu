// Node-only integration checks of the actual packaged JS, with a small DOM
// substitute. No external runtime required. Not a browser or performance test.
'use strict';
const path=require('node:path'), fs=require('node:fs'), vm=require('node:vm');
const assert=require('node:assert/strict'), test=require('node:test');
const bundle=fs.readFileSync(path.join(__dirname,'Qala_Qapisi_M0.html'),'utf8');
const scripts=[...bundle.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function host(random=()=>.25){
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
  let next, now=100, current, view, draws=0;
  const sandbox={document,innerWidth:1280,innerHeight:800,devicePixelRatio:1,
    Math:Object.assign(Object.create(Math),{random}),performance:{now:()=>now},
    requestAnimationFrame:f=>next=f,addEventListener:(k,f)=>listeners.set(k,f)};
  vm.createContext(sandbox);
  for(const [i,source] of scripts.entries()){
    if(i===scripts.length-1){
      const {draw,...projection}=sandbox.World;
      sandbox.World={...projection,draw:(c,s,v)=>{draws++;current=s;view=v;draw(c,s,v);}};
    }
    vm.runInContext(source,sandbox);
  }
  const tick=(ms=20,lag=0)=>{now+=ms;next(now-lag);};
  const event=(name,data)=>listeners.get(name)(data);
  const press=code=>event('keydown',{code,preventDefault(){}});
  const release=code=>event('keyup',{code});
  const tap=code=>{press(code);release(code);};
  tick();
  const resize=(w,h)=>{
    sandbox.innerWidth=w; sandbox.innerHeight=h;
    event('resize'); tick(0);
  };
  return {el,tick,press,release,tap,event,resize,elapse:ms=>{now+=ms;},get draws(){return draws;},get s(){return current;},view,project:sandbox.World.project,document};
}
test('Tək fayl · dörd skript və üslub paketdədir',()=>{
  assert.equal(scripts.length,4);
  assert.ok(bundle.includes('<style>'));
  assert.doesNotMatch(bundle,/<script src=|<link rel="stylesheet"|https?:\/\/(?!www.w3.org)/);
  for(const [i,name] of ['commander.js','battle.js','world.js','app.js'].entries()){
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

for(const scenario of ['open','bend']){
  test('Baxış · '+scenario+' · xəritə əlavə məlumat açmır, oxçu komandirə xəbər gətirir',()=>{
    const game=host();
    const {el,tick,tap,view,project}=game;
    el(scenario).onclick();tick(200);
    const s=game.s;
    assert.equal(s.scenario,scenario);
    assert.equal(s.t,0);assert.equal(s.paused,true);
    assert.equal(el(scenario)['aria-pressed'],'true');
    el('go').onclick();tick(100);
    assert.equal(el('observations').hidden,false);
    assert.equal(el('enemyTitle').textContent,'Görünən rəqib');
    const startCount=scenario==='open'?'1':'0';
    assert.equal(el('enemy').textContent,startCount);
    assert.equal(el('road').textContent.includes('süvari'),scenario==='open');
    tap('KeyM');tick(100);
    assert.equal(el('enemy').textContent,startCount);
    assert.equal(el('road').textContent.includes('süvari'),scenario==='open');
    tap('Tab');tick(200);
    assert.equal(s.selected,'A05');assert.equal(el('enemy').textContent,'2');
    assert.match(el('road').textContent,/süvari/);
    assert.match(el('clue').textContent,/A03/);
    const rider=s.units.find(u=>u.id==='B06');
    const point=project(rider.x,rider.y,view);
    assert.ok(point.x>0 && point.x<view.w-30 && point.y>125 && point.y<view.h-120);
    tap('Tab');tick(100);
    assert.equal(s.selected,'A01');assert.equal(el('enemy').textContent,startCount);
    assert.match(el('clue').textContent,/A03/);
    tap('Digit3');tap('KeyE');
    assert.equal(s.units[5].order,'advance');
    assert.equal(s.units[2].order,'hold');
    assert.equal(s.units[4].ammo,8);
    tap('Escape');el('reset').onclick();tick(100);
    assert.equal(s.scenario,scenario);assert.equal(s.id,2);
    assert.equal(s.intel.shield,null);
    assert.equal(el('enemy').textContent,startCount);
    tap('Escape');el('home').onclick();tick(200);
    assert.equal(el('scenarios').hidden,false);
    el('classic').onclick();el('go').onclick();tick();
    assert.equal(game.s.scenario,'classic');
    assert.equal(el('observations').hidden,true);
    assert.equal(el('enemy').textContent,'6');
  });
}

test('Gizli rəqibin itkisi görünən rəqib sayını və müşahidə qeydini dəyişmir',()=>{
  const game=host();const {el,tick}=game;
  el('bend').onclick();el('go').onclick();tick(100);
  const s=game.s;
  const hud=()=>['enemy','enemyTitle','road','clue','status','hold'].map(id=>el(id).textContent);
  const before=hud();
  s.units.find(u=>u.id==='B06').hp=0;
  tick(150);
  assert.deepEqual(hud(),before);
});

test('Döyüş seçimi · menyuda sərf olunan vaxt qarşılaşmadan çıxılmır',()=>{
  const game=host();const {el,tick}=game;
  for(const id of ['open','bend','classic','bend']){
    el(id).onclick();tick(2500);const s=game.s;
    assert.equal(s.id,1);assert.equal(s.t,0);
    assert.equal(s.selected,'A01');assert.equal(s.units[4].ammo,8);
  }
  el('go').onclick();tick(100);assert.equal(el('clock').textContent,'06:00');
  assert.equal(game.s.intel.road,null);
});

test('Yekun · yalnız görülən məlumatı və verilmiş əmri saxla, təkrarda sil',()=>{
  const game=host();const {el,tick,tap}=game;
  el('bend').onclick();el('go').onclick();tick();const s=game.s;
  tap('Tab');tap('Tab');tap('Digit3');tap('KeyE');
  for(let i=0;i<100 && !s.result;i++)tick(500);
  assert.equal(el('summary').hidden,false);
  assert.match(el('timeline').textContent,/A05 süvarini yolda gördü/);
  assert.match(el('timeline').textContent,/Süvari · İrəlilə/);
  assert.match(el('totals').textContent,/1 əmr.*2 keçid.*0 ox/);
  el('go').onclick();
  assert.equal(el('summary').hidden,true);
  for(let i=0;i<100 && !s.result;i++)tick(500);
  assert.doesNotMatch(el('timeline').textContent,/A05 süvarini yolda gördü/);
  assert.match(el('totals').textContent,/0 əmr.*0 keçid.*0 ox/);
});

test('Ssenarilər · müşahidə ilə işləyən rəqib təkrarda keçmiş qərarı daşımır',()=>{
  const game=host(),{el,tick,tap}=game;
  el('open').onclick();el('go').onclick();tick(250);
  const s=game.s;
  assert.equal(s.adaptive,true);
  assert.ok(s.decisions.length>0);
  assert.ok(s.decisions.every(d=>d.battle===s.id));
  tap('Escape');el('reset').onclick();tick(200);
  assert.equal(game.s.id,2);
  assert.ok(game.s.decisions.length>0 && game.s.decisions.every(d=>d.battle===2));
  tap('Escape');el('home').onclick();
  el('classic').onclick();el('go').onclick();tick(200);
  assert.equal(game.s.adaptive,false);assert.equal(game.s.decisions.length,0);
});

test('Dar döngə · menyu və xəritə ilkin düzülüşü açmır, Tab yeni müşahidə verir',()=>{
  const games=[host(()=>.25),host(()=>.75)];
  const panel=g=>['explain','mission','enemyTitle','enemy','road','clue','status','hold','notice',
    'stats','role','tip','round','clock','target'].map(id=>g.el(id).textContent);
  function same(){
    assert.deepEqual(panel(games[0]),panel(games[1]));
    for(const k of ['x','y','scale','overview'])assert.equal(games[0].view[k],games[1].view[k]);
  }
  for(const g of games){g.el('bend').onclick();g.tick();}
  same();
  for(const g of games){g.el('go').onclick();g.tick(100);}
  same();
  for(const g of games){g.tap('KeyM');g.tick(100);}
  same();
  for(const g of games){g.tap('Tab');g.tick(100);}
  assert.equal(games[0].el('enemy').textContent,'2');
  assert.equal(games[1].el('enemy').textContent,'1');
  assert.match(games[0].el('road').textContent,/süvari göründü/);
  assert.match(games[1].el('road').textContent,/Döngədə süvari görünmədi/);
  for(const g of games){
    assert.match(g.el('clue').textContent,/A03/);
    const note=g.el('road').textContent;
    g.tap('Tab');g.tick(600);g.tick(600);g.tap('Escape');g.tap('Escape');
    assert.equal(g.el('road').textContent,note);
    g.tap('Escape');g.el('reset').onclick();g.tick(100);
    assert.equal(g.el('road').textContent,'Geniş yolu yoxla');
    g.tap('Tab');
    assert.equal(g.el('road').textContent,note);
  }
});

test('Dar döngə · təkrar püşkü saxlayır, ssenari menyusunda yenisi seçilir',()=>{
  const rolls=[.7,.3];
  const g=host(()=>rolls.shift());
  g.el('bend').onclick();g.el('go').onclick();g.tick();
  const rider=()=>g.s.units.find(u=>u.id==='B06');
  assert.equal(rider().x,5);
  g.tap('Escape');g.el('reset').onclick();g.tick();
  assert.equal(rider().x,5);
  assert.equal(rolls.length,1);
  g.tap('Escape');g.el('home').onclick();g.el('go').onclick();g.tick();
  assert.equal(rider().x,14);
  assert.equal(rolls.length,0);
});

function bowInput(){
  const game=host(), {el,tap,tick,s,project,view}=game;
  el('go').onclick();tap('Tab');tick();
  const field=el('field'), bow=s.units.find(u=>u.id==='A05');
  const point=project(14,bow.y,view);
  function send(type,buttons,button,pointerId=4,x=point.x){
    field[type]?.({pointerId,button,buttons,clientX:x,clientY:point.y});
  }
  return {...game,bow,send};
}

test('Yay · sağ düymə sol düyməni hər iki buraxılış ardıcıllığında ləğv edir',()=>{
  for(const first of [0,2]){
    const {bow,send,tick,s}=bowInput();
    send('pointerdown',1,0);tick(140);assert.ok(bow.draw>0);
    // Chorded presses and intermediate releases arrive as pointermove.
    send('pointermove',3,2);tick(60);
    assert.equal(bow.block,true);assert.equal(bow.draw,0);
    send('pointermove',first===0?2:1,first);tick(80);
    assert.equal(bow.draw,0);
    send('pointerup',0,2-first);send('lostpointercapture',0,-1);tick(80);
    assert.equal(bow.ammo,8);assert.equal(s.arrows.length,0);
    send('pointerdown',1,0);tick(100);send('pointerup',0,0);tick(80);
    assert.equal(bow.ammo,7);
  }
});

test('Yay · iki addım arasındakı qısa blok atışdan üstün tutulur',()=>{
  for(const input of ['ShiftLeft','ShiftRight','mouse']){
    const {bow,send,tick,tap,press,release}=bowInput();
    press('Space');tick(160);assert.ok(bow.draw>0);
    if(input==='mouse'){send('pointerdown',2,2);send('pointerup',0,2);}
    else tap(input);
    release('Space');tick(80);
    assert.equal(bow.ammo,8);assert.equal(bow.draw,0);
    tap('Space');tick(80);assert.equal(bow.ammo,7);
  }
});

test('Giriş · göstəricinin itməsi yayı endirir, klaviatura hərəkətini saxlayır',()=>{
  for(const end of ['pointercancel','lostpointercapture']){
    const {bow,send,tick,press,release}=bowInput();
    press('KeyW');send('pointerdown',1,0);tick(160);
    assert.ok(bow.draw>0);const y=bow.y;
    send(end,0,-1);tick(100);release('KeyW');
    assert.equal(bow.draw,0);assert.ok(bow.y>y);
    send('pointermove',1,-1);send('pointerup',0,0);tick(100);
    assert.equal(bow.ammo,8);
  }
});

test('Giriş · yad göstərici və normal buraxılışdan sonrakı hadisələr atışa toxunmur',()=>{
  const {bow,send,tick,s}=bowInput();
  send('pointerdown',1,0);tick(120);
  send('pointercancel',0,-1,9);send('pointerup',0,0,9);tick(60);
  assert.ok(bow.draw>0);
  send('pointerup',0,0);send('lostpointercapture',0,-1);
  send('pointermove',0,-1,4,10);tick(60);
  assert.equal(bow.ammo,7);assert.equal(s.arrows.length,1);
  assert.ok(s.arrows[0].vx>0 && Math.abs(s.arrows[0].vy)<.001);
});

test('Giriş · fasilə və keçiddən sonra köhnə göstərici hücumu diriltmir',()=>{
  for(const key of ['Escape','Tab']){
    const {bow,send,tick,tap}=bowInput();
    send('pointerdown',1,0);tick(120);assert.ok(bow.draw>0);
    tap(key);tap(key);
    send('pointermove',1,-1);tick(120);send('pointerup',0,0);tick(80);
    assert.equal(bow.draw,0);assert.equal(bow.ammo,8);
  }
});

test('Yay · qarışıq hücum düymələrinin hamısı buraxılanadək təkrar gərilmir',()=>{
  const {bow,send,tick,tap,press,release}=bowInput();
  press('Space');tick(120);send('pointerdown',1,0);tick(60);
  tap('ShiftRight');tick(60);assert.equal(bow.draw,0);
  send('pointerup',0,0);tick(60);assert.equal(bow.draw,0);
  send('pointerdown',1,0);release('Space');tick(60);assert.equal(bow.draw,0);
  send('pointerup',0,0);tick(60);assert.equal(bow.ammo,8);
  press('Space');tick(100);assert.ok(bow.draw>0);
  release('Space');tick(60);assert.equal(bow.ammo,7);
});

test('QA-102 · buraxılış və Tab arasındakı kadr oxun müəllifini, gücünü və sayını dəyişmir',()=>{
  for(const gap of [0,20]){
    const {bow,s,press,release,tap,tick}=bowInput();
    press('Space');tick(300);
    const power=bow.draw, t=s.t;assert.ok(power>0);
    release('Space');if(gap)tick(gap);
    tap('Tab');tick(60-gap);
    assert.equal(s.selected,'A01');assert.equal(bow.ammo,7);
    assert.equal(s.arrows.length,1);assert.equal(s.arrows[0].owner,'A05');
    assert.equal(s.arrows[0].damage,34+Math.round(power*30));
    const shots=s.events.filter(e=>e.type==='arrow' && e.id==='A05');
    assert.equal(shots.length,1);assert.equal(shots[0].t,t+.02);
    assert.equal(shots[0].accepted,t);assert.equal(shots[0].charge,1);
  }
});

test('QA-102 · siçanla atış keçid zamanı əvvəlki nişanı qoruyur və iki dəfə işləmir',()=>{
  const {bow,s,send,tap,tick}=bowInput();
  send('pointerdown',1,0,4,10);tick(120);
  send('pointerup',0,0);send('lostpointercapture',0,-1);
  tap('Tab');tap('Tab');tap('Tab');tick(60);
  assert.equal(s.selected,'A01');assert.equal(bow.ammo,7);
  assert.equal(s.arrows.length,1);
  assert.ok(s.arrows[0].vx>0 && Math.abs(s.arrows[0].vy)<.001);
  tick(500);tick(500);
  assert.equal(bow.ammo,7);
});

test('QA-102 · basılı düymə, eynianlı blok, fasilə və təkrar atış yaratmır',()=>{
  for(const action of ['held','shift','right','pause','reset']){
    const {bow,s,send,tap,press,release,tick,el}=bowInput();
    press('Space');tick(300);assert.ok(bow.draw>0);
    if(action!=='held')release('Space');
    if(action==='shift')tap('ShiftLeft');
    if(action==='right'){send('pointerdown',2,2);send('pointerup',0,2);}
    tap('Tab');release('Space');
    if(action==='pause'){tap('Escape');tap('Escape');}
    if(action==='reset'){tap('Escape');el('reset').onclick();}
    tick(100);
    assert.equal(s.selected,'A01');assert.equal(s.units[4].ammo,8,action);
    assert.equal(s.arrows.length,0,action);
  }
});

test('QA-102 · həmin addımda atıcının itkisi oxu kəsir, daha gec itki sahibi dəyişmir',()=>{
  for(const late of [false,true]){
    const {s,bow,press,release,tap,tick}=bowInput();
    press('Space');tick(300);release('Space');tap('Tab');
    if(late)tick(20);
    s.arrows.push({id:++s.serial,owner:'B05',x:bow.x,y:bow.y+.5,layer:0,vx:0,vy:-20,damage:100,life:1});
    tick(60);
    assert.equal(bow.hp,0);assert.equal(s.selected,'A01');
    assert.equal(bow.ammo,late?7:8);
    assert.equal(s.arrows.filter(a=>a.owner==='A05').length,late?1:0);
  }
});

test('QA-101 · Tab və göstərici itkisi sabit addımın vaxtını silmir',()=>{
  for(const interval of [16,39]){
    for(const action of ['Tab','pointercancel','none']){
      const {el,tick,tap,s}=host();
      el('go').onclick();
      for(let i=0;i<21;i++){
        if(i && action==='Tab')tap('Tab');
        if(i && action==='pointercancel'){
          el('field').pointerdown({button:0,pointerId:i,clientX:10,clientY:10});
          el('field').pointercancel({pointerId:i});
        }
        tick(interval);
      }
      assert.equal(s.selected,'A01');
      assert.equal(s.t,interval===16?.32:.8);
    }
  }
});

test('QA-114 · addım həddində eyni vaxt, həddən əvvəl sıfır addım',()=>{
  for(const [count,ms,expected] of [[1,19.999,0],[1,80,.08],[4,20,.08],
    [10,100,1],[50,20,1],[1,1000,1],[130,16,2.08]]){
    const {tick,el,s,tap}=host();
    el('go').onclick();
    for(let i=1;i<=count;i++){
      if(count===130 && i%13===0)tap('Tab');
      tick(ms);
    }
    assert.equal(s.t,expected);
  }
});

test('QA-101/110 · məcburi keçid həmin kadrda canı göstərir və qalan vaxtı saxlayır',()=>{
  for(const frames of [[900],Array(45).fill(20),[100,800]]){
    const g=host();
    g.el('bend').onclick();g.el('go').onclick();g.tick(0);
    g.tap('KeyQ');g.tap('Tab');g.press('KeyW');
    for(let i=0;i<6;i++)g.tick(800);
    assert.equal(g.s.t,4.8);assert.equal(g.s.selected,'A05');
    for(const delta of frames){
      g.tick(delta);
      if(g.s.selected==='A01'){
        const u=g.s.units.find(x=>x.id==='A01');
        assert.equal(g.el('unitTag').textContent,'A01');
        assert.equal(g.el('stats').textContent,u.hp+' / '+u.maxHp);
      }
    }
    assert.equal(g.s.t,5.7);assert.equal(g.s.selected,'A01');
  }
});

test('QA-104 · P və Esc davam edir, təkrarlanan düymə və fasilə vaxtı sayılmır',()=>{
  const {tick,tap,event,s,el}=host();
  el('go').onclick();
  for(const code of ['KeyP','Escape']){
    tick(16);tap(code);const t=s.t;
    event('keydown',{code,repeat:true,preventDefault(){}});
    tick(500);assert.equal(s.t,t);assert.equal(s.paused,true);
    tap(code);tick(4);
    assert.equal(s.paused,false);
    assert.equal(s.t,t+.02);
  }
  tick(16);tap('KeyP');el('reset').onclick();tick(4);
  assert.equal(s.t,0);
});

test('QA-107 · ekrandakı vaxt həqiqi nəzarəti qabaqlamır',()=>{
  const {tick,el,s,tap}=host();
  el('go').onclick();s.bots=false;
  Object.assign(s.units[1],{x:0,y:9});
  tick(20);
  s.zone.time=29.96;
  tap('KeyM');
  assert.equal(el('hold').textContent,'29,9 / 30 s');
  assert.equal(s.result,null);
  tick(40);
  assert.equal(s.result?.reason,'control');
  assert.equal(s.zone.time,30);
});

// Top and bottom bounds exclude the clock, messages and actions. Browser
// layout is checked separately. This fixture checks only camera projection.
const viewports=[
  [1366,768,120,100],[1280,800,120,100],[1024,600,96,86],
  [844,390,96,86],[640,480,96,86],[320,568,154,132],
  [256,454,110,120],[213,378,110,120],[160,284,110,120],
  [430,256,80,64],[454,256,80,64],[568,320,80,64],[619,400,80,64]
];
test('Xəritə · hər iki uc və künclər statusla düymələrin arasında qalır',()=>{
  const g=host();
  g.el('go').onclick();g.tap('KeyM');
  for(const [w,h,top,bottom] of viewports){
    g.resize(w,h);
    for(const x of [-8,4,20])for(const y of [-26,30]){
      const p=g.project(x,y,g.view);
      assert.ok(p.x>=6 && p.x<=w-6 && p.y>=top+6 && p.y<=h-bottom-6,
        w+'×'+h+' · '+x+','+y+' → '+p.x+','+p.y);
    }
  }
});
test('Dar döngə · oxçu, qapı və geniş yol kiçik ekranda da idarənin altında qalmır',()=>{
  const g=host();
  g.el('bend').onclick();g.el('go').onclick();g.tap('Tab');g.tick();
  const anchor=g.s.units.find(u=>u.id==='A05');
  const start=[anchor.x,anchor.y,g.s.t,anchor.ammo];
  for(const [w,h,top,bottom] of viewports){
    g.resize(w,h);
    for(const [x,y] of [[anchor.x,anchor.y],[0,0],[14,2],[0,4]]){
      const p=g.project(x,y,g.view);
      assert.ok(p.x>12 && p.x<w-12 && p.y>top+12 && p.y<h-bottom-12,
        w+'×'+h+' · '+x+','+y+' → '+p.x+','+p.y);
    }
  }
  assert.deepEqual([anchor.x,anchor.y,g.s.t,anchor.ammo],start);
});

test('Dar döngə · alçaq ekranda qapı və oxçunun sağındakı nişan daralmır',()=>{
  const g=host();
  g.el('bend').onclick();g.el('go').onclick();g.tap('Tab');g.tick();
  const a=g.s.units.find(u=>u.id==='A05');
  for(const [w,h] of [[430,256],[454,256],[568,320],[619,400]]){
    g.resize(w,h);
    const screen=(x,y)=>g.project(x,y,g.view);
    const right=screen(10,a.y),left=screen(a.x,a.y);
    assert.ok(screen(1.6,0).x-screen(-1.6,0).x>=20);
    assert.ok(right.x-left.x>60 && right.x<w-12);
    assert.ok(right.y>84 && right.y<h-66);
    assert.equal(g.s.selected,'A05');
    assert.equal(a.ammo,8);
  }
});

test('QA-117 · hər iki istiqamətdə atış buraxılışdan sonrakı hərəkətə dönmür',()=>{
  for(const sign of [-1,1]){
    const {send,tick,view,project,bow,s,el}=bowInput();
    const x=project(bow.x+sign*8,bow.y,view).x;
    const other=project(bow.x-sign*8,bow.y,view).x;
    send('pointerdown',1,0,4,x);
    tick(320);
    send('pointerup',0,0,4,x);
    send('pointermove',0,-1,4,other);
    el('field').pointercancel();
    tick(20);
    assert.equal(s.arrows.length,1);
    assert.equal(Math.sign(s.arrows[0].vx),sign);
    assert.equal(bow.ammo,7);
    assert.ok(Math.abs(Math.abs(s.arrows[0].vx)-21.2)<1e-8);
  }
});

test('QA-121 · kadr gəlməyən fasilədə nəzarət artmır, aktiv müddətin qalığı saxlanır',()=>{
  for(const restart of [false,true])for(const ms of [200,5000]){
    const g=host();
    g.el('go').onclick();
    g.s.bots=false;
    Object.assign(g.s.units[1],{x:0,y:9});
    g.tick(36);
    g.s.zone.time=29.94;
    g.document.hidden=true;g.event('visibilitychange');
    g.elapse(ms);
    g.document.hidden=false;g.event('visibilitychange');
    assert.equal(g.s.paused,true);
    g.el(restart?'reset':'go').onclick();
    g.tick(24);
    assert.equal(g.s.result,null);
    assert.equal(g.s.paused,false);
    assert.equal(g.s.t,restart?.02:.06);
    assert.equal(g.s.zone.time,restart?0:29.98);
  }
});

test('QA-112 · fasilədə, yekunda, ölçü və Canvas bərpasında yalnız lazım olan kadr çəkilir',()=>{
  for(const end of [false,true]){
    const g=host();
    g.el('go').onclick();g.tick(100);
    if(end){
      for(const u of g.s.units)if(u.side==='B')u.hp=0;
      g.tick(20);
      assert.equal(g.s.result.winner,'A');
    }else g.tap('Escape');
    g.tick();
    const start=g.draws;
    for(let i=0;i<30;i++)g.tick();
    assert.equal(g.draws,start);
    g.resize(1024,768);g.tick();
    assert.equal(g.draws,start+1);
    g.el('field').contextrestored();g.tick();g.tick();
    assert.equal(g.draws,start+2);
    g.el('go').onclick();g.tick(100);
    assert.equal(g.draws,start+3);
    assert.equal(g.s.paused,false);
  }
});

test('QA-109 · əmr alan itəndə düymələr sönür, başqa dəstə seçəndə açılır',()=>{
  const g=host(),buttons=g.document.querySelectorAll('[data-order]');
  g.resize(640,480);
  g.el('go').onclick();g.tap('Digit3');
  assert.ok(buttons.every(b=>!b.disabled));
  g.s.units.find(u=>u.id==='A06').hp=0;
  g.tick(100);g.tap('Digit3');
  assert.ok(buttons.every(b=>b.disabled));
  assert.equal(g.el('orderReason').hidden,false);
  assert.match(g.el('orderReason').textContent,/Dəstədə/);
  g.tap('Digit2');
  assert.ok(buttons.every(b=>!b.disabled));assert.ok(g.el('orderReason').hidden);
  for(const u of g.s.units)if(u.side==='A' && u.id!=='A05')u.hp=0;
  g.tick();
  assert.ok(buttons.every(b=>b.disabled));
  assert.equal(g.el('orderReason').textContent,'Əmr alan qalmayıb');
  g.tap('Escape');g.el('reset').onclick();
  assert.ok(buttons.every(b=>!b.disabled));assert.ok(g.el('orderReason').hidden);
});

test('QA-123 · komandirin itən göstəricisi əvvəlki oxçunun qəbul edilmiş atışını silmir',()=>{
  for(const end of ['pointercancel','lostpointercapture']){
    for(const leader of ['A01','A02']){
      const {s,bow,press,release,send,tap,tick}=bowInput();
      if(leader==='A02'){s.units[0].hp=0;tick(20);}
      press('Space');tick(300);release('Space');tap('Tab');
      assert.equal(s.selected,leader);
      send('pointerdown',2,2);send(end,0,-1);
      tick(40);
      assert.equal(bow.ammo,7);assert.equal(s.arrows.length,1);
      assert.equal(s.arrows[0].owner,'A05');
      assert.equal(s.units.find(u=>u.id===leader).block,false);
    }
  }
});

test('QA-123 · göstərici sahibi, yad və çatışmayan ID fərqləndirilir',()=>{
  for(const end of ['pointercancel','lostpointercapture']){
    const {el,s,bow,send,tick}=bowInput();
    el('field').pointerdown({button:0,buttons:1});
    send('pointerdown',1,0,4);tick(140);
    el('field')[end]();el('field')[end]({});send(end,0,-1,5);tick(60);
    assert.ok(bow.draw>.14);
    send(end,0,-1,4);tick(60);
    assert.equal(bow.draw,0);assert.equal(bow.ammo,8);assert.equal(s.arrows.length,0);
    send('pointerdown',1,0,8);tick(120);send(end,0,-1,4);
    send('pointerup',0,0,8);tick(40);
    assert.equal(bow.ammo,7);assert.equal(s.arrows.length,1);
  }
});
test('QA-124 · 32 və 33 addımda döngə ilə başqa yerdəki süvari ayrı müşahidələrdir',()=>{
  for(const n of [32,33]){
    const g=host(()=>.75);
    g.el('bend').onclick();g.el('go').onclick();
    g.tap('Digit4');g.tap('KeyE');
    for(let i=0;i<n;i++)g.tick(20);
    g.tap('Tab');g.tick(0);
    const {intel}=g.s, road=()=>g.el('road').textContent;
    assert.equal(intel.road,null);
    assert.equal(intel.seen.B06?.t,n===33 ? .66 : undefined);
    assert.equal(intel.bendCheck?.t,g.s.t);
    assert.match(road(),/Döngədə süvari görünmədi/);
    assert.equal(road().includes('Başqa yerdə göründü'),n===33);
    assert.match(g.el('clue').textContent,/A03/);
    const note=road();
    g.tap('KeyM');g.tick(0);
    assert.equal(road(),note);
    g.tap('Tab');g.tick(100);
    assert.equal(road(),note);
    g.tap('Escape');g.el('reset').onclick();g.tick(0);
    assert.equal(road(),'Geniş yolu yoxla');
  }
});
test('QA-124 · döngə görünmürsə başqa yerdə görünən süvari yolu açmır',()=>{
  const g=host(()=>.75);
  g.el('bend').onclick();g.el('go').onclick();
  g.tap('Digit4');g.tap('KeyE');g.tick(800);g.tick(800);
  g.tap('Tab');g.tick(0);
  assert.equal(g.s.intel.seen.B06.viewer,'A05');
  assert.equal(g.s.intel.seen.B06.t,1.6);
  assert.equal(g.s.intel.bendCheck,null);
  assert.equal(g.s.intel.road,null);
  assert.equal(g.el('road').textContent,'Geniş yolu yoxla');
  g.tap('KeyM');g.tick(0);
  assert.equal(g.el('road').textContent,'Geniş yolu yoxla');
});

test('QA-131 · fasilə kadrı gözləmədən son aktiv müddət əvvəlki hərəkətə aiddir',()=>{
  for(const action of ['Escape','KeyP','blur','button','hidden']){
    const g=host();g.el('go').onclick();
    const leader=g.s.units[0],x=leader.x;
    g.press('KeyD');g.tick(15);g.elapse(6);
    if(action==='button')g.el('pause').onclick();
    else if(action==='blur')g.event('blur');
    else if(action==='hidden'){g.document.hidden=true;g.event('visibilitychange');}
    else g.tap(action);
    assert.equal(g.s.t,.02);
    assert.ok(Math.abs(leader.x-x-.118)<1e-8);
    assert.equal(g.s.paused,true);
    g.elapse(5000);g.document.hidden=false;g.event('visibilitychange');g.el('go').onclick();
    g.press('KeyA');g.tick(18);
    assert.equal(g.s.t,.02);
    g.tick(1);
    assert.equal(g.s.t,.04);
    assert.ok(Math.abs(leader.x-x)<1e-8);
  }
});

test('QA-131 · fasilə istəyində bitən döyüşün yekunu dəyişdirilmir',()=>{
  const g=host();g.el('go').onclick();
  g.s.bots=false;
  Object.assign(g.s.units[1],{x:0,y:9});
  g.tick(20);g.s.zone.time=29.98;
  g.tick(15);g.elapse(5);g.tap('Escape');
  assert.equal(g.s.result?.winner,'A');
  g.el('pause').onclick();g.event('blur');g.tick(5000);
  assert.equal(g.el('title').textContent,'Qələbə');
  assert.equal(g.el('summary').hidden,false);
  assert.equal(g.s.events.filter(e=>e.type==='result').length,1);
});

test('QA-135 · düymədən qabaq tamamlanmış addımlar köhnə idarə ilə hesablanır',()=>{
  for(const key of ['KeyD','ArrowRight']){
    const g=host();g.el('go').onclick();
    const u=g.s.units[0], x=u.x;
    g.elapse(400);g.press(key);
    assert.equal(g.s.t,.4);assert.equal(u.x,x);
    g.elapse(21);g.release(key);g.tick(19);
    assert.equal(g.s.t,.44);assert.ok(Math.abs(u.x-x-.118)<1e-8);
  }
});

test('QA-135 · əmr, Tab və HUD düymələri keçmiş hərəkəti dəyişmir',()=>{
  function play(method,frame){
    const g=host();g.el('go').onclick();
    const jump=ms=>frame?g.tick(ms):g.elapse(ms);
    g.press('KeyW');jump(180);
    if(method==='key')g.tap('Tab');else g.el('swap').onclick();
    g.release('KeyW');jump(220);
    if(method==='key')g.tap('KeyE');else g.document.querySelectorAll('[data-order]').find(b=>b.dataset.order==='advance').onclick();
    g.tick(20);
    return [g.s.selected,g.s.t,Array.from(g.s.units,u=>[u.id,u.x,u.y,u.order])];
  }
  for(const method of ['key','click'])assert.deepEqual(play(method,false),play(method,true));
});

test('QA-135 · gərilmə, siçan düymələri və göstərici itkisi kadrdan asılı deyil',()=>{
  function play(end,frame){
    const g=bowInput();
    const jump=ms=>frame?g.tick(ms):g.elapse(ms);
    jump(180);g.send('pointerdown',1,0);jump(140);
    g.send(end,end==='pointermove'?3:0,end==='pointermove'?2:0);
    const at=[g.bow.draw,g.s.t,g.bow.ammo];
    g.tick(60);
    return [...at,g.bow.draw,g.bow.ammo,Array.from(g.s.arrows,a=>[a.x,a.y])];
  }
  for(const end of ['pointerup','pointermove','pointercancel','lostpointercapture'])
    assert.deepEqual(play(end,false),play(end,true),end);
});

test('QA-135 · hökm çıxan anda gecikmiş idarə nə əmr, nə keçid yaradır',()=>{
  for(const input of [g=>g.tap('Tab'),g=>g.tap('KeyE'),g=>g.el('swap').onclick(),
      g=>g.el('field').pointerdown({pointerId:2,button:0,clientX:55,clientY:77})]){
    const g=host();g.el('go').onclick();g.s.bots=false;
    Object.assign(g.s.units[1],{x:0,y:9});
    g.tick(20);g.s.zone.time=29.98;g.elapse(21);
    input(g);
    assert.equal(g.s.result?.winner,'A');
    assert.equal(g.s.selected,'A01');
    assert.equal(g.s.units[1].order,'hold');
    assert.equal(g.el('title').textContent,'Qələbə');
    assert.match(g.el('totals').textContent,/^0 əmr +· +0 keçid/);
  }
});

test('Fokus · gərilmiş yaydan və ya Enter-dən qalan təkrar yeni döyüş açmır',()=>{
  for(const code of ['Space','Enter','NumpadEnter']){
    const g=host();g.el('go').onclick();g.tap('Tab');
    g.press(code);g.tick(220);g.tap('Escape');
    g.document.activeElement={tagName:'BUTTON',blur(){}};
    const at=g.s.t;
    let clicks=0;
    function dispatch(key,repeat){
      let blocked=false;
      g.event('keydown',{code:key,repeat,preventDefault(){blocked=true;}});
      if(!blocked && key===code){clicks++;g.el('reset').onclick();}
      return blocked;
    }
    assert.equal(dispatch('Tab',false),false);
    assert.equal(dispatch(code,true),true);
    g.release(code);g.tick(100);
    assert.equal(clicks,0);assert.equal(g.s.id,1);
    assert.equal(g.s.t,at);assert.equal(g.s.paused,true);
    assert.equal(g.s.units[4].ammo,8);
    assert.equal(dispatch(code,false),false);
    assert.equal(clicks,1);assert.equal(g.s.id,2);
    assert.equal(g.s.paused,false);
  }
});

test('R02 · oxçu komandanlığı alanda keçid sönür, yay və əmr ayrı qalır',()=>{
  const g=host();g.el('go').onclick();g.tap('Tab');
  const bow=g.s.units.find(u=>u.id==='A05');
  for(const u of g.s.units)if(u.side==='A'&&u.n<5)u.hp=0;
  g.tick(20);
  assert.equal(g.s.commanders.A,'A05');assert.equal(g.s.selected,'A05');
  assert.equal(g.el('swap').disabled,true);
  g.tap('Digit3');g.tap('KeyE');
  assert.equal(g.s.units.find(u=>u.id==='A06').order,'advance');
  g.s.units.find(u=>u.id==='A06').hp=0;g.tick(20);
  g.press('Space');g.tick(240);
  assert.ok(bow.draw>0);assert.match(g.el('tip').textContent,/Gərilmə/);
  assert.equal(g.el('orderReason').textContent,'Əmr alan qalmayıb');
  g.release('Space');g.tick(40);assert.equal(bow.ammo,7);
  g.tap('Escape');g.el('reset').onclick();
  assert.equal(g.s.selected,'A01');assert.equal(g.el('swap').disabled,false);
});

test('İtki · müşahidə paneli ölən oxçuya keçməyi və itirilmiş süvariyə əmr verməyi istəmir',()=>{
  for(const scenario of ['bend','open']){
    const g=host();g.el(scenario).onclick();g.el('go').onclick();g.tick(20);
    g.s.bots=false;
    const clue=()=>g.el('clue').textContent;
    const hit=id=>{
      const u=g.s.units.find(u=>u.id===id);
      g.s.arrows.push({id:++g.s.serial,owner:'B05',x:u.x,y:u.y,vx:28,vy:0,damage:u.hp,life:1,layer:0});
      g.tick(20);assert.equal(u.hp,0);
    };
    if(scenario==='bend'){
      assert.match(clue(),/Tab/);
      hit('A05');
      assert.doesNotMatch(clue(),/Tab|oxçu/i);
      assert.equal(g.el('swap').disabled,true);
    }else{
      assert.match(clue(),/3 ilə/);
      hit('A06');
      assert.doesNotMatch(clue(),/3 ilə|süvarini seç/);
      assert.match(g.el('road').textContent,/süvari göründü/);
    }
    assert.ok(clue().length>0);
  }
});

test('Oxçunun göstəricisi · ilk addım, tam gərmə, atış və ləğv bir kadrda görünür',()=>{
  for(const [width,height] of [[1366,768],[800,600],[320,568]]){
    const g=bowInput();g.resize(width,height);g.s.bots=false;
    const bar=()=>g.el('stats').textContent,tip=()=>g.el('tip').textContent;
    const read=()=>width<=1030||height<=620?bar():tip();
    g.press('Space');g.tick(20);
    assert.match(read(),/\b2%/);
    g.tick(220);assert.match(read(),/24%/);
    g.tick(760);assert.match(read(),/100%/);
    g.release('Space');g.tick(20);
    assert.doesNotMatch(read(),/%/);assert.match(bar(),/7 ox/);
    g.tick(880);g.press('Space');g.tick(200);assert.match(read(),/20%/);
    g.press('ShiftLeft');g.tick(20);assert.doesNotMatch(read(),/%/);
    g.release('ShiftLeft');g.release('Space');g.tick(60);
    assert.equal(g.bow.ammo,7);
  }
});

test('Meydan və saat · giriş, çıxış və saniyə dəyişikliyi ilk göstərilən kadrdadır',()=>{
  const g=host();g.el('go').onclick();g.s.bots=false;
  const u=g.s.units[0];
  Object.assign(u,{x:5.05,y:9});
  g.press('KeyA');g.tick(20);g.release('KeyA');
  assert.equal(g.s.zone.side,'A');assert.equal(g.el('status').textContent,'Meydan səndədir');
  g.press('KeyD');g.tick(20);g.release('KeyD');
  assert.equal(g.s.zone.side,null);assert.equal(g.el('status').textContent,'Meydan boşdur');
  assert.equal(g.el('hold').textContent,'');assert.equal(g.el('progress').style.width,'0%');
  g.tick(940);assert.equal(g.el('clock').textContent,'06:00');
  g.tick(20);assert.equal(g.s.t,1);assert.equal(g.el('clock').textContent,'05:59');
});

test('Görünən rəqib sayı və can zolağı kadrda döyüş vəziyyətinə uyğundur',()=>{
  const g=host();g.el('open').onclick();g.el('go').onclick();g.tick(0);
  const s=g.s,u=s.units[0];s.bots=false;
  for(const v of s.units)if(v.side==='B')Object.assign(v,{x:2*v.n,y:29});
  Object.assign(u,{x:13,y:-10});
  Object.assign(s.units.find(v=>v.id==='B06'),{x:13,y:12.05});
  g.tap('KeyM');assert.equal(g.el('enemy').textContent,'0');
  s.arrows.push({id:++s.serial,owner:'B05',x:u.x,y:u.y,vx:28,vy:0,damage:35,life:1,layer:0});
  g.press('KeyW');g.tick(20);g.release('KeyW');
  assert.equal(u.hp,105);assert.equal(g.el('enemy').textContent,'1');
  assert.equal(g.el('bar').style.width,'75%');
  assert.match(g.el('stats').textContent,/105/);
  g.press('KeyS');g.tick(20);g.release('KeyS');
  assert.equal(g.el('enemy').textContent,'0');
});

test('QA-114/135 · klaviatura və siçan hadisəsi görünən kadr sayılmır',()=>{
  for(const gap of [1000,1001])for(const action of ['key','pointer','map','release']){
    const g=host();g.el('go').onclick();g.tick(20);
    const field=g.el('field'),point={pointerId:7,clientX:270,clientY:410};
    if(action==='pointer')field.pointerdown({...point,button:0});
    if(action==='release')g.press('KeyW');
    g.elapse(500);
    if(action==='key')g.tap('Digit2');
    if(action==='pointer')field.pointermove({...point,buttons:3});
    if(action==='map')g.el('map').onclick();
    if(action==='release')g.release('KeyW');
    assert.equal(g.s.t,.52);assert.ok(!g.s.paused);
    g.tick(gap-500);
    assert.equal(g.s.paused,gap>1000,action+' '+gap);
    assert.equal(g.s.t,gap>1000 ? .52 : 1.02);
    if(g.s.paused){
      g.elapse(5000);g.tap('KeyP');g.tick(20);
      assert.ok(!g.s.paused);assert.equal(g.s.t,.54);
      assert.equal(g.s.units[0].block,false);
    }
  }
});

test('QA-114/135 · kadr gəlmirsə ardıcıl girişlər gecikmiş əmri qəbul etdirmir',()=>{
  const g=host();g.el('go').onclick();
  g.elapse(400);g.tap('Digit2');g.elapse(400);g.tap('KeyM');
  assert.equal(g.s.t,.8);
  g.elapse(201);g.tap('KeyE');
  assert.ok(g.s.paused);assert.equal(g.s.t,.8);
  assert.equal(g.s.events.filter(e=>e.type==='order').length,0);
  g.tick(200);g.tap('KeyP');g.tick(20);
  assert.equal(g.s.t,.82);
  g.tap('KeyE');
  assert.equal(g.s.events.filter(e=>e.type==='order').length,1);
});

test('QA-114/R01a · itmiş kadrın arasındakı dəstə seçimi gizli məğlubiyyət yaratmır',()=>{
  for(const gap of [1001,1000]){
    const g=host();g.el('go').onclick();
    for(let i=0;i<66;i++)g.tick(500);
    g.tick(400);g.elapse(500);g.tap('Digit2');
    assert.equal(g.s.t,33.9);assert.equal(g.s.result,null);
    g.tick(gap-500);
    if(gap===1001){
      assert.equal(g.s.result,null);assert.equal(g.s.t,33.9);
      assert.equal(g.el('title').textContent,'Fasilə');
      g.tap('KeyP');g.tick(500);
    }
    assert.equal(g.s.result?.winner,'B');
    assert.equal(g.s.events.filter(e=>e.type==='result').length,1);
  }
});

test('QA-114 · qonşu kadr işi gecikəndə fasilə real keçmiş vaxtı hesablayır',()=>{
  for(const input of [false,true])for(const [prior,gap,lag] of [[0,1050,180],[180,860,0],[50,1000,0],[0,1001,50]]){
    const g=host();g.el('go').onclick();
    g.tick(300,prior);
    assert.equal(g.s.t,.3);
    if(input){g.elapse(340);g.tap('Tab');g.tap('Tab');}
    g.tick(gap-(input?340:0),lag);
    assert.equal(g.s.paused,gap>1000);
    const ms=gap>1000?(input?340:0):gap;
    assert.equal(g.s.t,(300+ms)/1000);
    assert.equal(g.s.selected,'A01');
  }
});

test('QA-121 · fasilədən sonra köhnə kadr möhürü yeni gedişin vaxtını udmur',()=>{
  const g=host();g.el('go').onclick();g.tick(20);g.tap('KeyP');
  g.elapse(2500);g.tap('KeyP');g.tick(40,180);
  assert.equal(g.s.t,.06);assert.equal(g.s.paused,false);
  g.tick(860,0);assert.equal(g.s.t,.92);
  assert.equal(g.s.paused,false);
});
test('QA-114 · kəsrli vaxt başlanğıcından düz 1000 ms gecikmə fasilə deyil',()=>{
  for(const gap of [1000,1000.001])for(const split of [false,true]){
    const g=host();g.tick(.4);g.el('go').onclick();
    if(split){g.elapse(500);g.tap('Tab');g.tap('Tab');}
    g.tick(gap-(split?500:0));
    assert.equal(g.s.paused,gap>1000);
    assert.equal(g.s.t,gap>1000 ? (split ? .5 : 0) : 1);
  }
});

test('Oxçu · növbəti oxun vaxtı geniş və kiçik ekranda atışdan dərhal sonra görünür',()=>{
  for(const [width,height] of [[1366,768],[1030,768],[1031,620],[320,568],[568,320]]){
    const g=bowInput();g.resize(width,height);g.s.bots=false;
    const stats=()=>g.el('stats').textContent, tip=()=>g.el('tip').textContent;
    const visible=()=>width<=1030 || height<=620?stats():tip();
    g.press('Space');g.tick(320);g.release('Space');g.tick(20);
    g.press('Space');
    for(const [ms,left] of [[0,'0,86 s'],[440,'0,42 s'],[400,'0,02 s']]){
      g.tick(ms);assert.match(stats(),/7 ox/);
      assert.ok(visible().includes(left),visible());
      assert.doesNotMatch(tip(),/Yayı gər/);
      assert.equal(g.bow.draw,0);
    }
    g.tick(20);assert.doesNotMatch(visible(),/\d,\d/);assert.match(tip(),/Yayı gər/);
    g.tick(20);assert.match(visible(),/2%/);
    g.release('Space');g.tick(20);
    assert.equal(g.bow.ammo,6);assert.ok(visible().includes('0,86 s'));
  }
});

test('Oxçu · gözləmə vaxtı blok, idarə keçidi və boş oxqabı məlumatını örtmür',()=>{
  const g=bowInput();g.s.bots=false;g.resize(320,568);
  const stats=()=>g.el('stats').textContent;
  g.press('Space');g.tick(200);g.release('Space');g.tick(20);
  assert.match(stats(),/0,86 s/);
  g.press('ShiftLeft');g.tick(240);assert.match(stats(),/Blok/);
  g.release('ShiftLeft');g.tick(20);assert.match(stats(),/0,60 s/);
  g.tap('Tab');g.tick(20);assert.doesNotMatch(stats(),/ox|0,58 s/);
  g.tap('Tab');g.tick(20);assert.match(stats(),/0,56 s/);
  g.tick(560);
  g.bow.ammo=1;
  g.press('Space');g.tick(200);g.release('Space');g.tick(20);
  assert.equal(g.bow.ammo,0);assert.doesNotMatch(stats(),/0,86 s/);
  assert.match(g.el('tip').textContent,/Zərbə/);
});

test('Oxçu · blokdan sonra yeni gərmə üçün basılı qalan bütün hücum düymələrini burax',()=>{
  for(const [width,height] of [[1366,768],[320,568]])for(const mouseFirst of [false,true]){
    const {el,s,resize,bow,send,tick,press,release}=bowInput();s.bots=false;
    resize(width,height);
    const tip=()=>el('tip').textContent,stats=()=>el('stats').textContent;
    const prompt=()=>width<1030?stats():tip();
    press('Space');tick(80);send('pointerdown',1,0);tick(20);
    assert.match(prompt(),/10%/);
    press('ShiftLeft');tick(20);
    assert.equal(bow.draw,0);assert.match(stats(),/Blok/);assert.doesNotMatch(tip(),/Yayı gər/);
    release('ShiftLeft');tick(20);
    assert.match(prompt(),/burax/i);
    const keyUp=()=>release('Space'),mouseUp=()=>send('pointerup',0,0);
    (mouseFirst?mouseUp:keyUp)();tick(100);
    assert.match(prompt(),/burax/i);assert.doesNotMatch(tip(),/Yayı gər/);
    assert.equal(bow.ammo,8);assert.equal(bow.draw,0);
    (mouseFirst?keyUp:mouseUp)();tick(0);
    assert.doesNotMatch(stats(),/Burax/);assert.match(tip(),/Yayı gər/);
    press('Space');tick(80);assert.match(prompt(),/8%/);
    release('Space');tick(20);assert.equal(bow.ammo,7);
    assert.equal(s.events.filter(e=>e.type==='arrow').length,1);
  }
});

test('Oxçu · blok tək basılanda və ya ləğvdən sonra fasilə veriləndə yeni gərmə açıqdır',()=>{
  const {el,s,bow,press,release,tick,tap}=bowInput();s.bots=false;
  const tip=()=>el('tip').textContent;
  press('ShiftLeft');tick(20);assert.match(tip(),/Bloku burax/);
  release('ShiftLeft');tick(20);assert.match(tip(),/Yayı gər/);
  press('Space');tick(80);press('ShiftLeft');tick(20);release('ShiftLeft');tick(20);
  assert.match(tip(),/burax/i);
  tap('KeyP');release('Space');tap('KeyP');tick(20);
  assert.match(tip(),/Yayı gər/);
  assert.equal(bow.draw,0);assert.equal(bow.ammo,8);
});

function aimingGame(random=()=>.25){
  const g=host(random);
  g.el('bend').onclick();g.el('go').onclick();
  g.tap('Tab');g.tick(0);g.s.bots=false;
  const u=g.s.units.find(v=>v.id==='A05');
  const clue=()=>g.el('clue').textContent;
  const point=(type,x,y)=>{
    const p=g.project(x,y,g.view);
    g.el('field')[type]({pointerId:21,buttons:type==='pointerup'?0:1,
      button:0,clientX:p.x,clientY:p.y});
    g.tick(20);
  };
  return {...g,u,clue,point};
}

test('Nişan · gərilən yayda köhnə A03 xəbəri ilə hazırkı istiqamət ayrılır',()=>{
  const {s,u,clue,point,tap,tick}=aimingGame();
  assert.match(clue(),/A03/);
  point('pointerdown',0,-4);assert.equal(clue(),'Nişan · Dost A03');
  point('pointermove',-2,-5);assert.equal(clue(),'Nişan · Divar');
  point('pointermove',14,2);assert.equal(clue(),'Nişan · Rəqib');
  point('pointermove',10,u.y);assert.equal(clue(),'Nişan · Dost A06');
  point('pointermove',-5,u.y);assert.equal(clue(),'Nişan · Hədəf görünmür');
  tap('KeyM');tick(0);assert.equal(clue(),'Nişan · Hədəf görünmür');
  assert.equal(s.intel.shield.id,'A03');assert.equal(u.ammo,8);
  tap('ShiftLeft');tick(20);assert.match(clue(),/A03 atış xəttini kəsdi/);
  point('pointerup',10,u.y);assert.equal(u.ammo,8);assert.equal(s.arrows.length,0);
});

test('Nişan · baxışdan kənar düşmən, başqa qat və itki gizli qalır',()=>{
  for(const x of [null,22.01,22.8,12]){
    const {s,u,point,clue,tap,tick}=aimingGame(()=>.75);
    Object.assign(u,{x:-4,y:-10});tick(20);
    const v=s.units.find(v=>v.id==='B04');
    if(x!==null)Object.assign(v,{x:u.x+x,y:u.y,layer:x===12?1:0});
    point('pointerdown',10,u.y);tick(980);
    assert.equal(clue(),'Nişan · Hədəf görünmür');
    tap('KeyM');tick(0);point('pointermove',10,u.y);
    assert.equal(clue(),'Nişan · Hədəf görünmür');
    Object.assign(v,{x:u.x+12,y:u.y,layer:0});tick(20);
    assert.equal(clue(),'Nişan · Rəqib');
    v.hp=0;tick(20);assert.equal(clue(),'Nişan · Hədəf görünmür');
    assert.equal(u.ammo,8);
  }
});

test('Nişan · atış və ləğv addımlararası kadrda əvvəlki hədəfi saxlamır',()=>{
  for(const action of ['up','lost','shift','right','space']){
    const {s,u,point,clue,press,release,tick,el}=aimingGame();
    const field=el('field');
    if(action==='space'){press('Space');tick(20);}
    else point('pointerdown',14,2);
    assert.match(clue(),/^Nişan/);assert.ok(u.draw>0);
    const before=s.t;
    const p={pointerId:21,clientX:100,clientY:200};
    if(action==='up')field.pointerup({...p,buttons:0,button:0});
    if(action==='lost')field.lostpointercapture(p);
    if(action==='shift')press('ShiftRight');
    if(action==='right')field.pointermove({...p,buttons:3,button:2});
    if(action==='space')release('Space');
    assert.equal(u.draw,0);
    for(const ms of [0,1,18]){
      tick(ms);
      assert.equal(s.t,before);
      assert.doesNotMatch(clue(),/^Nişan/);
      assert.doesNotMatch(el('tip').textContent,/%/);
      assert.equal(u.ammo,8);
    }
    tick(1);
    assert.equal(u.ammo,action==='up'||action==='space'?7:8);
  }
});

test('Oxçuya keçid · atışdan sonra hazırlıq vaxtı ilə zidd göstəriş yoxdur',()=>{
  const g=bowInput();g.s.bots=false;
  const note=()=>g.el('notice').textContent;
  assert.match(note(),/oxçu/i);
  assert.match(g.el('tip').textContent,/Yayı gər/);
  g.press('Space');g.tick(80);g.release('Space');g.tick(20);
  assert.equal(g.bow.ammo,7);
  assert.match(g.el('tip').textContent,/0,86 s/);
  assert.doesNotMatch(note(),/gər|burax/i);
  g.tap('Tab');assert.match(note(),/Komandir/);
  g.tap('Tab');g.tick(20);
  assert.match(note(),/oxçu/i);
  assert.doesNotMatch(note(),/gər|burax/i);
  g.tick(840);assert.match(g.el('tip').textContent,/Yayı gər/);
  g.tap('Digit2');g.tap('KeyE');
  assert.match(note(),/Piyadalar/);
});

test('Oxçuya keçid · son oxdan sonra xəbərdarlıq və yeni raund',()=>{
  const g=bowInput();g.s.bots=false;g.bow.ammo=1;
  g.send('pointerdown',1,0);g.tick(80);g.send('pointerup',0,0);g.tick(20);
  assert.equal(g.bow.ammo,0);
  g.tap('Tab');g.el('swap').onclick();g.tick(20);
  assert.match(g.el('notice').textContent,/ox qalmayıb/i);
  assert.doesNotMatch(g.el('notice').textContent,/gər|burax/i);
  assert.match(g.el('tip').textContent,/Zərbə/);
  g.tap('Escape');g.tap('Escape');g.tick(20);
  assert.doesNotMatch(g.el('notice').textContent,/gər|burax/i);
  g.tap('Escape');g.el('reset').onclick();g.tick(20);
  g.tap('Tab');g.tick(20);
  assert.match(g.el('stats').textContent,/8 ox/);
  assert.doesNotMatch(g.el('notice').textContent,/qalmayıb/i);
});

// Eight genuine draws and releases. Keep all bots active during the HUD test.
function spendArrows(early=false){
  const g=host();g.el('go').onclick();g.tap('Tab');g.tick(0);
  for(let n=1;n<=8;n++){
    g.press('Space');g.tick(20);g.release('Space');
    if(n===8 && early){g.tap('Tab');g.tap('Tab');}
    g.tick(20);
    if(n<8)g.tick(860);
  }
  if(!early){g.tap('Tab');g.tap('Tab');}
  assert.equal(g.s.selected,'A05');
  assert.equal(g.s.t,6.34);
  assert.equal(g.s.events.filter(e=>e.type==='arrow'&&e.id==='A05').length,8);
  const u=g.s.units.find(v=>v.id==='A05');
  assert.equal(u.ammo,0);assert.equal(u.cool,.86);
  return {g,u};
}

test('R02 · səkkizinci oxun buraxılışı ətrafında iki Tab yay göstərişini saxlamır',()=>{
  for(const early of [false,true]){
    const {g}=spendArrows(early);
    for(const ms of [0,820,40]){
      g.tick(ms);
      assert.match(g.el('stats').textContent,/0 ox/);
      assert.match(g.el('tip').textContent,/Zərbə/);
      assert.doesNotMatch(g.el('notice').textContent,/gər|burax/i);
    }
  }
});

function meleeAfterShot(only){
  const {g,u}=spendArrows(true);
  const v=g.s.units.find(w=>w.id==='B02');
  g.s.bots=false;
  // Isolate melee from the earlier arrow, which flew north.
  Object.assign(v,{x:u.x+1.4,y:u.y,hp:21});
  for(const fighter of g.s.units)
    if(fighter!==u && fighter!==v && (only || fighter.side==='B'))fighter.hp=0;
  u.hp=39;
  return {g,u,v};
}

test('R01b/R06 · son oxdan sonra tək basış, davamlı hücum və son zərbə',()=>{
  for(const [input,ms,winner] of [
    ['tap',860,'B'],['held',859,'B'],['held',860,null],['held',861,'A'],
    ['edge',860,null],['late',860,'B']
  ]){
    const {g,u,v}=meleeAfterShot(true);
    g.tick(820);
    g.s.arrows.push({id:++g.s.serial,owner:'B05',x:u.x,y:u.y-u.r-.045-28*(ms-820)/1000,
      vx:0,vy:28,damage:39,life:1,layer:0});
    if(input==='tap')g.tap('Space');
    if(input==='held')g.press('Space');
    g.tick(20);assert.equal(v.hp,21);
    if(input==='edge')g.tap('Space');
    g.elapse(20);g.tap(input==='late'?'Space':'KeyE');g.tick(20);
    assert.equal(g.s.t,ms<860?7.199:7.2);
    assert.equal(g.s.result.winner,winner);
    assert.equal(g.s.result.reason,winner?'loss':'double');
    assert.equal(g.s.events.filter(e=>e.type==='result').length,1);
    assert.equal(g.s.events.filter(e=>e.type==='hit'&&e.id==='B02').length,winner==='B'?0:1);
    assert.equal(g.el('title').textContent,winner==='B'?'Məğlubiyyət':winner?'Qələbə':'Heç-heçə');
  }
});

test('R02 · son zərbədən əvvəlki əmr bir dəfə, hökmlə eyni vaxtda və sonra sıfır dəfə',()=>{
  for(const gap of [859,860,861]){
    const {g}=meleeAfterShot(false);
    g.press('Space');g.elapse(gap);g.tap('KeyE');g.tick(20);
    assert.equal(g.s.result.winner,'A');
    assert.equal(g.s.t,7.2);
    assert.equal(g.s.events.filter(e=>e.type==='order'&&e.issuer==='A01').length,gap<860?1:0);
    assert.equal(g.s.events.filter(e=>e.type==='result').length,1);
  }
});

test('Zərbəyə qalan vaxt · son oxdan sonra erkən basış və hazır zərbə',()=>{
  for(const early of [true,false]){
    const {g,u}=spendArrows(early);
    g.resize(320,568);
    const hint=g.el('tip');
    for(const [step,left] of [[0,'0,86 s'],[320,'0,54 s'],[500,'0,04 s'],[20,'0,02 s']]){
      g.tap('Space');g.tick(step);
      assert.ok(hint.textContent.includes('Zərbəyə '+left),hint.textContent);
      assert.ok(hint.classList.strike);
      assert.equal(u.ammo,0);
    }
    g.tap('Space');g.tick(20);
    assert.equal(u.attack,.24);
    assert.match(hint.textContent,/0,61 s/);
    g.tick(600);assert.match(hint.textContent,/0,01 s/);
    g.tick(20);assert.match(hint.textContent,/Boşluq · Zərbə/);
    assert.ok(!hint.classList.strike);
  }
});

test('Zərbəyə qalan vaxt · sərkərdə, blok, fasilə və oxçuya keçid',()=>{
  const g=host();g.el('go').onclick();
  const tip=g.el('tip');
  g.tap('Space');g.tick(20);
  assert.match(tip.textContent,/Zərbəyə 0,61 s/);
  g.tap('Escape');g.tick(500);g.tap('Escape');g.tick(0);
  assert.match(tip.textContent,/0,61 s/);
  g.tap('Tab');g.tick(20);
  assert.ok(!tip.classList.strike);
  assert.match(tip.textContent,/Yayı gər/);
  g.tap('Tab');g.tick(20);assert.match(tip.textContent,/0,57 s/);
  g.press('ShiftLeft');g.tick(240);
  assert.match(g.el('stats').textContent,/Blok/);
  assert.match(tip.textContent,/0,33 s/);
  g.tick(340);assert.match(tip.textContent,/Bloku burax/);
  g.release('ShiftLeft');g.tick(20);
  assert.match(tip.textContent,/Boşluq · Zərbə/);
  assert.ok(!tip.classList.strike);
});

test('Nəzarət rekordu · tam döyüş və yenidən başlanğıc',()=>{
  const g=host(),{el,tick}=g;el('go').onclick();
  for(let i=0;i<100 && !g.s.result;i++)tick(500);
  assert.equal(g.s.result.reason,'control');
  assert.equal(g.s.result.winner,'B');
  assert.equal(el('recordA').textContent,'0,0 s');
  assert.equal(el('recordB').textContent,'30,0 s');
  assert.equal(el('trackB').style.width,'100%');
  assert.equal(el('trackA').style.width,'0%');
  el('go').onclick();tick(0);
  assert.equal(el('summary').hidden,true);
  assert.equal(el('recordB').textContent,'0,0 s');
  assert.equal(el('trackB').style.width,'0%');
});

test('Nəzarət rekordu · fasilə, mübahisəli meydan və son 48 hadisə əvvəlki seriyanı silmir',()=>{
  const g=host(),{el,tick,tap,s}=g;el('go').onclick();s.bots=false;
  const move=(id,x,y)=>Object.assign(s.units.find(v=>v.id===id),{x,y});
  move('A02',0,9);tick(20);tick(860);
  tap('Escape');tick(4500);tap('Escape');tick(900);
  move('B02',3,9);tick(20);assert.ok(s.zone.contested);
  for(let i=0;i<56;i++)tap(i%2?'KeyE':'KeyQ');
  assert.equal(s.events.length,48);
  move('B02',3,20);tick(20);tick(800);
  move('A02',0,-13);move('B02',3,9);tick(20);tick(900);
  s.t=359.96;tick(40);
  assert.equal(s.result.reason,'time');
  assert.equal(el('recordA').textContent,'1,7 s');
  assert.equal(el('recordB').textContent,'0,9 s');
  assert.equal(el('summary').hidden,false);
  assert.match(el('totals').textContent,/56 əmr/);
});

test('Nəzarət rekordu · 30-a çatmayan vaxt 30 kimi göstərilmir',()=>{
  const {s,tick,el}=host();el('go').onclick();s.bots=false;
  Object.assign(s.units[1],{x:0,y:9});tick(20);
  s.zone.time=29.979;s.t=359.98;tick(20);
  assert.equal(s.result.reason,'time');
  assert.equal(el('recordA').textContent,'29,9 s');
  assert.ok(parseFloat(el('trackA').style.width)<100);
  assert.equal(el('recordB').textContent,'0,0 s');
});

test('Nəzarət rekordu · addımın ortasında kəsilən müddət və nəticənin ilk sətri',()=>{
  const g=host(()=>.75),{el,tap,tick}=g;
  el('bend').onclick();el('go').onclick();tick(0);
  const s=g.s;
  tick(500);tap('Tab');tick(500);tap('Tab');
  tap('Digit2');tap('KeyE');
  for(let i=0;i<5;i++)tick(1000);
  tap('Digit3');tap('KeyE');
  const seen=s.events.filter(e=>e.type==='zone');
  const from=seen.findIndex(e=>e.side==='B');
  assert.ok(from>=0 && seen[from+1]);
  const length=seen[from+1].t-seen[from].t;
  assert.ok(length>.6 && length<.61);
  el('cover').scrollTop=163;
  for(let i=0;i<360 && !s.result;i++)tick(1000);
  assert.equal(el('recordB').textContent,'0,6 s');
  assert.equal(el('cover').scrollTop,0);
  el('cover').scrollTop=96;el('home').onclick();
  assert.equal(el('cover').scrollTop,0);
});

test('Müşahidə · itirilmiş döyüşçü və oxsuz yay üçün keçmiş maneə növbəti əmri örtmür',()=>{
  for(const scenario of ['open','bend'])for(const reason of ['A03','A05','empty']){
    const g=host(),{el,tap,tick}=g;
    el(scenario).onclick();el('go').onclick();tap('Tab');tick(20);
    const s=g.s;s.bots=false;
    const archer=s.units.find(v=>v.id==='A05'),clue=()=>el('clue').textContent;
    assert.match(clue(),/A03/);
    const report=structuredClone(s.intel.shield);
    if(reason==='empty'){
      archer.ammo=1;
      g.press('Space');tick(80);g.release('Space');tick(20);
      assert.equal(archer.ammo,0);
      assert.match(clue(),/Ox qalmayıb/);
      tap('Tab');tick(20);
    }else{
      const u=s.units.find(v=>v.id===reason);
      s.arrows.push({id:++s.serial,owner:'B05',x:u.x,y:u.y,vx:28,vy:0,damage:u.hp,life:1,layer:0});
      tick(20);assert.equal(u.hp,0);
    }
    assert.doesNotMatch(clue(),/atış xətti|A03/);
    assert.match(clue(),/3 ilə/);
    assert.equal(s.intel.shield.id,report.id);
    tap('Escape');el('reset').onclick();tick(20);tap('Tab');tick(20);
    assert.match(clue(),/A03/);
  }
});

test('Müşahidə · gizlindəki rəqib itkisi əvvəlki xəbərdarlığı dəyişmir',()=>{
  const g=host(),{el,tick,tap}=g;
  el('bend').onclick();el('go').onclick();tap('Tab');tick(20);tap('Tab');tick(20);
  const s=g.s;s.bots=false;
  const before=el('clue').textContent;
  assert.match(before,/A03/);
  const u=s.units.find(v=>v.id==='B03');
  assert.equal(el('enemy').textContent,'0');
  u.hp=0;tick(20);
  assert.equal(el('clue').textContent,before);
  assert.equal(el('enemy').textContent,'0');
});

test('Dəstə seçimi · klik və rəqəm əmrlərin bölgüsünü göstərir, yeni əmr vermir',()=>{
  const g=host(),{el,tap,tick,s}=g;
  el('go').onclick();s.bots=false;
  const teams=g.document.querySelectorAll('[data-group]');
  const orders=g.document.querySelectorAll('[data-order]');
  const note=()=>el('notice').textContent;
  const count=()=>s.events.filter(e=>e.type==='order').length;
  tap('Digit2');assert.equal(note(),'Piyadalar · Saxla 3 · İrəli 0');
  assert.equal(count(),0);tap('KeyE');assert.equal(count(),1);
  assert.equal(note(),'Piyadalar · İrəlilə');
  teams[0].onclick();tick(0);
  assert.equal(note(),'Hamı · Saxla 2 · İrəli 3');
  assert.ok(teams.every((b,i)=>b['aria-pressed']===String(i===0)));
  assert.ok(orders.every(b=>b['aria-pressed']==='false'));
  assert.equal(count(),1);
  s.units.find(u=>u.id==='A04').hp=0;tick(20);
  assert.equal(note(),'Hamı · Saxla 2 · İrəli 2');
  assert.equal(count(),1);
  tap('Digit3');orders[1].onclick();tick(20);
  assert.equal(note(),'Süvari · İrəlilə');
  assert.equal(orders[1]['aria-pressed'],'true');
  tap('Tab');tap('Digit1');assert.equal(note(),'Hamı · Saxla 1 · İrəli 3');
  assert.equal(count(),2);
  tick(900);tick(900);assert.equal(el('notice').style.opacity,0);
});

test('Dəstə seçimi · varis, boş dəstə, son döyüşçü və yenidən başlama',()=>{
  const g=host(),{el,tap,tick,s}=g;
  el('go').onclick();s.bots=false;
  const note=()=>el('notice').textContent;
  const lose=n=>{s.units.find(u=>u.id==='A0'+n).hp=0;tick(20);};
  tap('Digit2');lose(1);
  assert.match(note(),/Yeni komandir · A02/);
  tap('Digit2');assert.equal(note(),'Piyadalar · Saxla 2 · İrəli 0');
  tap('Digit3');lose(6);assert.match(note(),/Süvari · Əmr alan yoxdur/);
  assert.equal(el('orderReason').hidden,false);
  lose(3);lose(4);lose(5);tap('Digit1');
  assert.equal(note(),'Hamı · Əmr alan yoxdur');
  assert.equal(el('orderReason').textContent,'Əmr alan qalmayıb');
  tap('Escape');el('reset').onclick();tick(20);
  assert.doesNotMatch(note(),/Əmr alan yoxdur/);
  tap('Digit1');assert.equal(note(),'Hamı · Saxla 5 · İrəli 0');
});

test('Yay · Space və siçan eyni gərmədə son buraxılış istiqamətini saxlayır',()=>{
  for(const start of ['both','latePointer','lateSpace'])for(const first of ['mouse','key'])
  for(const variant of ['now','19ms','map']){
    const g=bowInput(),{press,release,tap,tick,send,s,bow,project,view}=g;
    s.bots=false;
    const east=project(bow.x+8,bow.y,view).x,west=project(bow.x-4,bow.y,view).x;
    if(start!=='latePointer')send('pointerdown',1,0,4,west);
    if(start!=='lateSpace')press('Space');
    tick(240);
    if(start==='latePointer')send('pointerdown',1,0,4,west);
    if(start==='lateSpace')press('Space');
    send('pointermove',1,-1,4,east);
    if(first==='mouse')send('pointerup',0,0,4,east);else release('Space');
    assert.equal(s.pendingRelease,null);
    if(variant==='19ms')tick(19);
    if(variant==='map' && first==='mouse'){tap('KeyM');tick(0);}
    if(first==='mouse')release('Space');else send('pointerup',0,0,4,east);
    assert.ok(s.pendingRelease && Math.abs(s.pendingRelease.aim)<1e-8,JSON.stringify({first,start,variant,shot:s.pendingRelease}));
    tick(20);
    assert.equal(bow.ammo,7);assert.equal(s.arrows.length,1);
    assert.ok(s.arrows[0].vx>0 && Math.abs(s.arrows[0].vy)<1e-8);
  }
});

test('Yay · klaviaturanın növbəti addımı və ləğv edilmiş atış siçan bucağını daşımır',()=>{
  for(const action of ['continue','block','pause','swap','cancel']){
    const {s,bow,press,release,tap,send,el,tick,view,project}=bowInput();
    s.bots=false;
    for(const v of s.units)if(v.side==='B')v.layer=1;
    const target=s.units.find(u=>u.id==='B02');
    Object.assign(target,{x:bow.x,y:bow.y+6,layer:0});
    press('Space');send('pointerdown',1,0);tick(200);
    const west=project(bow.x-4,bow.y,view).x;
    if(action==='cancel')send('pointercancel',0,-1,4,west);
    else send('pointerup',0,0,4,west);
    if(action==='swap'){tap('Tab');tap('Tab');}
    if(action==='block')tap('ShiftLeft');
    if(action==='pause'){tap('Escape');el('go').onclick();}
    if(action==='continue'||action==='cancel')tick(20);
    release('Space');tick(20);
    if(!['continue','cancel'].includes(action)){
      assert.equal(bow.ammo,8);
      press('Space');tick(200);release('Space');tick(20);
    }
    assert.equal(s.arrows.length,1);
    assert.equal(bow.ammo,7);
    assert.ok(s.arrows[0].vy>0 && Math.abs(s.arrows[0].vx)<1e-8,action);
  }
});

test('Yay · iki kadr arasındakı qısa klik xəritə və ölçü dəyişikliyində ilk addımın dünya bucağını saxlayır',()=>{
  for(const change of ['none','map','rotate'])for(const delay of [19,20,21,40]){
    const {s,bow,press,release,tap,send,tick,view,resize,project}=bowInput();
    s.bots=false;
    for(const v of s.units)if(v.side==='B')v.layer=1;
    Object.assign(s.units.find(u=>u.id==='B02'),{x:bow.x,y:bow.y+6,layer:0});
    press('Space');tick(240);
    const aim=project(bow.x+8,bow.y,view);
    send('pointerdown',1,0,4,aim.x);send('pointerup',0,0,4,aim.x);
    if(change==='map'){tap('KeyM');tick(0);}
    if(change==='rotate')resize(390,844);
    tick(delay);
    release('Space');
    const expected=delay>=40?Math.PI/2:0;
    assert.ok(s.pendingRelease && Math.abs(s.pendingRelease.aim-expected)<1e-8,
      JSON.stringify({change,delay,expected,actual:s.pendingRelease?.aim}));
    tick(20);
    assert.equal(bow.ammo,7);
    assert.equal(s.arrows.length,1);
    assert.ok(Math.abs(Math.atan2(s.arrows[0].vy,s.arrows[0].vx)-expected)<1e-8);
  }
});

test('Döyüş · bir addımdan qısa klikdə xəritə və ekran çevrilməsi zərbəni döndərmir',()=>{
  for(const kind of ['bow','sword','empty'])for(const change of ['none','map','rotate','mapAfter','rotateAfter']){
    const {s,tap,bow,tick,el,view,project,resize}=bowInput();
    s.bots=false;
    if(kind==='sword'){tap('Tab');tick(20);}
    if(kind==='empty')bow.ammo=0;
    const u=s.units.find(v=>v.id===s.selected);
    const p=project(u.x+6,u.y+3,view),expected=Math.atan2(3,6);
    // Aim with the visible projection, then release without a frame.
    const g=project(u.x+6,u.y,view);
    const target=kind==='sword'?g:p;
    const field=el("field");
    for(const type of ['pointerdown','pointerup'])field[type]({pointerId:4,button:0,
      buttons:type==='pointerdown'?1:0,clientX:target.x,clientY:target.y});
    if(change==='map'){tap('KeyM');tick(0);}
    if(change==='rotate')resize(410,900);
    tick(20);
    const angle=kind==='sword'?0:expected;
    assert.ok(Math.abs(u.dir-angle)<1e-8,JSON.stringify({kind,change,angle,dir:u.dir}));
    if(change==='mapAfter'){tap('KeyM');tick(0);}
    if(change==='rotateAfter')resize(900,410);
    tick(20);
    if(kind==='bow'){
      assert.equal(bow.ammo,7);assert.equal(s.arrows.length,1);
      const a=s.arrows[0];
      assert.ok(Math.abs(Math.atan2(a.vy,a.vx)-angle)<1e-8,change);
    }else{
      assert.ok(u.attack>0 && Math.abs(u.dir-angle)<1e-8);
      assert.equal(s.arrows.length,0);
    }
  }
});

test('Blok · qısa sağ klik göstərilən tərəfdən gələn oxu saxlayır, arxanı açıq qoyur',()=>{
  for(const actor of ['A01','A05'])for(const action of ['tap','map','resize','held','cancel'])
  for(const side of [1,-1]){
    const {s,el,tap,tick,view,project,resize}=bowInput();
    s.bots=false;
    if(actor==='A01'){tap('Tab');tick(20);}
    const u=s.units.find(v=>v.id===actor),hp=u.hp;
    const point=project(u.x+5,u.y,view);
    const field=el('field');
    const send=(type,buttons)=>field[type]({pointerId:7,button:2,buttons,clientX:point.x,clientY:point.y});
    send('pointerdown',2);
    if(action==='cancel')send('pointercancel',0);
    else if(action!=='held')send('pointerup',0);
    if(action==='map'){tap('KeyM');tick(0);}
    if(action==='resize')resize(460,860);
    s.arrows.push({id:++s.serial,owner:'B05',x:u.x+side*(u.r+.245),y:u.y,
      layer:0,vx:-side*20,vy:0,damage:35,life:1});
    tick(20);
    assert.equal(u.block,action!=='cancel');
    const saved=side===1 && action!=='cancel';
    assert.equal(u.hp,hp-(saved?0:35),JSON.stringify({actor,action,side,dir:u.dir}));
    assert.equal(s.events.filter(e=>e.type==='block' && e.id===actor).length,Number(saved));
    if(action==='held')send('pointerup',0);
    tick(20);assert.equal(u.block,false);
  }
});

test('Müdafiə · basılı sağ düymə əvvəlki qısa hücumdan üstündür',()=>{
  const {s,bow,tap,tick,send,project,view}=bowInput();
  s.bots=false;tap('Tab');tick();
  const u=s.units.find(v=>v.id===s.selected);
  const field=project(u.x+6,u.y,view);
  const west=project(u.x-8,bow.y,view);
  send('pointerdown',1,0,4,west.x);send('pointerup',0,0,4,west.x);
  send('pointerdown',2,2,4,field.x);
  tick(20);
  assert.ok(u.block && Math.cos(u.dir)>0 && !u.attack);
  send('pointerup',0,2,4,field.x);tick(20);
  assert.ok(!u.block && !u.attack);
});

test('Müdafiə · iki düymədən biri qalanda siçan tutulur, həqiqi ləğv qorunur',()=>{
  for(const start of [1,2])for(const action of ['resume','cancel','wrong','pen','fail','throw','zero','blur']){
    const {s,bow,el,send,tick,project,view,event}=bowInput();
    s.bots=false;
    const field=el('field'),east=project(bow.x+5,bow.y,view).x;
    send('pointerdown',start,start===1?0:2);
    send('pointermove',3,start===1?2:0);
    tick(100);
    assert.ok(bow.block && !bow.draw);
    send('pointermove',2,0);
    let attempts=0;
    field.setPointerCapture=id=>{assert.equal(id,4);attempts++;if(action==='throw')throw Error('inactive');};
    field.hasPointerCapture=id=>action!=='fail' && id===4;
    const lost={pointerType:action==='pen'?'pen':'mouse',pointerId:4,buttons:action==='wrong'?1:action==='zero'?0:2};
    if(action==='cancel')field.pointercancel(lost);
    else field.lostpointercapture(lost);
    if(action==='blur')event('blur');
    send('pointermove',2,-1,4,east);tick(20);
    assert.equal(attempts,Number(['resume','blur','fail','throw'].includes(action)),action);
    assert.equal(bow.block,action==='resume',action);
    if(bow.block)assert.ok(Math.abs(bow.dir)<1e-8);
    send('pointerup',0,2,4,east);tick(40);
    assert.equal(bow.block,false);
    assert.equal(bow.ammo,8);assert.equal(s.arrows.length,0);
  }
});

test('İdarəetmə · başlanğıc və fasilədə klaviatura və siçan eyni hərəkətləri göstərir',()=>{
  const {tap,el,tick,s}=host();
  const guide=bundle.slice(bundle.indexOf('<div id="guide"'),bundle.indexOf('<section id="summary"'));
  for(const name of ['W A S D','1–4','Tab','Sol klik','Sağ klik','Boşluq','Shift','M','Esc'])
    assert.ok(guide.includes('>'+name+'</kbd>'),name);
  assert.equal(el('guide').hidden,false);
  el('go').onclick();
  tap('Digit2');tap('KeyE');tap('KeyM');tick(20);
  assert.equal(el('map').classList.active,true);
  assert.equal(s.units.find(u=>u.id==='A02').order,'advance');
  assert.equal(s.units.find(u=>u.id==='A06').order,'hold');
  tap('Escape');
  assert.equal(el('guide').hidden,false);
  assert.match(el('brief').textContent,/Sol düymə.*sağ düymə/);
  const t=s.t;
  tick(220);assert.equal(s.t,t);
  tap('Escape');tick(20);assert.ok(s.t>t);
});

test('Yekun · uzun döyüşdə kəşf və ondan sonra dəyişən ilk əmr qalır',()=>{
  for(const roll of [.25,.75]){
    const g=host(()=>roll),{el,tap,tick}=g;
    el('bend').onclick();el('go').onclick();tick(20);
    const s=g.s;s.bots=false;
    tap('Digit2');tap('KeyE'); // Before scouting.
    tap('Tab');tap('Tab');
    tap('Digit3');tap('KeyQ'); // Already holding.
    tick(1000);
    tap('KeyE'); // First changed order after the report.
    tap('Digit2');
    for(let i=0;i<56;i++)tap(i%2?'KeyE':'KeyQ');
    assert.equal(s.events.length,48);
    s.t=359.98;tick(20);
    const lines=el('timeline').textContent.split('\n');
    assert.equal(lines.length,7);
    assert.match(lines[0],roll<.5?/00:00 +A05 süvarini yolda gördü/:/00:00 +Oxçu döngədə süvari görmədi/);
    assert.match(lines[1],/00:01 +Süvari · İrəlilə/);
    assert.match(lines.at(-1),/Piyadalar · İrəlilə/);
    assert.match(el('totals').textContent,/59 əmr.*2 keçid.*0 ox/);
    el('go').onclick();g.s.bots=false;tick(20);
    g.s.t=359.98;tick(20);
    assert.doesNotMatch(el('timeline').textContent,/süvari|Süvari/);
  }
});

test('Yekun · kəşf yoxdursa və ya əmr dəyişməyibsə olmayan əlaqə əlavə edilmir',()=>{
  for(const scout of [false,true]){
    const g=host(),{el,tap,tick}=g;
    el('bend').onclick();el('go').onclick();tick(20);
    const s=g.s;s.bots=false;
    if(scout){tap('Tab');tap('Tab');}
    tap('Digit3');tap('KeyQ');
    for(let i=0;i<10;i++){tap(i%2?'Digit2':'Digit4');tap('KeyQ');}
    s.t=359.98;tick(20);
    const rows=el('timeline').textContent.split('\n');
    assert.equal(rows.length,7);
    assert.equal(rows.some(r=>r.includes('A05 süvarini')),scout);
    assert.ok(!rows.some(r=>r.includes('Süvari ·')));
    assert.match(el('totals').textContent,/11 əmr/);
  }
});

// Only the incoming arrow's distance changes between the two loss timings.
// A simultaneous loss has no intermediate commander.
test('İcmal · varisin vaxtı, iki ardıcıl itki və eynianlı itki',()=>{
  for(const [delay,second] of [[.015,false],[.015,true],[.020,true]]){
    const g=host(),{el,tick}=g;
    el('bend').onclick();el('go').onclick();tick(0);
    const s=g.s;
    const put=(id,x,y,hp)=>Object.assign(s.units.find(u=>u.id===id),{x,y,hp});
    const leader=put('A01',-5,-19,64);
    put('A02',12,-3,second?29:94);
    put('B02',13.2,-3,94);
    s.arrows.push({id:++s.serial,owner:'B05',x:leader.x+leader.r+.045+28*delay,
      y:leader.y,vx:-28,vy:0,life:1,damage:64,layer:0});
    s.t=359.98;
    tick(20);
    assert.equal(s.result.reason,'time');
    const commands=Array.from(s.events).filter(e=>e.type==='command'&&e.id[0]==='A');
    assert.deepEqual(commands.map(e=>[e.id,e.t]),delay===.02?[['A03',360]]:
      second?[['A02',359.995],['A03',360]]:[['A02',359.995]]);
    const lines=el('timeline').textContent.split('\n');
    const officers=lines.filter(t=>t.includes('Yeni komandir'));
    assert.deepEqual(officers.map(t=>t.slice(0,5)+' '+t.slice(-3)),
      commands.map(e=>(e.t===360?'06:00':'05:59')+' '+e.id));
    if(!second){
      const report=lines.findIndex(t=>t.includes('A02 süvarini yolda gördü'));
      assert.ok(report>lines.indexOf(officers[0]));
    }
  }
});

// A05 first sees the blocked line after moving right. Seven and eight
// releases distinguish a live firing opportunity from an empty quiver.
test('İcmal · son oxdan sonra keçmiş xəbər qalır, yeni atış xəbərdarlığı yaranmır',()=>{
  for(const shots of [8,7]){
    const g=host(),{el,tick,tap,press,release}=g;
    el('bend').onclick();el('go').onclick();tick(0);
    const s=g.s,u=s.units.find(v=>v.id==='A05');
    tap('Digit4');tap('KeyE');tick(700);tick(700);tap('KeyQ');tap('Tab');tick(20);
    const fire=()=>{
      const p=g.project(-6,u.y,g.view);
      const e={pointerId:5,button:0,clientX:p.x,clientY:p.y};
      el('field').pointerdown({...e,buttons:1});tick(40);
      el('field').pointerup({...e,buttons:0});tick(20);
    };
    for(let i=0;i<shots;i++){
      if(i)tick(880);
      fire();
    }
    assert.equal(u.ammo,8-shots);
    assert.equal(s.intel.shield,null);
    press('KeyD');tick(320);release('KeyD');
    if(shots===7){
      assert.equal(s.intel.shield.id,'A03');
      assert.match(el('clue').textContent,/A03/);
      tick(560);fire();
    }else assert.equal(s.intel.shield,null);
    assert.equal(u.ammo,0);
    assert.match(el('clue').textContent,/Ox qalmayıb/);
    for(let n=0;n<100&&!s.result;n++)tick(800);
    assert.ok(s.result);
    assert.match(el('totals').textContent,/2 əmr.*1 keçid.*8 ox/);
    assert.equal(el('timeline').textContent.includes('A03 oxçunun atış xəttini kəsdi'),shots===7);
  }
});

test('Menyu · hər iki Enter oyunu başlayır, davam etdirir və fokuslanmış düyməyə müdaxilə etmir',()=>{
  for(const code of ['Enter','NumpadEnter']){
    const {el,event,document,tap,tick,s}=host();
    const key=(repeat=false)=>{
      let prevented=false;
      event('keydown',{code,repeat,preventDefault(){prevented=true;}});
      event('keyup',{code});
      return prevented;
    };
    document.activeElement={tagName:'BUTTON',blur(){}};
    assert.equal(key(),false);assert.ok(s.paused);
    document.activeElement={tagName:'BODY',blur(){}};
    assert.equal(key(true),true);assert.ok(s.paused);
    key();tick(20);assert.ok(!s.paused && s.t>0);
    assert.equal(key(),true);
    tap('Escape');assert.ok(s.paused);
    key();assert.ok(!s.paused);
    s.t=359.98;tick(20);assert.ok(s.result);
    const round=s.id;
    assert.equal(key(true),true);assert.equal(s.id,round);
    key();assert.equal(s.id,round+1);assert.ok(!s.paused && !s.result);
    assert.equal(el('summary').hidden,true);
  }
});

// Advance all 30 seconds using the regular 20 ms simulation. Only the
// starting distance changes. The archer fires with the real Space control.
test('R01 · 30 saniyənin sonundakı giriş və son itki üzrə hökm və rekord',()=>{
  for(const mode of ['enterA','enterB','arrow'])for(const late of [-.001,0,.001]){
    const g=host(),{s,el,tick,press,release}=g;
    el('go').onclick();s.bots=false;s.t=329.98;
    const shot=mode==='arrow',side=mode==='enterB'?'A':'B';
    const a=s.units.find(v=>v.id===(shot?'A05':'A01'));
    const b=s.units.find(v=>v.id===(shot?'B05':'B02'));
    for(const u of s.units)if(u!==a&&u!==b)u.hp=0;
    if(shot){
      Object.assign(a,{x:0,y:9-.435-28*(.2+late)});
      Object.assign(b,{x:0,y:9,hp:64});
    }else{
      Object.assign(a,{x:-1.6,y:side==='A'?9:5-5.9*(.02+late)});
      Object.assign(b,{x:-1.6,y:side==='B'?9:5-3.45*(.02+late)});
    }
    tick(20);
    assert.equal(s.t,330);assert.equal(s.zone.side,side);assert.equal(s.zone.time,0);
    for(let n=0;n<28;n++)tick(1000);
    if(shot){
      tick(780);press('Space');tick(1000);release('Space');tick(20);
      assert.equal(s.arrows.length,1);assert.equal(s.t,359.8);
      tick(200);
    }else{
      tick(1000);tick(980);
      if(side==='B')press('KeyW');else s.bots=true;
      tick(20);
    }
    const reason=late>0?'control':shot?'loss':'time';
    const winner=late>0?side:shot?'A':null;
    assert.equal(s.result.reason,reason);assert.equal(s.result.winner,winner);
    assert.equal(s.events.filter(e=>e.type==='result').length,1);
    const change=s.events.find(e=>e.type==='zone'&&e.t>330);
    if(late<=0){
      assert.equal(change.t,360+late);
      assert.equal(change.contested,!shot);
      assert.equal(s.zone.time,0);
    }else assert.equal(change,undefined);
    assert.equal(el('title').textContent,winner==='A'?'Qələbə':winner==='B'?'Məğlubiyyət':'Heç-heçə');
    assert.equal(el('record'+side).textContent,late<0?'29,9 s':'30,0 s');
    assert.equal(el('track'+side).style.width==='100%',late>=0);
    if(shot)assert.match(el('totals').textContent,/1 ox/);
    if(late===0)assert.match(el('brief').textContent,shot?/30.*kəsildi.*Rəqib/:/30.*hər iki tərəf/);
    else assert.doesNotMatch(el('brief').textContent,/kəsildi|hər iki tərəf/);
  }
});

test('R01 · 30 s tamamlananda son zərbənin nəzarəti kəsib-kəsmədiyi ayrılır',()=>{
  for(const mutual of [false,true]){
    const {s,el,tick,press}=host();
    el('go').onclick();s.bots=false;s.t=329.98;
    const a=s.units.find(u=>u.id==='A01'),b=s.units.find(u=>u.id==='B01');
    for(const u of s.units)if(u!==a && u!==b)u.hp=0;
    Object.assign(a,{x:0,y:5,hp:mutual?39:140});
    Object.assign(b,{x:0,y:3.5,hp:39});
    tick(20);
    for(let n=0;n<29;n++)tick(1000);
    tick(980);press('Space');s.bots=true;tick(20);
    assert.equal(s.t,360);
    assert.equal(s.result.reason,mutual?'double':'loss');
    assert.equal(el('recordA').textContent,'30,0 s');
    if(mutual)assert.match(el('brief').textContent,/30.*kəsildi.*Hər iki/);
    else assert.doesNotMatch(el('brief').textContent,/kəsildi/);
    el('go').onclick();
    assert.equal(el('recordA').textContent,'0,0 s');
  }
});

test('Kamera · çox alçaq görünüşdə nişan və xəritə iki panel arasında qalır',()=>{
  const g=host();
  g.el('bend').onclick();g.el('go').onclick();g.tap('Tab');g.tick();
  const a=g.s.units.find(u=>u.id==='A05');
  for(const [w,h,rail] of [[284,160,94],[301,213,94],[378,213,106],[429,320,112]]){
    g.resize(w,h);
    const points=[[a.x,a.y],[10,-8.6],[14,2],[0,4]];
    for(const map of [false,true]){
      if(map)g.tap('KeyM');
      g.tick(0);
      for(const [x,y] of map?[[-8,-26],[20,30]]:points){
        const p=g.project(x,y,g.view);
        assert.ok(p.x>rail+3 && p.x<w-rail-3 && p.y>54 && p.y<h-6,
          w+'×'+h+' '+x+','+y+' → '+p.x+','+p.y);
      }
    }
    g.tap('KeyM');g.tick(0);
  }
  g.resize(568,400);
  const scale=g.view.scale;
  g.resize(568,401);
  assert.ok(Math.abs(scale-g.view.scale)<.1);
});
