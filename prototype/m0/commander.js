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
    if (!Array.isArray(raw.via??[]) || (raw.via??[]).some(id=>!ownId(side,id))) return null;
    const report={id:raw.id, event:raw.event, observer:raw.observer, via:(raw.via??[]).slice(),
      kind:raw.kind, observed, sent, received, private:!!raw.private};
    if (raw.kind==='sound' && ['west','centre','east'].includes(raw.sector))
      return {...report,sector:raw.sector};
    if (raw.kind!=='sight' || !Number.isFinite(raw.x) || !Number.isFinite(raw.y)) return null;
    return {...report,x:precision(raw.x),y:precision(raw.y)};
  }

  function publicZone(raw) {
    const contested=!!raw?.contested;
    const side=!contested && ['A','B'].includes(raw?.side)?raw.side:null;
    const time=side && Number.isFinite(raw?.time)?Math.max(0,Math.min(30,raw.time)):0;
    return {contested,side,time:precision(time)};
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
      const base=latest.kind==='sight' ? .75 : .30;
      // Independent witnesses are distinct from reports confirming the
      // current position. Old, conflicting messages cannot revive a threat.
      const confirmed=new Set(reports.filter(r=>latest.observed-r.observed<=2 &&
        (r.kind==='sight'?Math.hypot(latest.x-r.x,latest.y-r.y)<=2:r.sector===latest.sector))
        .map(r=>r.observer));
      const confidence=precision(Math.max(0,Math.min(1,base+(confirmed.size-1)*.1)-age*.04));
      return {...latest,via:latest.via.slice(),age,confidence,witnesses:witnesses.size,
        corroborating:confirmed.size};
    }).sort((a,b)=>compare(a.kind,b.kind)||compare(a.event,b.event));
  }

  // Neutral estimates stand in for missing information. These are working
  // game parameters, not observed likelihoods. The plan threshold is strict.
  function assess(side,roster,zone,memory) {
    const enemyOnCourt=!!zone.side && zone.side!==side;
    const defending=zone.side===side && !zone.contested;
    const road=memory.some(r=>r.kind==='sight' && r.x>=8 && r.confidence>=.5);
    const both=road && memory.some(r=>r.kind==='sight' && r.x<8 && r.confidence>=.5);
    const options={};
    if (!roster.length) return options;
    options.hold=[defending?1000:enemyOnCourt?150:500,road?300:500,1000,1000];
    if (roster.length>1 && roster.includes(side+'06'))
      options.split=[defending?900:800,both?1000:road?850:500,800,500];
    options.commit=[enemyOnCourt?1000:defending?200:850,enemyOnCourt?950:road?400:500,700,0];
    return options;
  }

  function create({battle=1,side='B'}={}) {
    if (!['A','B'].includes(side)) throw new RangeError('Invalid side');
    let pending=[], delivered=[], lastTime=-1, current=null, decision=0;
    function submit(raw) {
      const r=sanitize(raw,battle,side);
      if (!r || r.received<lastTime) return false;
      pending.push(r);
      return true;
    }
    function decide(input) {
      if (!input || !Array.isArray(input.roster)) return null;
      const t=input.t;
      if (input.battle!==battle || !Number.isFinite(t) || t<=lastTime || t<0 || t>360 ||
          !ownId(side,input.leader)) return null;
      const roster=[...new Set(input.roster.filter(id=>ownId(side,id)))].sort();
      if (!roster.includes(input.leader)) return null;
      const recipients=roster.filter(id=>id!==input.leader);
      lastTime=t;
      const arriving=pending.filter(r=>r.received<=t).sort((a,b)=>
        a.received-b.received || compare(a.id,b.id) || compare(a.via.join(''),b.via.join('')));
      pending=pending.filter(r=>r.received>t);
      delivered=delivered.filter(r=>t-r.observed<=25 && (!r.private || r.observer===input.leader));
      for (const r of arriving) {
        if (r.private && input.leader!==r.observer) continue;
        if (t-r.observed>25 || delivered.some(o=>o.observer===r.observer && o.id===r.id && o.event===r.event)) continue;
        delivered.push(r);
      }
      const memory=summarize(delivered,t);
      const zone=publicZone(input.zone);
      const choice=choose(assess(side,recipients,zone,memory),current);
      const previous=current;
      current=choice.plan;
      const orders=recipients.map(id=>({id,
        cmd:current==='commit' || (current==='split' && id!==side+'05')?'advance':'hold'}));
      return {battle,side,t,decision:++decision,leader:input.leader,zone,memory,
        previous,...choice,orders};
    }
    return Object.freeze({submit,decide});
  }

  // Only this bridge sees Battle's true state. The planner never sees a
  // soldier object, map cameras, a player's input, or an undelivered report.
  function connect(rules,state,side='B') {
    const battle=state.id;
    const relay=create({battle,side});
    let last=-1, priorLeader=null;
    return function observe(state) {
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
        for (const target of state.units) {
          if (target.side===side || !rules.visible(state,observer,target)) continue;
          const direct=observer.id===leader;
          const observed=state.t;
          relay.submit({battle,observer:observer.id,kind:'sight',event:target.id,
            id:observer.id+'_'+target.id+'_'+t+(direct?'_own':''),x:target.x,y:target.y,
            observed,sent:observed,received:Math.round((observed+(direct?0:2))*1e10)/1e10,private:direct});
        }
      }
      return relay.decide({battle,t:state.t,leader,roster:own.map(u=>u.id),zone:state.zone});
    };
  }

  globalThis.Commander=Object.freeze({create,choose,connect});
})();
