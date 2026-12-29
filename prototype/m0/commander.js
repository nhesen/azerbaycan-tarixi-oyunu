// R04. A scouting messenger may know when a report will arrive. The decision
// function sees only deliveries, current allied capabilities and public status.
(() => {
  'use strict';
  const plans = ['hold', 'split', 'commit'];
  const weights = [45, 30, 15, 10];
  const compare = (a,b) => a < b ? -1 : a > b ? 1 : 0;
  const precision = v => Math.round(v * 1000) / 1000;
  const ownId = (side,id) => typeof id==='string' && id[0]===side && /^([AB])0[1-6]$/.test(id);
  const token = v => typeof v==='string' && /^[a-zA-Z0-9_-]{1,40}$/.test(v);
  const origin = r => [r.observer,r.kind,r.event,r.observed].join('/');
  const contradicts = (a,b) => a.x!==b.x || a.y!==b.y || a.sector!==b.sector ||
    a.private!==b.private || a.layer!==b.layer || a.onCourt!==b.onCourt || a.east!==b.east || a.rear!==b.rear;

  // Input proportions are in thousandths to avoid floating-point ties.
  // Excluded strategies appear in the audit trail but cannot be selected.
  function choose(options,current=null) {
    const ranking=[];
    const blocked=[];
    for (const plan of plans) {
      const metrics=options?.[plan];
      if (!Array.isArray(metrics) || metrics.length!==4 ||
          [0,1,2,3].some(i=>!Number.isInteger(metrics[i]) || metrics[i]<0 || metrics[i]>1000)) {
        blocked.push(plan);
        continue;
      }
      const score=metrics.reduce((sum,x,i)=>sum+x*weights[i],0);
      ranking.push({plan,metrics:metrics.slice(),score});
    }
    ranking.sort((a,b)=>b.score-a.score || plans.indexOf(a.plan)-plans.indexOf(b.plan));
    if (!ranking.length) return {plan:null,reason:'unavailable',ranking,blocked,margin:null};
    const previous=ranking.find(r=>r.plan===current);
    const margin=previous?ranking[0].score-previous.score:null;
    const keep=previous && margin<=5000;
    const plan=keep?current:ranking[0].plan;
    const reason=keep?'threshold':previous?'advantage':current?'invalidated':'first';
    return {plan,reason,ranking,blocked,margin};
  }

  // Exact inputs remain private to the simulator. A bell or impact carries
  // a coarse bearing, never an exact location, fighter name, or object pointer.
  function sanitize(raw,battle,side) {
    if (!raw || raw.battle!==battle || !ownId(side,raw.observer) || !token(raw.event) || !token(raw.id)) return null;
    const {observed,sent,received}=raw;
    if (![observed,sent,received].every(Number.isFinite) || observed<0 ||
        observed>sent || sent>received || received>360) return null;
    if (raw.private!==undefined && typeof raw.private!=='boolean') return null;
    if (!Array.isArray(raw.via??[]) || (raw.via??[]).length>6) return null;
    const via=Array.from(raw.via??[]);
    if (via.some(id=>!ownId(side,id))) return null;
    const report={id:raw.id, event:raw.event, observer:raw.observer, via,
      kind:raw.kind, observed, sent, received, private:!!raw.private};
    if (raw.kind==='sound' && ['west','centre','east'].includes(raw.sector))
      return {...report,sector:raw.sector};
    // A foot unit reports only its own blocked approach. Do not retain the
    // mount's position, rider identity, affiliation or other road traffic.
    if (raw.kind==='passage' && /^[AB]0[234]$/.test(raw.observer) &&
        raw.event==='Q1_'+raw.observer) return report;
    if (raw.kind!=='sight' || !Number.isFinite(raw.x) || !Number.isFinite(raw.y)) return null;
    const x=precision(raw.x), y=precision(raw.y), layer=raw.layer===undefined?0:raw.layer;
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isSafeInteger(layer) || layer<0) return null;
    // Classify the actual observation with Battle.inZone's bounds before
    // rounding for the replay log. No live target or supplied flags survive.
    const onCourt=layer===0 && Math.abs(raw.x)<=5+1e-8 && raw.y>=5-1e-8 && raw.y<=13+1e-8;
    const rear=layer===0 && Math.abs(raw.x)<=5 && (side==='B'?raw.y<=-7:raw.y>=25);
    return {...report,x,y,layer,onCourt,east:layer===0 && raw.x>=8,rear};
  }

  function publicZone(raw) {
    const contested=!!raw?.contested;
    const side=!contested && ['A','B'].includes(raw?.side)?raw.side:null;
    const time=side && Number.isFinite(raw?.time)?Math.max(0,Math.min(30,raw.time)):0;
    // Preserve the public clock. Rounding belongs in the HUD, after decisions.
    return {contested,side,time};
  }

  // The report stream can contain multiple couriers and old revisions.
  // One event contributes once. A second observer, unlike a second courier,
  // may corroborate it. The latest observation, not latest arrival, sets x,y.
  function summarize(delivered,t) {
    const events=new Map();
    for (const r of delivered) {
      const key=r.kind+'/'+r.event;
      let entry=events.get(key);
      if (!entry) {
        entry={latest:r,witnesses:new Set(),reports:[]};
        events.set(key,entry);
      }
      entry.witnesses.add(r.observer);
      entry.reports.push(r);
      if (r.observed>entry.latest.observed ||
          (r.observed===entry.latest.observed && r.id<entry.latest.id)) entry.latest=r;
    }
    return [...events.values()].map(({latest,witnesses,reports})=>{
      const age=precision(t-latest.observed);
      const base=latest.kind==='sound' ? .30 : .75;
      // Independent witnesses are distinct from reports confirming the
      // current position. Old, conflicting messages cannot revive a threat.
      const confirmed=new Set(reports.filter(r=>latest.observed-r.observed<=2 &&
        (r.kind==='sight'?latest.layer===r.layer && Math.hypot(latest.x-r.x,latest.y-r.y)<=2:r.sector===latest.sector))
        .map(r=>r.observer));
      const confidence=precision(Math.max(0,Math.min(1,base+(confirmed.size-1)*.1)-age*.04));
      return {...latest,via:latest.via.slice(),age,confidence,witnesses:witnesses.size,
        corroborating:confirmed.size};
    }).sort((a,b)=>compare(a.kind,b.kind)||compare(a.event,b.event));
  }

  // Neutral estimates stand in for missing information. These are working
  // game parameters, not observed likelihoods. The plan threshold is strict.
  function assess(side,roster,zone,memory,reserve,concentrated) {
    const enemyOnCourt=!!zone.side && zone.side!==side;
    const defending=zone.side===side && !zone.contested;
    const road=memory.some(r=>r.kind==='sight' && r.east && r.confidence>=.5);
    const both=road && memory.some(r=>r.kind==='sight' && r.layer===0 && !r.east && r.confidence>=.5);
    const options={};
    if (!roster.length) return options;
    // A vacant court makes waiting worse than advancing by more than the
    // switch threshold. Contested ground can still justify standing fast.
    const holdCourt=defending?1000:enemyOnCourt?150:zone.contested?500:350;
    options.hold=reserve?[900,900,1000,1000]:[holdCourt,road?300:500,1000,1000];
    if (roster.length>1 && roster.includes(side+'06'))
      options.split=[defending?900:800,concentrated?500:both?1000:road?850:500,800,500];
    options.commit=[enemyOnCourt?1000:defending?200:850,enemyOnCourt?950:road?400:500,700,0];
    return options;
  }

  // The bow aims within 19 m of its anchor (B y=12.2, A y=5.8).
  // Two fresh court contacts plus a distant rear contact justify keeping
  // the mounted commander in reserve while the bow moves up. An accepted
  // bow order lets us continue briefly on an older report.
  function deployment(input,side,recipients,zone,memory,previousReserve) {
    const idle={reserve:null,stagger:null,concentrated:false};
    if (input.leader!==side+'01' || input.t>=350 || !zone.side || zone.side===side ||
        zone.time>=6 || input.hasBow!==true || !recipients.includes(side+'05') ||
        recipients.filter(id=>['2','3','4'].includes(id[2])).length<2) return idle;
    const sightings=memory.filter(r=>r.kind==='sight' && r.confidence>=.5 && r.layer===0);
    const court=sightings.filter(r=>input.t-r.observed<=2 && r.onCourt);
    if (court.length<2) return idle;
    if (court.length>=4) return {...idle,concentrated:true};
    // Four or more contacts require immediate joint support. With three
    // send infantry too, unless a second line remains visible behind them.
    const rear=!recipients.includes(side+'06') && sightings.find(r=>r.rear &&
      input.t-r.observed<=(input.bowAdvancing===true && previousReserve===r.id?5:3));
    // A detour already costs time. Release the foot group immediately;
    // each marcher still uses Battle's own local route and visibility.
    const detouring=memory.some(r=>r.kind==='passage' && recipients.includes(r.observer) &&
      input.t-r.observed<=3);
    const wait=!detouring && zone.time<4 && input.nearFront!==true &&
      !recipients.includes(side+'06') && (court.length===2 || rear);
    return {reserve:rear?.id??null,stagger:wait?court.slice(0,2).map(r=>r.id):null};
  }

  function create({battle=1,side='B'}={}) {
    if (!['A','B'].includes(side)) throw new RangeError('Invalid side');
    let pending=[], delivered=[], lastTime=-1, lastLeader=null, current=null, decision=0;
    let previousReserve=null;
    // A receipt identifies the original observation, not its courier. Keep only
    // spent serials after expiry, never the old position or an enemy reference.
    const spent=new Set();
    const lostAt=new Map(), rejected=new Map();
    function submit(raw) {
      const r=sanitize(raw,battle,side);
      if (!r || r.received<lastTime) return false;
      pending.push(r);
      return true;
    }
    function decide(input) {
      if (!input || !Array.isArray(input.roster)) return null;
      const t=input.t;
      if (input.battle!==battle || !Number.isFinite(t) || t<lastTime || t<0 || t>360 ||
          !ownId(side,input.leader)) return null;
      const roster=[...new Set(input.roster.filter(id=>ownId(side,id)))].sort();
      if (roster[0]!==input.leader || (lastLeader && input.leader<lastLeader) ||
          (t===lastTime && input.leader===lastLeader)) return null;
      const recipients=roster.filter(id=>id!==input.leader);
      lastTime=t;
      // Time of the first known absence bounds the observation, not delivery.
      // At the handover instant a scout may already have sent a valid report.
      for (let n=1;n<=6;n++) {
        const id=side+'0'+n;
        if (!roster.includes(id) && !lostAt.has(id)) lostAt.set(id,t);
      }
      for (const [key,observed] of rejected) if (t-observed>25) rejected.delete(key);
      // A private plan is not a delivered order. Battle keeps accepted orders.
      if (lastLeader!==input.leader) { current=null; previousReserve=null; }
      lastLeader=input.leader;
      const arriving=pending.filter(r=>r.received<=t).sort((a,b)=>
        a.received-b.received || compare(a.id,b.id) || a.sent-b.sent || compare(a.via.join(''),b.via.join('')));
      pending=pending.filter(r=>r.received>t);
      delivered=delivered.filter(r=>t-r.observed<=25 && (!r.private || r.observer===input.leader));
      // Group simultaneous arrivals only. An in-flight copy cannot affect a
      // decision before its delivery. Check both the serial and its origin.
      const groups=new Map();
      for (let i=0;i<arriving.length;) {
        const start=i, r=arriving[i++];
        let conflict=false;
        while (i<arriving.length && arriving[i].received===r.received && arriving[i].id===r.id) {
          const other=arriving[i++];
          if (origin(other)!==origin(r) || contradicts(r,other)) conflict=true;
        }
        if (spent.has(r.id)) continue;
        spent.add(r.id);
        if (conflict) {
          // A repeated serial can carry contradictory payloads. Quarantine
          // each affected origin, including aliases with a fresh serial.
          // A later collision must not retract an earlier clean delivery.
          for (let j=start;j<i;j++) {
            const other=arriving[j], key=origin(other);
            if (t-other.observed<=25 && !(groups.get(key)?.received<other.received))
              rejected.set(key,other.observed);
          }
          continue;
        }
        if ((r.private && input.leader!==r.observer) || t-r.observed>25 ||
            r.observed>(lostAt.get(r.observer)??Infinity)) continue;
        const key=origin(r), first=groups.get(key);
        if (!first) groups.set(key,r);
        else if (first.received===r.received && contradicts(first,r)) rejected.set(key,r.observed);
      }
      for (const [key,r] of groups) {
        if (rejected.has(key) || delivered.some(o=>o.observer===r.observer && o.observed===r.observed &&
            o.event===r.event && o.kind===r.kind)) continue;
        delivered.push(r);
      }
      const memory=summarize(delivered,t);
      const zone=publicZone(input.zone);
      const {reserve,stagger,concentrated}=deployment(input,side,recipients,zone,memory,previousReserve);
      previousReserve=reserve;
      const choice=choose(assess(side,recipients,zone,memory,reserve,concentrated),current);
      const previous=current;
      current=choice.plan;
      const orders=recipients.map(id=>{
        const advance=(reserve || current==='commit') ? !stagger || id===side+'05' :
          current==='split' && id!==side+'05';
        return {id,cmd:advance?'advance':'hold'};
      });
      return {battle,side,t,decision:++decision,leader:input.leader,zone,memory,
        previous,...choice,orders,stagger,reserve};
    }
    return Object.freeze({submit,decide});
  }

  // Only this bridge sees Battle's true state. The planner never sees a
  // soldier object, map cameras, a player's input, or an undelivered report.
  function seesPoint(rules,observer,p) {
    return (observer.layer||0)===(p.layer||0) &&
      Math.hypot(observer.x-p.x,observer.y-p.y)<=rules.sightRadius+1e-8 &&
      rules.wallHit(observer,p)===Infinity;
  }

  function gateClosed(rules,state,observer) {
    if (observer.n<2 || observer.n>4 || observer.layer || observer.y> -1 ||
        observer.y< -6 || Math.abs(observer.x)>2.8) return false;
    // Q1 half-width 1.60, foot radius .39, horse clearance .91. If the
    // widest possible side gap still cannot fit a foot unit, both sides fail.
    return state.horses.some(h=>seesPoint(rules,observer,h) &&
      Math.abs(h.y)<=1 && 1.6+Math.abs(h.x)<=2*observer.r+.91+1e-9);
  }

  function connect(rules,state,side='B') {
    const source=state, battle=state.id;
    const relay=create({battle,side});
    let last=-1, priorLeader=null;
    return function observe(state) {
      if (state!==source) return null;
      const t=Math.floor(state.t);
      const leader=state.commanders[side];
      if (battle!==state.id || state.paused || state.result || t<last ||
          (t===last && priorLeader===leader)) return null;
      const own=state.units.filter(u=>u.side===side && u.hp>0);
      if (!leader || !own.length) return null;
      const handoff=t===last;
      last=t;
      priorLeader=leader;
      for (const observer of own) {
        if (handoff && observer.id!==leader) continue;
        const direct=observer.id===leader, observed=state.t;
        const received=direct?observed:Math.round((observed+2)*1e10)/1e10;
        if (gateClosed(rules,state,observer))
          relay.submit({battle,observer:observer.id,kind:'passage',event:'Q1_'+observer.id,
            id:observer.id+'_Q1_'+t+(direct?'_own':''),observed,sent:observed,received,private:direct});
        for (const target of state.units) {
          if (target.side===side || !rules.visible(state,observer,target)) continue;
          relay.submit({battle,observer:observer.id,kind:'sight',event:target.id,
            id:observer.id+'_'+target.id+'_'+t+(direct?'_own':''),x:target.x,y:target.y,layer:target.layer,
            observed,sent:observed,received,private:direct});
        }
      }
      const captain=own.find(u=>u.id===leader);
      if (!captain) return null;
      return relay.decide({battle,t:state.t,leader,roster:own.map(u=>u.id),
        // Don't interrupt a visible push within melee distance of the court.
        nearFront:own.some(u=>u.n>=2 && u.n<=4 && u.id!==leader && u.order==='advance' &&
          !u.layer && seesPoint(rules,captain,u) &&
          Math.hypot(Math.max(0,Math.abs(u.x)-5),Math.max(0,Math.abs(u.y-9)-4))<=2),
        hasBow:own.some(u=>u.id===side+'05' && u.ammo>0),
        bowAdvancing:own.some(u=>u.id===side+'05' && u.order==='advance'),zone:state.zone});
    };
  }

  globalThis.Commander=Object.freeze({create,choose,connect});
})();
