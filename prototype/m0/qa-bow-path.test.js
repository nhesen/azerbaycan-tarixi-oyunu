// Hər iki tərəf standart 12 nəfərlik səhnədədir. İdarə edilən döyüşçünün mövqeyi
// yalnız W ilə dəyişir. Yeni taktiki meyar, rəsmi 360 s hökmünün sınağı deyil.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('./commander.js');require('./battle.js');
const B=Battle;
function play(action) {
 const s=B.create({scenario:'open',adaptive:true});
 const get=id=>s.units.find(u=>u.id===id), a=get('A05'),b=get('B05');
 const commands=new Map([[67,'foot'],[307,'archer'],[476,'horse']]);
 for(let i=0;i<1500&&!s.result;i++){
   if(commands.has(i))assert.ok(B.order(s,'advance',commands.get(i)));
   B.step(s,.02);
 }
 assert.equal(s.units.length,12);
 if(s.result || !s.zone.contested || !(a.hp>0&&b.hp>0) || a.ammo || b.ammo) assert.fail('İlkin vəziyyət dəyişib, sursatsız iki rəqiblə ssenarini yenidən qur');
 assert.ok(B.visible(s,a,b)&&B.visible(s,b,a));
 assert.equal(B.firstHit(s,a,b,a.id,.19).target,b);
 assert.equal(a.order,'advance');
 const start=Math.hypot(a.x-b.x,a.y-b.y),hp=a.hp+b.hp;
 if(action==='nudge'){
   assert.ok(B.swap(s));
   B.step(s,.24,{dy:1});
   if(!s.result)assert.ok(B.swap(s));
 }else if(action==='repeat')assert.ok(B.order(s,'advance','all'));
 let min=start;
 for(let i=0;i<500&&!s.result;i++){
   B.step(s,.02);
   min=Math.min(min,Math.hypot(a.x-b.x,a.y-b.y));
 }
 return !!s.result || !s.zone.contested || hp>a.hp+b.hp || start-min>.5;
}
test('Canlı ssenari · Tab, 240 ms W və Tab durğunluğu aça bilir',()=>{
 assert.ok(play('nudge'));
});
test('Canlı ssenari · sursatsız oxçuda təkrar irəli əmri boş qalmır',()=>{
 assert.ok(play('repeat'));
});
