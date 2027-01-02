import {drawMap} from './chart.js';
import {CampaignBattle} from './engine.js';
import {Soundscape} from './audio.js';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const missions = [
  ['Qoşa qala qapısı','İki tağdan keç, meydanı tut','classic','gate'],
  ['Qız qalası','Açıq yolda süvarinin qarşısını al','open','tower'],
  ['Şirvanşahlar sarayı','Döngəni oxçunun gözü ilə yoxla','bend','palace']
];
const classicRules=globalThis.Battle;
const saveKey = 'qala.feth.v1';
let won = [], sound = true, persistent = true, quality='auto';
try {
  const past = JSON.parse(localStorage.getItem(saveKey));
  won = missions.map((_,i)=>i).filter(i=>past?.sites?.includes(i));
  sound = past?.sound !== false;
  if(['low','medium','high'].includes(past?.quality))quality=past.quality;
} catch { persistent=false; }
function save(){
  try {localStorage.setItem(saveKey,JSON.stringify({sites:won,sound,quality}));}
  catch {persistent=false;}
}
const audio = new Soundscape();
const qualityLabel={auto:'Avtomatik',low:'Yüngül',medium:'Orta',high:'Yüksək'};
function showQuality(){
  $('#quality').textContent='Qrafika · '+qualityLabel[quality];
}
showQuality();
$('#quality').onclick=()=>panel('QALA QAPISI','Qrafika',
  'Yüksək rejimdə abidələrin bütün səthləri saxlanır. Oyun ləngiyirsə, orta və ya yüngül rejimi seç.',[
  ['Geri qayıt',()=>{}],...Object.entries(qualityLabel).map(([key,label])=>[label,()=>{
    if(quality===key)return;
    quality=key;
    save();
    showQuality();
    // Quality affects both context attributes and which models are loaded.
    // Rebuild on the next launch even if localStorage is unavailable.
    if(view){
      view.dispose();
      view=null;
      const old=$('#scene'),canvas=old.cloneNode(false);
      old.replaceWith(canvas);
      bindScene(canvas);
    }
  }])
]);
let map, site = Math.max(0,missions.findIndex((_,i)=>!won.includes(i)));
let mode = 'campaign', view, battle, group, last, frame;
const active = () => mode==='playing';
const unit = () => battle.s.units.find(u=>u.id===battle.s.selected);
const dialog = $('#panel');
let closeAction;
function panel(caption,title,detail,choices) {
  $('#caption').textContent=caption;
  $('#panelTitle').textContent=title;
  $('#detail').innerHTML=detail;
  $('#choices').replaceChildren();
  closeAction=choices[0][1];
  for(const [label,action] of choices){
    const b=document.createElement('button');
    b.textContent=label;
    if(!$('#choices').childElementCount) b.className='primary';
    b.onclick=()=>{dialog.close();action();};
    $('#choices').append(b);
  }
  dialog.showModal();
}
dialog.oncancel = e => {
  e.preventDefault();
  if(mode==='result')return;
  dialog.close();
  closeAction();
};
function audioState() {
  audio.enable(active() && sound);
  all('.audio').forEach(b=>{
    b.querySelector('use').setAttribute('href',sound?'#sound':'#mute');
    b.setAttribute('aria-pressed',sound);
  });
}
all('.audio').forEach(b=>b.onclick=()=>{sound=!sound;audioState();save();});
audioState();
const help = `
  <p>Rəqibin son döyüşçüsünü məğlub et və ya meydanda rəqibsiz 30 saniyə qal. Sərkərdə yıxılsa, əmr növbəti döyüşçüyə keçir.</p>
  <div><kbd>1 / 2 / 3 / 4</kbd> Hamı, piyadalar, süvari, oxçu</div>
  <div><kbd>Q / E</kbd> Dayan / İrəli</div>
  <div><kbd>Tab</kbd> Oxçu ilə sərkərdəni dəyiş</div>
  <div><kbd>WASD</kbd> Hərəkət</div>
  <div><kbd>Space</kbd> Yaxın hədəfə hücum</div>
  <div><kbd>Sol klik</kbd> Nişan al, ox üçün sıxıb burax</div>
  <div><kbd>Shift / Sağ klik</kbd> Müdafiə</div>
  <div><kbd>← → / ↑ ↓</kbd> Dön / Məsafəni dəyiş</div>
  <div><kbd>M</kbd> Meydana yuxarıdan bax</div>
  <div><kbd>H</kbd> Göstəriciləri gizlət və ya göstər</div>
  <div>Kəşfiyyatda <kbd>Space</kbd> Kamera turunu başlat və ya saxla</div>
  <div><kbd>Esc</kbd> Fasilə</div>`;
