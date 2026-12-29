// Contact marks and dashes on a 390 px screen. No fixed golden screenshots.
'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
let Canvas;
try{Canvas=require('@napi-rs/canvas');}catch(e){
  if(e.code!=='MODULE_NOT_FOUND'||!e.message.includes("Cannot find module '@napi-rs/canvas'"))throw e;
}
if(!Canvas)test('Ox və ilk təmas',{skip:'@napi-rs/canvas yoxdur'},()=>{});
else{
  global.document={createElement:()=>Canvas.createCanvas(1,1)};
  require('./battle.js');require('./world.js');
  const w=390,h=280,ctx=Canvas.createCanvas(w,h).getContext('2d');
  const frame=(s,v)=>{
    const snapshot=structuredClone(s);
    World.draw(ctx,s,{w,h,time:2.2,...v});
    assert.deepEqual(s,snapshot);
    return Buffer.from(ctx.getImageData(0,0,w,h).data);
  };
  const change=(a,b,x,y)=>{
    const i=(y*w+x)*4;
    return Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>38;
  };
  for(const scale of [390/31,8]){
    const view={x:12,y:-6,scale,overview:scale===8};
    test('390 px · '+scale.toFixed(1)+' · ilk təmasda dost, rəqib və daşın nişanları ayrı görünür',()=>{
      const masks=[];
      for(const kind of ['A03','B03','wall']){
        const s=Battle.create({scenario:'bend',bots:false});Battle.swap(s);
        const x=kind==='wall'?-2:12;
        const u=s.units[4],v=s.units.find(a=>a.id===kind);
        Object.assign(u,{x,y:-14,draw:1,dir:Math.PI/2});
        if(v)Object.assign(v,{x,y:-6+v.r+.045});
        const hit=Battle.firstHit(s,u,{x,y:8},u.id,.045);
        assert.equal(hit.target,v||null);assert.ok(Math.abs(hit.t*22-8)<1e-6);
        const on=frame(s,{...view,x});
        u.cool=1;
        const off=frame(s,{...view,x});
        const py=Math.round(h/2-.78*.8*scale);
        const mask=[];
        for(let i=6;i<=23;i++)for(let j=-6;j<=12;j++)
          mask.push(change(on,off,w/2+i,py+j));
        assert.ok(mask.filter(Boolean).length>65,kind+' · yan işarə seçilmir');
        for(const prev of masks)
          assert.ok(mask.filter((v,i)=>v!==prev[i]).length>10,'Eyni siluet');
        masks.push(mask);
      }
    });
    test('390 px · '+scale.toFixed(1)+' · boş xəttdə aralar açıqdır, oxun ucu mövqeyi keçmir',()=>{
      const s=Battle.create({scenario:'bend',bots:false});Battle.swap(s);
      const u=s.units[4];Object.assign(u,{x:12,y:-14,draw:1,dir:Math.PI/2});
      const on=frame(s,view);
      u.cool=1;
      const off=frame(s,view);
      const py=Math.floor(h/2-.78*.8*scale);
      let gaps=0,filled=0;
      for(let y=py-35;y<py+28;y++){
        if(change(on,off,w/2,y))filled++;
        else gaps++;
      }
      assert.ok(gaps>=9 && filled>=25,'Ştrixlər birləşdi və ya xətt itdi');
      s.arrows.push({x:12,y:-6,vx:20,vy:0,layer:0,id:1,owner:u.id});
      const arrow=frame(s,view);
      let changed=0;
      for(let x=-18;x<=10;x++)for(let y=-4;y<=4;y++)if(change(arrow,off,w/2+x,py+y)){
        assert.ok(x<1,'Oxun izi ucun qabağına düşdü');changed++;
      }
      assert.ok(changed>17,'Uçan ox seçilmir');
    });
  }
}
