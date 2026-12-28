// Optional raster checks, separate from the dependency-free gameplay suite.
// Run with: node --test render-tests.js
'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
let canvas;
try {
  require.resolve('@napi-rs/canvas');
  canvas=require('@napi-rs/canvas');
} catch (e) {
  if(e.code!=='MODULE_NOT_FOUND' || !e.message.includes("Cannot find module '@napi-rs/canvas'"))throw e;
}

if(!canvas){
  test('Canvas görüntü sınaqları', {skip:'@napi-rs/canvas tapılmadı. Piksel müqayisəsi aparılmadı.'},()=>{});
}else{
  globalThis.document={createElement(tag){
    assert.equal(tag,'canvas');
    return canvas.createCanvas(1,1);
  }};
  require('./battle.js');
  require('./world.js');

  // Identical time and camera. Compare raw RGBA rather than lossy screenshots
  // or fixed golden files, so visual improvements need no snapshot updates.
  const width=960,height=640;
  const ctx=canvas.createCanvas(width,height).getContext('2d');
  const views=[['yaxın',{x:4,y:-3,scale:28}],['xəritə',{x:5,y:2,scale:12}]];
  const unit=(s,id)=>s.units.find(u=>u.id===id);
  function pixels(s,view){
    const snapshot=structuredClone(s);
    World.draw(ctx,s,{w:width,h:height,time:3,...view});
    assert.deepEqual(s,snapshot,'Renderer döyüş vəziyyətini dəyişib');
    return Buffer.from(ctx.getImageData(0,0,width,height).data);
  }
  function equal(a,b){
    if(a.equals(b))return;
    let changed=0;
    for(let i=0;i<a.length;i+=4)if(a.readUInt32LE(i)!==b.readUInt32LE(i))changed++;
    assert.fail(changed+' piksel dəyişib');
  }

  test('Açıq xəritədə rol nişanları görünür, görünüşün dəyişməsi oyuna toxunmur',()=>{
    const state=Battle.create({scenario:'open'});
    const view={x:4,y:-3,scale:27};
    const full=pixels(state,{...view,overview:false});
    assert.ok(!full.equals(pixels(state,{...view,overview:true})));
    equal(full,pixels(state,{...view,overview:false}));
  });
  test('İz yalnız görünən hərəkətdən doğur və dayananda itir',()=>{
    const state=Battle.create({bots:false});
    const view={x:0,y:-17,scale:40,overview:false};
    pixels(state,view);
    state.t=.08;
    unit(state,'A01').x+=.46;
    const running=pixels(state,view);
    equal(running,pixels(state,view));
    const idle=pixels(structuredClone(state),view);
    assert.ok(!idle.equals(running));
    state.t+=.02;
    equal(idle,pixels(state,view));
  });
  test('Gizlənən düşmənin tozu qalmır və geri görünəndə itən yol çəkilmir',()=>{
    const s=Battle.create({scenario:'open'});
    const v={x:6,y:1,scale:26,overview:false};
    pixels(s,v);
    s.t=.08;unit(s,'B06').x+=.36;
    pixels(s,v);
    s.t=.16;unit(s,'B06').layer=1;
    equal(pixels(s,v),pixels(structuredClone(s),v));
    s.t=.24;unit(s,'B06').x+=.24;unit(s,'B06').layer=0;
    equal(pixels(s,v),pixels(structuredClone(s),v));
  });

  for(const [name,view] of views){
    test(name+' · Nəzarət halı, tərəf və tərəqqi ayrıca görünür',()=>{
      const state=Battle.create();
      const v={...view,x:0,y:9};
      const empty=pixels(state,v);
      state.zone={side:'A',time:2,contested:false};
      const early=pixels(state,v);
      state.zone.time=20;
      const late=pixels(state,v);
      state.zone.side='B';
      const other=pixels(state,v);
      state.zone={side:null,time:0,contested:true};
      const contested=pixels(state,v);
      const variants=[empty,early,late,other,contested];
      for(let i=0;i<variants.length;i++)for(let j=0;j<i;j++)
        assert.ok(!variants[i].equals(variants[j]));
    });
    test(name+' · Görünən sahibsiz at yerində qalır və nişan qazanmır',()=>{
      const state=Battle.create({scenario:'open'});
      const before=pixels(state,view);
      const h={id:'B06',x:12,y:-2,dir:.55,side:'B'};
      state.horses.push(h);
      const after=pixels(state,view);
      assert.ok(!before.equals(after));
      state.t+=.08;h.hp=45;
      equal(after,pixels(state,view));
    });
    test(name+' · Dünya və ekran koordinatları geri çevrilir',()=>{
      const v={w:width,h:height,...view};
      for(let i=0;i<50;i++){
        const x=-8+i*.55,y=30-i*1.12;
        const p=World.project(x,y,v),q=World.unproject(p.x,p.y,v);
        assert.ok(Math.hypot(x-q.x,y-q.y)<1e-8);
      }
    });
    test(name+' · Əvvəlki ssenari ilə klassik döyüş eynidir',()=>{
      const s=Battle.create(), classic=pixels(s,view);
      delete s.scenario;
      equal(classic,pixels(s,view));
    });
    for(const scenario of ['open','bend']){
      test(name+' · '+scenario+' · Gizli sərkərdə, at və ox qapını və kölgəni dəyişmir',()=>{
        const s=Battle.create({scenario}),reference=pixels(s,view);
        const p={x:0,y:2.5};
        assert.equal(Battle.visiblePoint(s,p.x,p.y),false);
        Object.assign(unit(s,'B01'),p,{hp:1,block:true,attack:.2,dir:.15,hit:.18});
        assert.equal(Battle.sight(s).has('B01'),false);
        s.horses.push({...p,id:'B06',side:'B',dir:0});
        s.arrows.push({...p,id:1,owner:'B05',vx:0,vy:21});
        equal(reference,pixels(s,view));
      });
      test(name+' · '+scenario+' · Yayın nişangahı görünməyən hədəfi bildirmir',()=>{
        const s=Battle.create({scenario});
        Battle.swap(s);
        const u=unit(s,'A05'), hidden=unit(s,'B01');
        Object.assign(u,{x:14,y:-10,draw:1,dir:Math.PI/2});
        unit(s,'B06').x=12;
        unit(s,'A06').x=11;
        // Its body overlaps the range but the centre remains out of sight.
        Object.assign(hidden,{x:14,y:u.y+Battle.sightRadius+.01});
        assert.equal(Battle.sight(s).has(hidden.id),false);
        assert.equal(Battle.firstHit(s,u,{x:14,y:u.y+Battle.sightRadius},u.id,.045).target,hidden);
        const before=pixels(s,view);
        hidden.x=17;
        equal(before,pixels(s,view));
      });
    }
    test(name+' · Dar döngədə gizli süvari yalnız oxçunun görünüşündə fərq yaradır',()=>{
      const s=Battle.create({scenario:'bend'});
      const baseline=pixels(s,view);
      const enemy=unit(s,'B06');
      assert.equal(Battle.sight(s).has(enemy.id),false);
      Object.assign(enemy,{x:10,y:3});
      assert.equal(Battle.sight(s).has(enemy.id),false);
      equal(baseline,pixels(s,view));
      Object.assign(enemy,{x:14,y:2});
      Battle.swap(s);
      assert.equal(Battle.sight(s).has(enemy.id),true);
      const archer=pixels(s,view);
      enemy.hp=15;
      assert.ok(!archer.equals(pixels(s,view)),'Görünən süvarinin can göstəricisi yenilənməyib');
      Battle.swap(s);
      equal(baseline,pixels(s,view));
    });
    test(name+' · Açıq yolda süvari və görünən ox çəkilir',()=>{
      const s=Battle.create({scenario:'open'});
      assert.ok(Battle.sight(s).has('B06'));
      const first=pixels(s,view);
      unit(s,'B06').hp=20;
      const injured=pixels(s,view);
      assert.ok(!first.equals(injured));
      assert.ok(Battle.visiblePoint(s,13,-2));
      s.arrows.push({x:13,y:-2,id:1,owner:'B05',vx:0,vy:-21});
      assert.ok(!injured.equals(pixels(s,view)));
    });
    test(name+' · Divarın kölgəsindəki yol oxçuya keçəndə işıqlanır',()=>{
      const s=Battle.create({scenario:'bend'});
      // Probe the road itself, with no moving actor to change its pixels.
      const road={x:14,y:2};
      unit(s,'B06').y=21;
      const p=World.project(road.x,road.y,{w:width,h:height,...view});
      const index=4*(Math.round(p.y)*width+Math.round(p.x));
      const brightness=frame=>frame[index]+frame[index+1]+frame[index+2];
      assert.equal(Battle.visiblePoint(s,road.x,road.y),false);
      const before=brightness(pixels(s,view));
      Battle.swap(s);
      assert.equal(Battle.visiblePoint(s,road.x,road.y),true);
      assert.ok(brightness(pixels(s,view))>before+30,'Görmə sahəsi dəyişməyib');
    });
  }
}