$('#help').onclick=()=>panel('QALA QAPISI','İdarəetmə',help,[['Bağla',()=>{}]]);
$('#sources').onclick=()=>panel('FƏTH · BAKI','Mənbələr',`
  <p>Müasir İçərişəhərdə orta əsr ordularının bədii qarşılaşmasıdır. Meydan və yollar oyun üçün uyğunlaşdırılıb.</p>
  <p><a href="https://github.com/orzazade/baku-drive" target="_blank" rel="noopener">Baku Drive</a> · orzazade. Qoşa qala qapısındakı iki tağ öz yerindədir. Digər döyüşlər üçün yollar və meydan uyğunlaşdırılıb. Uzaqdakı binalar və yüngül modellər sadələşdirilib. <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>
  <p>© OpenStreetMap iştirakçıları, Overture Maps Foundation, Microsoft. <a href="assets/map.json" download>Xəritə məlumatları</a> · ODbL 1.0. Hündürlüklər · 3D-GloBFP, Che və b., 2024 (CC BY 4.0).</p>
  <p><a href="assets/credits.txt" download="credits.txt">Müəlliflər və lisenziyalar</a></p>`,[['Bağla',()=>{}]]);
$('#reset').onclick=()=>panel('FƏTH','Yenidən başla','Bu brauzerdəki qələbələr silinsin?',[
  ['Geri qayıt',()=>{}],['Sıfırla',()=>{won=[];save();select(0);}]
]);
function select(index){
  site=index;
  all('.mission').forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===site);
    const state=b.querySelector('i');
    state.textContent=won.includes(i)?'✓':i===site?'◆':'◇';
    state.classList.toggle('done',won.includes(i));
  });
  all('.pin').forEach((b,i)=>{
    b.classList.toggle('active',i===site);
    b.classList.toggle('won',won.includes(i));
  });
  $('#progress').textContent=won.length+' / 3'+(won.length===3?' · Qələbə':'');
  $('#training').hidden=site!==0;
  $('#reset').hidden=!won.length;
  $('#start').firstChild.nodeValue=won.includes(site)?'Yenidən döyüş ':'Döyüşə başla ';
  if(map)drawMap(map,won,site);
}
missions.forEach(([name,goal,,icon],i)=>{
  const item = document.createElement('button');
  item.className='mission';
  item.innerHTML='<span class="number">0'+(i+1)+'</span><div><strong>'+name+'</strong><small>'+goal+'</small></div><i></i>';
  const pin = document.createElement('button');
  pin.className='pin';
  pin.innerHTML='<svg viewBox="0 0 64 54"><use href="#'+icon+'"/></svg><span>'+name+'</span>';
  pin.hidden=true;
  item.onclick=pin.onclick=()=>select(i);
  $('#missions').append(item);
  $('#pins').append(pin);
});
select(site);
const cartography = fetch('./assets/map.json').then(r=>r.json()).then(data=>{
  map=data;
  all('.pin').forEach(b=>b.hidden=false);
  select(site);
}).catch(()=>{$('#error').textContent='Xəritə yüklənmədi. Səhifəni yenilə.';});
window.addEventListener('resize',()=>{
  if(mode==='campaign' && map)drawMap(map,won,site);
  view?.resize();
  if(mode==='scout')showStation(station,lens);
});

