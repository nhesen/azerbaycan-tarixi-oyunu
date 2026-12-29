// 4 normal sınaq üçün node --test qa-campaign.test.js
// Tam ölçmə üçün node qa-campaign.test.js --stress 410000 4096
// Hər giriş öz nömrəsi ilə təkrar oluna bilər. Qələbə nisbəti balans meyarı deyil.
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');
require('./battle.js');
const B=globalThis.Battle;
const stress=process.argv[2]==='--stress';
const from=stress?Number(process.argv[3]):410000,count=stress?Number(process.argv[4]):4;
assert.ok(Number.isSafeInteger(count)&&count>0&&count<=100000);
assert.ok(Number.isSafeInteger(from)&&from>=0&&from+count<=0x7fffffff);
const stat={A:0,B:0,draw:0,steps:0,orders:0,swaps:0,serials:0,overlap:0,diehorses:0,restarted:0};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function run(i){
 let x=(i+1)*859+19071;const random=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296),integer=n=>Math.floor(random()*n);
 const mode=i%4, scenario=['open','classic','bend','bend'][mode],bendVariant=mode===3?'reserve':'road';
 const s=B.create({scenario,bendVariant,adaptive:scenario!=='classic'}),initial=structuredClone(s);
 let cmd,shots=0,maxOverlap=0,which,maxDuration=0;const sequence=new Map();
 let cutoff=integer(88)+12;
 for(let n=0;n<18005&&!s.result;n++){
   if(n%15===0){
    if(random()<.16&&B.swap(s))stat.swaps++;
    if(random()<.23&&B.order(s,random()<.8?'advance':'hold',['all','foot','archer','horse'][integer(4)]))stat.orders++;
    const j=integer(8),dir=(Math.PI/4)*j;
    const block=random()<.12;cmd={dx:[-1,0,1][integer(3)],dy:[-1,0,1][integer(3)],aim:dir,attack:!block&&random()<.57,block}; 
    if(n>cutoff*50)cmd={};
   }
   const before=s.t;
   if(n%251===29){
     const old=JSON.stringify(s);B.step(s,.02,{id:s.id+1,dx:1});assert.equal(B.order(s,'hold','all',s.commanders.A,s.id+1),false);
     if(JSON.stringify(s)!==old)throw Error('stale input');
   }
   B.step(s,.02,cmd);stat.steps++;
   if(s.t<before||s.t-before>.0200001||s.t>360)throw Error('clock');
   if(s.zone.time<0||s.zone.time>30||(!s.zone.side&&s.zone.time>0))throw Error('timer');
   let aa=0,bb=0,ammo=0,fallen=0,ca=null,cb=null;const live=[];
   for(const u of s.units){
     if(![u.x,u.y,u.hp,u.dir,u.cool,u.draw,u.ammo].every(Number.isFinite))throw Error('non-finite');
     if(u.hp<0||u.hp>u.maxHp||u.ammo<0||u.ammo>8)throw Error('hp or ammo');
     ammo+=u.ammo;if(!u.hp){if(u.mounted)fallen++; continue;}
     live.push(u);
     if(u.side==='A'){if(ca==null)ca=u.id;if(B.inZone(u))aa++;}else{if(cb==null)cb=u.id;if(B.inZone(u))bb++;}
   }
   if(s.commanders.A!==ca||s.commanders.B!==cb||(!s.result&&!live.some(u=>u.id===s.selected&&u.side==='A')))throw Error('inheritance');
   if(s.horses.length!==fallen||new Set(s.horses.map(h=>h.id)).size!==fallen)throw Error('horse');
   if(s.serial+ammo!==16||s.serial<shots||new Set(s.arrows.map(a=>a.id)).size!==s.arrows.length)throw Error('ledger');
   shots=s.serial;
   if((s.zone.contested!==!!(aa&&bb)||s.zone.side!==(aa&&!bb?'A':bb&&!aa?'B':null))&& !s.result)throw Error('occupancy '+JSON.stringify({aa,bb,z:s.zone}));
   // Detect overlap lasting longer than a half second. Contact with a fallen rider
   // is a separate mechanic. Only two live actors are compared.
   if(n%5===0)for(let ai=0;ai<live.length;ai++)for(let bi=ai+1;bi<live.length;bi++){
    const a=live[ai],b=live[bi],t=a.r+b.r-dist(a,b),id=a.id+b.id;
    if(t>.10){let len=1+(sequence.get(id)||0);sequence.set(id,len);if(len>maxDuration){maxDuration=len;which=[a.id,b.id,s.t,a.x,a.y,b.x,b.y,t];}maxOverlap=Math.max(t,maxOverlap);}
    else sequence.delete(id);
   }
 }
 if(!s.result||s.events.filter(e=>e.type==='result').length!==1||s.ownershipChanges!==Number(s.result.winner==='A'))throw Error('verdict');
 const snap=JSON.stringify(s);B.step(s,5,{attack:true});B.settle(s,0,{kills:['A01']});B.swap(s);B.order(s,'advance');
 if(snap!==JSON.stringify(s))throw Error('postgame');
 if(maxDuration>=6){stat.overlap++;if(stat.overlap<=10)console.log(JSON.stringify({overlap:i,maxDuration,maxOverlap,which}));}
 stat[s.result.winner||'draw']++;stat.serials+=s.serial;stat.diehorses+=s.horses.length;
 assert.equal(B.restart(s,1),true);assert.equal(B.restart(s,1),false);initial.id=2;assert.deepEqual(s,initial);stat.restarted++;
}
if(stress){
  for(let i=from;i<from+count;i++){
    try{run(i);}catch(error){console.error('Giriş',i);throw error;}
  }
  console.log(JSON.stringify({from,count,...stat}));
}else{
  for(let i=from;i<from+count;i++){
    test('Qarışıq gediş '+i+' · vaxt, sursat, varis, hökm və təkrar',()=>run(i));
  }
}
