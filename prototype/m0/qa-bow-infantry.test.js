// QA-132. Oxu bitən A05-in rəqibi də mütləq oxçu olmalı deyil.
// 98337 · həqiqi əmrlər, 20 ms addım.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=Battle,dist=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y);
function fresh(){
 const s=B.create({scenario:'bend',bendVariant:'reserve',adaptive:true});
 assert.equal(s.bendVariant,'reserve');
 assert.equal(s.units.length,12);
 return s;
}
function visible(s,a){
 return s.units.filter(v=>v.hp&&v.side==='B'&&B.inZone(v)&&B.visible(s,a,v)&&
   B.firstHit(s,a,v,a.id,.19).target===v).sort((u,v)=>dist(u,a)-dist(v,a))[0];
}
test('QA-132 · canlı 98337 · sursatsız A05 piyadanı gözləyərək donmur',()=>{
 const s=fresh(),a=s.units.find(u=>u.id==='A05');
 let anchor,actions=0,traveled=0;
 const from={x:a.x,y:a.y};
 for(let i=0;i<18000&&!s.result;i++){
   const cmd=({7:'foot',25:'horse',178:'archer'})[i];
   if(cmd){assert.ok(B.order(s,'advance',cmd));actions++;}
   B.step(s,.02);traveled=Math.max(traveled,dist(from,a));
   const b=visible(s,a);
   if(!B.inZone(a)||s.selected===a.id||a.ammo||a.order!=='advance'||!b||
      ![2,3,4].includes(b.n)||dist(a,b)<=6){anchor=null;continue;}
   if(!anchor||anchor.id!==b.id||a.hp!==anchor.a.hp||b.hp!==anchor.b.hp||
      dist(a,anchor.a)>.2||dist(b,anchor.b)>.2)anchor={step:i,id:b.id,a:{...a},b:{...b}};
   assert.ok(i-anchor.step<500,'10 s hərəkət yoxdur, məsafə '+dist(a,b));
 }
 assert.equal(actions,3);assert.ok(traveled>1);assert.ok(s.result);
});