let variant,station=0,lens=0,training=false;
// The scouting camera has its own clock. It never advances a battle.
let tourFrame=0,tourTime=0,previousTour;
function panTick(now){
  if(mode!=='scout')return;
  if(previousTour!=null)tourTime=(tourTime+Math.min(.1,Math.max(0,(now-previousTour)/1000)))%12;
  previousTour=now;
  view.inspect(station,lens,tourTime);
  tourFrame=requestAnimationFrame(panTick);
}
function setTour(running){
  cancelAnimationFrame(tourFrame);
  previousTour=null;
  tourFrame=running?requestAnimationFrame(panTick):0;
  const button=$('#pan');
  button.setAttribute('aria-pressed',running);
  button.querySelector('path').setAttribute('d',running?'M6 5h4v14H6zM14 5h4v14h-4z':'M7 5v14l11-7z');
}
$('#pan').onclick=()=>setTour(!tourFrame);
function showStation(index,zoom=0){
  const buttons=all('#angles button');
  const next=(index+buttons.length)%buttons.length;
  if(next!==station)tourTime=0;
  station=next;
  lens=Math.min(15,Math.max(-24,zoom));
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===station));
  $('#wider').disabled=lens===15;
  $('#closer').disabled=lens===-24;
  view.inspect(station,lens,tourTime);
}
const hints=[
  'E ilə irəli əmrini ver. Piyadalar sol tağdan, süvari sağ tağdan keçəcək.',
  'Süvarini sağ yola göndərmək üçün 3, sonra E bas.',
  'Tab ilə oxçuya keç. Döngədən o tərəfdəki yolu yoxla.'
];
function phase(step,message){
  all('.loader i').forEach((node,i)=>node.className=i<step?'done':i===step?'current':'');
  $('#loadStatus').textContent=message;
}
function loading(scouting,practice){
  $('#purpose').textContent=scouting?'KƏŞFİYYAT':practice?'MƏŞQ':'İÇƏRİŞƏHƏR';
  $('#destination').textContent=missions[site][0];
  $('#loadHint').textContent=scouting?'Space ilə kameranı hərəkət etdir. H ilə yazıları gizlət.':
    practice?'M ilə meydana yuxarıdan bax.':hints[site];
  const volume=$('#volume');
  volume.textContent='';
  let observer;
  if(!globalThis.fethAssets && globalThis.PerformanceObserver?.supportedEntryTypes?.includes('resource')){
    let bytes=0;
    observer=new PerformanceObserver(list=>{
      for(const entry of list.getEntries()){
        if(entry.name.includes('/assets/') && entry.transferSize)bytes+=entry.encodedBodySize;
      }
      if(bytes>1e6)volume.textContent=(bytes/1e6).toFixed(1).replace('.',',')+' MB';
    });
    observer.observe({type:'resource'});
  }
  if(document.documentElement.hasAttribute('data-views')){
    const src=new URL('./assets/views/'+site+'.jpg',import.meta.url);
    $('#poster').style.backgroundImage='url("'+src.href+'")';
  }
  phase(0,'3B modellər hazırlanır…');
  $('#loading').hidden=false;
  return ()=>observer?.disconnect();
}
async function reconnaissance(){
  const names=await view.scout(site);
  $('#landmark').textContent=missions[site][0];
  $('#objective').textContent=missions[site][1];
  $('#angles').replaceChildren();
  names.forEach((name,i)=>{
    const b=document.createElement('button');
    b.textContent=name;
    b.onclick=()=>showStation(i);
    $('#angles').append(b);
  });
  mode='scout';
  tourTime=0;
  $('#recon').classList.remove('hideText');
  $('#game').classList.add('clean');
  $('#game').hidden=$('#recon').hidden=false;
  phase(2,'Kamera qurulur…');
  showStation(0);
  $('#loading').hidden=true;
}
$('#scout').onclick=()=>start(false,true);
$('#wider').onclick=()=>showStation(station,lens+5);
$('#closer').onclick=()=>showStation(station,lens-5);
$('#deploy').onclick=()=>start();
$('#return').onclick=menu;
async function start(replay=false,scouting=false,practice=false){
  if(mode==='loading')return;
  if(!replay)variant=site===2 && Math.random()<.5?'reserve':'road';
  setTour(false);
  mode='loading';
  $('#recon').hidden=$('#campaign').hidden=$('#game').hidden=true;
  const stopLoading=loading(scouting,practice);
  $('#error').textContent='';
  audio.enable(sound && !scouting);
  try {
    await cartography;
    if(!map)throw Error('map');
    if(!view)view=await (await import('./view.js')).makeView(quality,site);
    phase(1,scouting?'Küçələr və abidələr açılır…':'Döyüş meydanı yığılır…');
    if(scouting){await reconnaissance();return;}
    if(!replay)training=practice;
    const siege=site===0 && !training;
    globalThis.Battle=siege?globalThis.DoubleGate:classicRules;
    group=1;
    clearInputs();
    battle=new CampaignBattle({scenario:missions[site][2],bendVariant:variant});
    await view.start(site,siege);
    phase(2,'Dəstələr mövqe tutur…');
    $('#game').classList.remove('clean');
    $('#siteName').textContent=training?'Məşq meydanı':missions[site][0];
    $('#game').hidden=false;
    $('#news').textContent='';
    seenEvents=new WeakSet();
    report={commands:0,swaps:0,shots:0,best:0};
    render(0);
    $('#loading').hidden=true;
    resume();
    if(document.hidden)pause();
    notify(siege?'E · Piyadalar soldan, süvari sağdan':['E ilə dəstəni irəli göndər','Sağ yoldakı süvarini izlə','Tab ilə oxçuya keç, yan yolu yoxla'][site],4);
  } catch(e) {
    console.error(e);
    menu();
    $('#error').textContent='3D səhnə açılmadı. WebGL 2 dəstəyini və bağlantını yoxla.';
  } finally {stopLoading();}
}
$('#start').onclick=()=>start();
$('#training').onclick=()=>start(false,false,true);
function menu(){
  setTour(false);
  mode='campaign';
  cancelAnimationFrame(frame);
  audioState();
  clearInputs();
  $('#recon').hidden=$('#game').hidden=$('#loading').hidden=true;
  $('#campaign').hidden=false;
  select(site);
}
function resume(){
  mode='playing';
  last=performance.now();
  audioState();
  frame=requestAnimationFrame(tick);
}
function pause(){
  if(mode==='scout')setTour(false);
  if(!active())return;
  mode='pause';
  cancelAnimationFrame(frame);
  clearInputs();
  battle.cancel();
  audioState();
  panel(missions[site][0],'Fasilə',help,[
    ['Davam et',resume],['Yenidən oyna',()=>start(true)],['Xəritə',menu]
  ]);
}
$('#pause').onclick=pause;
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
function finish(){
  mode='result';
  clearInputs();
  audioState();
  const {result,units,t}=battle.s;
  const win=result.winner==='A';
  if(win && !training && !won.includes(site)){won.push(site);save();}
  const next=missions.findIndex((_,i)=>!won.includes(i));
  const reason={loss:'Bir ordunun bütün döyüşçüləri sıradan çıxdı.',control:'Meydan 30 saniyə rəqibsiz qorundu.',
    time:'Altı dəqiqə bitdi.',double:'Hər iki ordu eyni anda sıradan çıxdı.'}[result.reason];
  const count=side=>units.filter(u=>u.side===side && u.hp>0).length;
  const choices=[['Yenidən oyna',()=>start(true)],['Xəritə',menu]];
  if(training)choices.unshift(['Qoşa qala qapısı  →',()=>start()]);
  else if(win && next!==-1)choices.unshift([missions[next][0]+'  →',()=>{site=next;start();}]);
  panel(training?'Məşq meydanı':missions[site][0],win?(next===-1 && !training?'İçərişəhər səndədir':'Qələbə'):result.winner?'Məğlubiyyət':'Heç-heçə',
    '<p><strong>Sənin gedişin</strong> · '+clock(t)+' · '+count('A')+' – '+count('B')+'</p><p>'+reason+
    (training?' Məşq nəticəsi yadda saxlanmır.</p>':' Qazanılan döyüşlər '+won.length+'/3.</p>')+
    '<div>Verdiyin əmrlər <b>'+report.commands+'</b></div><div>İdarə dəyişiklikləri <b>'+report.swaps+'</b></div>'+
    '<div>Ordunun atdığı oxlar <b>'+report.shots+'</b></div><div>Ən uzun nəzarət <b>'+report.best.toFixed(1)+' san</b></div>'+
    (!win?'<p><strong>Növbəti cəhd</strong> · '+[
      'Piyadanı darvazaya göndər. Atlı sərkərdə ilə sağ yoldan meydana çıx.',
      'Əvvəl süvari və piyadaları göndər. Oxçunu təxminən 10 saniyə sonra irəli çək.',
      'Tab ilə oxçuya keçib döngəni yoxla. Süvari görünürsə, öz süvarini yan yola göndər.'
    ][site]+'</p>':'')+
    '<p><strong>Bədii ssenari</strong> · Bu döyüş tarixi hadisəni canlandırmır.</p>'+
    (persistent?'':'<p>Yaddaş bağlıdır. Qələbələr bu səhifədə qalacaq.</p>'),choices);
}
function clock(t){return [Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');}
let newsUntil=0, seenEvents, report;
function notify(msg,duration=2){
  $('#news').textContent=msg;
  newsUntil=battle.s.t+duration;
}
function swap(){
  if(!active())return;
  if(!battle.swap()){notify('İdarəni dəyişmək mümkün deyil');return;}
  clearInputs();
  notify(unit().n===5?'Oxçu · Əvvəlki əmrlər qüvvədədir':'Sərkərdə · Əmr ver');
}
const groups=['Hamı','Piyada','Süvari','Oxçu'];
const keys=['all','foot','horse','archer'];
groups.forEach((name,i)=>{
  const b=document.createElement('button');
  b.innerHTML='<kbd>'+(i+1)+'</kbd> '+name;
  b.onclick=()=>{group=i+1;ordersHUD();};
  $('#groups').append(b);
});
function ordersHUD(){
  const recipients=Battle.recipients(battle.s,keys[group-1]);
  const state=recipients.length ? recipients.every(u=>u.order==='advance')?'İrəli':recipients.every(u=>u.order==='hold')?'Dayan':'Fərqli əmrlər':'Döyüşçü yoxdur';
  $('#orderLabel').textContent=groups[group-1]+' · '+recipients.length+'  /  '+state;
  all('#groups button').forEach((b,i)=>{
    b.setAttribute('aria-pressed',group===i+1);
    b.disabled=!Battle.recipients(battle.s,keys[i]).length;
  });
  $('#advance').disabled=$('#hold').disabled=!recipients.length;
}
function command(cmd){
  if(!active())return;
  if(battle.order(group,cmd)){
    ordersHUD();
    notify(groups[group-1]+' · '+(cmd==='hold'?'Dayan':'İrəli'));
  } else notify('Bu bölükdə döyüşçü qalmayıb');
}
$('#swap').onclick=swap;
$('#hold').onclick=()=>command('hold');
$('#advance').onclick=()=>command('advance');
$('#mapToggle').onclick=()=>view.toggle();

const held=new Set();
let pointer=null, tap=null, stick=null, sx=0,sy=0;
function clearInputs(){
  held.clear();
  pointer=tap=stick=null;
  sx=sy=0;
  $('#joystick i').style.transform='';
}
function release(key){
  if(!active() || !held.delete(key))return;
  if(key==='Mouse0' || key==='Space')battle.release(aim());
  if(!held.has('Mouse0') && !held.has('Mouse2'))pointer=null;
}
function press(key){
  held.add(key);
  if(key==='Mouse0' || key==='Space')tap={aim:aim()};
}
function aim(){
  const u=unit();
  if(!u)return;
  if(pointer)return view.bearing(pointer,u);
  // Space uses the engine's reach, occlusion and tie-breaking at each fixed step.
  if(!held.has('ShiftLeft') && !held.has('ShiftRight'))return;
  const seen=Battle.sight(battle.s);
  const distance=v=>Math.hypot(v.x-u.x,v.y-u.y);
  const enemy=battle.s.units.filter(v=>v.side==='B' && seen.has(v.id)).sort((a,b)=>distance(a)-distance(b))[0];
  if(enemy && ((u.n===5 && u.ammo) || distance(enemy)<4))return Math.atan2(enemy.y-u.y,enemy.x-u.x);
}
window.addEventListener('keydown',e=>{
  if(dialog.open && mode==='pause' && e.code==='KeyP' && !e.repeat){
    dialog.close();
    resume();
    return;
  }
  if(dialog.open || e.altKey || e.ctrlKey || e.metaKey)return;
  const k=e.code;
  if(mode==='scout'){
    if(k==='Space'){e.preventDefault();if(!e.repeat)setTour(!tourFrame);return;}
    if(k==='Escape')menu();
    if(k==='KeyH')$('#recon').classList.toggle('hideText');
    if(k==='ArrowRight')showStation(station+1);
    if(k==='ArrowLeft')showStation(station-1);
    if(k==='ArrowUp')showStation(station,lens-5);
    if(k==='ArrowDown')showStation(station,lens+5);
    if(/^Digit[123]$/.test(k))showStation(+k.at(-1)-1);
    return;
  }
  if(mode==='campaign' && !e.repeat){
    if(k==='Enter' && document.activeElement===document.body)start();
    if(/^Digit[123]$/.test(k))select(+k.at(-1)-1);
    return;
  }
  if(!active())return;
  if(['Tab','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
  if(e.repeat)return;
  if(k==='Escape' || k==='KeyP'){e.preventDefault();pause();}
  else if(k==='Tab')swap();
  else if(k==='KeyM')view.toggle();
  else if(k==='KeyH')$('#game').classList.toggle('clean');
  else if(k==='KeyQ' || k==='KeyE')command(k==='KeyQ'?'hold':'advance');
  else if(/^Digit[1-4]$/.test(k)){group=+k.at(-1);ordersHUD();}
  else press(k);
});
window.addEventListener('keyup',e=>release(e.code));
function bindScene(canvas){
  canvas.addEventListener('wheel',e=>{
    if(mode==='scout'){
      e.preventDefault();
      showStation(station,lens+Math.sign(e.deltaY)*3);
      return;
    }
    if(!active())return;
    e.preventDefault();
    view.zoom(Math.sign(e.deltaY)*.18);
  },{passive:false});
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{
    if(!active() || ![0,2].includes(e.button))return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointer=e;
    press('Mouse'+e.button);
  };
  canvas.onpointermove=e=>{if(pointer?.pointerId===e.pointerId)pointer=e;};
  canvas.onpointerup=e=>{if(pointer?.pointerId===e.pointerId)pointer=e;release('Mouse'+e.button);};
  canvas.onpointercancel=cancelControl;
}
function cancelControl(){
  clearInputs();
  if(active())battle.cancel();
}
bindScene($('#scene'));
for(const [id,key] of [['#strike','Space'],['#guard','ShiftLeft']]){
  const b=$(id);
  b.onpointerdown=e=>{if(active()){b.setPointerCapture(e.pointerId);press(key);}};
  b.onpointerup=()=>release(key);
  b.onpointercancel=cancelControl;
}
const pad=$('#joystick');
pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);pad.onpointermove(e);};
pad.onpointermove=e=>{
  if(e.pointerId!==stick)return;
  const box=pad.getBoundingClientRect(),r=box.width/2;
  const x=e.clientX-box.x-r,y=e.clientY-box.y-r,d=Math.max(r*.67,Math.hypot(x,y));
  sx=x/d;sy=-y/d;
  $('#joystick i').style.transform='translate('+sx*r*.62+'px,'+(-sy*r*.62)+'px)';
};
pad.onpointerup=pad.onpointercancel=()=>{sx=sy=0;stick=null;$('#joystick i').style.transform='';};

const down=k=>Number(held.has(k));
function tick(now){
  if(!active())return;
  const dt=Math.min(.2,Math.max(0,(now-last)/1000));
  last=now;
  const previous=battle.s.selected;
  view.zoom(dt*(down('ArrowDown')-down('ArrowUp')));
  const move=view.motion(sx+down('KeyD')-down('KeyA'),sy+down('KeyW')-down('KeyS'),
    dt*(down('ArrowRight')-down('ArrowLeft')));
  const attack=!!(down('Mouse0')||down('Space'));
  battle.update(dt,{...move,attack:attack||!!tap,aim:attack?aim():tap?.aim??aim(),
    block:!!(down('Mouse2')||down('ShiftLeft')||down('ShiftRight'))});
  tap=null;
  if(previous!==battle.s.selected)clearInputs();
  render(dt);
  if(battle.s.result)finish();
  else frame=requestAnimationFrame(tick);
}

function render(dt){
  const s=battle.s,u=unit(),z=s.zone;
  audio.update(s,dt);
  const archer=u?.n===5 && u.ammo>0;
  const target=archer ? battle.target() : null;
  view.draw(s,dt,target);
  if(z.side==='A')report.best=Math.max(report.best,z.time);
  for(const e of s.events){
    if(seenEvents.has(e))continue;
    seenEvents.add(e);
    if(e.type==='order' && e.issuer[0]==='A')report.commands++;
    if(e.type==='swap')report.swaps++;
    if(e.type==='arrow' && e.id[0]==='A')report.shots++;
    if(e.type==='command' && e.id[0]==='A')notify('Yeni sərkərdə · '+e.id,3);
    if(e.type==='loss' && e.id==='A05')notify('Oxçu sıradan çıxdı');
    if(e.type==='block' && e.from===u?.id)notify('Zərbəni dəf etdilər',.8);
    if(e.type==='loss' && e.id[0]==='B')notify('Rəqib döyüşçüsü sıradan çıxdı',1.2);
  }
  if(s.t>=newsUntil)$('#news').textContent='';
  $('#clock').textContent=clock(Math.ceil(360-s.t));
  $('#leftTeam strong').textContent=s.units.filter(v=>v.hp>0 && v.side==='A').length;
  $('#rightTeam strong').textContent=s.units.filter(v=>v.hp>0 && v.side==='B').length;
  $('#status').textContent=z.contested?'Meydan uğrunda döyüş':!z.side?'Meydanı tut · 30 san':(z.side==='A'?'Sən':'Rəqib')+' · '+Math.floor(z.time)+' / 30 san';
  $('#counter').style.width=z.time/30*100+'%';
  $('#counter').style.background=z.side==='B'?'var(--enemy)':'var(--ally)';
  if(!u)return;
  const commander=u.id===s.commanders.A;
  $('#role').textContent=commander?(u.mounted?'Atlı sərkərdə':'Sərkərdə'):'Oxçu';
  $('#vitals').textContent=Math.ceil(u.hp)+' / '+u.maxHp+(u.n===5?' · '+u.ammo+' ox':'');
  $('#health').style.width=u.hp/u.maxHp*100+'%';
  $('#swap span').textContent=commander?'Oxçuya keç':'Sərkərdəyə qayıt';
  $('#swap').disabled=!s.units.some(v=>v.id==='A05' && v.hp>0) || s.commanders.A==='A05';
  $('#weapon').textContent=archer?'Yayı çək, burax':'Zərbə';
  $('#strike').textContent=archer?'Ox at':'Zərbə';
  let tip='';
  const {road,bendCheck,shield}=s.intel;
  const reportRoad=road && (!bendCheck || bendCheck.t<road.t) && s.t-road.t<7;
  if(!archer && !u.block && s.scenario!=='classic' && shield && s.t-shield.t<6 && !reportRoad)
    tip='Oxçu xəbər verdi · Piyada atəş yolunu kəsir';
  if(u.block)tip='Müdafiə';
  else if(archer){
    const line={ally:'Öz döyüşçün yolu kəsir',enemy:'Hədəfdə rəqib var',wall:'Divar yolu kəsir',clear:'Atəş yolu açıqdır'};
    if(!u.draw && s.scenario!=='classic' && s.t>=newsUntil && reportRoad)
      notify('Yan yolda süvari var · 3 ilə öz süvarini seç',2);
    else if(!u.draw && s.t>=newsUntil && bendCheck && s.t-bendCheck.t<1)
      notify('Döngədə süvari görünmür',2);
    tip=(u.cool>0?'Yeni ox hazırlanır':line[target.kind])+(u.draw?' · '+Math.round(u.draw*100)+'%':'');
  } else if(s.scenario!=='classic'){
    if(reportRoad)tip='Yan yolda rəqib süvarisi göründü';
    else if(bendCheck && s.t-bendCheck.t<7)tip='Oxçu döngədə süvari görmədi';
  }
  $('#advice').textContent=tip;
  ordersHUD();
}
