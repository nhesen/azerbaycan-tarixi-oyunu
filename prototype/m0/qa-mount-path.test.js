// Canlı ssenarilər. Girişlər yalnız piyada, süvari və oxçu əmrləridir.
// Qalibi seçmirik. Hərəkət, toqquşma və meydan məqsədini yoxlayırıq.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=Battle;
function replay({scenario,commands,start,id,duration}){
 const s=B.create({scenario,bendVariant:'reserve',adaptive:scenario!=='classic'});
 const u=s.units.find(v=>v.id===id);
 assert.equal(s.units.length,12);
 if(scenario==='bend')assert.equal(s.bendVariant,'reserve');
 const origin={x:u.x,y:u.y};let approach=0;
 let anchor,dist=Infinity,steps=0,path=0,spread=0,flips=0,prior,contacts=0;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 for(let i=0;i<start+duration&&!s.result;i++){
   for(const [t,group] of commands)if(t===i)assert.ok(B.order(s,'advance',group));
   if(i===start)anchor={x:u.x,y:u.y};
   const from={x:u.x,y:u.y};
   B.step(s,.02);
   if(!anchor){approach=Math.max(approach,distance(origin,u));continue;}
   if(!u.hp||u.order!=='advance'||B.inZone(u)||u.block||u.attack||u.hit||s.result)break;
   const enemies=s.units.filter(v=>v.hp&&v.side!==u.side);
   const nearest=Math.min(...enemies.map(v=>distance(u,v)));
   if(nearest<7)break;
   dist=Math.min(dist,nearest);
   if(s.horses.some(h=>distance(u,h)<u.r+1.6))contacts++;
   const dx=u.x-from.x,dy=u.y-from.y;
   if(prior&&prior.dx*dx+prior.dy*dy<0)flips++;
   prior={dx,dy};
   steps++;
   path+=distance(from,u);spread=Math.max(spread,distance(u,anchor));
 }
 assert.ok(approach>1,'Bot əvvəldən hərəkət etmədi');
 return {steps,contacts,dist,path,spread,flips};
}
const classic={scenario:'classic',commands:[[212,'foot'],[295,'horse'],[1128,'archer']],start:2000,id:'B04',duration:500};
const reserve={scenario:'bend',commands:[[160,'foot'],[219,'horse'],[1362,'archer']],start:1710,id:'B06',duration:150};
test('Qala · irəli əmri alan B04 boş meydandan kənarda atın arxasında 10 s ilişmir',()=>{
 const r=replay(classic);
 assert.ok(!(r.steps===500&&r.contacts===500&&r.spread<.4),JSON.stringify(r));
});
test('Dar döngə · B06 boş atların arasında yerində titrəmir',()=>{
 const r=replay(reserve);
 assert.ok(!(r.steps===150&&r.contacts>120&&r.path>15&&r.spread<.4&&r.flips>75),JSON.stringify(r));
});
test('Dar döngə · əks hal, 60 ms əvvəlki əmrlər',()=>{
 const r=replay({...reserve,commands:reserve.commands.map(([at,g])=>[at-3,g])});
 assert.ok(!(r.steps===150&&r.contacts>120&&r.path>15&&r.spread<.4&&r.flips>75),JSON.stringify(r));
});
