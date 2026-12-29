// Browser controls are deliberately kept out of the deterministic rules.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const field = $('field'), ctx = field.getContext('2d',{alpha:false});
  const groups = [...document.querySelectorAll('[data-group]')];
  const commands = [...document.querySelectorAll('[data-order]')];
  const roles = ['', 'Atlı sərkərdə','Piyada','Piyada','Piyada','Oxçu','Süvari'];
  const names = {all:'Bütün dəstələr',foot:'Piyadalar',horse:'Süvari',archer:'Oxçu'};
  const scenarios = {
    classic:{title:'Qala qapısı',hint:'Hər iki ordunu görə bilərsən. Dəstələri qapıdan və sağdakı yoldan meydana göndər.'},
    open:{title:'Açıq yol',hint:'Sərkərdənin mövqeyindən geniş yolu yoxla. Yalnız gördüyün rəqiblər xəritədə görünəcək.'},
    bend:{title:'Dar döngə',hint:'Süvarinin yeri dəyişə bilər. Tab ilə oxçuya keç, sağdakı döngəni yoxla və əmr ver.'}
  };
  const keys = new Set(), mouse = {id:null,owner:null,left:false,right:false,x:0,y:0,releaseAim:null,guardAim:null,chord:0};
  let s = Battle.create();
  const view={w:0,h:0,x:0,y:0,scale:1,time:0};
  const unit = id => s.units.find(u=>u.id===id);
  const chosen = () => unit(s.selected);
  const count = side=>s.units.filter(u=>u.side===side && u.hp>0).length;
  const clock = sec=>[Math.floor(sec/60),sec%60].map(n=>('0'+n).slice(-2)).join(':');
  const set=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
  let mode='welcome', group='all', overview=false, flashUntil=0, accumulator=0;
  let previous=null, roundForReset=s.id, lastHud=-1, snap=true, pulse=false;
  let cameraTarget=null, frozenFrame=false, previousFrame=null;
  let notes=[], orders=0, swaps=0, learnedRoad=false, learnedShield=false, checkedBend=false, sawElsewhere=false;
  let firstReport=null, firstChange=null;
  const bestHold={A:0,B:0};
  const holdText=t=>(Math.floor(t*10)/10).toFixed(1).replace('.',',');
  // A challenge can reset the timer between two steps. Account for the
  // final fraction from public zone transitions, never from unit positions.
  function recordEvents(previous,side,start){
    if(s.events.at(-1)===previous)return;
    let interruption;
    for(let i=s.events.lastIndexOf(previous)+1;i<s.events.length;i++){
      const e=s.events[i];
      // An arrow and a later sword can cause two handovers in one tick.
      // Use the actual time of each allied command before end-step sight.
      if(e.type==='command' && e.id[0]==='A')logNote('Yeni komandir · '+e.id,e.t);
      if(e.type!=='zone')continue;
      if(side){
        const length=Math.round((e.t-start)*1e10)/1e10;
        bestHold[side]=Math.max(bestHold[side],Math.min(30,length));
        // Preserve the full interval even if a simultaneous challenge or
        // casualty resets the timer before the verdict at this boundary.
        if(length>=30 && e.t===s.t && s.result)interruption=e;
      }
      side=e.side;
      start=e.t;
    }
    return interruption;
  }
  function logNote(note,t=s.t,kind=''){
    const stamp=clock(Math.floor(t));
    if(notes.length>0 && notes.at(-1).note===note && notes.at(-1).stamp===stamp)return;
    const entry={note,stamp};
    notes.push(entry);
    // Keep the first observation and the first actual order change
    // after it. Preserve chronology without claiming why it was given.
    if(kind==='report' && !firstReport)firstReport=entry;
    if(kind==='change' && firstReport && !firstChange)firstChange=entry;
    if(notes.length>7)notes.splice(notes.findIndex(e=>e!==firstReport && e!==firstChange),1);
  }
  function observe(){
    // The publicly visible timer resets on a challenge. Sample it at
    // every simulation step, even when a frame contains many steps.
    const {side,time}=s.zone;
    if(side && time>bestHold[side])bestHold[side]=time;
    const {road,shield,bendCheck}=s.intel;
    if(bendCheck && !checkedBend){
      checkedBend=true;
      logNote('Oxçu döngədə süvari görmədi',bendCheck.t,'report');
    }
    if(bendCheck?.elsewhere && !sawElsewhere){
      sawElsewhere=true;
      logNote('Oxçu süvarini başqa yerdə gördü',bendCheck.t,'report');
    }
    if(road && !learnedRoad){
      learnedRoad=true;
      logNote(road.viewer+' süvarini yolda gördü',road.t,'report');
    }
    if(shield && !learnedShield){
      learnedShield=true;
      logNote(shield.id+' oxçunun atış xəttini kəsdi',shield.t,'report');
    }
  }
  function beginLog(){
    firstReport=firstChange=null;
    notes=[]; orders=swaps=0; learnedRoad=learnedShield=checkedBend=sawElsewhere=false;
    bestHold.A=bestHold.B=0;
    showRecords();
    logNote(scenarios[s.scenario].title+' · Başlanğıc');
    observe();
  }
  function showRecords(){
    for(const side of ['A','B']){
      set('record'+side,holdText(bestHold[side])+' s');
      $('track'+side).style.width=(bestHold[side]/30*100)+'%';
    }
  }
  function review(){
    showRecords();
    const rows=notes.map(e=>e.stamp+'   '+e.note);
    set('timeline',rows.join('\n'));
    set('totals',orders+' əmr   ·   '+swaps+' keçid   ·   '+(8-unit('A05').ammo)+' ox sərf edildi');
  }
  const fixed=.02;
  function fit(){
    frozenFrame=false;
    lastHud=-1;
    const dpr=Math.min(devicePixelRatio||1,2);
    view.w=innerWidth; view.h=innerHeight;
    field.width=Math.round(view.w*dpr); field.height=Math.round(view.h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    snap=true;
  }
  let groupNotice=false;
  function flash(msg,roster=false){
    groupNotice=roster;
    set('notice',msg);
    $('notice').style.opacity=1;
    flashUntil=s.t+1.8;
  }
  let pointerPulse=false, rightPulse=false, shiftPulse=false, bowCancelled=false;
  function clearPointer(){
    mouse.chord=0;
    mouse.releaseAim=mouse.guardAim=null;
    mouse.id=mouse.owner=null;
    mouse.left=mouse.right=pointerPulse=rightPulse=false;
  }
  function clear(){
    keys.clear(); clearPointer(); pulse=shiftPulse=bowCancelled=false;
  }
  function pick(id){
    if(mode!=='welcome' || !scenarios[id])return;
    const bendVariant=id==='bend' && Math.random()>=.5?'reserve':'road';
    const fresh=Battle.create({scenario:id,adaptive:id!=='classic',bendVariant});
    accumulator=0;
    const battleId=s.id;
    s=Object.assign(fresh,{id:battleId,paused:true});
    for(const option of Object.keys(scenarios)){
      $(option).classList.toggle('active',option===id);
      $(option).setAttribute('aria-pressed',String(option===id));
    }
    set('explain',scenarios[id].hint);
    snap=true;
  }
  function menu(){
    if(mode!=='pause' && mode!=='end')return;
    const scenario=s.scenario;
    if(!Battle.restart(s,roundForReset))return;
    group='all';overview=false;panel('welcome');pick(scenario);
  }
  function panel(next,interruption){
    frozenFrame=false;
    if(next==='play' && mode==='welcome')beginLog();
    mode=next;
    s.paused=mode!=='play';
    Battle.cancel(s);
    clear();
    $('cover').hidden=mode==='play';
    if(mode!=='play')$('cover').scrollTop=0;
    $('summary').hidden=mode!=='end';
    $('hud').hidden=mode!=='play';
    $('guide').hidden=mode==='end';
    $('reset').hidden=mode!=='pause';
    $('scenarios').hidden=mode!=='welcome';
    $('home').hidden=mode==='welcome'||mode==='play';
    if(mode==='welcome'){
      set('topic','BAKI   /   BƏDİİ DÖYÜŞ');
      set('title','Qala qapısı');
      $('brief').innerHTML='Meydanı <b>30 saniyə</b> tək saxla və ya rəqibin bütün döyüşçülərini sıradan çıxar.';
      $('go').innerHTML='Döyüşə başla <span>→</span>';
      set('foot','6-ya 6   ·   Yerli rəqib   ·   6 dəqiqə');
    }
    if(mode==='play'){
      // Hidden tabs may receive no animation frames throughout a pause.
      // Never charge time before resume to either side of the battle.
      const now=globalThis.performance?.now?.();
      if(Number.isFinite(now)){
        previous=Math.max(previous??now,now);
        previousFrame=Math.max(previousFrame??now,now);
      }
      document.activeElement?.blur();
      if(!s.t)flash('1–4 ilə dəstə seç. E ilə irəli göndər.');
      lastHud=-1;
      updateHud();
      return;
    }
    roundForReset=s.id;
    if(mode==='pause'){
      set('topic','DÖYÜŞ '+s.id+'   /   '+clock(Math.ceil(360-s.t)));
      set('title','Fasilə');
      set('brief','Kursoru rəqibə yönəlt. Sol düymə ilə hücum et, sağ düymə ilə həmin tərəfdən gələn zərbəni saxla.');
      $('go').innerHTML='Davam et <span>→</span>';
      set('foot',s.adaptive?'Əsgərin xəbəri rəqib sərkərdəsinə 2 saniyəyə çatır.':'Esc ilə döyüşə qayıt');
    }else if(mode==='end'){
      const {winner,reason}=s.result;
      review();
      set('topic','DÖYÜŞ '+s.id+'   /   '+clock(Math.floor(s.t)));
      set('title',winner==='A'?'Qələbə':winner==='B'?'Məğlubiyyət':'Heç-heçə');
      const who=winner==='A'?'Sənin ordun':'Rəqib';
      const summary={time:'Altı dəqiqə başa çatdı. Meydanın sahibi dəyişmədi.',
        double:'Hər iki ordu eyni anda sıradan çıxdı.',
        control:who+' meydanı 30 saniyə fasiləsiz nəzarətdə saxladı.',
        loss:who+' qarşı tərəfin bütün döyüşçülərini sıradan çıxardı.'};
      if(interruption){
        summary.time=interruption.contested?'30 saniyə tamamlananda hər iki tərəf meydanda idi.':
          'Nəzarət 30-cu saniyənin sonunda kəsildi. Vaxt bitdi.';
        summary.double='Nəzarət 30-cu saniyədə kəsildi. Hər iki ordu tükəndi.';
        summary.loss='Nəzarət 30-cu saniyədə kəsildi. '+
          (winner==='A'?'Rəqib son əsgərini itirdi.':'Son əsgərini itirdin.');
      }
      set('brief',summary[reason]);
      $('go').innerHTML='Yenidən başla <span>→</span>';
      set('foot','Sağ qalanlar   ·   Sənin ordun '+count('A')+'   /   Rəqib '+count('B'));
    }
  }
  function reset(){
    if(!['pause','end'].includes(mode) || !Battle.restart(s,roundForReset))return;
    accumulator=0; overview=false; snap=true; group='all'; beginLog();panel('play');
  }
  function start(){
    if(mode==='end')return reset();
    if(mode==='welcome')snap=true;
    if(mode!=='play')panel('play');
  }
  function swap(){
    const success=Battle.swap(s);
    if(success){
      clear(); snap=true; overview=false;
      swaps++; logNote('İdarə '+s.selected+' döyüşçüsünə keçdi');
      observe();
      // The notice outlives a quick shot. Only combatReadout knows when
      // the next draw is available.
      flash(s.selected===s.commanders.A?'Komandirə qayıtdın':
        chosen().ammo?'İdarə oxçuya keçdi':'Ox qalmayıb · Yaxın döyüş');
    } else if(s.commanders.A===s.selected && s.selected==='A05'){
      flash('Komandir sənsən. Kamera yerində qalır.');
    } else flash('Oxçu sıradan çıxıb');
    updateHud();
  }
  function groupStatus(troops){
    const title=group==='all'?'Hamı':names[group];
    if(!troops.length)return title+' · Əmr alan yoxdur';
    const advancing=troops.filter(u=>u.order==='advance').length;
    return title+' · Saxla '+(troops.length-advancing)+' · İrəli '+advancing;
  }
  function selectGroup(key){
    group=key;
    flash(groupStatus(Battle.recipients(s,group)),true);
    updateHud();
  }
  function pressed(button,active){
    button.classList.toggle('active',active);
    if(button.getAttribute?.('aria-pressed')!==String(active))
      button.setAttribute('aria-pressed',String(active));
  }
  function issue(cmd){
    const changed=firstReport && !firstChange && Battle.recipients(s,group).some(u=>u.order!==cmd);
    if(Battle.order(s,cmd,group)){
      const title=names[group]+' · '+(cmd==='hold'?'Mövqeyi saxla':'İrəlilə');
      orders++; logNote(title,s.t,changed?'change':''); flash(title);
    } else flash(count('A')===1?'Əmr alacaq başqa döyüşçü qalmayıb.':'Bu dəstədə əmr alacaq döyüşçü yoxdur.');
    updateHud();
  }
  function toggleMap(){overview=!overview; snap=true; updateHud();}
  // Compact screens show draw strength beside ammo instead of in a tip.
  function combatReadout(u){
    const archer=u.n===5, drawing=archer && u.ammo && u.draw>0;
    const compact=view.w<=1030 || view.h<=620;
    const strength=Math.round(100*u.draw)+'%';
    const health=u.hp+' / '+u.maxHp;
    const ammo=archer?' · '+u.ammo+' ox':'';
    const melee=!archer || !u.ammo;
    const waiting=!drawing && u.cool>1e-8;
    const left=waiting?(Math.ceil(u.cool*100-1e-7)/100).toFixed(2).replace('.',',')+' s':'';
    const resetAttack=archer && u.ammo && bowCancelled;
    const detail=resetAttack?'Burax':drawing?strength:left;
    const action=u.block?' · Blok':compact && !melee && detail?' · '+detail:'';
    set('stats',health+ammo+action);
    $('tip').classList.toggle('strike',melee && waiting);
    if(melee && waiting)set('tip','Zərbəyə '+left);
    else if(melee)set('tip',u.block?'Bloku burax':compact?'Boşluq · Zərbə':'Boşluq · Zərbə　 Shift · Blok');
    else if(resetAttack)set('tip',compact?'Hücumu burax':'Hücum düyməsini burax');
    else if(u.block)set('tip','Bloku burax');
    else if(waiting)set('tip',compact?'Yay hazırlanır':'Yay hazırlanır · '+left);
    else if(compact)set('tip',drawing?'Atmaq üçün burax':'Boşluq · Yayı gər');
    else set('tip',drawing?'Gərilmə '+strength+' · Burax':'Boşluq · Yayı gər və burax');
  }
  function aimClue(u,visible){
    // Match the tactical guide. A clear visible segment says nothing about
    // the rest of the trajectory or where a moving fighter will be later.
    const length=Math.min(Battle.sightRadius,Battle.arrowRange(u.draw));
    const end={x:u.x+length*Math.cos(u.dir),y:u.y+length*Math.sin(u.dir)};
    const units=s.units.filter(v=>visible.has(v.id));
    const {t,target}=Battle.firstHit({units},u,end,u.id,.045);
    if(t>1)return 'Nişan · Hədəf görünmür';
    if(!target)return 'Nişan · Divar';
    return target.side===u.side?'Nişan · Dost '+target.id:'Nişan · Rəqib';
  }
  function updateHud(){
    lastHud=s.t;
    const u=chosen();
    if(!u || mode!=='play')return;
    set('round','DÖYÜŞ '+String(s.id).padStart(2,'0'));
    set('clock',clock(Math.ceil(Math.max(0,360-s.t)-1e-7)));
    set('ally',String(count('A')));
    const archer=u.n===5, canScout=unit('A05').hp>0;
    const canOrderHorse=unit('A06').hp>0 && s.commanders.A!=='A06';
    const restricted=s.scenario==='open'||s.scenario==='bend';
    $('observations').hidden=!restricted;
    if(restricted){
      const visible=Battle.sight(s);
      set('enemyTitle','Görünən rəqib');
      set('enemy',String([...visible].filter(id=>id.startsWith('B')).length));
      set('mission',scenarios[s.scenario].title);
      const {road,shield,bendCheck}=s.intel;
      const stamp=e=>clock(Math.floor(e.t));
      const checked=bendCheck && (!road || bendCheck.t>road.t);
      const elsewhere=bendCheck?.elsewhere?'. Başqa yerdə göründü.':'';
      set('road',checked?stamp(bendCheck)+' · Döngədə süvari görünmədi'+elsewhere:
        road?stamp(road)+' · Yolda süvari göründü':'Geniş yolu yoxla');
      const aiming=archer && u.draw>0 && u.ammo && !u.block;
      // Keep the original report in the review. Retire the live hint only
      // from our own roster and ammunition, never from a hidden target.
      const relevant=shield && canScout && unit('A05').ammo && unit(shield.id)?.hp;
      set('clue',aiming?aimClue(u,visible):
        archer && !u.ammo?'Ox qalmayıb · Yaxın döyüş':
        relevant?stamp(shield)+' · '+shield.id+' atış xəttini kəsdi':
        checked?'M ilə xəritəyə bax.':!road && !archer && canScout?'Tab ilə oxçunun mövqeyindən bax.':
        road && canOrderHorse?'3 ilə süvarini seç. Q ilə saxla, E ilə irəli göndər.':
        road?'M ilə xəritədə meydanı yoxla.':'Qapı və sağ yolu müşahidə et.');
    }else {
      set('enemyTitle','Rəqib'); set('enemy',String(count('B')));
    }
    // Meydanın sahibi və vaxtı hər iki ordu üçün açıq məlumatdır.
    set('status',s.zone.contested?'Meydan uğrunda mübarizə':s.zone.side==='A'?'Meydan səndədir':s.zone.side==='B'?'Meydan rəqibdədir':'Meydan boşdur');
    set('hold',s.zone.side?holdText(s.zone.time)+' / 30 s':'');
    $('progress').style.width=(s.zone.time/30*100)+'%';
    $('progress').style.background=s.zone.side==='B'?'#ed6543':'#63e4d3';
    set('unitTag',u.id);
    set('role',roles[u.n]+(u.n!==1 && u.id===s.commanders.A?' · Komandir':''));
    $('bar').style.width=(100*u.hp/u.maxHp)+'%';
    combatReadout(u);
    const commandsAsArcher=archer && s.commanders.A===s.selected;
    set('target',archer?(commandsAsArcher?'Komandir sənsən':'Komandirə qayıt'):canScout?'Oxçuya keç':'Oxçu sıradan çıxıb');
    $('swap').disabled=!canScout || commandsAsArcher;
    $('map').classList.toggle('active',overview);
    for(const b of groups)pressed(b,b.dataset.group===group);
    const receivers=Battle.recipients(s,group);
    if(groupNotice && s.t<flashUntil)set('notice',groupStatus(receivers));
    const empty=receivers.length===0;
    for(const b of commands){
      b.disabled=empty;
      pressed(b,!empty && receivers.every(x=>x.order===b.dataset.order));
    }
    $('orderReason').hidden=!empty;
    set('orderReason',!empty?'':count('A')===1?'Əmr alan qalmayıb':'Dəstədə əmr alan yoxdur');
    if(s.t>=flashUntil)$('notice').style.opacity=0;
  }
  for(const id of Object.keys(scenarios))$(id).onclick=()=>pick(id);
  $('home').onclick=menu;
  $('go').onclick=start;
  $('reset').onclick=reset;
  $('pause').onclick=pause;
  // Resolve only complete steps, with the controls that actually preceded
  // this input. The elapsed time may itself end or pause the battle.
  function activeAtInput(){
    if(mode!=='play')return false;
    const now=globalThis.performance?.now?.();
    if(Number.isFinite(now))advanceClock(now);
    return mode==='play';
  }
  $('swap').onclick=()=>{if(activeAtInput())swap();};
  $('map').onclick=()=>{if(activeAtInput())toggleMap();};
  groups.forEach(b=>b.onclick=()=>{if(activeAtInput())selectGroup(b.dataset.group);});
  commands.forEach(b=>b.onclick=()=>{if(activeAtInput())issue(b.dataset.order);});
  document.querySelectorAll('button').forEach(b=>b.addEventListener('mousedown',e=>e.preventDefault()));
  const down=(...codes)=>codes.some(k=>keys.has(k));
  addEventListener('keydown',e=>{
    if(e.ctrlKey || e.altKey || e.metaKey)return;
    const key=e.code==='NumpadEnter'?'Enter':e.code;
    if(mode!=='play'){
      if(e.repeat){
        // A held attack or Enter can outlive gameplay. Native button
        // activation still happens if we only return from this handler.
        if(key==='Space' || key==='Enter')e.preventDefault();
        return;
      }
      if((key==='Escape'||key==='KeyP') && mode==='pause')start();
      else if(key==='Enter' && document.activeElement?.tagName!=='BUTTON')start();
      return;
    }
    if(['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(key))e.preventDefault();
    if(e.repeat || !activeAtInput())return;
    if(key==='Enter')return;
    keys.add(key);
    if(key==='Space')pulse=true;
    if(key==='ShiftLeft' || key==='ShiftRight'){
      shiftPulse=true;
      if(chosen()?.n===5)cancelAim();
    }
    if(key==='Escape' || key==='KeyP')panel('pause');
    else if(key==='Tab')swap();
    else if(key==='KeyM')toggleMap();
    else if(key==='KeyQ')issue('hold');
    else if(key==='KeyE')issue('advance');
    else if(/^Digit[1-4]$/.test(key))selectGroup(groups[Number(key.at(-1))-1].dataset.group);
  });
  function rearm(){
    if(bowCancelled && !mouse.left && !down('Space')){
      bowCancelled=false;
      lastHud=-1;
    }
  }
  function cancelAim(owner){
    mouse.releaseAim=null;
    Battle.cancel(s,owner);
    lastHud=-1;
  }
  function pointerDirection(u){
    const p=World.unproject(mouse.x,mouse.y,view);
    return Math.atan2(p.y-u.y,p.x-u.x);
  }
  function releaseBow(byPointer){
    if(mode!=='play' || mouse.left || mouse.right || rightPulse ||
       shiftPulse || down('ShiftLeft','ShiftRight'))return;
    const u=chosen();
    if(!u || (!u.draw && !pointerPulse))return;
    // A short click may still be waiting for its first attack step.
    // Save its world direction even before the sword or bow is raised.
    if(byPointer)mouse.releaseAim=pointerDirection(u);
    if(!u.draw || down('Space'))return;
    // Releasing changes the visible bow before the next 20 ms step.
    if(Battle.acceptRelease(s,mouse.releaseAim??u.dir))lastHud=-1;
    mouse.releaseAim=null;
  }
  addEventListener('keyup',e=>{
    if(!keys.has(e.code) || !activeAtInput())return;
    if(keys.delete(e.code) && e.code==='Space')releaseBow(false);
    rearm();
  });
  addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  field.oncontextmenu=e=>e.preventDefault();
  function pointer(e,left,right){
    const released=mouse.left && !left;
    if(left===right)mouse.chord=0;
    else if(mouse.left && mouse.right)mouse.chord=right?2:1;
    mouse.x=e.clientX; mouse.y=e.clientY;
    // A one-step guard needs the normal of the shield at release,
    // even if an earlier attack click also arrived during this frame.
    if(mouse.right && !right && rightPulse)mouse.guardAim=pointerDirection(chosen());
    if(left && !mouse.left)pointerPulse=true;
    if(right && !mouse.right){
      rightPulse=true;
      if(chosen()?.n===5)cancelAim();
    }
    mouse.left=left;mouse.right=right;
    if(released)releaseBow(true);
    rearm();
  }
  field.addEventListener('pointerdown',e=>{
    if(mouse.id!==null || e?.pointerId==null || (e.button!==0 && e.button!==2) || !activeAtInput())return;
    field.setPointerCapture(e.pointerId);
    mouse.id=e.pointerId;
    mouse.owner={battle:s.id,id:s.selected};
    pointer(e,e.button===0,e.button===2);
  });
  // Additional mouse buttons change during pointermove, not a second pointerdown.
  function ownsPointer(e){
    // Catch-up can transfer control and clear the old pointer.
    return mouse.id!==null && e?.pointerId===mouse.id && activeAtInput() && e.pointerId===mouse.id;
  }
  field.addEventListener('pointermove',e=>{
    if(ownsPointer(e))pointer(e,!!(e.buttons&1),!!(e.buttons&2));
  });
  field.addEventListener('pointerup',e=>{
    if(!ownsPointer(e))return;
    pointer(e,false,false);
    mouse.id=mouse.owner=null; // Normal capture loss follows a valid release.
  });
  function losePointer(e){
    if(!ownsPointer(e))return;
    const owner=mouse.owner;
    clearPointer(); rearm();
    if(!down('Space'))cancelAim(owner);
  }
  field.addEventListener('pointercancel',losePointer);
  field.addEventListener('lostpointercapture',e=>{
    // Chromium can drop capture on the first move after releasing one
    // of two mouse buttons. Recover only this transition, at most once.
    if(mouse.chord && e?.pointerType==='mouse' && mouse.chord===e.buttons && ownsPointer(e)){
      mouse.chord=0;
      try{
        field.setPointerCapture(e.pointerId);
        if(field.hasPointerCapture(e.pointerId))return;
      }catch{ /* The pointer may have ended before the callback. */ }
    }
    losePointer(e);
  });
  function advance(){
    // A click entirely between frames still delivers one aiming pulse.
    // Its pixels belonged to the view at release, even after a resize.
    const clickAim=mouse.right ? null : rightPulse ? mouse.guardAim :
      pointerPulse && !mouse.left ? mouse.releaseAim : null;
    mouse.releaseAim=mouse.guardAim=null;
    // The bow keeps its facing through release. Only live pointer
    // input may supply another direction after the click is consumed.
    const u=chosen(), aiming=mouse.left||mouse.right||pointerPulse;
    const block=mouse.right||rightPulse||shiftPulse||down('ShiftLeft','ShiftRight');
    const held=mouse.left||down('Space');
    // After lowering the bow, wait until the held attack controls are released.
    if(block && held && u.n===5 && u.ammo)bowCancelled=true;
    const input={
      dx:Number(down('KeyD','ArrowRight'))-Number(down('KeyA','ArrowLeft')),
      dy:Number(down('KeyW','ArrowUp'))-Number(down('KeyS','ArrowDown')),
      attack:!bowCancelled && (held || pulse || pointerPulse), block,
      aim:clickAim ?? (aiming?pointerDirection(u):undefined)
    };
    pulse=pointerPulse=rightPulse=shiftPulse=false;
    const before=s.commanders.A, allies=count('A');
    const event=s.events.at(-1),control=s.zone.side,since=s.t-s.zone.time;
    Battle.step(s,fixed,input);
    const interruption=recordEvents(event,control,since);
    observe();
    if(s.result)panel('end',interruption);
    else {
      if(u.id!==s.selected){clear();snap=true;flash('İdarə komandirə keçdi · '+s.commanders.A);}
      if(before!==s.commanders.A)flash('Yeni komandir · '+s.commanders.A);
      if(u.id!==s.selected || before!==s.commanders.A || allies!==count('A'))updateHud();
    }
  }
  function pause(){
    if(activeAtInput())panel('pause');
  }
  function advanceClock(now){
    const start=previous??now;
    previous=Math.max(start,now);
    const dt=(previous-start)/1000;
    if(mode==='play'){
      // A stalled browser must not silently skip the player's input window.
      // Inputs consume elapsed time but do not show a new frame. A key
      // or a captured pointer must not restart the one-second deadline.
      const deadline=Math.min(start,previousFrame??start)+1000;
      if(now>deadline+1e-7)panel('pause');
      else accumulator+=dt;
      // Only remove the floating-point residue at a full 20 ms boundary.
      // Transfers and key cancellations cannot consume simulation time.
      while(accumulator+1e-10>=fixed && mode==='play'){
        accumulator=Math.max(0,accumulator-fixed);
        advance();
      }
    }
  }
  function frame(stamp){
    // The rAF timestamp can precede this callback by the time spent in
    // earlier callbacks. Compare frames and controls on one monotonic clock.
    const sampled=globalThis.performance?.now?.();
    const now=Number.isFinite(sampled)?sampled:stamp;
    // Input events advance simulation time, never camera/animation time.
    const dt=Math.max(0,now-(previousFrame??now))/1000;
    advanceClock(now);
    previousFrame=Math.max(previousFrame??now,now);
    // Keep the frame clock current. A frozen board needs just one draw
    // on entry, window resize or context restoration.
    if(frozenFrame){
      requestAnimationFrame(frame);
      return;
    }
    if(mode==='play'||mode==='welcome')view.time+=Math.min(dt,.1);
    const u=chosen();
    // A delayed frame may include many simulation steps. Paint the public
    // counters once for the same state as the board, never for an older step.
    if(mode==='play' && s.t!==lastHud)updateHud();
    // Reserve the HUD strips defined in style.css, without reading layout
    // or hidden units. The field is [-8,20] × [-26,30], foreshortened by .8.
    const narrow=view.w<620, compact=view.w<=1030 || view.h<=620;
    const zoomed=view.w<=300, short=narrow && view.w>=430 && view.h<=620;
    const sides=view.w>=280 && view.w<430 && view.h<(zoomed?256:370);
    const fieldWidth=sides?view.w-2*(Math.max(94,Math.min(112,view.w*.28))+4):view.w;
    const top=sides?54:short?84:zoomed?116:narrow?166:compact?110:140;
    const bottom=sides?6:short?66:zoomed?126:narrow?138:compact?92:108;
    const space=Math.max(40,view.h-top-bottom);
    let x=6,y=2,scale=Math.max(.1,Math.min((fieldWidth-24)/28,(space-24)/(56*.8)));
    if(mode==='welcome'){
      scale=Math.max(view.w/76,view.h/38);
      x=1-view.w*.184/scale; y=-.7;
    }else if(!overview && u && s.scenario!=='classic' && s.t<9 && u.y<0 && u.y>-11 && u.x<11 && u.x>-7){
      // Fit the entire road and gate into the tactical opening without reading
      // the location of any concealed enemy.
      scale=Math.min(49,fieldWidth/31,view.h/22,space/15.6);
      x=4.7; y=-2.3;

    }else if(!overview && u){
      scale=Math.min(space/8,Math.min(54,Math.max(14,Math.min(view.h/22,fieldWidth/32)))*(u.n===5?1.18:1));
      x=Math.max(u.x-fieldWidth*.26/scale,Math.min(u.x+fieldWidth*.26/scale,Math.min(10,Math.max(2,u.x*.65+1))));
      y=Math.min(28,u.y+Math.min(3.2,view.h/(8*scale)));
    }
    // Keep the playable centre between the two HUD strips. World.unproject
    // consumes the same offset for mouse aiming.
    if(mode!=='welcome')y+=(top-bottom)/(2*.8*scale);
    const ease=snap||cameraTarget!==s.selected?1:1-Math.exp(-dt*9);
    cameraTarget=s.selected; snap=false;
    view.x+=(x-view.x)*ease; view.y+=(y-view.y)*ease; view.scale+=(scale-view.scale)*ease;
    view.overview=overview;
    World.draw(ctx,s,view);
    frozenFrame=mode==='pause'||mode==='end';
    requestAnimationFrame(frame);
  }
  fit();
  addEventListener('resize',fit);
  field.addEventListener('contextrestored',fit);
  panel('welcome');
  pick('classic');
  requestAnimationFrame(frame);
})();
