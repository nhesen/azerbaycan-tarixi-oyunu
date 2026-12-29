// "Qala qapısı". Metres, seconds, +y north. No clock, DOM or rendering dependency.
(() => {
  "use strict";
  const EPS = 1e-8;
  // The relay and in-flight messages live outside the player and bot views.
  const dispatchers = new WeakMap();
  const walls = [[-8,-1,-1.6,1], [1.6,-1,8,1], [-3,-6,-.75,-5]];
  const sightWalls = Object.freeze(walls.map(w=>Object.freeze(w)));
  const sightRadius = 22;
  const field = [-8,-26,20,30];
  const court = [-5,5,5,13];
  const startA = [[-4,-18],[-1,-13],[0,-13],[1,-13],[2,-16],[14,-15]];
  const startB = [[-4,25],[1,20],[0,20],[-1,20],[-2,22],[14,21]];
  const clamp = (v,a,b) => Math.min(b,Math.max(a,v));
  const distance = (a,b) => Math.hypot(b.x-a.x,b.y-a.y);
  const unit = (s,id) => s.units.find(u => u.id===id);
  const live = u => u && u.hp > 0;
  const ready = s => !s.result && !s.paused;
  const time = x => Math.round(x * 1e10) / 1e10;
  const contains = (p,r) => p.x >= r[0]-EPS && p.y >= r[1]-EPS && p.x <= r[2]+EPS && p.y <= r[3]+EPS;
  const inZone = u => live(u) && !u.layer && contains(u,court);
  const event = (s,type,detail) => {
    s.events.push({t:s.t,type,...detail});
    if (s.events.length>48) s.events.shift();
  };

  // Both bend deployments share one player-facing scenario. Randomness
  // belongs to the menu, never to a step, a camera change or a rematch.
  function create({bots=true,scenario='classic',adaptive=false,bendVariant='road'}={}) {
    if (scenario!=='open' && scenario!=='bend') scenario='classic';
    if (scenario!=='bend' || bendVariant!=='reserve') bendVariant='road';
    const formationA=scenario==='classic'?startA:[
      scenario==='bend'?[-5.8,-3]:[8.8,-8],[-4,-3],[0,-4],[4,-3],[-.15,-8.6],[14,-9]
    ];
    const rider=bendVariant==='reserve'?[5,15]:[14,2];
    const formationB=scenario==='classic'?startB:[startB[0],startB[1],[0,4],startB[3],startB[4],rider];
    const units = [];
    for (const side of ['A','B']) {
      (side==='A'?formationA:formationB).forEach(([x,y],i) => {
        const n = i+1, mounted = n===1 || n===6;
        const maxHp = [140,94,94,94,78,112][i];
        units.push({id:side+'0'+n,side,n,x,y,mounted,r:mounted ? .61 : .39,
          hp:maxHp,maxHp,dir:side==='A'?Math.PI/2:-Math.PI/2,layer:0,
          order:'hold',ammo:n===5?8:0,draw:0,charge:0,block:false,attack:0,hit:0,cool:0});
      });
    }
    const s={id:1,t:0,paused:false,bots,scenario,bendVariant,units,adaptive:!!adaptive,
      decisions:[],
      intel:{road:null,bendCheck:null,shield:null,seen:{}},selected:'A01',commanders:{A:'A01',B:'B01'},
      zone:{side:null,time:0,contested:false},arrows:[],horses:[],owner:'B',result:null,pendingRelease:null,
      events:[],serial:0,ownershipChanges:0,planStarted:false};
    observe(s);
    return s;
  }

  // A restart always uses the original scenario, not the territory from a past battle.
  function restart(s,expectedId) {
    if (expectedId!==s.id) return false;
    const {bots,scenario,adaptive,bendVariant}=s;
    Object.assign(s,create({bots,scenario,adaptive,bendVariant}),{id:expectedId+1});
    return true;
  }

  function lowerBow(s) {
    const u = unit(s,s.selected);
    if (u) { u.draw=0; u.block=false; }
  }

  function cancel(s,source=null) {
    if (source && (source.battle!==s.id || source.id!==s.selected)) return;
    lowerBow(s);
    // Pause cancels all input. A pointer loss belongs to its own fighter.
    const shot=s.pendingRelease;
    if (!source || (shot?.battle===source.battle && shot.id===source.id)) s.pendingRelease=null;
  }

  // A button release belongs to this draw, even across a control handoff.
  // It remains a request until combat and succession have been resolved.
  function acceptRelease(s,aim) {
    const u=unit(s,s.selected);
    if (!ready(s) || s.pendingRelease || !live(u) || u.n!==5 ||
        u.block || !u.ammo || u.cool>EPS || u.draw<=EPS) return false;
    s.pendingRelease={battle:s.id,id:u.id,charge:u.charge,power:u.draw,
      aim:Number.isFinite(aim)?aim:u.dir,accepted:s.t};
    u.draw=0;
    return true;
  }

  function swap(s) {
    if (!ready(s) || !live(unit(s,s.selected))) return false;
    const side = s.selected[0];
    const next = s.selected===side+'05'?s.commanders[side]:side+'05';
    if (next===s.selected || !live(unit(s,next))) return false;
    lowerBow(s);
    s.selected=next;
    lowerBow(s);
    event(s,'swap',{id:next});
    observe(s);
    return true;
  }

  // The command panel and order dispatch must agree after a succession.
  function recipients(s,group='all',issuer=s.commanders.A) {
    const actor = unit(s,issuer);
    if (!live(actor) || s.commanders[actor.side]!==issuer) return [];
    return s.units.filter(u => u.side===actor.side && live(u) && u.id!==issuer &&
      (group==='all' || (group==='foot' && u.n>=2 && u.n<=4) ||
       (group==='horse' && u.n===6) || (group==='archer' && u.n===5)));
  }

  function order(s,cmd,group='all',issuer=s.commanders.A,expectedId=s.id) {
    if (!ready(s) || expectedId!==s.id || !['hold','advance'].includes(cmd)) return false;
    const troops=recipients(s,group,issuer);
    if (!troops.length) return false;
    for (const u of troops) u.order=cmd;
    event(s,'order',{issuer,group,cmd});
    return true;
  }

  // Use the same closed court as inZone, including round-off at a stop.
  // Do not expand the walls or move the actual fighter.
  function courtEdge(v,min,max) {
    if (v>=min-EPS && v<=min+EPS) return min;
    return v>=max-EPS && v<=max+EPS?max:v;
  }
  // Fractional entrance and exit of a sweep through a closed rectangle.
  function clip(a,b,r,pad=0) {
    let lo=0, hi=1;
    for (let i=0; i<2; ++i) {
      const min=r[i]-pad, max=r[i+2]+pad;
      let v=i?a.y:a.x, end=i?b.y:b.x;
      if (r===court) {
        v=courtEdge(v,min,max);
        end=courtEdge(end,min,max);
      }
      const d=end-v;
      if (Math.abs(d)<EPS) { if(v<min || v>max) return null; continue; }
      const q=(min-v)/d, h=(max-v)/d;
      lo=Math.max(lo,Math.min(q,h)); hi=Math.min(hi,Math.max(q,h));
      if(lo>hi) return null;
    }
    return [lo,hi];
  }

  function wallHit(a,b,pad=0) {
    let first=Infinity;
    for(const w of walls) {
      const t=clip(a,b,w,pad);
      if (t) first=Math.min(first,t[0]);
    }
    return first;
  }

  // Observation and physical contact are different. A shield may interrupt
  // an arrow even while the target's head is visible above it. The camera,
  // allied scouts and the minimap never extend a player's own sight.
  function canSeePoint(observer,p) {
    return !!live(observer) && (observer.layer||0)===(p.layer||0)
      && distance(observer,p)<=sightRadius+EPS && wallHit(observer,p)===Infinity;
  }

  function visiblePoint(s,x,y,layer=0) {
    return canSeePoint(unit(s,s.selected),{x,y,layer});
  }

  function visible(s,viewer,target) {
    const from=typeof viewer==='string'?unit(s,viewer):viewer;
    const to=typeof target==='string'?unit(s,target):target;
    return !!(live(from) && live(to) && (from.side===to.side || canSeePoint(from,to)));
  }

  function sight(s) {
    const from=unit(s,s.selected);
    return new Set(s.units.filter(u=>visible(s,from,u)).map(u=>u.id));
  }

  // This is the player's last observation, never a reference to mutable
  // enemy state. Bots only use their own local perception and cannot read it.
  function observe(s) {
    if (s.scenario==='classic') return;
    const from=unit(s,s.selected);
    if (!live(from) || from.side!=='A') return;
    const sensed=sight(s);
    // Check only the rider in the current observer's sight. A rider seen
    // off the road can coexist with a negative observation of the bend.
    const rider=sensed.has('B06')?unit(s,'B06'):null;
    const onRoad=rider && contains(rider,[8,-22,20,23]);
    if (s.scenario==='bend' && from.n===5 && !onRoad && canSeePoint(from,{x:14,y:2})) {
      s.intel.bendCheck={viewer:from.id,t:s.t};
      if (rider) s.intel.bendCheck.elsewhere=true;
    }
    for (const u of s.units) {
      if (u.side===from.side || !sensed.has(u.id)) continue;
      const note={x:u.x,y:u.y,t:s.t,viewer:from.id};
      s.intel.seen[u.id]=note;
      if (u===rider && onRoad) s.intel.road={...note};
      // Preserve previous observations, but an empty quiver no longer
      // offers a firing line for the archer to inspect.
      if (hasBow(from) && u.id==='B03') {
        const hit=firstHit({units:s.units.filter(v=>sensed.has(v.id))},from,u,from.id,.045).target;
        if (hit && hit.side===from.side && hit.n>=2 && hit.n<=4)
          s.intel.shield={id:hit.id,t:s.t,viewer:from.id};
      }
    }
  }

  // Use the first intersection, not the distance to an object's centre.
  function bodyHit(a,b,u,r) {
    const x=a.x-u.x, y=a.y-u.y, dx=b.x-a.x, dy=b.y-a.y;
    const c=x*x+y*y-r*r, len=dx*dx+dy*dy, dot=x*dx+y*dy;
    if (c<=0) return 0;
    const discriminant=dot*dot-len*c;
    // At tangency the two terms cancel. Scale the error bound with the
    // products in this particular sweep; do not widen the physical radius.
    const roundoff=16*Number.EPSILON*(dot*dot+len*(x*x+y*y+r*r));
    if (discriminant < -roundoff || dot>0 || len===0) return Infinity;
    const root=discriminant<=roundoff?0:Math.sqrt(discriminant);
    const t=(-dot-root)/len;
    return t>=-EPS && t<=1+EPS?clamp(t,0,1):Infinity;
  }

  function guards(u,vx,vy) {
    return u.block && Math.cos(u.dir)*vx+Math.sin(u.dir)*vy<-.32*Math.hypot(vx,vy);
  }

  // Called only for equal contact distances. Stone, then a shield facing
  // the incoming weapon, then stable fighter ID. Rear guards are bodies.
  function winsTie(candidate,current,vx,vy) {
    if (!current) return false;
    if (!candidate) return true;
    const shield=guards(candidate,vx,vy), other=guards(current,vx,vy);
    return shield!==other ? shield : candidate.id<current.id;
  }

  function firstHit(s,a,b,owner,pad=0) {
    let t=wallHit(a,b), target=null;
    for (const u of s.units) {
      if (!live(u) || u.id===owner || (a.layer||0)!==u.layer) continue;
      const f=bodyHit(a,b,u,u.r+pad);
      if (f<t-EPS || (Math.abs(f-t)<=EPS && winsTie(u,target,b.x-a.x,b.y-a.y))) {
        t=f; target=u;
      }
    }
    return {t,target};
  }

  const arrowLife = 1.45;
  const arrowSpeed = power => 18 + 10*clamp(power,0,1);
  const arrowRange = power => arrowSpeed(power)*arrowLife;
  function shoot(s,u,{power,charge,accepted}) {
    if (!live(u) || u.n!==5 || !u.ammo || u.cool>EPS || walls.some(w=>contains(u,w))) return;
    const speed=arrowSpeed(power);
    u.ammo--; u.cool=.86; u.attack=.22; u.draw=0;
    const arrow={id:++s.serial,owner:u.id,x:u.x,y:u.y,layer:u.layer,vx:Math.cos(u.dir)*speed,
      vy:Math.sin(u.dir)*speed,damage:34+Math.round(30*power),life:arrowLife};
    s.arrows.push(arrow);
    event(s,'arrow',{id:u.id,serial:arrow.id,ammo:u.ammo,charge:charge??u.charge,accepted:accepted??s.t});
  }

  function succession(s) {
    for (const u of s.units) {
      if (live(u) || u.fallen) continue;
      u.fallen=true; u.draw=0; u.block=false;
      if (u.mounted) s.horses.push({x:u.x,y:u.y,dir:u.dir,id:u.id,side:u.side,layer:u.layer});
      event(s,'loss',{id:u.id});
    }
    for (const side of ['A','B']) {
      if (live(unit(s,s.commanders[side]))) continue;
      let next=null;
      for (const u of s.units) if (u.side===side && live(u) && (!next || u.n<next.n)) next=u;
      if (next) event(s,'command',{id:next.id});
      s.commanders[side]=next?.id??null;
    }
    if (!live(unit(s,s.selected))) {
      s.selected=s.commanders[s.selected?.[0] || 'A'];
      cancel(s);
      return true;
    }
    return false;
  }

  function end(s,winner,reason) {
    if (winner && s.owner!==winner) { s.owner=winner; s.ownershipChanges++; }
    s.result={winner,reason};
    event(s,'result',s.result);
  }

  function zoneUpdate(s,elapsed,occupants) {
    let a=false,b=false;
    for (const u of occupants) if (u.side==='A') a=true; else b=true;
    const side=a===b?null:a?'A':'B';
    const z=s.zone;
    z.time=side && side===z.side?Math.min(30,time(z.time+elapsed)):0;
    if (z.side!==side || z.contested!==(a&&b)) event(s,'zone',{side,contested:a&&b});
    z.side=side;
    z.contested=a&&b;
  }

  function verdict(s) {
    const {A,B}=s.commanders;
    if (!A && !B) end(s,null,'double');
    else if (!A || !B) end(s,A?'A':'B','loss');
    else if (s.zone.time>=30-EPS) {s.zone.time=30; end(s,s.zone.side,'control');}
    else if (s.t>=360-EPS) {s.t=360; end(s,null,'time');}
  }

  // Shared event boundary for live play and deterministic QA fixtures. 'release'
  // denotes an already accepted release intent, never a side-effect of a swap.
  function settle(s,dt=0,frame={}) {
    resolveBoundary(s,dt,frame,true);
  }

  function resolveBoundary(s,dt,frame,sample) {
    if (!ready(s) || !Number.isFinite(dt) || dt<0 || (frame.id!=null && frame.id!==s.id)) return;
    const until = Math.min(360-s.t,s.zone.side?30-s.zone.time:Infinity);
    if (dt>until+EPS) {
      s.t=time(s.t+until);
      if (s.zone.side) s.zone.time=time(s.zone.time+until);
      verdict(s);
      return;
    }
    s.t=Math.min(360,time(s.t+dt));
    for (const id of frame.kills||[]) {
      const u=unit(s,id);
      if (u) u.hp=0;
    }
    const forced=succession(s);
    if (frame.swap && !forced) swap(s);
    const releases=frame.releases || (frame.release?[{id:frame.release,power:1}]:[]);
    for (const shot of releases) {
      // Succession happens before a new arrow leaves the bow. A player's
      // accepted release survives a transfer, a bot's unsent decision does not.
      if (!frame.cancel && !(shot.bot && shot.id===s.selected))
        shoot(s,unit(s,shot.id),shot);
    }
    if (frame.cancel) cancel(s);
    zoneUpdate(s,dt,s.units.filter(inZone));
    // Do not disclose a hidden collision time through a fresh sighting.
    if (sample) observe(s);
    verdict(s);
  }

  // Precompute routes between the expanded corners of D1, D2 and D3. Two
  // clearance classes, no dynamic global path map and no hidden-unit input.
  const gateHalfWidth=1.6, gateClearance=.91, routeMargin=.07;
  function navGraph(radius,horses=[]) {
    const nodes=[];
    const blocked=(a,b,pad)=>wallHit(a,b,pad)!==Infinity ||
      horses.some(h=>bodyHit(a,b,h,pad+gateClearance)!==Infinity);
    const d=radius+routeMargin;
    for (const [l,b,r,t] of walls) {
      for (const x of [l-d,r+d]) for (const y of [b-d,t+d]) {
        if (x>=-8+radius && x<=20-radius) nodes.push({x,y});
      }
    }
    for(const h of horses){
      for(const dx of [-1,1])for(const dy of [-1,0,1])
        nodes.push({x:h.x+dx*(gateClearance+d),y:h.y+dy*(gateClearance+d)});
    }
    const cost=nodes.map(a=>nodes.map(b=>blocked(a,b,radius)?Infinity:distance(a,b)));
    for (let k=0;k<nodes.length;k++) for (let i=0;i<nodes.length;i++) for (let j=0;j<nodes.length;j++)
      cost[i][j]=Math.min(cost[i][j],cost[i][k]+cost[k][j]);
    return {nodes,cost,blocked};
  }
  const walk=navGraph(.39), ride=navGraph(.61);
  const inGate=h=>Math.abs(h.x)<=gateHalfWidth && Math.abs(h.y)<=1;
  const gateMemory=new WeakMap();
  function waitTurn(s,u,goal,h){
    // If only one soldier fits, the nearest marching ally goes first.
    const space=gateHalfWidth+Math.abs(h.x)-gateClearance-2*u.r;
    if(space<routeMargin || space>2*u.r || u.mounted)return false;
    const dir=Math.sign(goal.y-h.y);
    const slot={x:-Math.sign(h.x)*(gateHalfWidth-u.r-space/2),y:h.y};
    const gap=distance(u,slot);
    if(!dir || dir*(u.y-h.y)>=0 || gap>3.4)return false;
    return s.units.some(v=>{
      if(v===u || v.side!==u.side || !live(v) || v.mounted || v.layer!==u.layer ||
         v.id===s.selected || distance(u,v)>u.r+v.r+.4 || !isAdvancing(s,v))return false;
      if(dir*(v.y-h.y)>=0)return true;
      const diff=distance(v,slot)-gap;
      return diff<-EPS || (Math.abs(diff)<=EPS && v.n<u.n);
    });
  }
  function route(s,u,goal) {
    // A loose horse never moves during this round. Remember only the
    // obstacles this fighter observed, so turning away cannot undo a detour.
    let memory=gateMemory.get(u);
    if(memory && memory.layer!==u.layer)memory=null;
    for(const h of s.horses){
      if(!inGate(h) || (h.layer||0)!==u.layer || (s.scenario!=='classic' && !canSeePoint(u,h)))continue;
      if(!memory){
        memory={horses:[],layer:u.layer};
        gateMemory.set(u,memory);
      }
      if(!memory.horses.some(v=>v.id===h.id)){
        memory.horses.push({id:h.id,x:h.x,y:h.y});
        memory.graph=navGraph(u.r,memory.horses);
      }
    }
    if(memory){
      for(const h of memory.horses){
        // A falling rider can leave a soldier inside the new clearance ring.
        // Back out along the gate before seeking a collision-free route.
        if(distance(u,h)<=u.r+gateClearance+EPS){
          const side=Math.sign(u.y-h.y)||Math.sign(goal.y-h.y)||1;
          return {x:u.x,y:h.y+side*(u.r+1)};
        }
      }
      if(!goal.id && memory.horses.some(h=>waitTurn(s,u,goal,h)))return null;
    }
    const {nodes,cost,blocked}=memory?.graph || (u.mounted?ride:walk);
    if (!blocked(u,goal,u.r-.001)) return goal;
    let best=Infinity, first=goal;
    const last=nodes.map(p=>blocked(p,goal,u.r-.001)?Infinity:distance(p,goal));
    for (let i=0;i<nodes.length;i++) {
      const p=nodes[i];
      const len=distance(u,p);
      if (len<.02 || blocked(u,p,u.r-.001)) continue;
      for (let j=0;j<nodes.length;j++) {
        const total=len+cost[i][j]+last[j];
        if (total<best) { best=total; first=p; }
      }
    }
    return first;
  }

  function onGround(u,x,y) {
    const r=u.r;
    if (x < field[0]+r || x > field[2]-r || y < field[1]+r || y > field[3]-r) return false;
    return !walls.some(w=>x>=w[0]-r && x<=w[2]+r && y>=w[1]-r && y<=w[3]+r);
  }
  // A diagonal can enter and leave an expanded wall in one step.
  // A single tangent point is safe. Keep the existing face slide.
  function clearStep(u,x,y,from=u) {
    if (!onGround(u,x,y)) return false;
    if (x===from.x || y===from.y) return true;
    const end={x,y};
    return !walls.some(w=>{
      const span=clip(from,end,w,u.r);
      return span && span[1]-span[0]>EPS;
    });
  }
  // A centred loose horse leaves only 1 m per side in the 3.2 m gate.
  const horseRadius=(u,h)=>u.r+(inGate(h) ? gateClearance : .75);

  // A legal endpoint can hide a short chord through a horse. Ignore true
  // tangencies. Use the closest point before solving for the first contact.
  function walkLimit(s,u,dx,dy,from=u){
    const len=dx*dx+dy*dy;
    if (!len) return 1;
    let limit=1;
    for (const h of s.horses) {
      if ((h.layer||0)!==u.layer) continue;
      const x=from.x-h.x, y=from.y-h.y, r=horseRadius(u,h);
      const t=Math.min(1,-(x*dx+y*dy)/len);
      // A soldier caught inside a new clearance ring may still move out.
      if (t<=0 || Math.hypot(x+t*dx,y+t*dy)>=r-1e-12) continue;
      limit=Math.min(limit,bodyHit(from,{x:from.x+dx,y:from.y+dy},h,r));
    }
    return limit;
  }

  // Preserve the original walking speed until the first blocked point.
  // Using the shortened displacement over the entire tick would delay
  // court entry and change relative arrow contacts.
  function approach(s,u,dx,dy,path,wall=1) {
    if (!clearStep(u,u.x+dx*wall,u.y+dy*wall)) return;
    const limit=Math.min(wall,walkLimit(s,u,dx,dy));
    if (limit<=EPS) return;
    u.x+=dx*limit;u.y+=dy*limit;
    if (limit<1-EPS) {
      path.stop=(path.stop??1)*limit;
      path.stopX=u.x;path.stopY=u.y;
    }
  }
  // A face slide only applies where the normal points at actual stone.
  // The extended corners keep their own sweep and tangency rules.
  function faceStop(a,da,b,db,face,lo,hi) {
    const gap=face-a,t=gap/da;
    // (face-a)/da can round above one even when a+da === face.
    if (t<0 || t>1+EPS || b+t*db<lo || b+t*db>hi) return Infinity;
    // Stay on the existing parallel path when already flush to 1 μm.
    if (Math.abs(gap)<=1e-6+EPS) return 0;
    return Math.min(t,1)-64*Number.EPSILON/Math.abs(da);
  }

  function move(s,u,dx,dy,path,origin) {
    // Reach the edge at the original diagonal speed. Only the component
    // parallel to it survives. Preview the final position for separation.
    if (path && u.id===s.selected && dx && dy && !onGround(u,u.x+dx,u.y+dy)) {
      let tx=((dx>0?field[2]-u.r:field[0]+u.r)-u.x)/dx;
      let ty=((dy>0?field[3]-u.r:field[1]+u.r)-u.y)/dy;
      for (const [l,b,r,h] of walls) {
        tx=Math.min(tx,faceStop(u.x,dx,u.y,dy,dx>0?l-u.r:r+u.r,b,h));
        ty=Math.min(ty,faceStop(u.y,dy,u.x,dx,dy>0?b-u.r:h+u.r,l,r));
      }
      const t=Math.min(tx,ty);
      if (t<1 && t>=0 && clearStep(u,u.x+dx*t,u.y+dy*t)) {
        const sx=tx>ty?dx*(1-t):0, sy=ty>tx?dy*(1-t):0;
        if (t<=EPS) return move(s,u,sx,sy,path);
        approach(s,u,dx,dy,path,t);
        if (path.stop===t && (sx || sy)) {
          move(s,u,sx,sy,{});
          path.slide={dx:sx,dy:sy,x:u.x,y:u.y};
        }
        return;
      }
    }
    // Keep the clear part of a straight player step. Stay a few floating
    // point units off the closed stone face so lateral motion stays legal.
    if (path && u.id===s.selected && (!dx || !dy) && !onGround(u,u.x+dx,u.y+dy)) {
      const end={x:u.x+dx,y:u.y+dy};
      const stone=wallHit(u,end,u.r)-64*Number.EPSILON/Math.hypot(dx,dy);
      // The fighter's centre may reach the exact edge of the inset field.
      const edge=clip(u,end,field,-u.r)?.[1]??0;
      const stop=Math.min(stone,edge);
      if (stop>EPS) approach(s,u,dx,dy,path,stop);
      return;
    }
    if (path && s.horses.length && clearStep(u,u.x+dx,u.y+dy))
      return approach(s,u,dx,dy,path);
    // The contact resolver sees a single segment from the tick origin.
    // A body push must keep this full segment clear of stone and horses.
    const clear=(x,y)=>clearStep(u,u.x+x,u.y+y) &&
      (!origin || clearStep(u,u.x+x,u.y+y,origin)) &&
      (!s.horses.length || (walkLimit(s,u,x,y)===1 &&
        (!origin || walkLimit(s,u,u.x+x-origin.x,u.y+y-origin.y,origin)===1)));
    if (clear(dx,dy)) {u.x+=dx; u.y+=dy;}
    else if (dx && clear(dx,0)) u.x+=dx;
    else if (dy && clear(0,dy)) u.y+=dy;
  }

  function separate(s,alive,paths,active=null,even=false) {
    let pushed=false;
    for (let i=0;i<alive.length;i++) for(let j=i+1;j<alive.length;j++) {
      const u=alive[i], v=alive[j], d=distance(u,v);
      const overlap=u.r+v.r-d;
      if (overlap<=0 || u.layer!==v.layer) continue;
      if (active) {
        if (!active.has(u) && !active.has(v)) continue;
        active.add(u); active.add(v);
      }
      pushed=true;
      const dx=d>EPS?(v.x-u.x)/d:1, dy=d>EPS?(v.y-u.y)/d:0;
      const a=even ? .5 : u.id===s.selected ? .18 : v.id===s.selected ? .82 : .5;
      move(s,u,-dx*overlap*a,-dy*overlap*a,null,paths[i]);
      move(s,v,dx*overlap*(1-a),dy*overlap*(1-a),null,paths[j]);
    }
    return pushed;
  }

  // A push can squeeze a third body against an obstacle. Measure the
  // remaining overlap after the full pass, not an intermediate contact.
  function crowded(alive) {
    let active=null;
    for (let i=0;i<alive.length;i++) {
      const u=alive[i];
      for (let j=i+1;j<alive.length;j++) {
        const v=alive[j];
        if (u.layer!==v.layer || distance(u,v)>=u.r+v.r-.1) continue;
        active??=new Set();
        active.add(u); active.add(v);
      }
    }
    // Include the whole touching line before applying any push. Iterating
    // a Set also visits newly added neighbours, in either direction.
    if (active) for (const u of active) for (const v of alive) {
      if (u.layer===v.layer && !active.has(v) && distance(u,v)<=u.r+v.r+EPS) active.add(v);
    }
    return active;
  }

  function nearest(s,u,range,eligible=null) {
    // Subtracting decimal map coordinates can give different low bits
    // for equal distances. The tie tolerance never expands weapon range.
    const tie=32*Number.EPSILON; // Coordinates on this field are within ±30 m.
    let enemy=null,best=range,ties=null;
    for (const v of s.units) {
      if (!live(v) || u.side===v.side || u.layer!==v.layer || (eligible && !eligible(v))) continue;
      const d=distance(u,v);
      if (d>range || d>best+tie || !visible(s,u,v)) continue;
      if (!enemy || d<best-tie) {
        enemy=v; best=d; ties=null;
      } else {
        ties??=[enemy];
        ties.push(v);
        best=Math.min(best,d);
      }
    }
    // Compare against the actual minimum, not the last candidate.
    // This avoids chains of approximate ties depending on roster order.
    if (ties) {
      enemy=null;
      for (const v of ties) if ((!enemy || v.id<enemy.id) && distance(u,v)<=best+tie) enemy=v;
    }
    return enemy;
  }

  // Recover only when normal avoidance has failed on the way to the court.
  // Test candidate lines against stone and observed horses, never unseen units.
  const stalled=new WeakMap(), yielding=new WeakMap();
  const ridingNear=(u,v,gap)=>v!==u && v.mounted && v.side===u.side && live(v) &&
    distance(u,v)<u.r+v.r+gap && canSeePoint(u,v);
  function escapeRoute(u,goal,horses,riders=[]){
    const obstacles=riders.length?horses.concat(riders):horses;
    const open=(a,b)=>onGround(u,b.x,b.y) && wallHit(a,b,u.r)===Infinity && obstacles.every(h=>{
      const r=h.mounted?u.r+h.r:horseRadius(u,h);
      if(distance(a,h)<=r+EPS){
        // From inside a newly fallen mount's clearance, only move outwards.
        return (a.x-h.x)*(b.x-a.x)+(a.y-h.y)*(b.y-a.y)>=0 && distance(b,h)>r;
      }
      return bodyHit(a,b,h,r)===Infinity;
    });
    const entry={x:clamp(u.x,court[0]+u.r,court[2]-u.r),
                 y:clamp(u.y,court[1]+u.r,court[3]-u.r)};
    // A narrow pocket between mounts can make the assigned post
    // inaccessible. Keep the nearest legal ground within the court.
    const ends=[goal,entry];
    // A rider waiting at the edge can close the gap between two mounts.
    // Try the same width of detour on either side of the entry.
    if(riders.length)for(const sign of [-1,1]){
      const p={x:entry.x+sign*(u.r+1.2),y:entry.y};
      if(contains(p,court))ends.push(p);
    }
    const first=Math.min(...horses.map(h=>bodyHit(u,goal,h,horseRadius(u,h))));
    const along=first-routeMargin/distance(u,goal);
    if(along>0 && along<1){
      const p={x:u.x+along*(goal.x-u.x),y:u.y+along*(goal.y-u.y)};
      if(contains(p,court))ends.push(p);
    }
    ends.sort((a,b)=>distance(a,goal)-distance(b,goal));
    for(const end of ends){
      if(open(u,end))return [end];
      let via=null, best=Infinity;
      for(let i=0;i<16;i++){
        const angle=i*Math.PI/8, span=u.r+1.2;
        const p={x:u.x+span*Math.cos(angle),y:u.y+span*Math.sin(angle)};
        if(distance(p,end)<best && open(u,p) && open(p,end)){
          via=p;best=distance(p,end);
        }
      }
      if(via)return [via,end];
    }
  }

  function touchingAlly(u,v){
    return u!==v && u.side===v.side && inZone(v) && distance(u,v)<=u.r+v.r+EPS &&
      canSeePoint(u,v);
  }
  function pressingAlly(u,v,dx,dy){
    return touchingAlly(u,v) && dx*(v.x-u.x)+dy*(v.y-u.y)>0;
  }
  function recovery(s,u,goal,threat){
    // A post is assigned only during an advance. A leader's current
    // decision can supersede the last order received as a subordinate.
    if(!goal || threat || !contains(goal,court) || u.layer || u.hit || u.attack){
      stalled.delete(u);return;
    }
    let m=stalled.get(u);
    if(m && s.t-m.last>.02+EPS){stalled.delete(u);m=null;}
    if(m?.path){
      if(distance(m,u)>.25){m.x=u.x;m.y=u.y;m.t=s.t;}
      // A fighter already on the court has no reason to push through an
      // ally on a stalled detour. Recheck the next leg on every step.
      // A detour around an allied rider already established the blockage.
      if((m.bypass || s.t-m.t>=.3-EPS) && inZone(u) &&
        s.units.some(v=>pressingAlly(u,v,m.path[0].x-u.x,m.path[0].y-u.y))){
        m.last=s.t;return u;
      }
      if(s.t-m.t<.3-EPS || (inZone(u) && distance(u,m.path.at(-1))<=.06)){
        m.last=s.t;
        if(m.path.length>1 && distance(u,m.path[0])<.07)m.path.shift();
        return m.path[0];
      }
    }
    if(inZone(u) || !s.horses.some(h=>canSeePoint(u,h) && !inGate(h) && distance(u,h)<u.r+1.8)){
      stalled.delete(u);return;
    }
    if(!m || distance(m,u)>.25){
      stalled.set(u,{x:u.x,y:u.y,t:s.t,last:s.t});return;
    }
    m.last=s.t;
    if(s.t-m.t<.3-EPS)return;
    m.t=s.t;
    const seen=s.horses.filter(h=>canSeePoint(u,h));
    const riders=u.mounted ? s.units.filter(v=>inZone(v) && ridingNear(u,v,routeMargin) &&
      seen.filter(h=>!inGate(h) && distance(v,h)<v.r+1.8).length>=2) : [];
    m.path=escapeRoute(u,goal,seen,riders);
    m.bypass=!!m.path && riders.length>0;
    if(!m.path && riders.length)m.path=escapeRoute(u,goal,seen);
    return m.path?.[0];
  }

  const pursuitRange=6;
  const crossings=new WeakMap();
  function passingRider(s,u,target){
    const mounts=s.horses.filter(h=>!inGate(h) && canSeePoint(u,h) && distance(u,h)<u.r+1.8);
    if(mounts.length<2)return false;
    // Observe an ally arriving from outside. Repeated reversals at this
    // same crossing must not resume as soon as the ally enters the court.
    const last=crossings.get(u);
    for(const v of s.units){
      if(!ridingNear(u,v,1.8) || distance(v,target)<=pursuitRange)continue;
      const continuing=last?.ally===v && last.target===target && s.t-last.t<.3;
      if(!continuing && (inZone(v) || mounts.filter(h=>distance(v,h)>v.r+1.8).length<2))continue;
      crossings.set(u,{ally:v,target,t:s.t});
      return true;
    }
    return false;
  }
  const reach = u => u.mounted?2.22:1.65;
  const hasBow = u => u.n===5 && u.ammo>0;
  // After two allies yield to one another, an enemy across the court may
  // be visible beyond overlapping horse clearances. Seek a clear approach
  // to melee range, not a path all the way to the target's centre.
  function approachRival(s,u,enemy,memory){
    const obstacles=s.horses.filter(h=>canSeePoint(u,h)).concat(
      s.units.filter(v=>v!==u && v.side===u.side && canSeePoint(u,v) && live(v)));
    const clear=(a,b)=>wallHit(a,b,u.r)===Infinity && obstacles.every(v=>{
      const r=v.r?u.r+v.r:horseRadius(u,v);
      if(distance(a,v)<=r+EPS)
        return (a.x-v.x)*(b.x-a.x)+(a.y-v.y)*(b.y-a.y)>=-EPS && distance(b,v)>r;
      return bodyHit(a,b,v,r)===Infinity;
    });
    const canReach=p=>{
      const k=(reach(u)-routeMargin)/distance(p,enemy);
      return k>=1 || clear(p,{x:enemy.x+(p.x-enemy.x)*k,y:enemy.y+(p.y-enemy.y)*k});
    };
    if(canReach(u))return enemy;
    const old=memory.via;
    if(old && distance(u,old)>.06 && clear(u,old) && canReach(old))return old;
    let best=Infinity, via;
    const approaches=[];
    for(let i=0;i<16;i++){
      const angle=i*Math.PI/8;
      for(let d=u.r;d<=(court[2]-court[0])/2;d+=u.r){
        const p={x:u.x+d*Math.cos(angle),y:u.y+d*Math.sin(angle)};
        if(!contains(p,court) || !clear(u,p))break;
        approaches.push(p);
        const length=d+distance(p,enemy);
        if(length<best && canReach(p)){via=p;best=length;}
      }
    }
    // A single bend may not clear a horse when the fighter starts at its
    // shoulder. Try a second point on the far side of a visible mount.
    if(!via)for(const h of obstacles){
      if(h.r || distance(u,h)>2*(u.r+.75))continue;
      const span=horseRadius(u,h)+routeMargin;
      for(let i=0;i<16;i++){
        const angle=i*Math.PI/8;
        const q={x:h.x+span*Math.cos(angle),y:h.y+span*Math.sin(angle)};
        if(!contains(q,court) || !canReach(q))continue;
        for(const p of approaches){
          const length=distance(u,p)+distance(p,q)+distance(q,enemy);
          if(length<best && clear(p,q)){via=p;best=length;}
        }
      }
    }
    memory.via=via;
    return via;
  }
  // Select an automatic aim before any fighter moves. Contact still uses
  // the actual collision positions. A manual aim always takes precedence.
  function playerIntent(s,u,input) {
    if (!input.attack || Number.isFinite(input.aim)) return input;
    const target=nearest(s,u,hasBow(u)?sightRadius:reach(u)+.75);
    if (!target) return input;
    return {...input,aim:Math.atan2(target.y-u.y,target.x-u.x)};
  }
  // Gate priority and movement must agree on who is actually marching.
  function isAdvancing(s,u) {
    const leader=u.id===s.commanders.B;
    const directive=leader && s.adaptive ? dispatchers.get(s)?.active : null;
    // A successor follows their own last accepted order until their first
    // directive. The former leader's private plan never drives the successor.
    return directive && directive.leader===u.id
      ? directive.plan!=='hold'
      : u.order==='advance' || (leader && s.planStarted && !s.adaptive);
  }
  function bot(s,u,dt) {
    const bow=hasBow(u), advancing=isAdvancing(s,u);
    // In the tactical exercises the held A05 waits for the player's
    // fire decision. A local defensive strike is still possible.
    const guard=bow && u.side==='A' && !advancing && s.scenario!=='classic';
    let threat=nearest(s,u,guard?1.65:bow?19:advancing?pursuitRange:2.7);
    // Archers with empty quivers can be posted outside melee detection.
    // A pair yielding on the court can also close on a visible opponent
    // after three seconds, or sooner if the ally has moved out of contact.
    const waiting=yielding.get(u);
    const recent=waiting && s.t-waiting.last<=.02+EPS;
    const contest=!bow && advancing && s.zone.contested && inZone(u);
    if(!threat && contest){
      const elapsed=recent ? s.t-waiting.since : 0;
      if(u.n===5 || elapsed>=3-EPS || (elapsed>=.3-EPS && !s.units.some(v=>touchingAlly(u,v))))
        threat=nearest(s,u,sightRadius,inZone);
      // A detour can take the fighter outside the usual pursuit range.
      if(!threat && recent && waiting.target && visible(s,u,waiting.target) && inZone(waiting.target))
        threat=waiting.target;
    }
    const closing=recent && contest && threat && inZone(threat);
    if(closing)waiting.target=threat;
    let goal=null, attack=false, block=false, bowLine=false, aim;
    if (threat) {
      const d=distance(u,threat);
      aim=Math.atan2(threat.y-u.y,threat.x-u.x);
      // Forecast only through this fighter's knowledge. Physical contacts
      // in combat() still use every body, including unexpected obstructions.
      const perceived=s.scenario==='classic'?s:{units:s.units.filter(v=>visible(s,u,v))};
      const clear=firstHit(perceived,u,threat,u.id,.06).target===threat;
      if (bow && d>2 && clear) {
        bowLine=true;
        attack=u.draw<.72;
      } else if (d<=reach(u) && clear) {
        // Each fighter's cadence is different but repeatable.
        block=u.cool>.45 && (s.t+u.n*.51)%2.2<1.24;
        attack=!block;
      } else if (advancing && (!bow || d<3)) {
        goal=threat;
      }
    }
    if (advancing && !goal && !attack && !block && !(bow && u.draw>0)) {
      const dest=[[0,10],[-1.6,8],[0,8],[1.6,8],[-3,u.side==='A'?5.8:12.2],[3.6,9]][u.n-1];
      goal={x:dest[0],y:dest[1]};
      // A mounted relief force and its leader take the eastern road.
      if (u.mounted && u.y<2) {
        if (u.x<10) goal={x:14,y:Math.min(u.y,-8)};
        else goal={x:14,y:4};
      }
    }
    let dx=0,dy=0;
    let detour=recovery(s,u,goal,threat);
    if(closing && goal===threat)detour=approachRival(s,u,threat,waiting) || (waiting.partner ? u : null);
    if((detour===u && s.zone.contested) || closing){
      if(recent)waiting.last=s.t;
      else yielding.set(u,{since:s.t,last:s.t});
    }else if(waiting && !recent)yielding.delete(u);
    if(detour)goal=detour;
    if (goal && distance(u,goal)>(detour ? .06 : .18)) {
      const point=detour||route(s,u,goal);
      if(!point)return {cancel:bow};
      let ang=Math.atan2(point.y-u.y,point.x-u.x);
      // Slide around a grounded rider's mount instead of pushing through it.
      if(!detour) for (const h of s.horses) {
        if ((h.layer||0)!==u.layer || inGate(h)) continue;
        const span=distance(u,h);
        if (span>u.r+1.6 || (s.scenario!=='classic' && !canSeePoint(u,h))) continue;
        const delta=Math.atan2(h.y-u.y,h.x-u.x)-ang;
        if(Math.cos(delta)>0 && Math.abs(Math.sin(delta))*span<u.r+.8)
          ang+=(Math.sin(delta)>=0?-1:1)*1.14;
      }
      // Two nearby mounts can reverse the last steering correction.
      // Before turning back, try a continuous route around both of them.
      const turn=u.mounted && stalled.get(u);
      if(turn && !detour && Math.cos(ang-u.dir)<0){
        const seen=s.horses.filter(h=>canSeePoint(u,h));
        if(seen.filter(h=>!inGate(h) && distance(u,h)<u.r+1.8).length>=2){
          const path=escapeRoute(u,goal,seen);
          if(path){
            Object.assign(turn,{path,x:u.x,y:u.y,t:s.t,last:s.t,turning:true});
            goal=path[0];
            ang=Math.atan2(goal.y-u.y,goal.x-u.x);
          }
        }
      }
      let pace=1;
      // Keep close combat unchanged. Smooth a mounted pursuit only when
      // the rider alongside is still outside pursuit range of this target.
      const passing=u.mounted && threat && inZone(u) && inZone(threat) &&
        distance(u,threat)>reach(u)+u.r && Math.cos(ang-u.dir)<0 &&
        passingRider(s,u,threat);
      if(passing || (turn?.turning && turn.path)){
        // Limit yaw by the riding speed around a loose horse. Shorten the
        // stride during the arc to avoid overshooting a nearby waypoint.
        const arc=Math.atan2(Math.sin(ang-u.dir),Math.cos(ang-u.dir));
        const clearance=u.r+.75,maxTurn=5.9*dt/clearance;
        if(Math.abs(arc)>maxTurn){
          ang=u.dir+Math.sign(arc)*maxTurn;
          pace=Math.min(u.r,distance(u,goal))/(2*clearance);
        }else if(turn)turn.turning=false;
      }
      dx=pace*Math.cos(ang); dy=pace*Math.sin(ang);
      aim=ang;
    }
    // A full draw still needs a visible, unobstructed target at release.
    return {dx,dy,aim,attack,block,bowLine,rest:detour===u,post:!!goal && !threat,
      cancel:bow && u.draw>0 && !bowLine};
  }

  function drive(s,u,dt,input,player,releases,swings,path) {
    const recovery=u.attack, facing=u.dir;
    const reload=u.cool>EPS?u.cool:0;
    u.cool=u.cool<=dt+EPS?0:u.cool-dt; u.attack=u.attack<=dt+EPS?0:u.attack-dt; u.hit=Math.max(0,u.hit-dt);
    const dx=input.dx||0,dy=input.dy||0;
    const d=Math.hypot(dx,dy);
    const bow=hasBow(u);
    const face=Number.isFinite(input.aim)?input.aim:null;
    // Keep the follow-through aligned with the contact or released arrow.
    // Walking is independent, and a fresh aim is valid after the animation.
    if (u.attack<=EPS) {
      if (face!==null) u.dir=face;
      else if (d && (!u.draw || (player && input.attack))) u.dir=Math.atan2(dy,dx);
    }

    u.block=!!input.block && !u.attack;
    if (recovery>EPS && !u.attack) {
      // An arrow can reach the old pose before the last instant of this step.
      path.turn={at:time(s.t+recovery),facing,dir:u.dir,block:u.block};
    }
    if (u.block || input.cancel) u.draw=0;
    // Keep the weapon chosen at the start of the tick. An opponent
    // processed earlier may already have moved into melee range.
    else if (bow && (!input.attack || u.draw || player || input.bowLine)) {
      // The string only moves after the previous shot has reloaded.
      // Releasing at the exact boundary must not spend another arrow.
      if (input.attack && dt-reload>EPS) {
        if (!u.draw) u.charge++;
        u.draw=Math.min(1,u.draw+(dt-reload));
      }
      if (!input.attack && u.draw>0) {
        releases.push({id:u.id,power:u.draw,bot:!player});
        u.draw=0;
      }
    } else if (input.attack && u.cool<=EPS) {
      u.attack=.24; u.cool=player ? .61 : u.mounted ? 1.22 : 1.05;
      swings.push(u);
    }

    if (d) {
      const speed=u.mounted?5.9:3.45;
      const rate=u.block ? .48 : u.draw ? .56 : 1;
      const delay=u.block && path.turn?Math.min(dt,recovery):u.draw?reload:0;
      if (delay && delay<dt-EPS) path.pace={at:time(s.t+delay),rate};
      const k=speed*(delay+(dt-delay)*rate)/Math.max(1,d);
      move(s,u,dx*k,dy*k,path);
    }
  }

  // Read block normals and targets before applying any damage. Friendly shields
  // and stone interrupt a strike even when no damage is registered.
  function impact(s,hits,id,target,amount,vx,vy,t) {
    if (!target || target.side===id[0]) return;
    if (guards(target,vx,vy)) {
      event(s,'block',{t,id:target.id,from:id});
      return;
    }
    hits.set(target,(hits.get(target)||0)+amount);
    event(s,'hit',{t,id:target.id,from:id,amount});
  }

  // Intersect each arrow with relative motion over the same piece of the
  // tick. Keep later candidates: the first body may die before this arrow
  // gets there. A wall at the same instant always stops the arrow first.
  function contacts(s,dt,paths) {
    const list=[];
    for (const a of s.arrows) {
      const flight=Math.min(dt,a.life), fraction=flight/dt;
      const end={x:a.x+flight*a.vx,y:a.y+flight*a.vy};
      const stone=wallHit(a,end);
      if (stone<=1) list.push({k:stone*fraction,a,target:null});
      for (const {u,x,y,dx,dy} of paths) {
        if (u.id===a.owner || u.layer!==(a.layer||0)) continue;
        const relative={x:end.x-dx*fraction,y:end.y-dy*fraction};
        const t=bodyHit(a,relative,{x,y},u.r+.045);
        if (t<stone-EPS) list.push({k:t*fraction,a,target:u});
      }
    }
    return list.sort((p,q)=>p.k-q.k || p.a.id-q.a.id);
  }

  function resolveTick(s,dt,paths,swings,releases) {
    // Zone crossings, arrow contacts and the final melee share one timeline.
    // Replaying the path to the contact also places a fallen rider's mount
    // where the hit occurred instead of at the end of the intended move.
    const cuts=[1], windows=[];
    // A control deadline is an observation point, not the end of a
    // combat step. An earlier entry or loss can still cancel it.
    if (s.zone.side) {
      const hold=(30-s.zone.time)/dt;
      if (hold>0 && hold<1) cuts.push(hold);
    }
    let horizon=1;
    for (const path of paths) {
      const {u,x,y}=path;
      // A later body separation can replace the originally clipped walk.
      if (path.stop && (u.x!==path.stopX || u.y!==path.stopY)) path.stop=1;
      // A speed change splits only the path. A second tick would advance
      // unrelated attacks, releases and AI decisions before their deadline.
      const change=path.pace && path.pace.at>s.t+EPS?(path.pace.at-s.t)/dt:1;
      path.travel=change<1?change+(1-change)*path.pace.rate:1;
      const stop=(path.stop??1)*path.travel;
      horizon=Math.min(horizon,change);
      horizon=Math.min(horizon,stop);
      path.dx=(u.x-x)/stop; path.dy=(u.y-y)/stop;
      path.endX=u.x; path.endY=u.y;
      if (u.layer) continue;
      const span=clip(path,u,court);
      if (!span) continue;
      const lo=span[0]*stop, hi=span[1]===1?1:span[1]*stop;
      windows.push({u,lo,hi});
      if (lo>EPS && lo<1-EPS) cuts.push(lo);
      if (hi<1-EPS) cuts.push(hi);
    }
    if (horizon<1) cuts.push(horizon);
    const queue=contacts(s,dt,paths);
    for (const {k} of queue) if (k<1-EPS) cuts.push(k);
    cuts.sort((a,b)=>a-b);
    const spent=new Set();
    let prev=0,index=0;
    for (let i=0;i<cuts.length;i++) {
      const k=Math.abs(cuts[i]-horizon)<=EPS?horizon:cuts[i];
      if (i && k<=prev+EPS) continue;
      const last=k===1;
      const elapsed=(k-prev)*dt, now=time(s.t+elapsed);
      for (const {u,x,y,dx,dy,endX,endY,turn} of paths) if (live(u)) {
        u.x=last?endX:x+k*dx;
        u.y=last?endY:y+k*dy;
        if (turn) {
          const ready=now+EPS>=turn.at;
          u.dir=ready?turn.dir:turn.facing;
          u.block=ready && turn.block;
          u.attack=ready?0:turn.at-now;
        }
      }
      // Batch only truly simultaneous impacts, before any hit points change.
      const hits=new Map(), stops=new Map();
      while (index<queue.length && queue[index].k<=k+EPS) {
        const {a,target}=queue[index++];
        if (spent.has(a) || (target && !live(target))) continue;
        if (!stops.has(a) || winsTie(target,stops.get(a),a.vx,a.vy)) stops.set(a,target);
      }
      for (const [a,target] of stops) {
        spent.add(a);
        impact(s,hits,a.owner,target,a.damage,a.vx,a.vy,now);
      }
      if (last) for (const u of swings) {
        if (!live(u)) continue;
        const dx=Math.cos(u.dir)*reach(u), dy=Math.sin(u.dir)*reach(u);
        const {target}=firstHit(s,u,{x:u.x+dx,y:u.y+dy},u.id,.19);
        impact(s,hits,u.id,target,u.mounted?39:u.n===5?21:29,dx,dy,now);
      }
      for (const [u,damage] of hits) {u.hp=Math.max(0,u.hp-damage); u.hit=.18;}
      if (s.arrows.length) s.arrows=s.arrows.filter(a=>{
        if (spent.has(a)) return false;
        a.x+=elapsed*a.vx; a.y+=elapsed*a.vy; a.life-=elapsed;
        return a.life>0 && contains(a,field);
      });
      const priorMounts=s.horses.length, controlled=s.selected;
      resolveBoundary(s,elapsed,last?{releases}:{},last);
      if (s.result || last) return;
      const handoff=s.selected!==controlled;
      if (handoff) {
        // A successor no longer follows the bot's pending guard or turn.
        const next=paths.find(p=>p.u.id===s.selected);
        // Only swings still waiting for the end of this step are pending.
        // Previous impacts, including simultaneous hits, remain final.
        if (next && swings.includes(next.u)) {
          swings=swings.filter(u=>u!==next.u);
          next.u.attack=next.u.cool=0;
        }
        if (next?.turn) {
          next.turn.block=false;
          next.turn.dir=next.u.dir;
        }
      }
      if (handoff || s.horses.length!==priorMounts || k===horizon) {
        // Each split consumes a stop, speed change or mounted loss. Recheck the
        // untravelled path without restarting attacks or spending cooldown.
        const remaining=[];
        for (const {u,endX,endY,stop=1,turn,pace,travel,slide} of paths) if (live(u)) {
          // At the instant of succession the player takes over here. Keep
          // recovery timing but retire the rest of the bot's walking plan.
          if (handoff && u.id===s.selected) {
            remaining.push({u,x:u.x,y:u.y,turn});
            continue;
          }
          const tail={u,x:u.x,y:u.y,turn,pace};
          remaining.push(tail);
          if (stop*travel<=k+EPS) {
            if (slide) move(s,u,slide.dx,slide.dy,tail);
            continue;
          }
          if (stop<1) tail.stop=(stop*travel-k)/(travel-k);
          approach(s,u,endX-u.x,endY-u.y,tail);
          if (slide && u.x===endX && u.y===endY) tail.slide=slide;
          if (tail.stop) {tail.stopX=u.x;tail.stopY=u.y;}
        }
        return resolveTick(s,(1-k)*dt,remaining,swings,releases);
      }
      // The boundary itself belongs to the court. Drop exiting fighters only
      // after resolving simultaneous arrivals, losses and the verdict there.
      zoneUpdate(s,0,windows.filter(w=>live(w.u) && w.lo<=k+EPS && w.hi>k+EPS).map(w=>w.u));
      prev=k;
    }
  }

  function directOpponent(s) {
    let dispatcher=dispatchers.get(s);
    if (!dispatcher || dispatcher.id!==s.id) {
      dispatcher={id:s.id, observe:Commander.connect(globalThis.Battle,s,'B')};
      dispatchers.set(s,dispatcher);
    }
    const decision=dispatcher.observe(s);
    if (decision) {
      dispatcher.next=decision;
      // Keep the review log entirely separate from decision inputs.
      s.decisions.push(JSON.parse(JSON.stringify(decision)));
      if (s.decisions.length>12) s.decisions.shift();
    }
    if (!s.planStarted && s.t<(s.scenario==='classic'?2.2:8)) return;
    const plan=dispatcher.next;
    if (!plan || s.commanders.B!==plan.leader) return;
    dispatcher.active=plan;
    dispatcher.next=null;
    s.planStarted=true;
    for (const {id,cmd} of plan.orders) {
      const u=unit(s,id);
      if (!live(u) || u.order===cmd) continue;
      const group=u.n===6?'horse':u.n===5?'archer':'foot';
      order(s,cmd,group,plan.leader,plan.battle);
    }
  }

  function tick(s,dt,input) {
    if (s.bots && s.adaptive) directOpponent(s);
    else if (s.bots && !s.planStarted && s.t>=(s.scenario==='classic'?2.2:8)) {
      s.planStarted=true;
      order(s,'advance','all',s.commanders.B);
    }
    // Each push changes the next contact. Use deployment order on a copy
    // so reordering the roster cannot change the outcome of a battle.
    const alive=s.units.filter(live).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
    const paths=alive.map(u=>({u,x:u.x,y:u.y}));
    const pending=s.pendingRelease;
    s.pendingRelease=null;
    const accepted=pending && pending.battle===s.id && pending.charge===unit(s,pending.id)?.charge &&
      !input.cancel && !(pending.id===s.selected && input.block) ? pending : null;
    const releases=accepted?[accepted]:[], swings=[];
    const intents=alive.map(u=>{
      if (u.id===accepted?.id) {
        const move=u.id===s.selected?input:{};
        return {dx:move.dx,dy:move.dy,aim:accepted.aim};
      }
      return u.id===s.selected?playerIntent(s,u,input):s.bots?bot(s,u,dt):{cancel:true};
    });
    // Suppress only the reciprocal push toward the waiting ally. Movement
    // away, attacks, pursuit and all human input take precedence.
    for(let i=0;i<alive.length;i++)if(intents[i].rest && alive[i].id!==s.selected){
      for(let j=0;j<alive.length;j++){
        const v=alive[j],p=intents[j];
        if(p.post && v.id!==s.selected && inZone(v) && pressingAlly(v,alive[i],p.dx,p.dy)){
          p.dx=p.dy=0;p.aim=undefined;
          if(s.zone.contested) {
            const prev=yielding.get(v);
            if(prev && s.t-prev.last<=.02+EPS)prev.last=s.t;
            else yielding.set(v,{since:s.t,last:s.t,partner:true});
          }
        }
      }
    }
    for(let i=0;i<alive.length;i++) drive(s,alive[i],dt,intents[i],alive[i].id===s.selected,releases,swings,paths[i]);
    separate(s,alive,paths);
    if (separate(s,alive,paths)) {
      // Re-seed each pass. An unrelated crowd must not keep pushing a
      // settled line elsewhere, particularly on the edge of the court.
      // In a long blocked line, preserving the player's extra weight
      // indefinitely compresses the last soldiers against the obstacle.
      // Fall back to equal sharing only if the normal 12 passes failed.
      for (let pass=0;pass<36;pass++) {
        const active=crowded(alive);
        if (!active) break;
        separate(s,alive,paths,active,pass>=12);
      }
    }
    // Replay the first leg unless another body changed the preview.
    for (const p of paths) if (p.slide) {
      if (p.u.x===p.slide.x && p.u.y===p.slide.y) {p.u.x=p.stopX;p.u.y=p.stopY;}
      else p.slide=null;
    }
    resolveTick(s,dt,paths,swings,releases);
  }

  function step(s,dt,input={}) {
    if (!ready(s) || !Number.isFinite(dt) || dt<=0 || (input.id!=null && input.id!==s.id)) return;
    const controlled=s.selected;
    while (dt>EPS && !s.result) {
      if (s.selected!==controlled) input={};
      const delta=Math.min(.02,dt,360-s.t);
      if (delta<=EPS || s.zone.time>=30-EPS) {verdict(s); break;}
      tick(s,delta,input);
      dt-=delta;
    }
  }

  globalThis.Battle={create,step,settle,order,recipients,swap,cancel,acceptRelease,restart,inZone,firstHit,arrowRange,
    visible,sight,visiblePoint,sightRadius,sightWalls,wallHit};
})();
