// Verify drawn terrain restrictions without reading private renderer state.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
let Canvas;
try{Canvas=require('@napi-rs/canvas');}catch(e){
  if(e.code!=='MODULE_NOT_FOUND'||!e.message.includes("Cannot find module '@napi-rs/canvas'"))throw e;
}
if(!Canvas){
  test('Maneə və müşahidə pikselləri',{skip:'@napi-rs/canvas yoxdur'},()=>{});
}else{
  global.document={createElement:()=>Canvas.createCanvas(1,1)};
  require('./battle.js');require('./world.js');
  const ctx=Canvas.createCanvas(390,400).getContext('2d');
  const frame=(s,v)=>{
    const before=structuredClone(s);
    World.draw(ctx,s,{w:390,h:400,time:2.3,x:0,y:0,...v});
    assert.deepEqual(before,s);
    return Buffer.from(ctx.getImageData(0,0,390,400).data);
  };
  const amber=p=>{
    let n=0;
    for(let i=0;i<p.length;i+=4)if(p[i]>=242&&p[i+1]>=160&&p[i+1]<=203&&p[i+2]<95)n++;
    return n;
  };
  for(const [scale,overview] of [[32,false],[12.5,false],[8,true]]){
    test('Q1 · '+scale+' · sahibsiz atın maneəsi eyni yerdə, can və əmr nişanı yoxdur',()=>{
      const s=Battle.create({bots:false});
      const v={scale,overview};
      const focus=p=>{
        const r=Math.ceil(scale*1.3),rows=[];
        for(let i=200-r;i<=200+r;i++)rows.push(p.subarray((390*i+195-r)*4,(390*i+196+r)*4));
        return Buffer.concat(rows);
      };
      const initial=amber(focus(frame(s,v)));
      const h={x:0,y:0,layer:0,side:'A',id:'A06',dir:Math.PI/2};
      s.horses.push(h);
      const loose=frame(s,v);
      assert.ok(amber(focus(loose))>initial+4,'Maneənin kəhrəba nişanı itdi');
      h.hp=45;h.block=true;h.hit=.18;
      assert.ok(frame(s,v).equals(loose));
      h.layer=1;
      s.horses=[];
      const empty=frame(s,v);
      s.horses.push(h);
      assert.ok(frame(s,v).equals(empty),'Yuxarı qatın atı aşağı keçidi bağladı');
    });
  }
  for(const overview of [false,true]){
    test('Dar döngə · '+(overview?'xəritə':'yaxın')+' · gizli hərəkət, at, ox və ilkin keçid',()=>{
      const s=Battle.create({scenario:'bend',bots:false});
      const v={scale:12.2,x:4.7,y:-2.3,overview};
      const b=s.units.find(u=>u.id==='B06');
      const control=frame(s,v);
      const tick=x=>{
        s.t+=.06;
        Object.assign(b,{x,y:2,dir:.5,block:true,hit:.14,hp:48});
        assert.equal(Battle.visiblePoint(s,x,2),false);
        s.horses=[{x,y:2,layer:0,dir:2,id:'B01',side:'B'}];
        s.arrows=[{x,y:2,layer:0,owner:'B05',vx:0,vy:-20}];
        assert.ok(control.equals(frame(s,v)),'Gizli rəqibin vəziyyəti pikseli dəyişdi');
      };
      tick(14);tick(13.8);tick(13.7);
      Battle.swap(s);
      assert.equal(Battle.visiblePoint(s,13.7,2),true);
      const seen=frame(s,v);
      s.horses=[];
      assert.ok(!seen.equals(frame(s,v)),'Açıq maneə çəkilmədi');
      Battle.swap(s);
      assert.ok(control.equals(frame(s,v)));
    });
  }
  for(const scale of [8,32]){
    test('QA-107 · '+scale+' · sayğac onda birini qabaqlamır, mübahisədə silinir',()=>{
      const s=Battle.create({bots:false});
      const a=s.units[1],b=s.units[7];
      Object.assign(a,{x:0,y:9});
      Battle.settle(s,0);
      const view={scale,x:0,y:9,overview:scale===8};
      function label(state=s){
        const original=ctx.fillText,shown=[];
        ctx.fillText=function(value,...args){
          shown.push(value);
          return original.call(this,value,...args);
        };
        try{frame(state,view);}finally{ctx.fillText=original;}
        return shown.filter(t=>t.includes('/'));
      }
      Battle.settle(s,29.96);
      assert.equal(s.result,null);
      assert.deepEqual(label(),['29,9 / 30']);
      const uninterrupted=structuredClone(s);
      Object.assign(b,{x:5,y:9});
      Battle.settle(s,0);
      assert.equal(s.zone.contested,true);
      assert.deepEqual(label(),[]);
      b.x=6;
      Battle.settle(s,0);
      assert.deepEqual(label(),['0,0 / 30']);
      const done=uninterrupted;
      Battle.settle(done,.03);
      assert.equal(done.result,null);
      assert.deepEqual(label(done),['29,9 / 30']);
      Battle.settle(done,.01);
      assert.equal(done.result.reason,'control');
      assert.deepEqual(label(done),['30,0 / 30']);
    });
  }
  test('R02 · sağ oxçunun avadanlığı varislikdə dəyişmir, son ox qılınca çevrilmir',()=>{
    const s=Battle.create({bots:false}),u=s.units.find(a=>a.id==='A05');
    s.units=[u];
    s.selected='A04'; // Isolate the kit from the active selection ring.
    Object.assign(u,{x:0,y:-15,dir:0,ammo:1});
    function torso(patch){
      Object.assign(u,patch);
      frame(s,{x:0,y:-14.75,scale:72,overview:false});
      // Crop above health and command bars.
      return Buffer.from(ctx.getImageData(90,100,218,115).data);
    }
    const waiting=torso({draw:0});
    const drawn=torso({draw:1});
    assert.ok(!waiting.equals(drawn));
    s.commanders.A='A05';
    assert.ok(drawn.equals(torso({draw:1})),'Varisə yeni geyim verildi');
    assert.ok(waiting.equals(torso({draw:0})));
    const released=torso({ammo:0,attack:.22,cool:.86});
    assert.ok(!released.equals(torso({attack:.22,cool:.59})));
    assert.ok(!waiting.equals(torso({ammo:1,cool:0,attack:0,block:true})));
  });
  // Opposing infantry can end up with exactly coincident health strips.
  // The colour loss for either strip must be visible independently.
  for(const scale of [12.58,32.73]){
    test('Qapı · '+scale+' · eyni sətrə düşən hər iki can zolağı oxunur',()=>{
      const s=Battle.create({bots:false});
      const a=s.units.find(u=>u.id==='A02'),b=s.units.find(u=>u.id==='B02');
      const d=2.6*.59/(1-2.6*.15);
      Object.assign(a,{x:0,y:d/2});Object.assign(b,{x:0,y:-d/2});
      const v={scale,overview:false};
      const healthy=frame(s,v);
      for(const u of [a,b]){
        u.hp=8;
        const hurt=frame(s,v);
        let changed=0;
        for(let i=0;i<hurt.length;i+=4){
          if(Math.abs(hurt[i]-healthy[i])>75||Math.abs(hurt[i+1]-healthy[i+1])>75)changed++;
        }
        assert.ok(changed>=Math.floor(scale*.6),u.id+' · '+changed+' piksel');
        u.hp=u.maxHp;
        assert.ok(healthy.equals(frame(s,v)));
      }
    });
  }
  test('Q1 · A02 yaxınlaşanda atın çarpaz nişanı dəbilqənin altından çıxır',()=>{
    const s=Battle.create({bots:false}),u=s.units.find(u=>u.id==='A02');
    s.horses=[{id:'A06',side:'A',x:0,y:0,layer:0,dir:Math.PI/2}];
    s.selected=u.id;
    s.units=[u];
    const gold=(p,i)=>p[i]>=242 && p[i+1]>=160 && p[i+1]<=203 && p[i+2]<95;
    for(const [scale,overview] of [[32,false],[12.5,false],[8,true]]){
      const v={scale,overview},r=Math.ceil(1.4*scale);
      Object.assign(u,{x:0,y:-8});
      const free=frame(s,v);
      Object.assign(u,{x:0,y:-1.32});
      const busy=frame(s,v);
      let added=0;
      for(let y=200-r;y<200;y++)for(let x=195-r;x<=195+r;x++){
        const i=(390*y+x)*4;
        if(gold(busy,i)&&!gold(free,i))added++;
      }
      assert.ok(added>6,'Halqanın açıq hissəsində nişan yoxdur · '+scale);
    }
  });
  test('QA-118 · sərkərdənin yanında həm sayğac, həm rütbə oxunur',()=>{
    const s=Battle.create({bots:false});
    const leader=s.units.find(u=>u.id==='B01');
    Object.assign(s.units.find(u=>u.id==='A02'),{x:0,y:9});
    Battle.settle(s,28);
    for(const [scale,x,y] of [[530/41,-.6,14],[890/41,-.4,13.8],[390/34,-.7,14]]){
      Object.assign(leader,{x,y});
      const v={scale,x:0,y:14,overview:true};
      function seconds(){
        frame(s,v);
        return Buffer.from(ctx.getImageData(52,136,286,71).data);
      }
      s.zone.time=28;
      const a=seconds();
      s.zone.time=29;
      const b=seconds();
      let changed=0;
      for(let i=0;i<a.length;i+=4)if(a.readUInt32LE(i)!==b.readUInt32LE(i))changed++;
      assert.ok(changed>=20,'Saniyə sahəsi örtüldü · '+scale+' · '+changed);
      const current=s.commanders.B;
      s.commanders.B='B02';
      assert.ok(!b.equals(seconds()),'Rütbə sayğacın altında qaldı');
      s.commanders.B=current;
      assert.ok(b.equals(seconds()));
    }
  });
  test('Xəritə · tam can və 30 saniyə halqaları sıfıra qayıtmır',()=>{
    const s=Battle.create({bots:false}),a=s.units[1];
    const aqua=(data,radius,margin,sy=1)=>{
      let count=0;
      for(let y=200-radius-margin;y<=200+radius+margin;y++){
        for(let x=195-radius-margin;x<=195+radius+margin;x++){
          if(Math.abs(Math.hypot(x-195,(y-200)/sy)-radius)>margin)continue;
          const i=(y*390+x)*4;
          if(data[i]<75&&data[i+1]>163&&data[i+2]>160)count++;
        }
      }
      return count;
    };
    Object.assign(a,{x:0,y:-9});
    const unit=hp=>{
      a.hp=hp;
      return aqua(frame(s,{scale:32,overview:true,y:-9}),11,3);
    };
    const weak=unit(7),half=unit(a.maxHp/2),full=unit(a.maxHp);
    assert.ok(weak<half&&full>half*1.6,'Can · '+[weak,half,full]);
    const ring=time=>{
      s.zone={side:'A',time,contested:false};
      const data=frame(s,{scale:24,overview:true,y:9});
      return aqua(data,79,4,.8);
    };
    const early=ring(1),late=ring(29.92),done=ring(30);
    assert.ok(early<late&&done>late*.95,'Meydan · '+[early,late,done]);
  });
  test('Qala · sağ cinahdan keçən piyada soldakı bürcü və tağı soldurmur',()=>{
    const s=Battle.create({bots:false});
    const a=s.units.find(u=>u.id==='A03');
    const v={x:0,y:1.9,scale:20,overview:false};
    const blank=frame(s,v);
    Object.assign(a,{x:8.5,y:1.65});
    const side=frame(s,v);
    assert.ok(!side.equals(blank),'Sağ cinahdakı piyada görünmədi');
    function masonry(data){
      const rows=[];
      for(let y=134;y<247;y++){
        rows.push(data.subarray((y*390+42)*4,(y*390+303)*4));
      }
      return Buffer.concat(rows);
    }
    assert.ok(masonry(side).equals(masonry(blank)),'Kənar hərəkət bütün qapını sildi');
    Object.assign(a,{x:0,y:2});
    assert.ok(!masonry(frame(s,v)).equals(masonry(blank)),'Keçid görünmədi');
    Object.assign(a,{x:8.5,y:1.65});
    assert.ok(side.equals(frame(s,v)),'Keçiddə əvvəlki kadrın izi qaldı');
  });
}
