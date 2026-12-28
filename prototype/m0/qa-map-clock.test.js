'use strict';
// node --test qa-map-badge.test.js
// Açıq qüsur. Təkcə qüsur düzəldildikdən sonra buraxılış sınaqlarına birləşdirin.
const test=require('node:test'),assert=require('node:assert/strict');
let Canvas;
try{Canvas=require('@napi-rs/canvas');}catch(e){
  if(e.code!=='MODULE_NOT_FOUND'||!e.message.includes("Cannot find module '@napi-rs/canvas'"))throw e;
}
if(!Canvas)test('Xəritədə meydan sayğacı',{skip:'@napi-rs/canvas yoxdur'},()=>{});
else {
 globalThis.document={createElement:()=>Canvas.createCanvas(1,1)};
 require('./battle.js');require('./world.js');
 for(const [w,h,bx,by] of [[1280,720,-.6,14],[1920,1080,-.4,13.8]]){
  test('Xəritə · '+w+'×'+h+' · 28 və 29 saniyə bayraq yanında seçilir',()=>{
   const v={w,h,x:5,y:2,scale:Math.min(w/34,Math.max(6,(h-190)/41)),time:3,overview:true};
   const ctx=Canvas.createCanvas(w,h).getContext('2d');
   // Meydanın şimal kənarında yalnız sayğac sahəsini müqayisə et.
   const p=World.project(-8,18,v),q=World.project(8,12.8,v);
   const box=[Math.floor(p.x),Math.floor(p.y),Math.ceil(q.x-p.x),Math.ceil(q.y-p.y)];
   function measure(x) {
    const s=Battle.create({scenario:'classic',bots:false});
    Object.assign(s.units.find(u=>u.id==='A02'),{x:0,y:9});
    Object.assign(s.units.find(u=>u.id==='B01'),{x,y:by});
    Battle.settle(s,0);
    function frame(dt){
     Battle.settle(s,dt);
     assert.equal(s.zone.side,'A');assert.equal(s.zone.time,s.t);assert.equal(s.result,null);
     World.draw(ctx,s,v);
     return new Uint32Array(ctx.getImageData(...box).data.buffer);
    }
    const a=frame(28), b=frame(1);
    return a.reduce((n,value,i)=>n+(value!==b[i]),0);
   }
   const free=measure(4),occluded=measure(bx);
   assert.ok(free>0,'Nəzarət nümunəsində saniyə dəyişmədi');
   assert.ok(occluded>0,'Fərqli piksellər '+free+' → '+occluded);
  });
 }
}
